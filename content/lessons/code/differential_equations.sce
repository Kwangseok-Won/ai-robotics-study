mass = 2;
b = 2;
force = 4;
v0 = 0;
terminal = force / b;
tau = mass / b;

for t = [1, 2]
    decay = exp(-t / tau);
    v = terminal + (v0 - terminal) * decay;
    x = terminal * t + (v0 - terminal) * tau * (1 - decay);
    a = (force - b * v) / mass;
    mprintf("x(%d) = %.6f, v(%d) = %.6f, a(%d) = %.6f\n", t, x, t, v, t, a);
end

mprintf("Euler h, x(2), v(2)\n");
for h = [1, 0.5, 0.25, 0.125]
    x = 0;
    v = v0;
    for k = 1:round(2 / h)
        x = x + h * v;
        v = v + h * (force - b * v) / mass;
    end
    mprintf("%.3f, %.6f, %.6f\n", h, x, v);
end
