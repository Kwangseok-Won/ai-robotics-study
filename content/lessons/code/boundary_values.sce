c = -1.0;
x = [0, %pi / 4, %pi / 2];
y = cos(2 * x) + c * sin(2 * x);
mprintf("y(0) = %.3f, y(pi/4) = %.3f, y(pi/2) = %.3f\n", y(1), y(2), y(3));
mprintf("initial slope = %.3f\n", 2 * c);
for t = [0, 1, 2]
    mprintf("t = %d, center = %.6f\n", t, exp(-t) * sin(%pi / 2));
end
