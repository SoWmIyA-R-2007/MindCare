# MindCare AI - Student Mental Health & Assessment Platform 🧠⚡

> An intelligent, full-stack AI prototype designed for daily student mental health assessment, machine learning stress & risk classification, personalized wellness recommendations, and interactive trend analytics.

---

## 📐 Prototype Architecture

```text
                                User
                                 │
                   React (Vite) + Tailwind CSS UI
                                 │
        ┌────────────────────────┴────────────────────────┐
        │                                                 │
 Daily Mental Health Assessment                     Dataset & AI Info /
        │                                            Dashboard Analytics
        └────────────────────────┬────────────────────────┘
                                 │
                         FastAPI Backend API
                                 │
                   Data Preprocessing & Sentiment
                                 │
             Trained ML Classification Model (RandomForest)
                                 │
                 Predict Mental Health Risk & Stress %
                                 │
                     Recommendation Engine
                                 │
                         SQLite Database (users.db)
                                 │
                 User Dashboard & AI Result Page
```

---

## ✨ Key Features

1. **User Authentication & Instant Guest Access**:
   - Secure Login/Signup with SQLite user storage.
   - **Instant Demo Guest Mode**: 1-click access for instant hackathon or evaluation testing.

2. **Daily Assessment Questionnaire**:
   - Self-reported stress level (1–10 interactive range slider).
   - Sleep duration (hours), Study/work hours, Physical activity level (1–5), Appetite condition, Social interaction rating, and Academic pressure rating.
   - **Optional Journal Entry**: Powered by lightweight emotion & sentiment analysis (extracting keywords like *stressed*, *hopeful*, *anxious*, *calm*).

3. **Machine Learning Risk Prediction**:
   - **RandomForestClassifier** trained on 1,713 student mental health survey records.
   - Predicts **Stress Level %** (e.g. Moderate 63% / High 70%), **Depression Risk** (Low / Medium / High), and **Anxiety Risk** (Low / Medium / High).
   - Achieves **93.59% Depression Risk Accuracy** and **93.00% Anxiety Risk Accuracy**.

4. **Actionable Recommendations Checklist**:
   - Tailored checklist generated based on ML output and specific assessment responses (e.g. *Take a 10-minute walk*, *Practice breathing exercises*, *Sleep at least 7 hours*).
   - Real-time interactive completion toggles saved to database.

5. **Analytics Dashboard**:
   - Interactive **Chart.js** stress trend line graph over time.
   - Sleep duration history bar chart.
   - Historical prediction records log table.

6. **Live Dataset & AI Info Explorer Page**:
   - **Dataset Metadata**: Exposes dataset shape, feature column dictionary, and top 30 sample rows from `student_depression.csv`.
   - **AI Architecture**: Displays model hyperparameters, accuracy metrics, and RandomForest feature importance rankings.

---

## 🛠️ Recommended Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, Chart.js, `react-chartjs-2`, `lucide-react`.
- **Backend**: Python 3.14, FastAPI, Uvicorn, Pydantic.
- **Machine Learning**: Scikit-Learn (`RandomForestClassifier`), Pandas, NumPy, Joblib.
- **Database**: SQLite (`mindcare.db`).

---

## 🤖 Machine Learning Workflow

```text
Survey & Student Dataset (Survey-Survey.csv & student_depression.csv)
                              │
                    Data Preprocessing & Encoding
                              │
                    Train/Test Split (80 / 20)
                              │
                    RandomForestClassifier Fit
                              │
                   Export Model & Scaler (.pkl)
                              │
                 FastAPI Backend Loads Model Cache
                              │
                 User Submits Assessment Inputs
                              │
                StandardScaler Transformation & Predict
                              │
               Display Mental Health Status & Recommendations
```

### Model Performance Metrics
- **Dataset Size**: 1,713 sample rows derived from student DASS stress survey data.
- **Depression Risk Accuracy**: `93.59%`
- **Anxiety Risk Accuracy**: `93.00%`

### Feature Importance Rankings
1. `stress_level` (~32%)
2. `sleep_duration` (~24%)
3. `academic_pressure` (~15%)
4. `financial_stress` (~11%)
5. `study_hours`, `physical_activity`, `social_interaction`, `appetite`, `age`, `gender` (~18%)

---

## 📂 Project Folder Structure

```text
MindCare/
├── backend/
│   ├── app.py                 # FastAPI server (Auth, Assessment ML API, Dashboard, Dataset Info)
│   ├── train.py               # ML training script using RandomForestClassifier
│   ├── preprocess.py          # Feature transformation, sentiment analysis, recommendation rules
│   ├── model.pkl              # Saved trained RandomForest model pipeline
│   ├── scaler.pkl             # Fitted StandardScaler object
│   └── mindcare.db            # SQLite database (Users, Assessments, Recommendations)
├── dataset/
│   └── student_depression.csv # Training dataset (1,713 student records)
├── frontend/
│   ├── index.html             # Entry HTML
│   ├── package.json           # React 19, Vite 6, Chart.js, Lucide Icons dependencies
│   ├── vite.config.js         # Vite configuration with API proxy to FastAPI
│   └── src/
│       ├── main.jsx           # Vite entry point
│       ├── App.jsx            # Router and persistent state management
│       ├── index.css          # Dark glassmorphic design system & custom CSS
│       ├── components/
│       │   ├── Navbar.jsx     # Navigation bar with user badge & Dataset Info tab
│       │   └── Footer.jsx     # Footer component
│       └── pages/
│           ├── Home.jsx       # 1. Home Page (Hero overview & interactive result preview)
│           ├── Auth.jsx       # 2. Login / Signup (with 1-click Demo Guest access)
│           ├── Assessment.jsx # 3. Daily Assessment Questionnaire form
│           ├── Result.jsx     # 4. AI Result Display & Actionable Recommendations
│           ├── Dashboard.jsx  # 5. User Mood Dashboard & Chart.js Stress Trends
│           └── DatasetInfo.jsx# 6. Live Dataset Explorer & AI Details Page
├── Survey-Survey.csv          # Original student survey dataset
├── mental-health-survey.ipynb # Exploratory notebook
└── student-depression-dataset.ipynb # Notebook workflow
```

---

## 🔌 API Endpoints Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check and ML model loaded status |
| `POST` | `/api/auth/signup` | Register new student account |
| `POST` | `/api/auth/login` | Authenticate existing user |
| `POST` | `/api/auth/guest` | Instant 1-click Demo Guest access |
| `POST` | `/api/assessment` | Submit daily assessment; runs ML model & returns AI result |
| `GET` | `/api/assessment/latest` | Get user's latest assessment & prediction output |
| `GET` | `/api/dashboard` | Returns historical stress data, charts, and summary KPIs |
| `POST` | `/api/recommendation/toggle` | Toggle completion status of daily recommendation task |
| `GET` | `/api/dataset/info` | Exposes live dataset metadata, sample rows, and ML feature importances |

---

## ⚡ How to Run Locally

### 🚀 Option 1: One-Click Python Launcher (Recommended)
You can launch both the **FastAPI Backend** and **React Vite Frontend** simultaneously with automatic browser opening using a single command:

```bash
python run_app.py
```
This script will:
1. Verify and train the ML model if `backend/model.pkl` is missing.
2. Start the FastAPI backend server at `http://127.0.0.1:8000`.
3. Start the React Vite frontend server at `http://localhost:3000`.
4. Automatically open your browser to `http://localhost:3000`.
5. Gracefully shut down both processes when you press `Ctrl+C`.

---

### 🛠️ Option 2: Manual Terminal Execution

#### 1. Start Backend (FastAPI)
```bash
cd backend
python -m uvicorn app:app --host 127.0.0.1 --port 8000
```
FastAPI server runs at `http://localhost:8000`.

#### 2. Start Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open **`http://localhost:3000`** in your browser.


---

## 🛡️ License & Disclaimer

MindCare AI is an educational working prototype designed for hackathons, research demonstrations, and personal stress tracking. It is not a clinical medical diagnostic tool. For acute psychological distress, please contact professional mental health services.
