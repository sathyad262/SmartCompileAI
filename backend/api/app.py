import logging
import os
import subprocess
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename

import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database.db import init_db, AnalysisHistory, db
from utils.feature_extractor import extract_features
from ml.predictor import predict_compile_time
from ml.optimization_advisor import generate_recommendations

# Configure Logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] %(message)s',
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler('backend.log')
    ]
)
logger = logging.getLogger(__name__)

app = Flask(__name__)
# 2. Configure Flask-CORS
CORS(app)

# Database configuration
db_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'database', 'smartcompile.db')
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Ensure upload directories exist
UPLOAD_BASE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'uploads')
SOURCE_CODE_DIR = os.path.join(UPLOAD_BASE, 'source_code')
GENERATED_IR_DIR = os.path.join(UPLOAD_BASE, 'generated_ir')

os.makedirs(SOURCE_CODE_DIR, exist_ok=True)
os.makedirs(GENERATED_IR_DIR, exist_ok=True)

app.config['SOURCE_CODE_DIR'] = SOURCE_CODE_DIR
app.config['GENERATED_IR_DIR'] = GENERATED_IR_DIR
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024 # 16 MB max

# Initialize the database
init_db(app)

ALLOWED_EXTENSIONS = {'c', 'cpp', 'cc', 'cxx'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# --------------------------------------------------------------------
# Exception Handling
# --------------------------------------------------------------------
@app.errorhandler(400)
def bad_request(e):
    logger.warning(f"Bad Request: {str(e)}")
    return jsonify(error=str(e)), 400

@app.errorhandler(404)
def not_found(e):
    return jsonify(error="Resource not found"), 404

@app.errorhandler(500)
def internal_server_error(e):
    logger.error(f"Internal Server Error: {str(e)}")
    return jsonify(error="Internal server error"), 500

# --------------------------------------------------------------------
# Endpoints
# --------------------------------------------------------------------

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    logger.info("Health check requested")
    return jsonify({
        "status": "healthy",
        "service": "SmartCompile AI"
    }), 200

@app.route('/upload', methods=['POST'])
def upload_file():
    """Uploads a .c or .cpp file to uploads/source_code/."""
    try:
        if 'file' not in request.files:
            return jsonify({"error": "No file part in the request"}), 400
            
        file = request.files['file']
        if file.filename == '':
            return jsonify({"error": "No selected file"}), 400
            
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            filepath = os.path.join(app.config['SOURCE_CODE_DIR'], filename)
            file.save(filepath)
            
            # Sanitize markdown ticks out of uploaded source
            with open(filepath, 'r') as f:
                content = f.read()
            if content.startswith('```c\n') or content.startswith('```cpp\n'):
                content = content.replace('```c\n', '', 1).replace('```cpp\n', '', 1)
                if content.strip().endswith('```'):
                    content = content.strip()[:-3]
                with open(filepath, 'w') as f:
                    f.write(content)
            
            logger.info(f"File uploaded successfully: {filename}")
            return jsonify({
                "message": "File uploaded successfully",
                "filename": filename
            }), 200
        else:
            return jsonify({"error": "File type not allowed. Must be .c, .cpp, .cc, or .cxx"}), 400
            
    except Exception as e:
        logger.error(f"Error during file upload: {str(e)}")
        return jsonify({"error": "An error occurred during upload"}), 500

@app.route('/generate-ir', methods=['POST'])
def generate_ir():
    """Generates LLVM IR using clang and saves .ll file in uploads/generated_ir/."""
    try:
        data = request.json
        if not data or 'filename' not in data:
            return jsonify({"error": "Missing filename parameter"}), 400
            
        filename = secure_filename(data['filename'])
        source_path = os.path.join(app.config['SOURCE_CODE_DIR'], filename)
        
        if not os.path.exists(source_path):
            return jsonify({"error": f"Source file {filename} not found"}), 404
            
        # Create output filename (e.g. test.cpp -> test.ll)
        base_name = os.path.splitext(filename)[0]
        ext = os.path.splitext(filename)[1].lower()
        ir_filename = f"{base_name}.ll"
        ir_path = os.path.join(app.config['GENERATED_IR_DIR'], ir_filename)
        
        compiler = 'clang++' if ext in ['.cpp', '.cc', '.cxx'] else 'clang'
        
        # Execute compiler
        cmd = [compiler, '-S', '-emit-llvm', source_path, '-o', ir_path]
        logger.info(f"Running {compiler} command: {' '.join(cmd)}")
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        if result.returncode != 0:
            logger.error(f"Clang compilation failed: {result.stderr}")
            return jsonify({"error": "Clang compilation failed", "details": result.stderr}), 500
            
        logger.info(f"IR generated successfully: {ir_filename}")
        return jsonify({
            "message": "IR generated successfully",
            "ir_filename": ir_filename
        }), 200
        
    except Exception as e:
        logger.error(f"Error generating IR: {str(e)}")
        return jsonify({"error": "An error occurred during IR generation"}), 500

@app.route('/extract-features', methods=['POST'])
def extract_features_route():
    """Runs feature extraction on an LLVM IR file."""
    try:
        data = request.json
        if not data or 'ir_filename' not in data:
            return jsonify({"error": "Missing ir_filename parameter"}), 400
            
        ir_filename = secure_filename(data['ir_filename'])
        ir_path = os.path.join(app.config['GENERATED_IR_DIR'], ir_filename)
        
        if not os.path.exists(ir_path):
            return jsonify({"error": f"IR file {ir_filename} not found"}), 404
            
        with open(ir_path, 'r') as f:
            ir_code = f.read()
            
        features = extract_features(ir_code)
        logger.info(f"Features extracted successfully for {ir_filename}")
        return jsonify({
            "message": "Features extracted successfully",
            "ir_filename": ir_filename,
            "features": features
        }), 200
        
    except Exception as e:
        logger.error(f"Error extracting features: {str(e)}")
        return jsonify({"error": "An error occurred during feature extraction"}), 500

@app.route('/history', methods=['GET'])
def get_history():
    """Returns historical analysis records."""
    try:
        limit = request.args.get('limit', 100, type=int)
        records = AnalysisHistory.query.order_by(AnalysisHistory.created_at.desc()).limit(limit).all()
        return jsonify({
            "history": [r.to_dict() for r in records]
        }), 200
    except Exception as e:
        logger.error(f"Error fetching history: {str(e)}")
        return jsonify({"error": "An error occurred fetching history"}), 500

@app.route('/model-metrics', methods=['GET'])
def get_model_metrics():
    """Returns the model metrics JSON."""
    try:
        metrics_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'ml', 'models', 'model_metrics.json')
        if os.path.exists(metrics_path):
            import json
            with open(metrics_path, 'r') as f:
                metrics = json.load(f)
            return jsonify({"metrics": metrics}), 200
        else:
            return jsonify({"error": "Metrics not found"}), 404
    except Exception as e:
        logger.error(f"Error fetching model metrics: {str(e)}")
        return jsonify({"error": "An error occurred fetching metrics"}), 500

@app.route('/compare-variants', methods=['POST'])
def compare_variants():
    """Predicts compile time for multiple variants and returns comparison payload."""
    try:
        data = request.json
        if not data or 'variants' not in data:
            return jsonify({"error": "Missing variants array"}), 400
            
        variants = data['variants']
        results = []
        
        required_features = ['instruction_count', 'function_count', 'branch_count', 'comparison_count', 'loop_count', 'call_count', 'basic_block_count']
        
        for variant in variants:
            features = variant.get('features', {})
            filename = variant.get('filename', 'unknown.c')
            
            # Simple validation
            missing = [r for r in required_features if r not in features]
            if missing:
                continue # Skip invalid variants
                
            prediction_data = predict_compile_time(features)
            advisor_data = generate_recommendations(features)
            
            # Record best predicted time among the models (or use random forest as default)
            predictions = prediction_data.get('predictions', {})
            avg_pred = sum(predictions.values()) / max(1, len(predictions)) if predictions else 0
            
            results.append({
                "filename": filename,
                "features": features,
                "predictions": predictions,
                "avg_predicted_time": avg_pred,
                "complexity_score": prediction_data.get('complexity_score', 0),
                "best_model": prediction_data.get('best_model', 'Random Forest'),
                "recommended_prediction": prediction_data.get('recommended_prediction', avg_pred),
                "status": prediction_data.get('status', 'Verified'),
                "advisor": advisor_data
            })
            
            # Store run in db (optional logic here)
            record = AnalysisHistory(
                filename=filename,
                instructions=features.get('instruction_count', 0),
                branches=features.get('branch_count', 0),
                loops=features.get('loop_count', 0),
                functions=features.get('function_count', 0),
                comparisons=features.get('comparison_count', 0),
                predicted_time=avg_pred,
                recommendations=advisor_data
            )
            db.session.add(record)
            
        db.session.commit()
        
        if not results:
            return jsonify({"error": "No valid variants processed"}), 400
            
        # Determine best variant (lowest avg compile time)
        best_variant = min(results, key=lambda x: x["avg_predicted_time"])
        
        return jsonify({
            "message": "Comparison successful",
            "results": results,
            "best_variant": best_variant["filename"]
        }), 200
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error during variant comparison: {str(e)}")
        return jsonify({"error": "An error occurred during comparison"}), 500

@app.route('/reports', methods=['GET'])
def get_reports():
    """Returns aggregated data for reports and analytics."""
    try:
        records = AnalysisHistory.query.all()
        total_files = len(records)
        avg_time = sum(r.predicted_time for r in records) / total_files if total_files > 0 else 0
        return jsonify({
            "summary": {
                "total_files": total_files,
                "average_compile_time": avg_time,
            },
            "history": [r.to_dict() for r in records]
        }), 200
    except Exception as e:
        logger.error(f"Error fetching reports: {str(e)}")
        return jsonify({"error": "An error occurred fetching reports"}), 500

@app.route('/llvm/<filename>', methods=['GET'])
def get_llvm(filename):
    """Returns the raw LLVM IR file content."""
    try:
        safe_filename = secure_filename(filename)
        ir_path = os.path.join(app.config['GENERATED_IR_DIR'], safe_filename)
        
        if not os.path.exists(ir_path):
            return jsonify({"error": f"IR file {safe_filename} not found"}), 404
            
        with open(ir_path, 'r') as f:
            content = f.read()
            
        return jsonify({
            "filename": safe_filename,
            "content": content
        }), 200
    except Exception as e:
        logger.error(f"Error fetching LLVM IR: {str(e)}")
        return jsonify({"error": "An error occurred fetching LLVM IR"}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
