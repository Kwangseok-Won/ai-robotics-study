steps = 4;
h = 2 / steps;
t = linspace(0, 2, steps + 1);
x = (t - 1).^2;
v = 2 * (t - 1);
mprintf("First mean = %.2f m/s\n", (x(2) - x(1)) / h);
mprintf("Initial v = %.2f m/s\n", v(1));
areas = (v(1:$-1) + v(2:$)) * h / 2;
mprintf("Displacement = %.2f m\n", sum(areas));
mprintf("Distance = %.2f m\n", sum(abs(diff(x))));

position = 1;
speed = -2;
for k = 1:steps
    position = position + speed * h;
    speed = speed + 2 * h;
end
mprintf("Euler x(2) = %.2f m\n", position);

time = 0.5;
for target_speed = [0, 1]
    err = (time - 1)^2 - target_speed * time;
    grad = [err, -err];
    rates = [2 * (time - 1); target_speed];
    mprintf("Target %d m/s, dL/dt = %.2f m^2/s\n", target_speed, grad * rates);
end
