% Reference values for cart-pole-mppi.ts, quadrotor-tracking.ts and output-limits.ts in
% packages/kinematics/src.
% The mass matrix is solved numerically here, and the cubic comes from polyfit, so none of
% the closed forms of the TypeScript code are repeated.
1;

function s = euler_step(s, force, p)
  % One step of MuJoCo's Euler integrator: the damping is taken at the end of the step.
  M = [p.cart + p.pole, p.pole * p.half * cos(s(2));
       p.pole * p.half * cos(s(2)), p.inertia + p.pole * p.half^2];
  push = [force + p.pole * p.half * sin(s(2)) * s(4)^2 - p.damping * s(3);
          p.pole * p.half * 9.81 * sin(s(2)) - p.damping * s(4)];
  s(3:4) = s(3:4) + p.h * ((M + p.h * p.damping * eye(2)) \ push);
  s(1:2) = s(1:2) + p.h * s(3:4);
end

function [cost, states] = rollout_cost(s, forces, p, P)
  cost = 0;
  states = zeros(4, numel(forces));
  for k = 1:numel(forces)
    s = euler_step(s, forces(k), p);
    states(:, k) = s;
    cost = cost + s' * diag([10 50 1 1]) * s + 1e-4 * forces(k)^2;
  end
  cost = cost + s' * P * s;
end

function forces = through_knots(knots)
  steps = [0 13 26 39] / 39;
  forces = polyval(polyfit(steps, knots, 3), (0:39) / 39);
  forces = max(-300, min(300, forces));
end

function m = capsule(radius, len)
  m = 1000 * pi * radius^2 * (len + 4 * radius / 3);
end

p.h = 0.01;
p.damping = 1;
p.half = hypot(0.001, 0.6) / 2;
p.cart = capsule(0.1, 0.2);
p.pole = capsule(0.049, 2 * p.half);
% The inertia of a capsule by adding thin discs along its axis.
r = 0.049;
z = linspace(-p.half - r, p.half + r, 400001);
z = (z(1:end-1) + z(2:end)) / 2;
dz = z(2) - z(1);
over = max(0, abs(z) - p.half);
disc = pi * max(0, r^2 - over.^2);
p.inertia = 1000 * sum(disc .* z.^2 + disc.^2 / (4 * pi)) * dz;

% Linearize one step about the upright pole and iterate the Riccati equation.
A = zeros(4);
e = 1e-6;
for j = 1:4
  d = zeros(4, 1);
  d(j) = e;
  A(:, j) = (euler_step(d, 0, p) - euler_step(-d, 0, p)) / (2 * e);
end
B = (euler_step(zeros(4, 1), 1, p) - euler_step(zeros(4, 1), -1, p)) / 2;
P = diag([10 50 1 1]);
for i = 1:5000
  K = (1e-4 + B' * P * B) \ (B' * P * A);
  P = diag([10 50 1 1]) + A' * P * (A - B * K);
  P = (P + P') / 2;
end
out.terminal = P;

% How fast a small lean grows in continuous time when nothing pushes the cart.
M = [p.cart + p.pole, p.pole * p.half; p.pole * p.half, p.inertia + p.pole * p.half^2];
fall = [0 0; 0 p.pole * p.half * 9.81];
out.growth = max(real(eig([zeros(2), eye(2); M \ fall, -p.damping * inv(M)])));
P = round(P * 1e4) / 1e4;

starts = [0 0.05 0 0; 0.1 -0.08 0.3 0.5; -0.4 0.15 0 -1.2]';
knots = [0 0 0 0; 20 20 20 20; 40 -10 5 0; -30 25 -60 80; 250 340 320 -330];
cases = {};
for i = 1:columns(starts)
  for j = 1:rows(knots)
    forces = through_knots(knots(j, :));
    [cost, states] = rollout_cost(starts(:, i), forces, p, P);
    row.start = starts(:, i)';
    row.knots = knots(j, :);
    row.middle = forces(21);
    row.final = states(:, end)';
    row.cost = cost;
    cases{end+1} = row;
  end
end
out.rollouts = cases;

% Weights of the four plans that the lesson works out by hand.
costs = [];
for force = [0 20 40 60]
  costs(end+1) = rollout_cost([0; 0.05; 0; 0], force * ones(1, 40), p, P);
end
out.handCosts = costs;
mixes = {};
for temperature = [0.01 0.1 1 10]
  scaled = (costs - min(costs)) / (max(costs) - min(costs));
  w = exp(-scaled / temperature);
  w = w / sum(w);
  mix.temperature = temperature;
  mix.weights = w;
  mix.force = w * [0; 20; 40; 60];
  mix.effective = 1 / (w * w');
  mix.cost = rollout_cost([0; 0.05; 0; 0], mix.force * ones(1, 40), p, P);
  mixes{end+1} = mix;
end
out.mixes = mixes;

% A drone on a level circle: the thrust balances gravity and turns the velocity.
flights = {};
for speed = [0 5 10.2 13.4 14.8 14.9 15.7]
  thrust = 0.75 * [speed^2 / 5; 9.81];
  flight.speed = speed;
  flight.thrust = norm(thrust);
  flight.lean = acos(thrust(2) / norm(thrust));
  flight.feasible = norm(thrust) <= 4 * 8.5;
  flights{end+1} = flight;
end
out.flights = flights;
out.fastest = fzero(@(v) 0.75 * norm([v^2 / 5, 9.81]) - 4 * 8.5, [5 30]);

% A tank at 74 degrees, a plan that peaks after 4 of 10 minutes, and a limit of 80 degrees.
limits = {};
for peak = [78 79.5 80 82 84]
  t = 1:10;
  rise = 74 + (peak - 74) * sin(pi * t / 8).^2;
  fall = 78 + (peak - 78) * cos(pi * (t - 4) / 12).^2;
  values = [rise(1:4), fall(5:10)];
  over = values - 80;
  limit.peak = peak;
  limit.values = values;
  limit.soft = sum(over(over > 0).^2);
  limit.setpoint = over * over';
  limits{end+1} = limit;
end
out.limits = limits;

here = fileparts(mfilename('fullpath'));
fid = fopen(fullfile(here, 'cart-pole-mppi.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '%s\n', jsonencode(out));
assert(fclose(fid) == 0);
