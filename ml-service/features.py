import numpy as np

# Feature bounds based on generator
RANGES = {
    'typingSpeed': (0.0, 8.0),
    'pauseDuration': (0.0, 8000.0),
    'backspaceRate': (0.0, 1.0),
    'correctionBursts': (0.0, 10.0),
    'responseTimeMs': (2000.0, 30000.0),
    'confidenceRating': (1.0, 5.0),
    'isCorrect': (0.0, 1.0),
    'consecutiveWrong': (0.0, 5.0),
    'sessionElapsedMin': (0.0, 60.0)
}

def normalize(val, min_val, max_val):
    if val < min_val: return 0.0
    if val > max_val: return 1.0
    if max_val == min_val: return 0.0
    return (val - min_val) / (max_val - min_val)

def extract_features(snapshot: dict) -> np.ndarray:
    """
    Expects snapshot with keys:
    typingSpeed, pauseDuration, backspaceCount, correctionBursts, 
    responseTimeMs, confidenceRating, isCorrect, consecutiveWrong, sessionElapsedMin
    
    backspaceRate is derived from backspaceCount / (typingSpeed * 5) roughly,
    but we can just use backspaceRate directly if frontend sends it, or approximate.
    Let's calculate backspaceRate if not present: backspaces per keystroke.
    Total chars in 5s = typingSpeed * 5
    """
    typing_speed = snapshot.get('typingSpeed', 0.0)
    
    backspace_rate = snapshot.get('backspaceRate', 0.0)
    if 'backspaceRate' not in snapshot and 'backspaceCount' in snapshot:
        chars = typing_speed * 5.0
        if chars > 0:
            backspace_rate = min(1.0, snapshot['backspaceCount'] / (chars + snapshot['backspaceCount']))
        else:
            backspace_rate = 0.0

    features = [
        normalize(typing_speed, *RANGES['typingSpeed']),
        normalize(snapshot.get('pauseDuration', 0.0), *RANGES['pauseDuration']),
        normalize(backspace_rate, *RANGES['backspaceRate']),
        normalize(snapshot.get('correctionBursts', 0), *RANGES['correctionBursts']),
        normalize(snapshot.get('responseTimeMs', 5000.0), *RANGES['responseTimeMs']),
        normalize(snapshot.get('confidenceRating', 3), *RANGES['confidenceRating']),
        normalize(1.0 if snapshot.get('isCorrect') else 0.0, *RANGES['isCorrect']),
        normalize(snapshot.get('consecutiveWrong', 0), *RANGES['consecutiveWrong']),
        normalize(snapshot.get('sessionElapsedMin', 0.0), *RANGES['sessionElapsedMin'])
    ]
    
    return np.array(features).reshape(1, -1)
