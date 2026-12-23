// A force f at the point p as a wrench [moment; fx; fy].
function w = wrench(p, f)
    w = [p(1) * f(2) - p(2) * f(1); f(1); f(2)];
endfunction

// Example 12.9. A block on two fingers that accelerate to the left with a (over g).
F1 = wrench([-3 -1], [-1 1] / sqrt(2)); // edges of the friction cone, mu = 1
F2 = wrench([-3 -1], [1 1] / sqrt(2));
F3 = wrench([1 1], [-1 0]);
mprintf("a / g     k1     k2     k3\n");
for a = 0:6
    k = [F1 F2 F3] \ [0; -a; 1]; // (12.33) with m g = 1
    k(abs(k) < 1e-9) = 0; // rounding error
    answer = "carried";
    if min(k) < 0 then
        answer = "slips";
    end
    mprintf("%5d %6.2f %6.2f %6.2f  %s\n", a, k', answer);
end

// Example 12.11. Three equal stones with sides 1, 1, 1 and 2 form an arch on a tray.
h = sqrt(3) / 2;
stone = [-7/6 7/9*h; 7/6 7/9*h; 0 14/9*h]; // centres of mass
weight = [1 1 1] / 3; // of each stone, try [1 1 2] / 4
// Contact point, normal into the first stone, first and second stone (0 is the tray).
contact = [-2 0 0 1 1 0; -1 0 0 1 1 0; 1 0 0 1 2 0; 2 0 0 1 2 0
           -0.5 h -h -0.5 1 3; -1 2*h -h -0.5 1 3
           0.5 h h -0.5 2 3; 1 2*h h -0.5 2 3];
mprintf("\n mu    largest a / g\n");
warning("off"); // karmarkar warns where no solution exists
for mu = [0.30 0.35 0.40 0.50 0.60 0.80 1.00]
    A = zeros(9, 17); // two forces at each contact and the acceleration
    b = zeros(9, 1);
    for i = 1:8
        p = contact(i, 1:2);
        n = contact(i, 3:4);
        t = [-n(2) n(1)];
        w = [wrench(p, n + mu * t) wrench(p, n - mu * t)];
        first = 3 * contact(i, 5) + (-2:0);
        A(first, 2 * i + (-1:0)) = w;
        if contact(i, 6) > 0 then
            second = 3 * contact(i, 6) + (-2:0);
            A(second, 2 * i + (-1:0)) = -w; // the opposite force
        end
    end
    for i = 1:3
        row = 3 * i + (-2:0);
        A(row, 17) = -weight(i) * wrench(stone(i, :), [-1 0]);
        b(row) = weight(i) * wrench(stone(i, :), [0 1]);
    end
    // Linear program: A x = b, all x >= 0, -x(17) as small as possible.
    cost = [zeros(16, 1); -1];
    [x, f, flag] = karmarkar(A, b, cost);
    if flag == 1 then
        mprintf("%.2f   %.3f\n", mu, x(17));
    else
        mprintf("%.2f   falls at rest\n", mu);
    end
end
