#include <stdio.h>
#include <stdlib.h>

int recursive_fib(int n) {
    if (n <= 1) return n;
    return recursive_fib(n-1) + recursive_fib(n-2);
}

int main() {
    int res = recursive_fib(30);
    printf("Fib: %d\n", res);
    return 0;
}
