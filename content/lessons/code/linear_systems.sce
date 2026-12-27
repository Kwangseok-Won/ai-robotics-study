M = [2, -1; -1, 2];
b = [0; 3];
q = M \ b;
check = M * q;
check(abs(check) < 1e-12) = 0;
mprintf("Input = %.0f %.0f\n", q(1), q(2));
mprintf("Output = %.0f %.0f\n", check(1), check(2));

A = eye(3, 3);
b = [2; 3; 1];
mprintf("Point ranks = %d %d\n", rank(A), rank([A, b]));
A(3,:) = [1, 1, 0];
b(3) = 5;
mprintf("Line ranks = %d %d\n", rank(A), rank([A, b]));
b(3) = 6;
mprintf("No solution ranks = %d %d\n", rank(A), rank([A, b]));

T = [1, 1; 0, 1];
U = [1, 0; 1, 1];
TU = T * U;
UT = U * T;
q = [1; 0];
a = TU * q;
b = UT * q;
mprintf("TUq = %d %d, UTq = %d %d\n", a(1), a(2), b(1), b(2));
q = [1; 1];
a = TU * q;
b = UT * q;
mprintf("TUq = %d %d, UTq = %d %d\n", a(1), a(2), b(1), b(2));

R45 = [1, -1; 1, 1] / sqrt(2);
R90 = [0, -1; 1, 0];
q = [1; 0];
a = R45 * R90 * q;
b = R90 * R45 * q;
mprintf("90 then 45 = %.4f %.4f\n", a(1), a(2));
mprintf("45 then 90 = %.4f %.4f\n", b(1), b(2));
