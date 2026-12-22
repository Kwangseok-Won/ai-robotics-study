// Steer a car round a corner towards a point ahead of it (pure pursuit).
wheels_react_late = %t;  // Try %f for wheels that turn at once
wheelbase = 2.79; speed = 5; dt = 0.025;
if wheels_react_late then
    delay_steps = 10; lag = 0.27;
else
    delay_steps = 0; lag = 0.001;
end

// 20 m straight ahead, a left corner with a radius of 10 m, then straight on.
s = linspace(0, 60 + 5 * %pi, 7572);
turned = min(max((s - 20) / 10, 0), %pi / 2);
path_x = min(s, 20) + 10 * sin(turned);
path_y = 10 * (1 - cos(turned)) + max(s - 20 - 5 * %pi, 0);

for distance = [5, 10]
    curvature = 2 * 1.5 / distance^2;
    angle = atan(wheelbase * curvature) * 180 / %pi;
    mprintf("Goal %4.1f m away: %4.1f deg\n", distance, angle);
end

for lookahead = [5, 8, 15]
    x = 0; y = 0; heading = 0; steer = 0; worst = 0;
    commands = zeros(1, delay_steps);
    while y < 35
        dx = path_x - x;
        dy = path_y - y;
        distance = sqrt(dx.^2 + dy.^2);
        [gap, near] = min(distance);
        worst = max(worst, gap);
        goal = near - 1 + find(distance(near:$) >= lookahead, 1);
        left = cos(heading) * dy(goal) - sin(heading) * dx(goal);
        curvature = 2 * left / distance(goal)^2;
        commands = [commands, atan(wheelbase * curvature)];
        // The front wheels get the command late and then approach it.
        change = (commands(1) - steer) * (1 - exp(-dt / lag));
        commands(1) = [];
        turn = speed * dt * tan(steer + change / 2) / wheelbase;
        x = x + speed * dt * cos(heading + turn / 2);
        y = y + speed * dt * sin(heading + turn / 2);
        heading = heading + turn;
        steer = steer + change;
    end
    mprintf("Look %4.1f m ahead: %.2f m off the path at most\n", ...
            lookahead, worst);
end
