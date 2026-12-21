// Rows are plans. Columns are consecutive forces in newtons.
plans = [0 0 0  0  0;
         1 1 0 -1 -1;
         1 0 0  0  0;
         1 1 1  1  1];
labels = ["0"; "A"; "B"; "C"];
dt = 0.2;
goal = 0.25;
mass = 1;
for r = [0.1 0]
    mprintf("r = %.1f\n", r);
    mprintf("Plan   x(m)  v(m/s)       J\n");
    cost = zeros(4, 1);
    for i = 1:4
        x = 0;
        v = 0;
        for k = 1:5
            u = plans(i, k);
            v = v + dt * u / mass;
            x = x + dt * v;
            stage = 5*(x - goal)^2 + 0.1*v^2 + r*u^2;
            cost(i) = cost(i) + stage;
        end
        mprintf("%s    %6.2f  %6.2f  %6.4f\n", labels(i), x, v, cost(i));
    end
    [best, index] = min(cost);
    mprintf("Best plan = %s\n", labels(index));
end
