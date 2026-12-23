% From packages/kinematics: octave-cli --quiet fixtures/make_lagrangian_fixtures.m
%
% Reference values for src/lagrangian.ts, worked out another way:
%   - torques, mass matrix, velocity and gravity terms with the recursive Newton-Euler
%     algorithm of the Modern Robotics library, which knows no energy,
%   - the potential energy as the work of the gravity torque, by quadrature,
%   - the accelerations of the masses as second differences of FKinSpace along the motion,
%   - the mass felt at the End-effector with the Jacobian of the library,
%   - the actions by quadrature over the motion and their flat places by a search,
%   - the elbow that loses parts of its torque with ode45 and ForwardDynamics,
%   - the arm that folds while motor 1 is off with ode45 and the acceleration of joint 1
%     from the library, its angular momenta from differences of FKinSpace.
1;

function out = num(value)
  out = strjoin(arrayfun(@(v) sprintf('%.17g', v), value(:)', 'UniformOutput', false), ', ');
end

% A planar arm with point masses m at the ends of links L, in the form the library wants.
function arm = planar(m, L)
  n = numel(L);
  arm.Mlist = zeros(4, 4, n + 1);
  arm.Glist = zeros(6, 6, n);
  arm.Slist = zeros(6, n);
  for i = 1:n
    arm.Mlist(:, :, i) = RpToTrans(eye(3), [L(i); 0; 0]);
    arm.Glist(:, :, i) = diag([0 0 0 m(i) m(i) m(i)]);
    arm.Slist(:, i) = [0; 0; 1; 0; -sum(L(1:i - 1)); 0];
  end
  arm.Mlist(:, :, n + 1) = eye(4);
  arm.L = L;
end

function p = masspoint(arm, theta, i)
  T = FKinSpace(RpToTrans(eye(3), [sum(arm.L(1:i)); 0; 0]), arm.Slist(:, 1:i), theta(1:i));
  p = T(1:2, 4);
end

% Second derivative of a point along theta + w t + a t^2 / 2, differences of order 8.
function acc = pointacceleration(arm, theta, w, a, i)
  weight = [-1/560, 8/315, -1/5, 8/5, -205/72, 8/5, -1/5, 8/315, -1/560];
  h = 0.01;
  acc = [0; 0];
  for k = -4:4
    t = k * h;
    acc = acc + weight(k + 5) * masspoint(arm, theta + w * t + a * t^2 / 2, i) / h^2;
  end
end

% Joint 1 turns at the constant speed w. Motor 2 gives the chosen parts of its torque.
function dy = elbow(t, y, arm, w, parts, g)
  theta = [-pi / 2 + w * t; y(1)];
  speed = [w; y(2)];
  down = [0; -g; 0];
  c = VelQuadraticForces(theta, speed, arm.Mlist, arm.Glist, arm.Slist);
  hold = GravityForces(theta, down, arm.Mlist, arm.Glist, arm.Slist);
  M = MassMatrix(theta, arm.Mlist, arm.Glist, arm.Slist);
  tau2 = parts(1) * c(2) + parts(2) * hold(2);
  dy = [y(2); (tau2 - c(2) - hold(2)) / M(2, 2)];
end

% Joint 1 without a torque while motor 2 folds the elbow at the constant speed w2.
function dy = shoulder(t, y, arm, w2)
  theta = [y(1); w2 * t];
  c = VelQuadraticForces(theta, [y(2); w2], arm.Mlist, arm.Glist, arm.Slist);
  M = MassMatrix(theta, arm.Mlist, arm.Glist, arm.Slist);
  dy = [y(2); -c(1) / M(1, 1)];
end

% Angular momentum of mass i about joint 1, its velocity by differences of order 8.
function out = turning(arm, m, theta, w, i)
  weight = [1/280, -4/105, 1/5, -4/5, 0, 4/5, -1/5, 4/105, -1/280];
  h = 0.01;
  v = [0; 0];
  for k = -4:4
    v = v + weight(k + 5) * masspoint(arm, theta + w * k * h, i) / h;
  end
  p = masspoint(arm, theta, i);
  out = m(i) * (p(1) * v(2) - p(2) * v(1));
end

function [value, isterminal, direction] = straight(t, y)
  value = y(1);
  isterminal = 1;
  direction = -1;
end

here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
fid = fopen(fullfile(here, 'lagrangian.json'), 'wb');
g = 9.81;
deg = pi / 180;

fprintf(fid, '{\n  "arms": [\n');
% masses, lengths, theta in degrees, speed, acceleration, gravity
cases = {
  [1 1], [1 1], [0 90], [1 0], [0 0], 0
  [1 1], [1 1], [0 90], [2 0], [0 0], 0
  [1 1], [1 1], [0 0], [1 0], [0 0], 0
  [1 1], [1 1], [0 90], [0 1], [0 0], 0
  [1 1], [1 1], [0 90], [1 1], [0 0], 0
  [1 1], [1 1], [0 90], [1 0], [0 0], g
  [1 1], [1 1], [0 90], [1 1], [1 1], g
  [1 1], [1 1], [-90 90], [1 0], [0 0], g
  [1 1], [1 1], [0 30], [2 0], [0 0], 0
  [2 1], [0.5 0.4], [30 45], [1 -0.5], [2 1], g
  [0.7 2.3], [0.9 0.35], [-140 -75], [-1.7 2.9], [-3.1 4.2], g
  [3.2 0.4], [0.45 1.3], [200 130], [2.2 1.1], [0.3 -5.5], 3.71
};
for k = 1:rows(cases)
  [m, L, theta, w, a, gravity] = cases{k, :};
  theta = theta' * deg; w = w'; a = a';
  arm = planar(m, L);
  down = [0; -gravity; 0];
  tau = InverseDynamics(theta, w, a, down, zeros(6, 1), arm.Mlist, arm.Glist, arm.Slist);
  M = MassMatrix(theta, arm.Mlist, arm.Glist, arm.Slist);
  c = VelQuadraticForces(theta, w, arm.Mlist, arm.Glist, arm.Slist);
  hold = GravityForces(theta, down, arm.Mlist, arm.Glist, arm.Slist);
  % P(theta) - P(0) along the straight line in joint space, and P(0) = 0.
  work = @(s) theta' * GravityForces(s * theta, down, arm.Mlist, arm.Glist, arm.Slist);
  P = quadgk(@(s) arrayfun(work, s), 0, 1, 'AbsTol', 1e-11, 'RelTol', 1e-11);
  acc = [pointacceleration(arm, theta, w, a, 1), pointacceleration(arm, theta, w, a, 2)];
  fprintf(fid, ['    { "masses": [%s], "lengths": [%s], "theta": [%s], "speed": [%s], ' ...
    '"acceleration": [%s], "gravity": %s,\n      "tau": [%s], "M": [[%s], [%s]], "c": [%s], ' ...
    '"g": [%s],\n      "kinetic": %s, "potential": %s, "accelerations": [[%s], [%s]] }'], ...
    num(m), num(L), num(theta), num(w), num(a), num(gravity), num(tau), num(M(1, :)), ...
    num(M(2, :)), num(c), num(hold), num(w' * M * w / 2), num(P), num(acc(:, 1)), num(acc(:, 2)));
  if k < rows(cases), fprintf(fid, ','); end
  fprintf(fid, '\n');
end

fprintf(fid, '  ],\n  "links": [\n');
link = planar(2, 0.5);
cases = [30 1 2; 90 1 2; 0 1 2; 0 3 2; 0 3 0; 45 1 2; -60 2.5 -1.5];
for k = 1:rows(cases)
  theta = cases(k, 1) * deg; w = cases(k, 2); a = cases(k, 3);
  tau = InverseDynamics(theta, w, a, [0; -g; 0], zeros(6, 1), link.Mlist, link.Glist, link.Slist);
  hold = GravityForces(theta, [0; -g; 0], link.Mlist, link.Glist, link.Slist);
  fprintf(fid, '    { "theta": %s, "speed": %s, "acceleration": %s, "tau": %s, "g": %s }', ...
    num(theta), num(w), num(a), num(tau), num(hold));
  if k < rows(cases), fprintf(fid, ','); end
  fprintf(fid, '\n');
end

fprintf(fid, '  ],\n  "handMass": [\n');
arm = planar([1 1], [1 1]);
angles = [10 90 120 150];
for k = 1:numel(angles)
  theta = [0; angles(k) * deg];
  J = JacobianSpace(arm.Slist, theta);
  hand = [masspoint(arm, theta, 2); 0];
  linear = J(4:6, :) + VecToso3(J(1:3, 1)) * hand * [1 0] + VecToso3(J(1:3, 2)) * hand * [0 1];
  linear = linear(1:2, :);
  M = MassMatrix(theta, arm.Mlist, arm.Glist, arm.Slist);
  felt = inv(linear') * M * inv(linear);
  u = [cos(sum(theta)); sin(sum(theta))];
  n = [-u(2); u(1)];
  fprintf(fid, '    { "q2": %s, "along": %s, "across": %s, "coupling": %s }', num(theta(2)), ...
    num(u' * felt * u), num(n' * felt * n), num(u' * felt * n));
  if k < numel(angles), fprintf(fid, ','); end
  fprintf(fid, '\n');
end

fprintf(fid, '  ],\n  "throws": [\n');
tight = {'AbsTol', 1e-11, 'RelTol', 1e-11};
throwaction = @(h, T, s) quadgk(@(t) (4 * h / T * (1 - 2 * t / T)).^2 / 2 ...
  - s * g * 4 * h * (t / T) .* (1 - t / T), 0, T, tight{:});
cases = [0 1 1; 0.5 1 1; 1.23 1 1; 2 1 1; -1.5 1 1; 1 1 -1; -1.23 1 -1; 0.4 0.5 1; 3 1.5 1];
for k = 1:rows(cases)
  fprintf(fid, '    { "height": %s, "duration": %s, "sign": %s, "action": %s }', ...
    num(cases(k, 1)), num(cases(k, 2)), num(cases(k, 3)), ...
    num(throwaction(cases(k, 1), cases(k, 2), cases(k, 3))));
  if k < rows(cases), fprintf(fid, ','); end
  fprintf(fid, '\n');
end
found = fminbnd(@(h) throwaction(h, 1, 1), 0, 3, optimset('TolX', 1e-9));
mirrored = fminbnd(@(h) throwaction(h, 1, -1), -3, 0, optimset('TolX', 1e-9));
fprintf(fid, '  ],\n  "flatHeight": %s,\n  "flatHeightOfSum": %s,\n  "detours": [\n', ...
  num(found), num(mirrored));

cases = [0.5 1; 0.5 2; 1 1; 1 2; -0.7 pi / 2];
for k = 1:rows(cases)
  A = cases(k, 1); T = cases(k, 2);
  S = quadgk(@(t) (A * pi / T * cos(pi * t / T)).^2 / 2 - 4 * (A * sin(pi * t / T)).^2 / 2, 0, T, tight{:});
  fprintf(fid, '    { "size": %s, "duration": %s, "action": %s }', num(A), num(T), num(S));
  if k < rows(cases), fprintf(fid, ','); end
  fprintf(fid, '\n');
end

% Time at which the elbow is straight, and its angle on the way, after leaving out parts.
fprintf(fid, '  ],\n  "elbows": [\n');
options = odeset('RelTol', 1e-10, 'AbsTol', 1e-11, 'Events', @straight);
cases = [1 0 1; 2 0 1; 1 0 0; 2 0 0];
for k = 1:rows(cases)
  w = cases(k, 1); parts = cases(k, 2:3);
  f = @(t, y) elbow(t, y, arm, w, parts, g);
  [~, ~, te] = ode45(f, [0 3], [pi / 2; 0], options);
  [~, y] = ode45(f, [0 0.2 0.4], [pi / 2; 0], options);
  fprintf(fid, '    { "speed": %s, "velocity": %s, "gravity": %s, "straight": %s, "after": [%s] }', ...
    num(w), num(parts(1)), num(parts(2)), num(te(1)), num(y(2:3, 1) / deg));
  if k < rows(cases), fprintf(fid, ','); end
  fprintf(fid, '\n');
end
% Without gravity in the way the elbow obeys the pendulum equation: a quarter period.
fprintf(fid, '  ],\n  "quarterPeriod": %s,\n  "folds": [\n', num(ellipke(0.5)));

% The elbow bends from straight to folded. Motor 1 is off, or it holds the speed of joint 1.
cases = {[1 1], [1 1], 1, 0.4; [1 1], [1 1], 1, 1; [2 1], [0.5 0.4], 0.8, -0.3; ...
  [0.7 2.3], [0.9 0.35], 2.5, 1.7};
options = odeset('RelTol', 1e-11, 'AbsTol', 1e-12);
for k = 1:rows(cases)
  [m, L, w2, start] = cases{k, :};
  folding = planar(m, L);
  times = linspace(0, pi / w2, 5);
  [~, Y] = ode45(@(t, y) shoulder(t, y, folding, w2), times, [0; start], options);
  held = @(t) InverseDynamics([start * t; w2 * t], [start; w2], [0; 0], [0; 0; 0], zeros(6, 1), ...
    folding.Mlist, folding.Glist, folding.Slist)(1);
  off = zeros(5, 2);
  on = zeros(5, 2);
  for i = 1:5
    theta = [Y(i, 1); w2 * times(i)];
    for j = 1:2
      off(i, j) = turning(folding, m, theta, [Y(i, 2); w2], j);
      on(i, j) = turning(folding, m, theta, [start; w2], j);
    end
  end
  push = quadgk(@(t) arrayfun(held, t), 0, pi / w2, tight{:});
  fprintf(fid, ['    { "masses": [%s], "lengths": [%s], "elbowSpeed": %s, "start": %s,\n' ...
    '      "q1": [%s], "w1": [%s],\n      "off": [[%s], [%s]],\n      "held": [[%s], [%s]],\n' ...
    '      "torque": [%s], "push": %s }'], num(m), num(L), num(w2), num(start), num(Y(:, 1)), ...
    num(Y(:, 2)), num(off(:, 1)), num(off(:, 2)), num(on(:, 1)), num(on(:, 2)), ...
    num(arrayfun(held, times)), num(push));
  if k < rows(cases), fprintf(fid, ','); end
  fprintf(fid, '\n');
end
fprintf(fid, '  ]\n}\n');
assert(fclose(fid) == 0);
