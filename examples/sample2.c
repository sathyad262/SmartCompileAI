#include <stdio.h>

void process_matrix(int n) {
    int sum = 0;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            for (int k = 0; k < n; k++) {
                sum += (i * j) - k;
            }
        }
    }
    printf("Matrix Sum: %d\n", sum);
}

int main() {
    process_matrix(100);
    return 0;
}
