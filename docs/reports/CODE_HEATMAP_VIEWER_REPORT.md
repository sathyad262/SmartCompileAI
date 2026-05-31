# AI Code Heatmap Viewer - Implementation Report

## Feature Architecture

1. **Frontend-Only Analysis Engine**:
   - To strictly comply with the requirement of not modifying the backend ML/LLVM logic, the `CodeHeatmapViewer` component integrates an inline heuristics engine. 
   - It intercepts the raw C/C++ text strings upon the user clicking the "View Code" button and tokenizes them locally.
   - It iterates line-by-line and approximates LLVM semantic cost via regex matching (`for`, `while`, `malloc`, `new`, `if`, `TODO`), simulating a localized model inference strictly for UX purposes.

2. **Classification Logic**:
   - 🔴 **Red (Slow Compile / High Impact)**: Triggered dynamically on deep loop nesting levels (`loopDepth > 1`), recursive calls, or heavy memory operations (`malloc`, `free`, `new`). Rendered with `bg-red-500/20` tracking.
   - 🟠 **Orange (Moderate Compile)**: Picks up on single-depth loops, branches (`if`, `switch`), and basic function call parentheses.
   - 🔵 **Blue (Warning / Optimization)**: Intercepts unassigned variables, `TODO`/`FIXME` comments, representing dead code mapping.
   - 🟢 **Green (Fast Compile)**: Catches all standard assignments, arithmetic, and basic blocks.

## Modal UI (CodeHeatmapViewer.jsx)

- **Presentation Layer**: Built using `framer-motion` for a smooth entry/exit fade animation. It acts as an absolute overlay `z-[100]`.
- **Editor**: Uses a dark theme canvas. The raw text is rendered iteratively inside a `<pre>` block, with each row receiving explicit background shading mapped to its `type` state, along with explicit line numbers.
- **Summary Panel & Insights**: Dynamically generates totals of each color severity. Uses weighted scoring (`stats.red * 3 + stats.orange * 1.5 + stats.green * 0.5`) to output High/Medium/Low overall complexity values and dynamically injects "Most Expensive Region" optimization texts.
- **Action Buttons**: Embedded direct API calls for "Copy Code" (`navigator.clipboard`), "Download Code" (`Blob` allocation), and "Export Heatmap Report".

## Dashboard Integration (`Dashboard.jsx`)
- Initialized state for `heatmapCode` and `heatmapFilename`.
- Linked the `View Code` button in the Recommendation Engine to a native `FileReader` callback that extracts the exact textual contents of the winning code variant and passes it down into the Viewer.

## Build Status
- `npm run build` executed successfully. Component hierarchy is clean, and no backend dependencies were compromised.
