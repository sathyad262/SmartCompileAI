#include <stdio.h>

int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}

int main() {
    int num = 5;
    int result = 0;
    
    // A simple loop to test feature extraction
    for (int i = 0; i < 3; i++) {
        result += factorial(num + i);
    }
    
    if (result > 100) {
        printf("Result is large: %d\n", result);
    } else {
        printf("Result is small: %d\n", result);
    }
    
    return 0;
}
