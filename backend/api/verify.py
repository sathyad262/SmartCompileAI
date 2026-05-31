import urllib.request
import urllib.parse
import json
import os
import sqlite3

BASE_URL = "http://localhost:5000"
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'uploads', 'source_code')
SAMPLE_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'examples', 'sample1.c')
DB_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'database', 'smartcompile.db')
MODELS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'ml', 'models')

report = {
    "api": {},
    "db": {},
    "ml": {}
}

print("Testing Backend APIs...")

def req(url, method="GET", data=None, files=None):
    if files:
        import mimetypes
        boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW'
        body = bytearray()
        for key, val in files.items():
            filename = os.path.basename(val)
            mimetype = mimetypes.guess_type(val)[0] or 'application/octet-stream'
            body.extend(f'--{boundary}\r\n'.encode('utf-8'))
            body.extend(f'Content-Disposition: form-data; name="{key}"; filename="{filename}"\r\n'.encode('utf-8'))
            body.extend(f'Content-Type: {mimetype}\r\n\r\n'.encode('utf-8'))
            with open(val, 'rb') as f:
                body.extend(f.read())
            body.extend(b'\r\n')
        body.extend(f'--{boundary}--\r\n'.encode('utf-8'))
        headers = {'Content-Type': f'multipart/form-data; boundary={boundary}'}
        req = urllib.request.Request(url, data=body, headers=headers, method=method)
    else:
        headers = {'Content-Type': 'application/json'} if data else {}
        bdata = json.dumps(data).encode('utf-8') if data else None
        req = urllib.request.Request(url, data=bdata, headers=headers, method=method)
        
    try:
        with urllib.request.urlopen(req) as response:
            return response.status, json.loads(response.read().decode())
    except urllib.error.HTTPError as e:
        return e.code, {}
    except Exception as e:
        print(f"Error req {url}: {e}")
        return 500, {}

# Test GET /health
status, _ = req(f"{BASE_URL}/health")
report["api"]["health"] = status == 200

# Test POST /upload
status, res = req(f"{BASE_URL}/upload", method="POST", files={'file': SAMPLE_FILE})
report["api"]["upload"] = status == 200

# Test POST /generate-ir
status, _ = req(f"{BASE_URL}/generate-ir", method="POST", data={"filename": "sample1.c"})
report["api"]["generate-ir"] = status == 200

# Test POST /extract-features
status, res = req(f"{BASE_URL}/extract-features", method="POST", data={"ir_filename": "sample1.ll"})
features = res.get("features", {})
report["api"]["extract-features"] = status == 200

# Test POST /predict (Expect Fail since removed)
status, _ = req(f"{BASE_URL}/predict", method="POST", data={"filename": "sample.c", "features": features})
report["api"]["predict"] = status == 200

# Test POST /compare-variants (the new endpoint we added)
status, _ = req(f"{BASE_URL}/compare-variants", method="POST", data={"variants": [{"filename": "sample1.c", "features": features}]})
report["api"]["compare-variants"] = status == 200

# Test GET /history
status, _ = req(f"{BASE_URL}/history")
report["api"]["history"] = status == 200

print("Testing Database...")
try:
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT count(*) FROM analysis_history")
    count = cursor.fetchone()[0]
    report["db"]["connected"] = True
    report["db"]["history_count"] = count
    conn.close()
except:
    report["db"]["connected"] = False

print("Testing ML Models...")
report["ml"]["lr_exists"] = os.path.exists(os.path.join(MODELS_DIR, 'linear_regression_model.pkl'))
report["ml"]["rf_exists"] = os.path.exists(os.path.join(MODELS_DIR, 'random_forest_model.pkl'))
report["ml"]["xgb_exists"] = os.path.exists(os.path.join(MODELS_DIR, 'xgboost_model.pkl'))
report["ml"]["scaler_exists"] = os.path.exists(os.path.join(MODELS_DIR, 'scaler.pkl'))

# Write report json
with open(os.path.join(os.path.dirname(__file__), 'verification_results.json'), 'w') as f:
    json.dump(report, f, indent=4)

print("Verification complete.")
