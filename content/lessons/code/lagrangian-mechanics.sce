// Motor torques of a two-joint arm: by formula and from the energies alone.
speed = [1; 0];  // rad/s of joint 1 and joint 2, try [1; 1]
angle = [0; %pi / 2];
acceleration = [0; 0];
gravity = 0;  // m/s^2: 0 on a table, 9.81 for an arm that stands upright

// Links of 1 m with 1 kg at each end. Kinetic minus potential energy.
function value = L(q, w)
    v1 = w(1) * [-sin(q(1)); cos(q(1))];
    v2 = v1 + (w(1) + w(2)) * [-sin(q(1) + q(2)); cos(q(1) + q(2))];
    height = 2 * sin(q(1)) + sin(q(1) + q(2));
    value = (sum(v1.^2) + sum(v2.^2)) / 2 - gravity * height;
endfunction

// Move one of the two values a little and leave all others alone.
h = 1e-4;
function p = speed_slope(t)
    q = angle + speed * t + acceleration * t^2 / 2;
    w = speed + acceleration * t;
    p = [L(q, w + [h; 0]) - L(q, w - [h; 0]); ..
         L(q, w + [0; h]) - L(q, w - [0; h])] / (2 * h);
endfunction
angle_slope = [L(angle + [h; 0], speed) - L(angle - [h; 0], speed); ..
               L(angle + [0; h], speed) - L(angle - [0; h], speed)] / (2 * h);

// Equation (8.3): growth of the speed slope minus the angle slope.
growth = (speed_slope(h) - speed_slope(-h)) / (2 * h);
from_energies = growth - angle_slope;

// Equations (8.9) and (8.10): mass matrix, velocity terms, gravity terms.
c2 = cos(angle(2));
s2 = sin(angle(2));
M = [3 + 2 * c2, 1 + c2; 1 + c2, 1];
c = s2 * [-(2 * speed(1) * speed(2) + speed(2)^2); speed(1)^2];
g = gravity * [2 * cos(angle(1)) + cos(sum(angle)); cos(sum(angle))];
parts = [M * acceleration, c, g];

names = ["M * acceleration", "velocity terms", "gravity terms", ..
         "sum", "from energies"];
tau = round(100 * [parts, sum(parts, "c"), from_energies]) / 100 + 0;
mprintf("N m               Joint 1  Joint 2\n");
for k = 1:5
    mprintf("%-16s  %7.2f  %7.2f\n", names(k), tau(1, k), tau(2, k));
end
