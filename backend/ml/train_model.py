import os
import pandas as pd
import numpy as np
import joblib
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score, mean_absolute_percentage_error
from sklearn.model_selection import KFold, cross_val_score
from xgboost import XGBRegressor

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(os.path.dirname(BASE_DIR))
DATASET_PATH = os.path.join(PROJECT_ROOT, 'dataset', 'compile_dataset.csv')
MODELS_DIR = os.path.join(BASE_DIR, 'models')
CHARTS_DIR = os.path.join(PROJECT_ROOT, 'docs', 'reports', 'charts')
REPORT_PATH = os.path.join(PROJECT_ROOT, 'docs', 'reports', 'MODEL_REPORT.md')

os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(CHARTS_DIR, exist_ok=True)

def train_and_evaluate():
    print(f"Loading dataset from {DATASET_PATH}...")
    if not os.path.exists(DATASET_PATH):
        raise FileNotFoundError(f"Dataset not found at {DATASET_PATH}")
        
    df = pd.read_csv(DATASET_PATH)
    
    features = [
        'instruction_count', 'function_count', 'branch_count', 
        'comparison_count', 'loop_count', 'call_count', 'basic_block_count'
    ]
    target = 'compile_time'
    
    X = df[features]
    y = df[target]
    
    # 80/20 Split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Scaling
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Models
    models = {
        'Linear Regression': LinearRegression(),
        'Random Forest': RandomForestRegressor(n_estimators=100, random_state=42),
        'XGBoost': XGBRegressor(n_estimators=100, random_state=42, objective='reg:squarederror')
    }
    
    results = []
    best_r2 = -float('inf')
    best_model_name = ""
    best_model = None
    
    for name, model in models.items():
        # Cross Validation (5 folds)
        kf = KFold(n_splits=5, shuffle=True, random_state=42)
        cv_scores = cross_val_score(model, X_train_scaled, y_train, cv=kf, scoring='r2')
        print(f"CV R2 Scores: {cv_scores} | Mean CV R2: {np.mean(cv_scores):.4f}")

        # Train
        model.fit(X_train_scaled, y_train)
        
        # Predict
        preds = model.predict(X_test_scaled)
        
        # Metrics
        mae = mean_absolute_error(y_test, preds)
        rmse = np.sqrt(mean_squared_error(y_test, preds))
        r2 = r2_score(y_test, preds)
        mape = mean_absolute_percentage_error(y_test, preds)
        
        results.append({
            'Model': name,
            'MAE': mae,
            'RMSE': rmse,
            'R2': r2,
            'MAPE': mape,
            'CV_Mean': np.mean(cv_scores),
            'CV_Std': np.std(cv_scores),
            'Instance': model
        })
        
        print(f"--- {name} ---")
        print(f"MAE:  {mae:.4f}")
        print(f"RMSE: {rmse:.4f}")
        print(f"R2:   {r2:.4f}")
        print(f"MAPE: {mape:.4f}\n")
        
        if r2 > best_r2:
            best_r2 = r2
            best_model_name = name
            best_model = model

    print(f"Best Model: {best_model_name} (R2: {best_r2:.4f})")
    
    # Save the best model and scaler
    model_path = os.path.join(MODELS_DIR, 'compile_model.pkl')
    scaler_path = os.path.join(MODELS_DIR, 'scaler.pkl')
    joblib.dump(best_model, model_path)
    joblib.dump(scaler, scaler_path)
    
    # Save all models for the comparator
    for name, model in models.items():
        clean_name = name.lower().replace(" ", "_")
        joblib.dump(model, os.path.join(MODELS_DIR, f"{clean_name}_model.pkl"))
        
    # Save model metrics to JSON
    import json
    metrics_data = []
    for r in results:
        performance_score = max(0, r['R2'] * 100)
        metrics_data.append({
            "model_name": r['Model'],
            "mae": round(r['MAE'], 4),
            "rmse": round(r['RMSE'], 4),
            "r2": round(r['R2'], 4),
            "cv_mean": round(r['CV_Mean'], 4),
            "cv_std": round(r['CV_Std'], 4),
            "performance_score": round(performance_score, 2)
        })
        
    metrics_path = os.path.join(MODELS_DIR, 'model_metrics.json')
    with open(metrics_path, 'w') as f:
        json.dump(metrics_data, f, indent=4)
        
    print(f"Saved best model to {model_path}")
    print(f"Saved scaler to {scaler_path}")
    print(f"Saved all models and metrics to {MODELS_DIR}")
    
    generate_charts(results, best_model, features, best_model_name)
    generate_report(df, X_train, X_test, results, best_model_name)

def generate_charts(results, best_model, feature_names, best_model_name):
    print("Generating charts...")
    # Model Comparison Chart
    models = [r['Model'] for r in results]
    r2_scores = [r['R2'] for r in results]
    
    plt.figure(figsize=(10, 6))
    sns.barplot(x=models, y=r2_scores, palette='viridis')
    plt.title('Model Comparison by R² Score')
    plt.ylabel('R² Score')
    plt.ylim(0, 1.0)
    plt.savefig(os.path.join(CHARTS_DIR, 'model_comparison.png'))
    plt.close()
    
    # Feature Importance Chart (if applicable)
    if hasattr(best_model, 'feature_importances_'):
        importances = best_model.feature_importances_
        indices = np.argsort(importances)[::-1]
        sorted_features = [feature_names[i] for i in indices]
        sorted_importances = importances[indices]
        
        plt.figure(figsize=(10, 6))
        sns.barplot(x=sorted_importances, y=sorted_features, palette='mako')
        plt.title(f'Feature Importance ({best_model_name})')
        plt.xlabel('Relative Importance')
        plt.tight_layout()
        plt.savefig(os.path.join(CHARTS_DIR, 'feature_importance.png'))
        plt.close()

def generate_report(df, X_train, X_test, results, best_model_name):
    best_metrics = next(r for r in results if r['Model'] == best_model_name)
    
    report = f"""# SmartCompile AI Model Training Report

## Dataset Overview
- **Total Dataset Size:** {len(df)} samples
- **Training Set Size:** {len(X_train)} samples (80%)
- **Testing Set Size:** {len(X_test)} samples (20%)

## Model Comparison

| Model | MAE | RMSE | R² Score |
|-------|-----|------|----------|
"""
    for r in results:
        report += f"| {r['Model']} | {r['MAE']:.4f} | {r['RMSE']:.4f} | {r['R2']:.4f} |\n"
        
    report += f"""
## Selected Best Model: **{best_model_name}**
The {best_model_name} model was automatically selected based on achieving the highest R² score ({best_metrics['R2']:.4f}).

### Best Model Performance
- **MAE:** {best_metrics['MAE']:.4f} seconds
- **RMSE:** {best_metrics['RMSE']:.4f} seconds
- **R² Score:** {best_metrics['R2']:.4f}

## Artifacts Generated
- Best Model saved at: `backend/models/compile_model.pkl`
- Feature Scaler saved at: `backend/models/scaler.pkl`
- Charts available in: `reports/charts/`
"""
    with open(REPORT_PATH, 'w') as f:
        f.write(report)
    print(f"Generated report at {REPORT_PATH}")

if __name__ == '__main__':
    train_and_evaluate()
