% From packages/kinematics: octave-cli --quiet fixtures/make_hamiltonian_fixtures.m
%
% Reference values for src/hamiltonian.ts, worked out another way:
%   - explicit Euler with ForwardDynamics and EulerStep of the Modern Robotics library,
%     the pendulum as an arm with one joint,
%   - the semi-implicit method as two shears of the phase plane,
%   - the Runge-Kutta method from its Butcher table,
%   - the motion itself with ode45 at tight tolerances, its period from an elliptic integral,
%   - the area of a patch as the integral of the determinant of the derivative of the map,
%   - the second height of the crane load from the cubic equation of the two conserved
%     numbers, its path with ode45 in spherical coordinates,
%   - the turning angles of a weak motor from the energy alone,
%   - the energy of a falling arm with two joints from the library.
1;

function out = num(value)
  out = strjoin(arrayfun(@(v) sprintf('%.17g', v), value(:)', 'UniformOutput', false), ', ');
end

function H = energy(q, p)
  H = p.^2 / 2 + 9.81 * (1 - cos(q));
end

% The pendulum as an arm with one joint about the y-axis and a point mass 1 m below it.
function next = libraryStep(x, h)
  persistent M G S
  if isempty(M)
    M = cat(3, RpToTrans(eye(3), [0; 0; -1]), eye(4));
    G = diag([0, 0, 0, 1, 1, 1]);
    S = [0; 1; 0; 0; 0; 0];
  end
  a = ForwardDynamics(x(1), x(2), 0, [0; 0; -9.81], zeros(6, 1), M, G, S);
  [q, v] = EulerStep(x(1), x(2), a, h);
  next = [q; v];
end

% First p, then theta: each line pushes the phase plane sideways without changing areas.
function x = shears(x, h)
  x = x + [0; 1] * (-h * 9.81 * sin(x(1)));
  x = [1, h; 0, 1] * x;
end

function x = butcher(x, h)
  A = [0 0 0 0; 1/2 0 0 0; 0 1/2 0 0; 0 0 1 0];
  b = [1/6; 1/3; 1/3; 1/6];
  K = zeros(2, 4);
  for i = 1:4
    y = x + h * K * A(i, :)';
    K(:, i) = [y(2); -9.81 * sin(y(1))];
  end
  x = x + h * K * b;
end

% The run of the lesson: from 90 degrees at rest until the time is up or the top is passed.
function X = swing(step, h, duration)
  X = [pi / 2; 0];
  for k = 1:round(duration / h)
    X(:, end + 1) = step(X(:, end), h);
    if abs(X(1, end)) >= pi
      break;
    end
  end
end

function text = runText(name, step, h, duration)
  X = swing(step, h, duration);
  E = energy(X(1, :), X(2, :));
  i = find(X(2, 1:end-1) .* X(2, 2:end) < 0);
  pair = [X(1, i); X(1, i + 1)];
  [~, far] = max(abs(pair), [], 1);
  turns = pair(sub2ind(size(pair), far, 1:numel(i)));
  text = sprintf(['{"method": "%s", "h": %s, "steps": %d, "over": %d, "end": [%s], ' ...
                  '"first": [%s], "lowest": %s, "highest": %s, "last": %s, "turns": [%s]}'], ...
                 name, num(h), columns(X) - 1, abs(X(1, end)) >= pi, num(X(:, end)), ...
                 num(X(:, 2)), num(min(E)), num(max(E)), num(E(end)), num(turns));
end

function dx = pendulum(x, b)
  n = numel(x) / 2;
  dx = [x(n+1:end); -9.81 * sin(x(1:n)) - b * x(n+1:end)];
end

function out = tight(varargin)
  out = odeset('RelTol', 1e-12, 'AbsTol', 1e-13, varargin{:});
end

% Integral over the starting patch of the determinant of the derivative of the map.
function ratio = areaRatio(rule, h, count)
  n = 240;
  s = ((1:n) - 0.5) / n * 2 - 1;
  [Q, P] = meshgrid(pi / 3 + pi / 6 * s, s);
  D = ones(n);
  for k = 1:count
    switch rule
      case 'explicit'
        D = D .* (1 + h^2 * 9.81 * cos(Q));
        [Q, P] = deal(Q + h * P, P - h * 9.81 * sin(Q));
      case 'semi'
        slope = -h * 9.81 * cos(Q);
        D = D .* ((1 + h * slope) * 1 - h * slope);
        P = P - h * 9.81 * sin(Q);
        Q = Q + h * P;
    end
  end
  ratio = mean(D(:));
end

function text = patchText(name, b, times)
  n = 100;
  s = (0:n-1) / n * 2 - 1;
  q = [s, ones(1, n), -s, -ones(1, n)] * pi / 6 + pi / 3;
  p = [-ones(1, n), s, ones(1, n), -s];
  [~, X] = ode45(@(t, x) pendulum(x, b), [0, times], [q, p]', tight());
  frames = {};
  for i = 1:numel(times)
    qs = X(i + 1, 1:4*n);
    ps = X(i + 1, 4*n+1:end);
    frames{i} = sprintf('{"t": %s, "area": %s, "theta": %s, "p": %s}', num(times(i)), ...
                       num(polyarea(qs, ps) / (pi / 3 * 2)), num(max(qs) - min(qs)), ...
                       num(max(ps) - min(ps)));
  end
  text = sprintf('{"rule": "%s", "friction": %s, "frames": [%s]}', name, num(b), strjoin(frames, ', '));
end

% Load on the cable in spherical coordinates [theta, phi, pTheta]; pPhi is a constant.
function dx = load3(x, J, l)
  dx = [x(3) / l^2; J / (l * sin(x(1)))^2; ...
        J^2 * cos(x(1)) / (l^2 * sin(x(1))^3) - 9.81 * l * sin(x(1))];
end

here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

parts = {};

% ---- Runs from 90 degrees ----
runs = {};
for h = [0.04, 0.03, 0.02, 0.01, 0.1]
  runs{end + 1} = runText('explicit', @libraryStep, h, 20);
end
for h = [0.04, 0.02, 0.01, 0.1]
  runs{end + 1} = runText('semi-implicit', @shears, h, 20);
end
for h = [0.04, 0.02, 0.1]
  runs{end + 1} = runText('rk4', @butcher, h, 20);
end
parts{end + 1} = sprintf('"runs": [\n    %s\n  ]', strjoin(runs, sprintf(',\n    ')));

% ---- The same number of torques per second for one hour ----
long = {};
x = [pi / 2; 0];
band = energy(x(1), x(2)) * [1, 1];
for k = 1:144000
  x(2) = x(2) - 0.025 * 9.81 * sin(x(1));
  x(1) = x(1) + 0.025 * x(2);
  e = x(2)^2 / 2 + 9.81 * (1 - cos(x(1)));
  band = [min(band(1), e), max(band(2), e)];
  if k == 800
    long{end + 1} = sprintf('{"method": "semi-implicit", "h": 0.025, "t": 20, "lowest": %s, "highest": %s, "last": %s}', num(band(1)), num(band(2)), num(e));
  end
end
long{end + 1} = sprintf('{"method": "semi-implicit", "h": 0.025, "t": 3600, "lowest": %s, "highest": %s, "last": %s}', num(band(1)), num(band(2)), num(e));
x = [pi / 2; 0];
band = energy(x(1), x(2)) * [1, 1];
for k = 1:36000
  x = butcher(x, 0.1);
  e = energy(x(1), x(2));
  band = [min(band(1), e), max(band(2), e)];
  if k == 200
    long{end + 1} = sprintf('{"method": "rk4", "h": 0.1, "t": 20, "lowest": %s, "highest": %s, "last": %s}', num(band(1)), num(band(2)), num(e));
  end
end
long{end + 1} = sprintf('{"method": "rk4", "h": 0.1, "t": 3600, "lowest": %s, "highest": %s, "last": %s}', num(band(1)), num(band(2)), num(e));
parts{end + 1} = sprintf('"hour": [\n    %s\n  ]', strjoin(long, sprintf(',\n    ')));

% ---- The motion itself: energy, largest angle, period ----
states = {};
for start = [pi / 2, 0; 0, 6.2; 0, 6.3; pi / 6, 0; pi / 3, 2]'
  H = energy(start(1), start(2));
  k = sqrt(H / 19.62);
  if k < 1
    angle = 2 * asin(k);
    T = 4 / sqrt(9.81) * ellipke(k^2);
  else
    angle = -1;
    T = 2 / (k * sqrt(9.81)) * ellipke(1 / k^2);
  end
  [~, X] = ode45(@(t, x) pendulum(x, 0), [0, T], start, tight());
  turn = X(end, 1) - start(1);
  assert(abs(turn - 2 * pi * (k > 1)) < 1e-8 && abs(X(end, 2) - start(2)) < 1e-8);
  [~, X] = ode45(@(t, x) pendulum(x, 0), [0, 1.3], start, tight());
  states{end + 1} = sprintf('{"start": [%s], "energy": %s, "angle": %s, "period": %s, "after": [%s]}', ...
                            num(start), num(H), num(angle), num(T), num(X(end, :)));
end
parts{end + 1} = sprintf('"states": [\n    %s\n  ]', strjoin(states, sprintf(',\n    ')));
parts{end + 1} = sprintf('"border": [%s]', num([energy(pi, 0), sqrt(2 * energy(pi, 0))]));

% ---- The corrected energy of the semi-implicit method over 20 s ----
bands = {};
for h = [0.04, 0.1]
  X = swing(@shears, h, 20);
  E = energy(X(1, :), X(2, :));
  C = E - h / 2 * X(2, :) .* (9.81 * sin(X(1, :)));
  bands{end + 1} = sprintf('{"h": %s, "energy": [%s], "corrected": [%s]}', num(h), num([min(E), max(E)]), num([min(C), max(C)]));
end
parts{end + 1} = sprintf('"corrected": [%s]', strjoin(bands, ', '));

% ---- Patch of starting states ----
patch = {patchText('motion', 0, [2, 4]), patchText('friction', 0.5, [2, 4])};
for rule = {'explicit', 'semi'}
  patch{end + 1} = sprintf('{"rule": "%s", "ratios": [%s]}', rule{1}, ...
                           num([areaRatio(rule{1}, 0.04, 25), areaRatio(rule{1}, 0.04, 50), areaRatio(rule{1}, 0.04, 100)]));
end
parts{end + 1} = sprintf('"patch": [\n    %s\n  ]', strjoin(patch, sprintf(',\n    ')));

% ---- Explicit Euler hides friction: 10 degrees, h = 0.01 s, b = 0.0981, 10 s ----
b = 0.0981;
x = [pi / 18; 0];
for k = 1:1000
  x = [1, 0.01; 0, 1 - 0.01 * b] * x + [0; -0.0981 * sin(x(1))];
end
[~, X] = ode45(@(t, x) pendulum(x, b), [0, 10], [pi / 18; 0], tight());
parts{end + 1} = sprintf('"hidden": {"friction": %s, "shown": %s, "real": %s}', num(b), ...
                         num(energy(x(1), x(2)) / energy(pi / 18, 0)), ...
                         num(energy(X(end, 1), X(end, 2)) / energy(pi / 18, 0)));

% ---- Bead on a wire that turns with 2 rad/s, 1 kg, from 0.1 m ----
[t, X] = ode45(@(t, x) [x(2); 4 * x(1)], linspace(0, 1, 2001), [0.1; 0], tight());
r = X(end, 1);
v = X(end, 2);
work = trapz(t, 2 * X(:, 1) .* X(:, 2) * 2 * 2);
parts{end + 1} = sprintf('"bead": {"r": %s, "energy": %s, "hamiltonian": %s, "start": %s, "work": %s}', ...
                         num(r), num((v^2 + 4 * r^2) / 2), num((v^2 - 4 * r^2) / 2), num(4 * 0.1^2 / 2), num(work));

% ---- Momentum observer: r' = K (push - r) ----
[~, X] = ode45(@(t, r) 50 * (2 - r), [0, 0.02], 0, tight());
delay = fzero(@(t) 2 * (1 - expm(-50 * t)) - 0.5, [0, 0.02]);
parts{end + 1} = sprintf('"observer": {"after": %s, "delay": %s}', num(X(end)), num(delay));

% ---- Weak motor that pushes along the motion: m g l (cos a - cos b) = torque (a + b) ----
motors = {};
for torque = [0.5, 1, 2]
  turns = [];
  a = 0;
  steepest = pi - asin(torque / 9.81);
  gap = @(a, b) 9.81 * (cos(a) - cos(b)) - torque * (a + b);
  % Gravity takes back most between a and `steepest`. When even that is less than the work
  % of the motor, the pendulum goes over the top.
  while gap(a, steepest) >= 0
    a = fzero(@(b) gap(a, b), [max(a, asin(torque / 9.81)), steepest]);
    turns(end + 1) = a;
  end
  path = turns(1) + sum(turns(1:end-1) + turns(2:end)) + turns(end) + pi;
  motors{end + 1} = sprintf('{"torque": %s, "holds": %s, "turns": [%s], "work": %s}', num(torque), ...
                            num(asin(torque / 9.81)), num(turns), num(torque * path));
end
parts{end + 1} = sprintf('"motor": [\n    %s\n  ]', strjoin(motors, sprintf(',\n    ')));

% ---- Crane: 1 kg, cable 2 m, start 30 degrees ----
loads = {};
circle = 2 * sin(pi / 6) * sqrt(9.81 * 2 * sin(pi / 6) * tan(pi / 6));
for J = [0.5, 1, 2, circle]
  v = J / (2 * sin(pi / 6));
  % 2 g l^3 (cos a - cos theta) sin^2 theta = l^2 v^2 (sin^2 a - sin^2 theta), u = cos theta
  s = v^2 / (9.81 * 2);
  u0 = cos(pi / 6);
  u = roots([2, s - 2 * u0, -2, 2 * u0 - s * u0^2]);
  u = u(abs(u) <= 1 + 1e-9);
  [~, i] = max(abs(u - u0));
  if J == circle
    other = u0;
  else
    other = u(i);
  end
  [~, X] = ode45(@(t, x) load3(x, J, 2), [0, 3], [pi / 6; 0; 0], tight());
  q = X(end, 1);
  phi = X(end, 2);
  loads{end + 1} = sprintf('{"momentum": %s, "other": %s, "energy": %s, "after": [%s]}', num(J), num(acos(other)), ...
                           num(v^2 / 2 + 9.81 * 2 * (1 - u0)), num([2*sin(q)*cos(phi), 2*sin(q)*sin(phi), -2*cos(q)]));
end
parts{end + 1} = sprintf('"crane": {"circle": %s, "loads": [\n    %s\n  ]}', num(circle), strjoin(loads, sprintf(',\n    ')));

% ---- An arm with two joints falls from horizontal: 1 kg at the end of each link of 1 m ----
M = cat(3, RpToTrans(eye(3), [1; 0; 0]), RpToTrans(eye(3), [1; 0; 0]), eye(4));
G = cat(3, diag([0, 0, 0, 1, 1, 1]), diag([0, 0, 0, 1, 1, 1]));
S = [0, 0; 0, 0; 1, 1; 0, 0; 0, -1; 0, 0];
g = [0; -9.81; 0];
force = @(q, v) ForwardDynamics(q, v, [0; 0], g, zeros(6, 1), M, G, S);
total = @(q, v) v' * MassMatrix(q, M, G, S) * v / 2 + 9.81 * (2 * sin(q(1)) + sin(q(1) + q(2)));
gains = {};
for rule = {'explicit', 'semi-implicit', 'rk4'}
  q = [0; 0];
  v = [0; 0];
  h = 0.01;
  out = [];
  for k = 1:500
    switch rule{1}
      case 'explicit'
        [q, v] = EulerStep(q, v, force(q, v), h);
      case 'semi-implicit'
        v = v + h * force(q, v);
        q = q + h * v;
      case 'rk4'
        k1 = [v, force(q, v)];
        k2 = [v + h/2*k1(:,2), force(q + h/2*k1(:,1), v + h/2*k1(:,2))];
        k3 = [v + h/2*k2(:,2), force(q + h/2*k2(:,1), v + h/2*k2(:,2))];
        k4 = [v + h*k3(:,2), force(q + h*k3(:,1), v + h*k3(:,2))];
        d = h / 6 * (k1 + 2*k2 + 2*k3 + k4);
        q = q + d(:, 1);
        v = v + d(:, 2);
    end
    if k == 100 || k == 500
      out(end + 1) = total(q, v);
    end
  end
  gains{end + 1} = sprintf('"%s": [%s]', rule{1}, num(out));
end
parts{end + 1} = sprintf('"arm": {%s}', strjoin(gains, ', '));

fid = fopen(fullfile(here, 'hamiltonian.json'), 'wb');
fprintf(fid, '{\n  %s\n}\n', strjoin(parts, sprintf(',\n  ')));
assert(fclose(fid) == 0);
printf('hamiltonian.json written\n');
