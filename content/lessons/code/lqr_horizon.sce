// Run with scilab-cli -nb -quit -f content/lessons/code/lqr_horizon.sce
// One joint: x_next = x + u, stage cost x^2 + R*u^2, terminal cost p*x_N^2.
x0 = 4;
// Continuous control with x_dot = v and running cost x^2 + 2*v^2.
S = sqrt(2);
mprintf('Initial velocity (deg/s): %.6f\n', -S*x0/2);
// A distance error of 1 cm should contribute one unit of cost.
e = 0.01;
mprintf('Position weight (1/m^2): %.0f\n', 1/e^2);
// Columns: horizon, input weight, use the infinite-horizon terminal cost (1 or 0).
cases = [1 2 0; 2 2 0; 3 2 0; 6 2 0; 2 2 1; 2 6 1; 2 12 1];
mprintf('N   R  p        K0        u0        x1\n');
for i = 1:size(cases, 1)
    N = cases(i, 1);
    R = cases(i, 2);
    p = cases(i, 3) * (1 + sqrt(1 + 4*R)) / 2;
    P = p;
    for k = N-1:-1:0
        // At entry P is P_{k+1}. The last pass gives K0.
        K = P / (R + P);
        P = 1 + R*K;
    end
    u0 = -K*x0;
    if K == 0 then
        u0 = 0;  // Avoid printing negative zero.
    end
    mprintf('%d %3d %2d %9.6f %9.6f %9.6f\n', N, R, p, K, u0, x0+u0);
end

// Unroll the same recursion for two moves, then follow the fixed plan.
R = 2;
for P2 = [0 2]
    K1 = P2 / (R + P2);
    P1 = 1 + R*K1;
    K0 = P1 / (R + P1);
    P0 = 1 + R*K0;
    a = -K0*x0;
    x1 = x0 + a;
    b = -K1*x1;
    if K1 == 0 then
        b = 0;  // Avoid printing negative zero.
    end
    x2 = x1 + b;
    mprintf('P2=%d K1=%.4f P1=%.4f K0=%.4f P0=%.4f\n', P2, K1, P1, K0, P0);
    mprintf('x0=%d a=%.4f x1=%.4f b=%.4f x2=%.4f\n', x0, a, x1, b, x2);
end
