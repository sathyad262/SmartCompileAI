import pandas as pd
import os
import json
import numpy as np

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(os.path.dirname(BASE_DIR))
DATASET_PATH = os.path.join(PROJECT_ROOT, 'dataset', 'compile_dataset.csv')

def audit():
    print(f"Auditing Dataset: {DATASET_PATH}")
    df = pd.read_csv(DATASET_PATH)
    
    total_rows = len(df)
    missing_values = df.isnull().sum().sum()
    duplicates = df.duplicated().sum()
    negative_times = (df['compile_time'] < 0).sum()
    
    print(f"Total Rows: {total_rows}")
    print(f"Missing Values: {missing_values}")
    print(f"Duplicate Rows: {duplicates}")
    print(f"Negative Compile Times: {negative_times}")
    
    # Check outlier bounds for compile_time
    q1 = df['compile_time'].quantile(0.25)
    q3 = df['compile_time'].quantile(0.75)
    iqr = q3 - q1
    upper_bound = q3 + 1.5 * iqr
    outliers = (df['compile_time'] > upper_bound).sum()
    print(f"Statistical Outliers (Compile Time): {outliers}")
    
    # Phase 2: Feature Order Validation
    # Just asserting the expected columns are present
    expected_features = [
        'instruction_count', 'function_count', 'branch_count', 
        'comparison_count', 'loop_count', 'call_count', 'basic_block_count'
    ]
    actual_cols = df.columns.tolist()
    missing_cols = [c for c in expected_features if c not in actual_cols]
    if missing_cols:
        print(f"Missing Columns: {missing_cols}")
    else:
        print("Feature columns verified successfully.")
        
    print("\nSample feature description:")
    print(df[expected_features].describe())
    
if __name__ == '__main__':
    audit()
