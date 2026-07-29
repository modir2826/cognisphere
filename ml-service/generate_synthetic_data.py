import pandas as pd
import numpy as np
import os

# Labels
# 0 = Clear Understanding
# 1 = Confusion
# 2 = Fatigue
# 3 = Guessing
# 4 = Overconfidence

def generate_data(num_samples=2000):
    np.random.seed(42)
    data = []
    
    for _ in range(num_samples):
        state = np.random.choice([0, 1, 2, 3, 4], p=[0.3, 0.2, 0.2, 0.15, 0.15])
        
        if state == 0: # Clear Understanding
            typing_speed = np.random.uniform(4.0, 8.0)
            pause_duration_ms = np.random.uniform(0, 1000)
            backspace_rate = np.random.uniform(0.0, 0.2)
            correction_bursts = np.random.randint(0, 2)
            response_time_ms = np.random.uniform(3000, 15000)
            confidence_rating = np.random.choice([4, 5])
            is_correct = 1
            consecutive_wrong = 0
            session_elapsed_min = np.random.uniform(0, 60)
            
        elif state == 1: # Confusion
            typing_speed = np.random.uniform(0.0, 2.0)
            pause_duration_ms = np.random.uniform(3000, 8000)
            backspace_rate = np.random.uniform(0.5, 1.0)
            correction_bursts = np.random.randint(4, 10)
            response_time_ms = np.random.uniform(15000, 30000)
            confidence_rating = np.random.choice([1, 2, 3])
            is_correct = 0
            consecutive_wrong = np.random.randint(1, 6)
            session_elapsed_min = np.random.uniform(0, 60)
            
        elif state == 2: # Fatigue
            typing_speed = np.random.uniform(2.0, 4.0)
            pause_duration_ms = np.random.uniform(1000, 5000)
            backspace_rate = np.random.uniform(0.2, 0.6)
            correction_bursts = np.random.randint(1, 5)
            response_time_ms = np.random.uniform(10000, 25000)
            confidence_rating = np.random.choice([2, 3, 4])
            is_correct = np.random.choice([0, 1])
            consecutive_wrong = np.random.randint(0, 3)
            session_elapsed_min = np.random.uniform(30, 60)
            
        elif state == 3: # Guessing
            typing_speed = np.random.uniform(0.0, 3.0)
            pause_duration_ms = np.random.uniform(0, 2000)
            backspace_rate = np.random.uniform(0.0, 0.2)
            correction_bursts = np.random.randint(0, 2)
            response_time_ms = np.random.uniform(2000, 3000)
            confidence_rating = np.random.choice([1, 2, 3])
            is_correct = np.random.choice([0, 1])
            consecutive_wrong = np.random.randint(0, 4)
            session_elapsed_min = np.random.uniform(0, 60)
            
        elif state == 4: # Overconfidence
            typing_speed = np.random.uniform(4.0, 8.0)
            pause_duration_ms = np.random.uniform(0, 1500)
            backspace_rate = np.random.uniform(0.0, 0.2)
            correction_bursts = np.random.randint(0, 2)
            response_time_ms = np.random.uniform(2000, 10000)
            confidence_rating = np.random.choice([4, 5])
            is_correct = 0
            consecutive_wrong = np.random.randint(0, 3)
            session_elapsed_min = np.random.uniform(0, 60)
            
        # Add gaussian noise
        typing_speed = max(0.0, min(8.0, typing_speed + np.random.normal(0, 0.5)))
        pause_duration_ms = max(0.0, min(8000.0, pause_duration_ms + np.random.normal(0, 200)))
        backspace_rate = max(0.0, min(1.0, backspace_rate + np.random.normal(0, 0.05)))
        response_time_ms = max(2000.0, min(30000.0, response_time_ms + np.random.normal(0, 500)))
        
        data.append({
            'typing_speed': typing_speed,
            'pause_duration_ms': pause_duration_ms,
            'backspace_rate': backspace_rate,
            'correction_bursts': correction_bursts,
            'response_time_ms': response_time_ms,
            'confidence_rating': confidence_rating,
            'is_correct': is_correct,
            'consecutive_wrong': consecutive_wrong,
            'session_elapsed_min': session_elapsed_min,
            'label': state
        })
        
    df = pd.DataFrame(data)
    os.makedirs('data', exist_ok=True)
    df.to_csv('data/training_data.csv', index=False)
    print("Generated 2000 rows of synthetic data at data/training_data.csv")

if __name__ == '__main__':
    generate_data()
