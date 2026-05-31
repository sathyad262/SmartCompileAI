import requests
import os
import time

BASE_URL = "http://localhost:5000"
UPLOADS_URL = f"{BASE_URL}/upload"
IR_URL = f"{BASE_URL}/generate-ir"
FEATURES_URL = f"{BASE_URL}/extract-features"

# Generate mock files
def create_mock_files():
    c_code = """
#include <stdio.h>
int main() {
    int x = 10;
    for(int i = 0; i < x; i++) {
        printf("%d\\n", i);
    }
    return 0;
}
"""
    cpp_code = """
#include <iostream>
#include <vector>
int main() {
    std::vector<int> v = {1, 2, 3, 4, 5};
    for(int x : v) {
        std::cout << x << std::endl;
    }
    return 0;
}
"""
    with open("mock_c.c", "w") as f:
        f.write(c_code)
    with open("mock_cpp.cpp", "w") as f:
        f.write(cpp_code)

def cleanup():
    if os.path.exists("mock_c.c"): os.remove("mock_c.c")
    if os.path.exists("mock_cpp.cpp"): os.remove("mock_cpp.cpp")

def test_pipeline(filename):
    print(f"\n--- Testing pipeline for {filename} ---")
    
    # 1. Upload
    print("1. Uploading...")
    with open(filename, 'rb') as f:
        res = requests.post(UPLOADS_URL, files={'file': f})
    if res.status_code != 200:
        print(f"FAILED UPLOAD: {res.text}")
        return False
    print("SUCCESS: File uploaded")
    
    saved_filename = res.json()['filename']
    
    # 2. Generate IR
    print("2. Generating IR...")
    res = requests.post(IR_URL, json={'filename': saved_filename})
    if res.status_code != 200:
        print(f"FAILED IR: {res.text}")
        return False
    print("SUCCESS: IR Generated")
    
    ir_filename = res.json()['ir_filename']
    
    # 3. Extract Features
    print("3. Extracting Features...")
    res = requests.post(FEATURES_URL, json={'ir_filename': ir_filename})
    if res.status_code != 200:
        print(f"FAILED FEATURES: {res.text}")
        return False
    
    features = res.json()['features']
    print(f"SUCCESS: Features Extracted - {features}")
    return True

if __name__ == '__main__':
    try:
        print("Waiting 3s for server to settle...")
        time.sleep(3)
        create_mock_files()
        
        c_pass = test_pipeline("mock_c.c")
        cpp_pass = test_pipeline("mock_cpp.cpp")
        
        if c_pass and cpp_pass:
            print("\n✅ ALL TESTS PASSED: Both C and C++ pipelines generated LLVM IR correctly.")
        else:
            print("\n❌ TESTS FAILED.")
    finally:
        cleanup()
