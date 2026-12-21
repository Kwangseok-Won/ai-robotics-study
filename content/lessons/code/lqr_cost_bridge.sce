// Spring step response. The state contains the error and its derivative.
dt = 0.01;
k = [2.58^2 + 2.77^2, 5*5.5];
d = [2*2.58, 5+5.5];
labels = ["A", "B"];
mprintf("    Time   Position    Squared       Area\n");
for i = 1:2
    F = [0, 1; -k(i), -d(i)];
    transition = expm(F*dt);
    state = [1; 0];
    previous = state(1)^2;
    area = 0;
    for tick = 1:200
        state = transition*state;
        y = 1 - state(1);
        squared = state(1)^2;
        area = area + dt*(previous + squared)/2;
        previous = squared;
        if or(tick == [50 90 110 200])
            mprintf("%s   %.2f %.8f %.8f %.8f\n", labels(i), tick*dt, y, squared, area);
        end
    end
end

// Hold the velocity fixed for one second. Sample each interval at its start.
x0 = 4;
v = -2;
exact = x0^2 + x0*v + v^2/3 + 2*v^2;
mprintf("Exact integral = %.8f\n", exact);
mprintf(" N    Left sum\n");
for n = [1 2 4 8 16]
    h = 1/n;
    t = (0:(n-1))*h;
    x = x0 + v*t;
    left = h*sum(x.^2 + 2*v^2);
    mprintf("%2d  %.8f\n", n, left);
end

// Compare first moves. Choose the best second move for each first move.
moves = [0 -1 -2 -3];
total = zeros(1, 4);
mprintf("  a     b  Now  Rest  Total\n");
for i = 1:4
    a = moves(i);
    x1 = x0 + a;
    b = -x1/2;
    x2 = x1 + b;
    nowCost = x0^2 + 2*a^2;
    restCost = x1^2 + 2*b^2 + 2*x2^2;
    total(i) = nowCost + restCost;
    mprintf("%3d  %4.1f  %3d  %4d  %5d\n", a, b, nowCost, restCost, total(i));
end
[best, index] = min(total);
mprintf("Best a = %d, total = %d\n", moves(index), best);
