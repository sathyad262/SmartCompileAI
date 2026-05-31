#include <stdio.h>

void highly_branched(int a) {
    if (a % 2 == 0) {
        if (a > 10) printf("A\n");
        else printf("B\n");
    } else {
        if (a < 5) {
            switch(a) {
                case 1: printf("1\n"); break;
                case 3: printf("3\n"); break;
            }
        }
    }
}

int main() {
    highly_branched(4);
    highly_branched(3);
    return 0;
}
