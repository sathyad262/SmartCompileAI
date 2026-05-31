# SmartCompile AI - Project Structure

This document outlines the enterprise architecture of the SmartCompile AI repository. 

## Root Directory

```text
SmartCompileAI/
├── backend/            # Python Flask backend and ML algorithms
├── frontend/           # React + Vite user interface
├── dataset/            # Training datasets (CSV)
├── docs/               # Technical documentation and reports
├── examples/           # Sample C files for testing the compiler
├── scripts/            # Automation and utility scripts
├── tests/              # E2E test suites
├── uploads/            # Temporary file storage (Code and LLVM IR)
├── .github/workflows/  # CI/CD pipelines
├── README.md           # Project overview
├── PROJECT_STRUCTURE.md# This file
├── requirements.txt    # Python dependencies
└── package-lock.json   # Frontend dependency lockfile
```

## Backend Services (`backend/`)

The backend is modularized into distinct services:

- **`api/`**: Contains the core REST endpoints (`app.py`), system verification tools (`verify.py`), and test pipelines (`test_pipeline.py`).
- **`ml/`**: Houses all Machine Learning intelligence:
  - `models/`: Serialized ML models (`.pkl`) and JSON performance metrics.
  - `train_model.py`: Automates dataset ingestion and model cross-validation.
  - `predictor.py`: Inferences LLVM feature sets against the trained models.
  - `dataset_generator.py`: Synthetic C program generator for expanding the dataset.
  - `optimization_advisor.py`: The heuristics engine for recommending compiler flags.
- **`database/`**: Contains SQLite instances (`smartcompile.db`) and SQLAlchemy ORM logic (`db.py`).
- **`utils/`**: Shared utilities like the LLVM parser (`llvm_parser.py`) and IR feature extraction engine (`feature_extractor.py`).

## Frontend Application (`frontend/`)

- **`src/pages/`**: Primary page routes like `Dashboard.jsx`.
- **`src/components/`**: Reusable React components (Charts, Sidebar, CodeHeatmapViewer).
- **`src/assets/`**: Static images and styles (`index.css` configures Tailwind).

## Documentation (`docs/`)

- **`reports/`**: Historical logs, audit logs, and development progress reports.
- **`architecture/`**: System design documents (if applicable).
- **`screenshots/`**: UI mockups and dashboard demonstrations.

## Operational Logic

- **Upload Pipeline**: Files placed in `uploads/source_code/` are passed through `clang` to generate LLVM IR into `uploads/generated_ir/`.
- **Training Pipeline**: `backend/ml/train_model.py` reads from `dataset/compile_dataset.csv`, generating updated `.pkl` files and `model_metrics.json`.
