import joblib
from features import extract_features
import os

LABELS = {
    0: "Clear Understanding",
    1: "Confusion",
    2: "Fatigue",
    3: "Guessing",
    4: "Overconfidence"
}

rf_model = None
xgb_model = None

def load_models():
    global rf_model, xgb_model
    if os.path.exists('models/cognitive_state_rf.pkl'):
        rf_model = joblib.load('models/cognitive_state_rf.pkl')
    if os.path.exists('models/cognitive_state_xgb.pkl'):
        xgb_model = joblib.load('models/cognitive_state_xgb.pkl')

def predict_cognitive_state(snapshot: dict, model_type: str = 'rf') -> dict:
    if rf_model is None and xgb_model is None:
        load_models()
        
    model = xgb_model if model_type == 'xgb' else rf_model
    
    if model is None:
        raise Exception("Model not found")
        
    X = extract_features(snapshot)
    
    probabilities = model.predict_proba(X)[0]
    state_id = int(model.predict(X)[0])
    
    prob_dict = {
        LABELS[i]: float(prob) for i, prob in enumerate(probabilities)
    }
    
    return {
        "state": LABELS[state_id],
        "state_id": state_id,
        "confidence": float(probabilities[state_id]),
        "probabilities": prob_dict
    }
