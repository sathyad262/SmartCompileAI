#include <stdio.h>
#include <stdlib.h>

void complex_logic(int value) {
    if (value > 100) {
        if (value % 2 == 0) {
            printf("Even greater than 100\n");
        } else {
            printf("Odd greater than 100\n");
        }
    } else if (value > 50) {
        if (value % 3 == 0) {
            printf("Divisible by 3\n");
        }
    } else {
        switch (value) {
            case 1: printf("One\n"); break;
            case 2: printf("Two\n"); break;
            default: printf("Other\n"); break;
        }
    }
}

int main() {
    complex_logic(105);
    complex_logic(60);
    complex_logic(2);
    return 0;
}
