import os
import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report

def train_models():
    dataset_path = os.path.join(os.path.dirname(__file__), '..', 'dataset', 'student_depression.csv')
    if not os.path.exists(dataset_path):
        raise FileNotFoundError(f"Dataset not found at {dataset_path}")
        
    df = pd.read_csv(dataset_path)
    print(f"Loaded dataset with {len(df)} rows.")
    
    feature_cols = [
        'gender', 'age', 'academic_pressure', 'study_hours',
        'sleep_duration', 'stress_level', 'physical_activity',
        'appetite', 'social_interaction', 'financial_stress'
    ]
    
    X = df[feature_cols]
    y_dep = df['depression_risk']
    y_anx = df['anxiety_risk']
    
    # Train test split
    X_train, X_test, y_dep_train, y_dep_test, y_anx_train, y_anx_test = train_test_split(
        X, y_dep, y_anx, test_size=0.2, random_state=42
    )
    
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Model 1: Depression Risk Classifier
    model_dep = RandomForestClassifier(n_estimators=100, max_depth=8, random_state=42)
    model_dep.fit(X_train_scaled, y_dep_train)
    dep_acc = accuracy_score(y_dep_test, model_dep.predict(X_test_scaled))
    
    # Model 2: Anxiety Risk Classifier
    model_anx = RandomForestClassifier(n_estimators=100, max_depth=8, random_state=42)
    model_anx.fit(X_train_scaled, y_anx_train)
    anx_acc = accuracy_score(y_anx_test, model_anx.predict(X_test_scaled))
    
    print(f"Depression Risk RandomForest Accuracy: {dep_acc * 100:.2f}%")
    print(f"Anxiety Risk RandomForest Accuracy:    {anx_acc * 100:.2f}%")
    
    # Save artifacts
    artifacts = {
        'model_dep': model_dep,
        'model_anx': model_anx,
        'feature_cols': feature_cols,
        'label_map': {0: 'Low', 1: 'Medium', 2: 'High'}
    }
    
    model_path = os.path.join(os.path.dirname(__file__), 'model.pkl')
    scaler_path = os.path.join(os.path.dirname(__file__), 'scaler.pkl')
    
    joblib.dump(artifacts, model_path)
    joblib.dump(scaler, scaler_path)
    print(f"Saved models to {model_path} and scaler to {scaler_path}")

if __name__ == '__main__':
    train_models()
