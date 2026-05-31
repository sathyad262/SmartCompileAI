import os
import subprocess
import time
import random
import re
import pandas as pd

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(os.path.dirname(BASE_DIR))
C_DIR = os.path.join(PROJECT_ROOT, 'uploads', 'generated_c')
IR_DIR = os.path.join(PROJECT_ROOT, 'uploads', 'generated_ir')
DATASET_DIR = os.path.join(PROJECT_ROOT, 'dataset')
CSV_PATH = os.path.join(DATASET_DIR, 'compile_dataset.csv')
REPORT_PATH = os.path.join(PROJECT_ROOT, 'docs', 'reports', 'DATASET_REPORT.md')

os.makedirs(C_DIR, exist_ok=True)
os.makedirs(IR_DIR, exist_ok=True)
os.makedirs(DATASET_DIR, exist_ok=True)

CATEGORIES = [
    'simple_arithmetic',
    'nested_loops',
    'recursion',
    'sorting',
    'searching',
    'matrix',
    'heavy_branching',
    'function_intensive'
]

def generate_simple_arithmetic(complexity):
    vars = "\n    ".join([f"int v{i} = {random.randint(1, 100)};" for i in range(complexity)])
    ops = "\n    ".join([f"v0 = v0 + v{i} * {random.randint(1,10)};" for i in range(1, complexity)])
    return f"""
#include <stdio.h>
int main() {{
    {vars}
    {ops}
    return v0;
}}
"""

def generate_nested_loops(complexity):
    loops = ""
    indent = "    "
    for i in range(min(complexity, 5)):  # max 5 deep to avoid excessive time
        loops += f"{indent}for(int i{i}=0; i{i}<{random.randint(5, 20)}; i{i}++) {{\n"
        indent += "    "
    loops += f"{indent}int temp = 0;\n"
    for i in range(min(complexity, 5)):
        indent = indent[:-4]
        loops += f"{indent}}}\n"
    return f"""
#include <stdio.h>
int main() {{
{loops}
    return 0;
}}
"""

def generate_recursion(complexity):
    funcs = ""
    for i in range(complexity):
        funcs += f"""
int recurse_{i}(int n) {{
    if (n <= 0) return 1;
    return n * recurse_{i}(n - 1) + {random.randint(1, 10)};
}}
"""
    main_calls = "\n    ".join([f"recurse_{i}({random.randint(2, 5)});" for i in range(complexity)])
    return f"""
#include <stdio.h>
{funcs}
int main() {{
    {main_calls}
    return 0;
}}
"""

def generate_sorting(complexity):
    # Bubble sort variations
    arr_size = complexity * 10
    return f"""
#include <stdio.h>
void sort(int arr[], int n) {{
    for (int i = 0; i < n-1; i++) {{
        for (int j = 0; j < n-i-1; j++) {{
            if (arr[j] > arr[j+1]) {{
                int t = arr[j];
                arr[j] = arr[j+1];
                arr[j+1] = t;
            }}
        }}
    }}
}}
int main() {{
    int arr[{arr_size}];
    for(int i=0; i<{arr_size}; i++) arr[i] = {arr_size} - i;
    sort(arr, {arr_size});
    return 0;
}}
"""

def generate_searching(complexity):
    arr_size = complexity * 20
    return f"""
#include <stdio.h>
int search(int arr[], int n, int x) {{
    for (int i = 0; i < n; i++)
        if (arr[i] == x) return i;
    return -1;
}}
int main() {{
    int arr[{arr_size}];
    for(int i=0; i<{arr_size}; i++) arr[i] = i;
    search(arr, {arr_size}, {random.randint(0, arr_size)});
    return 0;
}}
"""

def generate_matrix(complexity):
    size = min(complexity, 50)
    return f"""
#include <stdio.h>
int main() {{
    int a[{size}][{size}], b[{size}][{size}], c[{size}][{size}];
    for(int i=0; i<{size}; i++)
        for(int j=0; j<{size}; j++) {{
            a[i][j] = i+j;
            b[i][j] = i-j;
            c[i][j] = 0;
        }}
    for(int i=0; i<{size}; i++)
        for(int j=0; j<{size}; j++)
            for(int k=0; k<{size}; k++)
                c[i][j] += a[i][k] * b[k][j];
    return 0;
}}
"""

def generate_heavy_branching(complexity):
    branches = ""
    for i in range(complexity):
        branches += f"""
    if (x % {random.randint(2, 10)} == 0) {{
        y += {random.randint(1, 100)};
    }} else if (x % {random.randint(2, 10)} == 1) {{
        y -= {random.randint(1, 100)};
    }} else {{
        y *= {random.randint(1, 3)};
    }}
"""
    return f"""
#include <stdio.h>
int main() {{
    int x = {random.randint(1, 1000)};
    int y = 0;
{branches}
    return y;
}}
"""

def generate_function_intensive(complexity):
    funcs = ""
    for i in range(complexity * 5):
        funcs += f"""
int func_{i}(int a, int b) {{
    return a {random.choice(['+','-','*'])} b + {random.randint(1, 10)};
}}
"""
    main_calls = "\n    ".join([f"int res_{i} = func_{i}({random.randint(1,10)}, {random.randint(1,10)});" for i in range(complexity * 5)])
    return f"""
#include <stdio.h>
{funcs}
int main() {{
    {main_calls}
    return 0;
}}
"""

def extract_features(ir_path):
    with open(ir_path, 'r') as f:
        ir_code = f.read()
    
    lines = ir_code.split('\n')
    
    functions = len(re.findall(r'^define\s+', ir_code, re.MULTILINE))
    branches = len(re.findall(r'\bbr\s+', ir_code, re.MULTILINE))
    comparisons = len(re.findall(r'\bicmp\s+', ir_code, re.MULTILINE)) + len(re.findall(r'\bfcmp\s+', ir_code, re.MULTILINE))
    calls = len(re.findall(r'\bcall\s+', ir_code, re.MULTILINE))
    
    # Heuristics for basic blocks and loops based on labels and branches
    basic_blocks = len(re.findall(r'^[a-zA-Z0-9_.]+:', ir_code, re.MULTILINE)) + functions # Roughly one per label + function entry
    loops = branches // 2 # Rough estimate if we don't have full CFG
    
    # Instruction count estimate
    instructions = sum(1 for line in lines if '=' in line or line.strip().startswith(('store', 'call', 'ret', 'br', 'icmp', 'fcmp', 'add', 'sub', 'mul', 'sdiv')))
    
    return {
        'instruction_count': instructions,
        'function_count': functions,
        'branch_count': branches,
        'comparison_count': comparisons,
        'loop_count': loops,
        'call_count': calls,
        'basic_block_count': basic_blocks
    }

def generate_report(df):
    num_samples = len(df)
    avg_time = df['compile_time'].mean()
    max_time = df['compile_time'].max()
    
    report = f"""# SmartCompile AI Dataset Report

## Overview
- **Number of samples:** {num_samples}
- **Average compile time:** {avg_time:.6f} seconds
- **Maximum compile time:** {max_time:.6f} seconds

## Feature Statistics

| Feature | Min | Max | Mean |
|---------|-----|-----|------|
| Instructions | {df['instruction_count'].min()} | {df['instruction_count'].max()} | {df['instruction_count'].mean():.2f} |
| Functions | {df['function_count'].min()} | {df['function_count'].max()} | {df['function_count'].mean():.2f} |
| Branches | {df['branch_count'].min()} | {df['branch_count'].max()} | {df['branch_count'].mean():.2f} |
| Comparisons | {df['comparison_count'].min()} | {df['comparison_count'].max()} | {df['comparison_count'].mean():.2f} |
| Loops | {df['loop_count'].min()} | {df['loop_count'].max()} | {df['loop_count'].mean():.2f} |
| Calls | {df['call_count'].min()} | {df['call_count'].max()} | {df['call_count'].mean():.2f} |
| Basic Blocks | {df['basic_block_count'].min()} | {df['basic_block_count'].max()} | {df['basic_block_count'].mean():.2f} |
"""
    with open(REPORT_PATH, 'w') as f:
        f.write(report)
    print(f"Report generated at {REPORT_PATH}")

def main():
    print("Starting dataset generation pipeline...")
    num_samples = 210 # Generate 210 to ensure we have at least 200 after potential failures
    dataset = []
    
    generators = {
        'simple_arithmetic': generate_simple_arithmetic,
        'nested_loops': generate_nested_loops,
        'recursion': generate_recursion,
        'sorting': generate_sorting,
        'searching': generate_searching,
        'matrix': generate_matrix,
        'heavy_branching': generate_heavy_branching,
        'function_intensive': generate_function_intensive
    }
    
    for i in range(num_samples):
        category = random.choice(CATEGORIES)
        complexity = random.randint(2, 50)
        
        c_code = generators[category](complexity)
        
        filename = f"sample_{i}_{category}.c"
        c_path = os.path.join(C_DIR, filename)
        ll_path = os.path.join(IR_DIR, f"sample_{i}_{category}.ll")
        
        with open(c_path, 'w') as f:
            f.write(c_code)
            
        # Compile and measure time
        start_time = time.perf_counter()
        result = subprocess.run(['clang', '-S', '-emit-llvm', '-O0', c_path, '-o', ll_path], capture_output=True)
        end_time = time.perf_counter()
        
        if result.returncode == 0:
            compile_time = end_time - start_time
            features = extract_features(ll_path)
            features['compile_time'] = compile_time
            dataset.append(features)
            print(f"[{i+1}/{num_samples}] Success: {filename} ({compile_time:.4f}s)")
        else:
            print(f"[{i+1}/{num_samples}] Failed to compile: {filename}")
            
    # Save Dataset
    df = pd.DataFrame(dataset)
    df.to_csv(CSV_PATH, index=False)
    print(f"\nDataset saved to {CSV_PATH} with {len(df)} samples.")
    
    # Generate Report
    generate_report(df)

if __name__ == '__main__':
    main()
