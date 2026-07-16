<div align="center">

<img src="https://img.shields.io/badge/LLVM-IR%20Analysis-blueviolet?style=for-the-badge&logo=llvm&logoColor=white" alt="LLVM" />
<img src="https://img.shields.io/badge/Python-3.9+-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python" />
<img src="https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
<img src="https://img.shields.io/badge/Flask-3.0.3-000000?style=for-the-badge&logo=flask&logoColor=white" alt="Flask" />
<img src="https://img.shields.io/badge/XGBoost-2.0.2-FF6600?style=for-the-badge" alt="XGBoost" />
<img src="https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind" />
<img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="MIT License" />

<br/><br/>

# 🧠 SmartCompileAI

### **LLVM IR Complexity Estimator for Compile-Time Prediction**
*AI-Powered Compiler Analysis and Optimization*

> Upload C/C++ source code → Generate LLVM IR → Extract Complexity Features → Predict Compile Time with ML → Get Optimization Recommendations

</div>

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Installation](#-installation)
- [Usage](#-usage)
- [ML Pipeline](#-ml-pipeline)
- [API Endpoints](#-api-endpoints)
- [Dashboard Sections](#-dashboard-sections)
- [Future Enhancements](#-future-enhancements)
- [License](#-license)

---

## 🔍 Overview

**SmartCompileAI** is an end-to-end, enterprise-grade AI platform that predicts LLVM compiler execution time by analyzing the structural complexity of C and C++ source code. It bridges the gap between compiler theory and practical software engineering by providing:

- **Real-time LLVM IR generation** using `clang` / `clang++`
- **Automated complexity feature extraction** from Intermediate Representation
- **Multi-model ML predictions** (XGBoost, Random Forest, Linear Regression)
- **Compiler optimization recommendations** tailored to the uploaded code's structure
- **An interactive analytics dashboard** for comparing multiple code variants side-by-side

This project is built as a **Compiler Design Project** suitable for:
- 🎓 Academic evaluation and viva demonstrations
- 💼 Placement interviews and portfolio showcases
- 🏗️ Proof-of-concept for AI-driven DevOps tooling

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 🗂️ **Multi-File Upload** | Upload `.c`, `.cpp`, `.cc`, `.cxx` files simultaneously |
| ⚙️ **Smart Compiler Routing** | Auto-detects C vs C++ and routes to `clang` or `clang++` |
| 🔬 **IR Feature Extraction** | Parses LLVM IR to extract Instructions, Branches, Loops, Functions, Calls, Basic Blocks |
| 🤖 **3-Model ML Prediction** | Linear Regression, Random Forest, and XGBoost predictions shown in parallel |
| 🏆 **Best Variant Detection** | Automatically flags the fastest-to-compile code variant |
| 📊 **5-Fold Cross Validation** | R², MAE, RMSE, CV Mean, and Performance Score for each model |
| 💡 **Optimization Advisor** | Generates compiler flag recommendations (Loop Unrolling, Inlining, DCE, etc.) |
| 📈 **Analytics Dashboard** | Recharts-powered bar charts, pie charts, and feature heatmaps |
| 🕒 **Analysis History** | SQLite-backed history of all processed files |
| 🖨️ **PDF Export** | Print-ready report generation from the Reports page |

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    React Frontend (Vite)                  │
│   Dashboard │ Analytics │ History │ Settings │ Reports   │
└─────────────────────────┬───────────────────────────────┘
                          │  HTTP REST (axios)
                          ▼
┌─────────────────────────────────────────────────────────┐
│                   Flask Backend API                       │
│   /upload  /generate-ir  /extract-features               │
│   /compare-variants  /history  /model-metrics            │
└────────┬──────────────────┬──────────────────┬──────────┘
         │                  │                  │
         ▼                  ▼                  ▼
┌──────────────┐  ┌──────────────────┐  ┌────────────────┐
│  clang /     │  │   ML Pipeline    │  │  SQLite DB     │
│  clang++     │  │  XGBoost         │  │  Analysis      │
│  LLVM IR     │  │  Random Forest   │  │  History       │
│  Generation  │  │  Linear Regress. │  │  (Flask-SQLAlch│
└──────────────┘  └──────────────────┘  └────────────────┘
```

---

## 🛠️ Tech Stack

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Python | 3.9+ | Core runtime |
| Flask | 3.0.3 | REST API server |
| Flask-SQLAlchemy | 3.1.1 | ORM / Database |
| scikit-learn | 1.3.2 | Linear Regression, Random Forest |
| XGBoost | 2.0.2 | Gradient Boosting predictions |
| pandas | 2.1.4 | Dataset management |
| numpy | 1.26.2 | Numerical computations |
| llvmlite | 0.42.0 | LLVM IR validation |
| matplotlib / seaborn | 3.8 / 0.13 | Chart generation |
| Clang / LLVM | System | IR compilation |

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 18.2.0 | UI framework |
| Vite | 5.0.8 | Build tool |
| Tailwind CSS | 3.4.0 | Utility-first styling |
| Framer Motion | 10.x | Smooth animations |
| Recharts | 3.8.1 | Interactive charts |
| Chart.js | 4.4.1 | Supplementary charts |
| Axios | 1.6.2 | HTTP client |
| Lucide React | 0.303 | Icon library |

---

## 📁 Project Structure

```
SmartCompileAI/
├── backend/
│   ├── api/
│   │   ├── app.py               # Flask REST API (all endpoints)
│   │   ├── verify.py            # API health verification script
│   │   └── test_pipeline.py     # End-to-end backend test runner
│   ├── ml/
│   │   ├── models/              # Serialized .pkl models + metrics JSON
│   │   ├── train_model.py       # Model training with 5-fold CV
│   │   ├── predictor.py         # Inference engine (all 3 models)
│   │   ├── optimization_advisor.py  # Compiler flag recommender
│   │   ├── dataset_generator.py # Synthetic C dataset generator
│   │   └── audit_dataset.py     # Dataset QA / validation
│   ├── utils/
│   │   ├── feature_extractor.py # LLVM IR → ML feature parser
│   │   └── llvm_parser.py       # LLVM IR validation utility
│   ├── database/
│   │   ├── db.py                # SQLAlchemy models + init
│   │   └── smartcompile.db      # SQLite database
│   ├── venv/                    # Python virtual environment
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx    # Main analysis page
│   │   │   ├── Analytics.jsx    # Optimization breakdown charts
│   │   │   ├── History.jsx      # Historical analysis records
│   │   │   ├── Settings.jsx     # Configuration page
│   │   │   └── Reports.jsx      # PDF report generator
│   │   ├── components/
│   │   │   ├── Layout.jsx       # Global header + layout wrapper
│   │   │   ├── Sidebar.jsx      # Navigation sidebar
│   │   │   └── CodeHeatmapViewer.jsx  # Code complexity heatmap
│   │   ├── App.jsx
│   │   └── index.css
│   ├── public/
│   └── package.json
├── dataset/
│   └── compile_dataset.csv      # 210+ labelled compile-time samples
├── examples/
│   ├── sample1.c  sample2.c  sample3.c  sample4.c  sample5.c
├── tests/
│   └── test_upload_pipeline.py  # Automated C / C++ upload tests
├── docs/
│   └── reports/                 # Archived development reports
├── scripts/
│   └── run.sh                   # Startup automation script
├── uploads/
│   ├── source_code/             # Uploaded .c / .cpp files
│   └── generated_ir/            # Generated LLVM .ll files
├── .github/
│   └── workflows/
│       ├── backend-test.yml     # Python CI pipeline
│       └── frontend-build.yml   # React build validation
├── .gitignore
├── README.md
└── PROJECT_STRUCTURE.md
```

---

## 🚀 Installation

### Prerequisites

```bash
# Verify required tools
python3 --version    # 3.9+
node --version       # 18+
clang --version      # Any modern LLVM installation
```

> **Ubuntu/Debian**: `sudo apt install clang llvm`
> **macOS**: `brew install llvm`

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/SmartCompileAI.git
cd SmartCompileAI
```

### 2. Backend Setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

### 4. Train the ML Models *(first-time only)*

```bash
cd backend
source venv/bin/activate
python ml/train_model.py
```

---

## 💻 Usage

### Start the Backend

```bash
cd backend
source venv/bin/activate
python api/app.py
# → Running on http://127.0.0.1:5000
```

### Start the Frontend

```bash
cd frontend
npm run dev
# → Running on http://localhost:5173
```

### Upload & Analyze

1. Open `http://localhost:5173` in your browser
2. Drag and drop one or more `.c` / `.cpp` files into the upload zone
3. Click **Analyze** — watch the real-time status progression:
   - `Uploading...` → `Compiling LLVM...` → `Extracting Features...` → `Processed` ✅
4. View ML predictions, complexity scores, and optimization recommendations in the dashboard

---

## 🤖 ML Pipeline

```
C/C++ Source File
      │
      ▼
clang / clang++ (-S -emit-llvm)
      │
      ▼
LLVM IR (.ll file)
      │
      ▼
Feature Extractor
  ├── instruction_count
  ├── branch_count
  ├── loop_count
  ├── function_count
  ├── comparison_count
  ├── call_count
  └── basic_block_count
      │
      ▼
StandardScaler (normalization)
      │
      ▼
┌─────────────────────────────────┐
│  Linear Regression              │  → compile_time (ms)
│  Random Forest (100 estimators) │  → compile_time (ms)
│  XGBoost (100 estimators)       │  → compile_time (ms)
└─────────────────────────────────┘
      │
      ▼
Best Model Selection (highest R²)
      │
      ▼
Recommended Compile Time + Confidence Score
```

**Training Details:**
- Dataset: 210+ synthetically generated C programs across 8 complexity categories
- Split: 80% train / 20% test
- Validation: 5-Fold Cross-Validation (KFold, random_state=42)
- Metrics: R², MAE, RMSE, CV Mean, CV Std, Performance Score %

---

## 📡 API Endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Server health check |
| `POST` | `/upload` | Upload `.c`, `.cpp`, `.cc`, `.cxx` source file |
| `POST` | `/generate-ir` | Compile source to LLVM IR via `clang` / `clang++` |
| `POST` | `/extract-features` | Parse IR file and return 7 complexity features |
| `POST` | `/compare-variants` | Run all 3 ML models and return predictions + recommendations |
| `GET` | `/history` | Fetch paginated analysis history from SQLite |
| `GET` | `/model-metrics` | Return Cross-Validation metrics for all 3 models |
| `GET` | `/reports` | Aggregated statistics for the Reports page |
| `GET` | `/llvm/<filename>` | Return raw LLVM IR content for the heatmap viewer |

### Example: Upload + Predict (cURL)

```bash
# 1. Upload file
curl -X POST http://localhost:5000/upload \
  -F "file=@examples/sample1.c"

# 2. Generate IR
curl -X POST http://localhost:5000/generate-ir \
  -H "Content-Type: application/json" \
  -d '{"filename": "sample1.c"}'

# 3. Extract Features
curl -X POST http://localhost:5000/extract-features \
  -H "Content-Type: application/json" \
  -d '{"ir_filename": "sample1.ll"}'

# 4. Predict & Compare
curl -X POST http://localhost:5000/compare-variants \
  -H "Content-Type: application/json" \
  -d '{"variants": [{"filename": "sample1.c", "features": {"instruction_count": 40, "branch_count": 4, "loop_count": 2, "function_count": 1, "comparison_count": 1, "call_count": 1, "basic_block_count": 5}}]}'
```

---

## 📊 Dashboard Sections

| Section | Description |
|---|---|
| **1. Uploaded Code Variants** | File table with real-time status, size, IR flag, and features |
| **2. Compile-Time Predictions** | Side-by-side bar chart for all 3 models across all variants |
| **3. Optimization Breakdown** | Pie chart showing LLVM optimization pass distribution |
| **4. ML Model Performance** | Cross-Validation metrics table with Performance Score % |
| **5. Feature Complexity Analysis** | Per-variant radar / feature breakdown |
| **6. Compiler Optimization Advisor** | Actionable recommendations (Loop Unrolling, Inlining, DCE) |
| **7. Code Complexity Heatmap** | Line-by-line visual complexity rendering of the best variant |
| **8. ML Validation Summary** | Statistical audit: R², RMSE, MAE per model |

---

## 🔮 Future Enhancements

- [ ] 🐳 **Docker Compose** – containerize backend + frontend + database
- [ ] ☸️ **Kubernetes** manifests for horizontal autoscaling
- [ ] 🌳 **AST-level analysis** for deeper semantic complexity heuristics
- [ ] 🔄 **Real compiler timing** integration via `time clang` subprocess benchmarking
- [ ] 📦 **Multi-language support** – Rust, Go, and Fortran IR analysis
- [ ] 🔐 **User authentication** via Firebase Auth or JWT
- [ ] 🧪 **GitHub Actions** – Full CI with model retrain validation

---

## 🧑‍💻 Author

**SmartCompileAI** — Compiler Design Project

Built with ❤️ using Python, React, LLVM, and Machine Learning.

---

## 📄 License


This project is licensed under the **MIT License**.
See the [LICENSE](LICENSE) file for details.

---

<div align="center">

⭐ **Star this repo** if you find it useful!

`SmartCompileAI` · `LLVM` · `ML` · `Flask` · `React` · `XGBoost`

</div>
