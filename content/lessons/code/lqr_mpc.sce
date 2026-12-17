// Run with scilab-cli -nb -quit -f content/lessons/code/lqr_mpc.sce
// Angles in degrees. x is the current error, u is the change per sample.
modes = ["matched", "short", "pause"];
mprintf("mode     k       x     LQR   first  second    next\n");
for i = 1:3
    name = modes(i);
    p = 2;
    if name == "short" then
        p = 0;
    end
    x = 4;
    for k = 0:1
        // Differentiate x^2 + 2*u0^2 + (x+u0)^2 + 2*u1^2 + p*(x+u0+u1)^2.
        H = [3+p, p; p, 2+p];
        b = -x * [1+p; p];
        // At absolute step 1 the actuator pauses. Set that input to zero.
        free = [1, 2];
        if name == "pause" then
            free = find(k + [0, 1] <> 1);
        end
        u = zeros(2, 1);
        u(free) = H(free, free) \ b(free);
        u(u == 0) = 0;  // Print signed zero as 0.000.
        mprintf("%-7s %2d %7.3f %7.3f %7.3f %7.3f %7.3f\n", ..
                name, k, x, -x/2, u(1), u(2), x+u(1));
        x = x + u(1);  // Apply only the first input, then plan again.
    end
end
