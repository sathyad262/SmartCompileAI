import requests
import json
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(os.path.dirname(BASE_DIR))

SAMPLES = ['sample1.c', 'sample2.c', 'sample3.c', 'sample4.c', 'sample5.c']
UPLOAD_URL = "http://127.0.0.1:5000/upload"
IR_URL = "http://127.0.0.1:5000/generate-ir"
FEATURE_URL = "http://127.0.0.1:5000/extract-features"
COMPARE_URL = "http://127.0.0.1:5000/compare-variants"

def test():
    valid_variants = []
    
    for s in SAMPLES:
        file_path = os.path.join(PROJECT_ROOT, 'examples', s)
        print(f"Testing {s}...")
        if not os.path.exists(file_path):
            print(f"File not found: {file_path}")
            continue
            
        with open(file_path, 'rb') as f:
            res = requests.post(UPLOAD_URL, files={'file': f})
            if res.status_code != 200:
                print(f"Failed upload: {res.text}")
                continue
                
        res_ir = requests.post(IR_URL, json={"filename": s})
        if res_ir.status_code != 200:
            print(f"Failed IR: {res_ir.text}")
            continue
            
        ir_data = res_ir.json()
        ir_filename = ir_data.get('ir_filename')
        
        res_feat = requests.post(FEATURE_URL, json={"ir_filename": ir_filename})
        if res_feat.status_code != 200:
            print(f"Failed Features: {res_feat.text}")
            continue
            
        features = res_feat.json().get('features')
        print(f"Features {s}: {features}")
        
        valid_variants.append({"filename": s, "features": features})
        
    print("\n--- Running Prediction Comparison ---")
    res_comp = requests.post(COMPARE_URL, json={"variants": valid_variants})
    if res_comp.status_code != 200:
        print(f"Compare failed: {res_comp.text}")
        return
        
    results = res_comp.json().get('results', [])
    for r in results:
        print(f"\nVariant: {r['filename']}")
        print(f"Best Model: {r.get('best_model')}")
        print(f"Recommended Pred: {r.get('recommended_prediction')}")
        print(f"Status: {r.get('status')}")
        print(f"All Preds: {json.dumps(r.get('predictions'), indent=2)}")

if __name__ == '__main__':
    test()
