import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from sklearn.metrics import classification_report
import joblib
import os
from features import normalize, RANGES

def prepare_data(df):
    X = []
    y = df['label'].values
    
    for _, row in df.iterrows():
        features = [
            normalize(row['typing_speed'], *RANGES['typingSpeed']),
            normalize(row['pause_duration_ms'], *RANGES['pauseDuration']),
            normalize(row['backspace_rate'], *RANGES['backspaceRate']),
            normalize(row['correction_bursts'], *RANGES['correctionBursts']),
            normalize(row['response_time_ms'], *RANGES['responseTimeMs']),
            normalize(row['confidence_rating'], *RANGES['confidenceRating']),
            normalize(row['is_correct'], *RANGES['isCorrect']),
            normalize(row['consecutive_wrong'], *RANGES['consecutiveWrong']),
            normalize(row['session_elapsed_min'], *RANGES['sessionElapsedMin'])
        ]
        X.append(features)
        
    return np.array(X), y

def train_models():
    df = pd.read_csv('data/training_data.csv')
    X, y = prepare_data(df)
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    feature_names = list(RANGES.keys())
    
    print("Training Random Forest...")
    rf = RandomForestClassifier(n_estimators=200, max_depth=8, random_state=42)
    rf.fit(X_train, y_train)
    rf_preds = rf.predict(X_test)
    print("Random Forest Report:")
    print(classification_report(y_test, rf_preds))
    
    print("RF Feature Importances:")
    rf_importances = sorted(zip(feature_names, rf.feature_importances_), key=lambda x: x[1], reverse=True)
    for name, imp in rf_importances:
        print(f"{name}: {imp:.4f}")
        
    print("\nTraining XGBoost...")
    xgb = XGBClassifier(n_estimators=150, max_depth=6, learning_rate=0.1, random_state=42)
    xgb.fit(X_train, y_train)
    xgb_preds = xgb.predict(X_test)
    print("XGBoost Report:")
    print(classification_report(y_test, xgb_preds))
    
    print("XGB Feature Importances:")
    xgb_importances = sorted(zip(feature_names, xgb.feature_importances_), key=lambda x: x[1], reverse=True)
    for name, imp in xgb_importances:
        print(f"{name}: {imp:.4f}")
        
    os.makedirs('models', exist_ok=True)
    joblib.dump(rf, 'models/cognitive_state_rf.pkl')
    joblib.dump(xgb, 'models/cognitive_state_xgb.pkl')
    print("\nModels saved successfully in models/")

if __name__ == '__main__':
    train_models()
