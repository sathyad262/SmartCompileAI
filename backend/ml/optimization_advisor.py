def generate_recommendations(features: dict) -> dict:
    """
    Analyzes LLVM IR complexity features and generates compiler optimization
    recommendations, impact scores, and hotspots.
    """
    recommendations = []
    hotspots = []
    
    # Extract features safely
    loops = features.get('loop_count', 0)
    functions = features.get('function_count', 0)
    branches = features.get('branch_count', 0)
    instructions = features.get('instruction_count', 0)
    comparisons = features.get('comparison_count', 0)
    calls = features.get('call_count', 0)
    
    # 1. Loop Unrolling
    if loops > 2:
        recommendations.append({
            "optimization": "Loop Unrolling",
            "impact": 12,
            "severity": "High",
            "description": "High loop count detected. Unrolling can significantly reduce loop overhead and increase instruction-level parallelism."
        })
        hotspots.append({
            "name": "Nested/Repeated Loop Constructs",
            "severity": "High",
            "reason": f"Detected {loops} loops which may dominate execution and compile time."
        })

    # 2. Function Inlining
    if functions > 3 or calls > 5:
        recommendations.append({
            "optimization": "Function Inlining",
            "impact": 8,
            "severity": "Medium",
            "description": "High function/call overhead. Inlining smaller functions reduces call overhead and improves data locality."
        })

    # 3. Branch Simplification
    if branches > 8:
        recommendations.append({
            "optimization": "Branch Simplification",
            "impact": 10,
            "severity": "Medium",
            "description": "High branching complexity. Simplifying control flow graphs (CFG) reduces misprediction penalties."
        })
        hotspots.append({
            "name": "Branch-heavy Control Flow",
            "severity": "Medium",
            "reason": f"Detected {branches} branching instructions."
        })

    # 4. Dead Code Elimination
    if instructions > 50:
        recommendations.append({
            "optimization": "Dead Code Elimination",
            "impact": 15,
            "severity": "High",
            "description": "Large instruction footprint. Aggressive DCE will remove unreachable blocks and prune compile-time state."
        })

    # 5. Constant Propagation
    if comparisons > 4:
        recommendations.append({
            "optimization": "Constant Propagation",
            "impact": 7,
            "severity": "Low",
            "description": "Multiple comparisons detected. Constant propagation could resolve branching conditions at compile time."
        })

    # Default fallback if simple program
    if not recommendations:
        recommendations.append({
            "optimization": "Basic Optimization (-O1)",
            "impact": 3,
            "severity": "Low",
            "description": "Code complexity is low. Standard baseline optimizations are sufficient."
        })
        
    if not hotspots:
         hotspots.append({
            "name": "None",
            "severity": "Low",
            "reason": "No significant bottlenecks detected in structural analysis."
        })

    return {
        "recommendations": recommendations,
        "hotspots": hotspots
    }
