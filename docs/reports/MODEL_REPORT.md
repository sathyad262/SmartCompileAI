# SmartCompile AI Model Training Report

## Dataset Overview
- **Total Dataset Size:** 210 samples
- **Training Set Size:** 168 samples (80%)
- **Testing Set Size:** 42 samples (20%)

## Model Comparison

| Model | MAE | RMSE | R² Score |
|-------|-----|------|----------|
| Linear Regression | 0.0043 | 0.0054 | -0.0608 |
| Random Forest | 0.0043 | 0.0054 | -0.0419 |
| XGBoost | 0.0045 | 0.0057 | -0.1835 |

## Selected Best Model: **Random Forest**
The Random Forest model was automatically selected based on achieving the highest R² score (-0.0419).

### Best Model Performance
- **MAE:** 0.0043 seconds
- **RMSE:** 0.0054 seconds
- **R² Score:** -0.0419

## Artifacts Generated
- Best Model saved at: `backend/models/compile_model.pkl`
- Feature Scaler saved at: `backend/models/scaler.pkl`
- Charts available in: `reports/charts/`
