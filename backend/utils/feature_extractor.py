import re

def extract_features(ir_code: str) -> dict:
    """
    Extracts complexity features from LLVM IR code.
    Features: instructions, branches, loops, functions, comparisons.
    """
    lines = ir_code.split('\n')
    
    functions = len(re.findall(r'^define\s+', ir_code, re.MULTILINE))
    branches = len(re.findall(r'\bbr\s+', ir_code, re.MULTILINE))
    loops = branches // 2 # Rough heuristic for loops if we don't do full CFG analysis
    comparisons = len(re.findall(r'\bicmp\s+', ir_code, re.MULTILINE)) + len(re.findall(r'\bfcmp\s+', ir_code, re.MULTILINE))
    
    # A simple way to estimate instructions: lines that have an assignment or start with standard LLVM ops
    instructions = sum(1 for line in lines if '=' in line or line.strip().startswith(('store', 'call', 'ret', 'br', 'icmp', 'fcmp')))
    
    calls = len(re.findall(r'\bcall\s+', ir_code, re.MULTILINE))
    basic_blocks = ir_code.count(':\n')
    
    features = {
        'instruction_count': instructions,
        'branch_count': branches,
        'loop_count': loops,
        'function_count': functions,
        'comparison_count': comparisons,
        'call_count': calls,
        'basic_block_count': basic_blocks
    }
    
    return features
