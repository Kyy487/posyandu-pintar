import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
import pickle
import os

def generate_synthetic_data(num_samples=1000):
    np.random.seed(42)
    
    # 0: L, 1: P, 2: N/A (for pregnant mothers)
    genders = np.random.choice([0, 1, 2], size=num_samples)
    ages = np.random.randint(0, 61, size=num_samples) # 0 to 60 months
    
    # Z-scores typically range from -4 to +4
    z_scores = np.random.normal(0, 1.2, size=num_samples)
    
    # Weight velocity: weight gain in kg/month (typically +0.1 to +0.8 kg/month, negative if weight loss)
    weight_velocity = np.random.normal(0.2, 0.3, size=num_samples)
    
    # Height velocity: height gain in cm/month (typically +0.5 to +2.0 cm/month)
    height_velocity = np.random.normal(1.0, 0.5, size=num_samples)
    height_velocity = np.clip(height_velocity, 0, 4)
    
    risk_labels = []
    for i in range(num_samples):
        gender = genders[i]
        age = ages[i]
        z = z_scores[i]
        w_vel = weight_velocity[i]
        h_vel = height_velocity[i]
        
        # Expert logic to label the training cases
        if gender == 2: # Pregnant Mother (Bumil)
            # For bumil, Z-score represents Hb or LILA risk
            if z < -1.5:
                label = 4 # "Risiko KEK / Anemia"
            else:
                label = 0 # "Sehat / Normal"
        else: # Balita
            if z < -3.0 or w_vel < -0.3:
                label = 1 # "Risiko Tinggi Gizi Buruk / Wasting"
            elif z < -2.0 or w_vel <= 0.0:
                label = 2 # "Risiko Weight Faltering / Kurang Energi"
            elif h_vel < 0.2 and z < -1.5:
                label = 3 # "Risiko Stunting / Pendek"
            elif z > 2.0:
                label = 5 # "Kelebihan Berat Badan"
            else:
                label = 0 # "Optimal / Sehat"
                
        risk_labels.append(label)
        
    df = pd.DataFrame({
        'gender': genders,
        'age': ages,
        'z_score': z_scores,
        'weight_velocity': weight_velocity,
        'height_velocity': height_velocity,
        'risk_label': risk_labels
    })
    
    return df

def train_model():
    print("Generating synthetic dataset of growth trajectories...")
    df = generate_synthetic_data(1200)
    
    X = df[['gender', 'age', 'z_score', 'weight_velocity', 'height_velocity']]
    y = df['risk_label']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    model = DecisionTreeClassifier(max_depth=5, random_state=42)
    model.fit(X_train, y_train)
    
    accuracy = model.score(X_test, y_test)
    print(f"Model trained successfully. Test Accuracy: {accuracy * 100:.2f}%")
    
    # Save model and columns
    ai_dir = "d:/laragon/www/posyandu/posyandu-ai"
    os.makedirs(ai_dir, exist_ok=True)
    
    model_path = os.path.join(ai_dir, "growth_classifier.pkl")
    with open(model_path, 'wb') as f:
        pickle.dump(model, f)
        
    # Save training dataset to CSV for reference
    df.to_csv(os.path.join(ai_dir, "trajectory_training_data.csv"), index=False)
    print(f"Model saved to {model_path}")
    print(f"Training dataset saved to {os.path.join(ai_dir, 'trajectory_training_data.csv')}")

if __name__ == '__main__':
    train_model()
