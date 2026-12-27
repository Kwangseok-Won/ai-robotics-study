A = [2 1; 3 4; 1 2];
B = [A, A*[1;1]];
D = [B, [0;0;-1]];
C = D(:, [1 2 4]);
R = [1 0 1 0; 0 1 1 0; 0 0 0 1];
printf("Factorization error = %.0f\n", norm(D-C*R));
for n = 2:4
    r = rank(D(:,1:n));
    printf("n=%d: row=%d, null=%d, column=%d, left null=%d\n", n,r,n-r,r,3-r);
end
q = pinv(B)*[5;10;4];
q(abs(q) < 1e-12) = 0;
printf("Shortest command = %.3f %.3f %.3f\n", q(1),q(2),q(3));
printf("Squared length = %.3f\n", q'*q);
b = [0;0;1];
coeff = pinv(A)*b;
p = A*coeff;
printf("Weights = %.6f %.6f\n", coeff(1),coeff(2));
printf("Closest point (cm) = %.6f %.6f %.6f\n", p(1),p(2),p(3));
printf("Distance (cm) = %.6f\n", norm(b-p));
printf("Orthogonality error = %.9f\n", norm(A'*(b-p)));
