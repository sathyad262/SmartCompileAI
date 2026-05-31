const fs = require('fs');
let content = fs.readFileSync('backend/train_model.py', 'utf8');

// Replace imports to add KFold
content = content.replace('from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score', 'from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score, mean_absolute_percentage_error\nfrom sklearn.model_selection import KFold, cross_val_score');

// Add KFold logic before Models evaluation
const modelEvalStr = `        # Train
        model.fit(X_train_scaled, y_train)
        
        # Predict
        preds = model.predict(X_test_scaled)
        
        # Metrics
        mae = mean_absolute_error(y_test, preds)
        rmse = np.sqrt(mean_squared_error(y_test, preds))
        r2 = r2_score(y_test, preds)`;

const newEvalStr = `        # Cross Validation (5 folds)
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
        mape = mean_absolute_percentage_error(y_test, preds)`;

content = content.replace(modelEvalStr, newEvalStr);

// Add MAPE to results dict
const resultStr = `'R2': r2,
            'Instance': model`;
const newResultStr = `'R2': r2,
            'MAPE': mape,
            'Instance': model`;
content = content.replace(resultStr, newResultStr);

// Add MAPE to print
const printStr = `print(f"RMSE: {rmse:.4f}")
        print(f"R2:   {r2:.4f}\\n")`;
const newPrintStr = `print(f"RMSE: {rmse:.4f}")
        print(f"R2:   {r2:.4f}")
        print(f"MAPE: {mape:.4f}\\n")`;
content = content.replace(printStr, newPrintStr);

// Add MAPE to metrics JSON
const jsonStr = `"r2": round(r['R2'], 4),
            "accuracy": round(acc, 2)`;
const newJsonStr = `"r2": round(r['R2'], 4),
            "mape": round(r['MAPE'], 4),
            "accuracy": round(acc, 2)`;
content = content.replace(jsonStr, newJsonStr);

fs.writeFileSync('backend/train_model.py', content);
