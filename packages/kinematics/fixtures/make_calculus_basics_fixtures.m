% Compare explicit Euler with the exact polynomial, integrated velocity and
% independently differentiated tracking costs for fixed and moving targets.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
position = [1, -2, 1];
velocity = polyder(position);
rows = [];
for steps = [4, 8, 16, 32, 64]
    h = 2 / steps;
    t = 0:h:2;
    x = polyval(position, t);
    v = polyval(velocity, t);
    displacement = cumtrapz(t, v);
    distance = cumtrapz(t, abs(v));
    % The last frame has no forward interval.
    avg = [diff(x) / h, NaN];
    euler_x = x(1);
    euler_v = v(1);
    for i = 1:length(t)
        for speed = [0, 1]
            error_poly = position - [0, speed, 0];
            loss = conv(error_poly, error_poly) / 2;
            r = t(i) * speed;
            cost = @(p, q) (p - q)^2 / 2;
            dx = cost(x(i) + 0.5, r) - cost(x(i) - 0.5, r);
            dr = cost(x(i), r + 0.5) - cost(x(i), r - 0.5);
            rows(end+1,:) = [steps, i-1, speed, t(i), x(i), v(i), avg(i), ...
                displacement(i), distance(i), euler_x, euler_v, r, ...
                polyval(loss, t(i)), dx, dr, polyval(polyder(loss), t(i))];
        end
        [euler_x, euler_v] = EulerStep(euler_x, euler_v, 2, h);
    end
end
dlmwrite(fullfile(here, 'calculus-basics.csv'), rows, 'precision', '%.16g');
