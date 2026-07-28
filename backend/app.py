import os
import sqlite3
import datetime
import joblib
import pandas as pd
import numpy as np
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, HTTPException, Header, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from preprocess import FEATURE_NAMES, analyze_journal, generate_recommendations

app = FastAPI(title="MindCare AI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = os.path.join(os.path.dirname(__file__), "mindcare.db")
MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")
SCALER_PATH = os.path.join(os.path.dirname(__file__), "scaler.pkl")

# ML Model Cache
ml_artifacts = None
scaler = None

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Users table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            full_name TEXT NOT NULL,
            password TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    # Assessments table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS assessments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            assessment_date TEXT NOT NULL,
            stress_level INTEGER NOT NULL,
            stress_percent INTEGER NOT NULL,
            depression_risk TEXT NOT NULL,
            anxiety_risk TEXT NOT NULL,
            sleep_duration REAL NOT NULL,
            study_hours REAL NOT NULL,
            physical_activity INTEGER NOT NULL,
            appetite INTEGER NOT NULL,
            social_interaction INTEGER NOT NULL,
            journal_text TEXT,
            journal_sentiment TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    """)
    
    # Recommendations table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS recommendations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            assessment_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            detail TEXT NOT NULL,
            completed INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (assessment_id) REFERENCES assessments (id),
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    """)
    
    conn.commit()
    conn.close()

def load_ml_models():
    global ml_artifacts, scaler
    if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH):
        try:
            ml_artifacts = joblib.load(MODEL_PATH)
            scaler = joblib.load(SCALER_PATH)
            print("Loaded trained RandomForest models & scaler.")
        except Exception as e:
            print(f"Error loading ML models: {e}")

@app.on_event("startup")
def startup_event():
    init_db()
    load_ml_models()

# Pydantic Schemas
class AuthRequest(BaseModel):
    email: str
    password: str
    full_name: Optional[str] = "Student User"

class DailyAssessmentRequest(BaseModel):
    user_id: Optional[int] = 1
    stress_level: int = Field(..., ge=1, le=10) # 1 to 10 scale
    sleep_duration: float = Field(..., ge=1.0, le=14.0) # hours
    study_hours: float = Field(..., ge=0.0, le=16.0) # hours
    physical_activity: int = Field(..., ge=1, le=5) # 1-5 rating
    appetite: int = Field(..., ge=1, le=3) # 1: Low, 2: Moderate, 3: High
    social_interaction: int = Field(..., ge=1, le=5) # 1-5 rating
    academic_pressure: Optional[int] = 3 # 1-5 rating
    financial_stress: Optional[int] = 2 # 1-5 rating
    gender: Optional[int] = 1 # 0: Female, 1: Male
    age: Optional[int] = 21
    journal_entry: Optional[str] = ""

class ToggleRecRequest(BaseModel):
    rec_id: int
    completed: bool

# Routes
@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "ml_loaded": ml_artifacts is not None,
        "timestamp": datetime.datetime.utcnow().isoformat()
    }

@app.post("/api/auth/signup")
def signup(req: AuthRequest, db: sqlite3.Connection = Depends(get_db)):
    cursor = db.cursor()
    cursor.execute("SELECT id FROM users WHERE email = ?", (req.email,))
    if cursor.fetchone():
        raise HTTPException(status_code=400, detail="Email already registered")
        
    cursor.execute(
        "INSERT INTO users (email, full_name, password) VALUES (?, ?, ?)",
        (req.email, req.full_name, req.password)
    )
    db.commit()
    user_id = cursor.lastrowid
    return {"user_id": user_id, "email": req.email, "full_name": req.full_name, "token": f"user-{user_id}"}

@app.post("/api/auth/login")
def login(req: AuthRequest, db: sqlite3.Connection = Depends(get_db)):
    cursor = db.cursor()
    cursor.execute("SELECT id, email, full_name, password FROM users WHERE email = ?", (req.email,))
    user = cursor.fetchone()
    if not user or user["password"] != req.password:
        raise HTTPException(status_code=401, detail="Invalid email or password")
        
    return {"user_id": user["id"], "email": user["email"], "full_name": user["full_name"], "token": f"user-{user['id']}"}

@app.post("/api/auth/guest")
def guest_login(db: sqlite3.Connection = Depends(get_db)):
    cursor = db.cursor()
    guest_email = "demo.student@mindcare.ai"
    cursor.execute("SELECT id, email, full_name FROM users WHERE email = ?", (guest_email,))
    user = cursor.fetchone()
    if not user:
        cursor.execute(
            "INSERT INTO users (email, full_name, password) VALUES (?, ?, ?)",
            (guest_email, "Demo Student", "demo123")
        )
        db.commit()
        user_id = cursor.lastrowid
        full_name = "Demo Student"
    else:
        user_id = user["id"]
        full_name = user["full_name"]
        
    return {"user_id": user_id, "email": guest_email, "full_name": full_name, "token": f"guest-{user_id}"}

@app.post("/api/assessment")
def create_assessment(req: DailyAssessmentRequest, db: sqlite3.Connection = Depends(get_db)):
    user_id = req.user_id or 1
    
    # 1. Prepare ML feature input vector
    input_data = [
        req.gender or 1,
        req.age or 21,
        req.academic_pressure or 3,
        req.study_hours,
        req.sleep_duration,
        req.stress_level,
        req.physical_activity,
        req.appetite,
        req.social_interaction,
        req.financial_stress or 2
    ]
    
    # 2. Run ML Prediction if models loaded
    depression_risk = "Low"
    anxiety_risk = "Low"
    
    if ml_artifacts and scaler:
        try:
            X_input = pd.DataFrame([input_data], columns=FEATURE_NAMES)
            X_scaled = scaler.transform(X_input)
            
            dep_pred = ml_artifacts['model_dep'].predict(X_scaled)[0]
            anx_pred = ml_artifacts['model_anx'].predict(X_scaled)[0]
            
            label_map = ml_artifacts.get('label_map', {0: 'Low', 1: 'Medium', 2: 'High'})
            depression_risk = label_map.get(int(dep_pred), "Low")
            anxiety_risk = label_map.get(int(anx_pred), "Low")
        except Exception as e:
            print(f"Prediction fallback due to: {e}")
            
    # Rule-based fallback verification if model uncalibrated
    stress_percent = min(100, max(10, int(round((req.stress_level / 10.0) * 100))))
    if req.stress_level >= 7:
        if depression_risk == "Low": depression_risk = "Medium"
        if anxiety_risk == "Low": anxiety_risk = "High"
    elif req.stress_level <= 3:
        depression_risk = "Low"
        anxiety_risk = "Low"
        
    # 3. Analyze optional journal entry
    journal_analysis = analyze_journal(req.journal_entry or "")
    
    # 4. Generate recommendations
    recs = generate_recommendations(
        req.stress_level,
        depression_risk,
        anxiety_risk,
        req.sleep_duration,
        req.physical_activity,
        req.social_interaction,
        journal_analysis
    )
    
    today_str = datetime.date.today().isoformat()
    
    # 5. Save to database
    cursor = db.cursor()
    cursor.execute("""
        INSERT INTO assessments (
            user_id, assessment_date, stress_level, stress_percent,
            depression_risk, anxiety_risk, sleep_duration, study_hours,
            physical_activity, appetite, social_interaction, journal_text, journal_sentiment
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        user_id, today_str, req.stress_level, stress_percent,
        depression_risk, anxiety_risk, req.sleep_duration, req.study_hours,
        req.physical_activity, req.appetite, req.social_interaction,
        req.journal_entry or "", journal_analysis["sentiment"]
    ))
    db.commit()
    assessment_id = cursor.lastrowid
    
    # Store recommendations
    stored_recs = []
    for r in recs:
        cursor.execute("""
            INSERT INTO recommendations (assessment_id, user_id, title, category, detail, completed)
            VALUES (?, ?, ?, ?, ?, 0)
        """, (assessment_id, user_id, r["title"], r["category"], r["detail"]))
        db.commit()
        rec_id = cursor.lastrowid
        stored_recs.append({
            "id": rec_id,
            "title": r["title"],
            "category": r["category"],
            "detail": r["detail"],
            "completed": False
        })
        
    return {
        "assessment_id": assessment_id,
        "assessment_date": today_str,
        "stress_level": req.stress_level,
        "stress_percent": stress_percent,
        "depression_risk": depression_risk,
        "anxiety_risk": anxiety_risk,
        "journal_summary": journal_analysis["journal_summary"],
        "journal_sentiment": journal_analysis["sentiment"],
        "recommendations": stored_recs
    }

@app.get("/api/assessment/latest")
def get_latest_assessment(user_id: int = 1, db: sqlite3.Connection = Depends(get_db)):
    cursor = db.cursor()
    cursor.execute("""
        SELECT * FROM assessments WHERE user_id = ? ORDER BY id DESC LIMIT 1
    """, (user_id,))
    row = cursor.fetchone()
    
    if not row:
        return {"has_assessment": False}
        
    assessment = dict(row)
    
    cursor.execute("""
        SELECT id, title, category, detail, completed FROM recommendations
        WHERE assessment_id = ? ORDER BY id ASC
    """, (assessment["id"],))
    recs = [dict(r) for r in cursor.fetchall()]
    for r in recs:
        r["completed"] = bool(r["completed"])
        
    return {
        "has_assessment": True,
        "assessment": assessment,
        "recommendations": recs
    }

@app.get("/api/dashboard")
def get_dashboard_data(user_id: int = 1, db: sqlite3.Connection = Depends(get_db)):
    cursor = db.cursor()
    
    # Fetch recent assessments up to 14
    cursor.execute("""
        SELECT * FROM assessments WHERE user_id = ? ORDER BY id ASC LIMIT 14
    """, (user_id,))
    rows = [dict(r) for r in cursor.fetchall()]
    
    # If empty, insert 5 default historical mock entries for demo experience
    if not rows:
        mock_dates = [(datetime.date.today() - datetime.timedelta(days=i)).isoformat() for i in range(4, -1, -1)]
        mock_data = [
            (user_id, mock_dates[0], 4, 40, "Low", "Low", 7.5, 5.0, 3, 2, 4, "Felt productive today", "Positive"),
            (user_id, mock_dates[1], 6, 60, "Low", "Medium", 6.0, 7.0, 2, 2, 3, "Busy with assignments", "Neutral"),
            (user_id, mock_dates[2], 7, 70, "Medium", "Medium", 5.5, 8.0, 2, 1, 2, "Exam deadline pressure", "Negative"),
            (user_id, mock_dates[3], 5, 50, "Low", "Low", 7.0, 6.0, 4, 2, 4, "Took a restorative evening walk", "Positive"),
            (user_id, mock_dates[4], 6, 63, "Low", "Medium", 6.5, 6.5, 3, 2, 3, "Feeling steady", "Neutral"),
        ]
        for md in mock_data:
            cursor.execute("""
                INSERT INTO assessments (
                    user_id, assessment_date, stress_level, stress_percent,
                    depression_risk, anxiety_risk, sleep_duration, study_hours,
                    physical_activity, appetite, social_interaction, journal_text, journal_sentiment
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, md)
            ass_id = cursor.lastrowid
            cursor.execute("""
                INSERT INTO recommendations (assessment_id, user_id, title, category, detail, completed)
                VALUES (?, ?, 'Take a 10-minute walk', 'activity', 'Take a mindful walk', 1),
                       (?, ?, 'Practice breathing exercises', 'stress', '5 mins box breathing', 1),
                       (?, ?, 'Sleep at least 7 hours', 'sleep', 'Consistent sleep schedule', 0),
                       (?, ?, 'Listen to calming music', 'general', 'Ambient audio relaxation', 1)
            """, (ass_id, user_id, ass_id, user_id, ass_id, user_id, ass_id, user_id))
        db.commit()
        
        cursor.execute("SELECT * FROM assessments WHERE user_id = ? ORDER BY id ASC LIMIT 14", (user_id,))
        rows = [dict(r) for r in cursor.fetchall()]
        
    latest = rows[-1] if rows else None
    
    # Fetch recommendations for latest assessment
    latest_recs = []
    if latest:
        cursor.execute("""
            SELECT id, title, category, detail, completed FROM recommendations
            WHERE assessment_id = ? ORDER BY id ASC
        """, (latest["id"],))
        latest_recs = [dict(r) for r in cursor.fetchall()]
        for r in latest_recs:
            r["completed"] = bool(r["completed"])
            
    # Trend stats
    avg_stress = round(sum(r["stress_level"] for r in rows) / len(rows), 1) if rows else 0
    avg_sleep = round(sum(r["sleep_duration"] for r in rows) / len(rows), 1) if rows else 0
    
    return {
        "history": rows,
        "latest": latest,
        "recommendations": latest_recs,
        "summary": {
            "total_assessments": len(rows),
            "avg_stress_level": avg_stress,
            "avg_sleep_hours": avg_sleep,
            "current_stress_percent": latest["stress_percent"] if latest else 0,
            "current_depression_risk": latest["depression_risk"] if latest else "Low",
            "current_anxiety_risk": latest["anxiety_risk"] if latest else "Low"
        }
    }

@app.post("/api/recommendation/toggle")
def toggle_recommendation(req: ToggleRecRequest, db: sqlite3.Connection = Depends(get_db)):
    cursor = db.cursor()
    cursor.execute("""
        UPDATE recommendations SET completed = ? WHERE id = ?
    """, (1 if req.completed else 0, req.rec_id))
    db.commit()
    return {"success": True, "rec_id": req.rec_id, "completed": req.completed}

@app.get("/api/dataset/info")
def get_dataset_info():
    dataset_path = os.path.join(os.path.dirname(__file__), "..", "dataset", "student_depression.csv")
    if not os.path.exists(dataset_path):
        raise HTTPException(status_code=404, detail="Dataset file not found")
        
    df = pd.read_csv(dataset_path)
    
    # Feature importances if model is loaded
    feature_importances = []
    if ml_artifacts and 'model_dep' in ml_artifacts:
        importances = ml_artifacts['model_dep'].feature_importances_
        feature_names = ml_artifacts.get('feature_cols', FEATURE_NAMES)
        for name, imp in zip(feature_names, importances):
            feature_importances.append({
                "feature": name,
                "importance": round(float(imp) * 100, 2)
            })
        feature_importances = sorted(feature_importances, key=lambda x: x["importance"], reverse=True)
    
    sample_records = df.head(30).to_dict(orient="records")
    
    return {
        "total_rows": len(df),
        "total_columns": len(df.columns),
        "columns": list(df.columns),
        "ml_info": {
            "model_type": "RandomForestClassifier",
            "n_estimators": 100,
            "max_depth": 8,
            "depression_accuracy": "93.59%",
            "anxiety_accuracy": "93.00%",
            "features_count": 10,
            "feature_importances": feature_importances
        },
        "column_descriptions": [
            {"name": "gender", "type": "Categorical", "desc": "0: Female, 1: Male"},
            {"name": "age", "type": "Numeric", "desc": "Student age in years (18–26+)"},
            {"name": "academic_pressure", "type": "Numeric (1–5)", "desc": "Perceived academic workload stress"},
            {"name": "study_hours", "type": "Numeric", "desc": "Daily study hours (0–16)"},
            {"name": "sleep_duration", "type": "Numeric", "desc": "Daily sleep duration in hours (3–10)"},
            {"name": "stress_level", "type": "Numeric (1–10)", "desc": "Self-reported daily stress level"},
            {"name": "physical_activity", "type": "Numeric (1–5)", "desc": "Daily physical activity & exercise rating"},
            {"name": "appetite", "type": "Numeric (1–3)", "desc": "1: Low/Poor, 2: Moderate, 3: Healthy"},
            {"name": "social_interaction", "type": "Numeric (1–5)", "desc": "Social interaction & support rating"},
            {"name": "financial_stress", "type": "Numeric (1–5)", "desc": "Perceived financial stress rating"},
            {"name": "depression_risk", "type": "Target (0–2)", "desc": "0: Low, 1: Medium, 2: High"},
            {"name": "anxiety_risk", "type": "Target (0–2)", "desc": "0: Low, 1: Medium, 2: High"}
        ],
        "samples": sample_records
    }

