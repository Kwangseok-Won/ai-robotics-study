% From packages/kinematics: octave-cli --quiet fixtures/make_pure_pursuit_fixtures.m
%
% Reference values for src/pure-pursuit.ts, worked out another way:
%   - the goal point in the car frame with TransInv of the Modern Robotics library,
%   - the circle to the goal point by solving for its centre on the rear axle,
%   - the angles of both front wheels from the null space of the line to that centre,
%   - the meeting point of circle and path from the roots of a quadratic,
%   - the curvature of the path from the centre of the circle through three points,
%   - the motion with five Runge-Kutta steps where the TypeScript code takes one,
%   - the shortest stable look-ahead time from the characteristic equation.
1;

function out = num(value)
  out = strjoin(arrayfun(@(v) sprintf('%.17g', v), value(:)', 'UniformOutput', false), ', ');
end

function T = pose(x, y, phi)
  T = RpToTrans(MatrixExp3(VecToso3([0; 0; phi])), [x; y; 0]);
end

function p = inCar(T, point)
  p = TransInv(T) * [point(:); 0; 1];
  p = p(1:2);
end

% The centre of the circle lies on the rear axle, at the same distance r from the car
% and from the goal: |goal - (0, r)| = |r|.
function kappa = towards(goal)
  if abs(goal(2)) < 1e-12
    kappa = 0;
    return;
  end
  center = [0, 2 * goal(2)] \ (goal(1)^2 + goal(2)^2);
  assert(abs(hypot(goal(1), goal(2) - center(2)) - abs(center(2))) < 1e-9 * abs(center(2)));
  kappa = 1 / center(2);
end

function P = corner(before, radius, after)
  arc = radius * pi / 2;
  total = before + arc + after;
  s = linspace(0, total, round(total / 0.1) + 1)';
  phi = min(max((s - before) / radius, 0), pi / 2);
  x = min(s, before) + radius * sin(phi);
  y = radius * (1 - cos(phi)) + max(s - before - arc, 0);
  P = [x, y, phi, s];
end

function kappa = bend(P, near)
  kappa = 0;
  if near - 40 < 1 || near + 40 > rows(P)
    return;
  end
  A = P(near - 40, 1:2); B = P(near, 1:2); C = P(near + 40, 1:2);
  M = 2 * [B - A; C - A];
  if abs(det(M)) < 1e-9
    return;
  end
  center = (M \ [B * B' - A * A'; C * C' - A * A'])';
  side = det([B - A; C - B]);
  kappa = sign(side) / norm(center - B);
end

function goal = meet(P, T, near, distance)
  here = T(1:2, 4)';
  D = P(near:end, 1:2) - here;
  ahead = D * T(1:2, 1);
  k = find(ahead >= 0 & hypot(D(:, 1), D(:, 2)) > distance, 1);
  if isempty(k)
    k = rows(D);
  end
  k = max(near + k - 1, 2);
  A = P(k - 1, 1:2) - here;
  B = P(k, 1:2) - here;
  % |A + t (B - A)| = distance
  t = roots([(B - A) * (B - A)', 2 * A * (B - A)', A * A' - distance^2]);
  if any(imag(t) ~= 0)
    goal = [];
    return;
  end
  goal = here + A + max(t) * (B - A);
end

function next = move(state, command, speed, lag)
  if lag == 0
    state(4) = command;
  end
  h = 0.025 / 5;
  f = @(q) [speed * cos(q(3)); speed * sin(q(3)); speed * tan(q(4)) / 2.79; ...
            (lag > 0) * min(max((command - q(4)) / max(lag, eps), -5), 5)];
  for i = 1:5
    a = f(state);
    b = f(state + h / 2 * a);
    c = f(state + h / 2 * b);
    d = f(state + h * c);
    state += h / 6 * (a + 2 * b + 2 * c + d);
  end
  next = state;
end

function [near, aside] = nearest(P, state)
  gap = hypot(P(:, 1) - state(1), P(:, 2) - state(2));
  turned = abs(angle(exp(1i * (P(:, 3) - state(3)))));
  gap(gap > 3 | turned > pi / 4) = Inf;
  [least, near] = min(gap);
  aside = 0;
  if isinf(least)
    near = 0;
    return;
  end
  aside = [0, 1, 0, 0] * TransInv(pose(P(near, 1), P(near, 2), P(near, 3))) ...
    * [state(1); state(2); 0; 1];
end

function [log, lost] = drive(P, speed, lookahead, delay, lag, offset, compensate)
  state = [0; offset; 0; 0];
  queue = zeros(1, round(delay / 0.025));
  log = [];
  lost = false;
  while true
    [near, aside] = nearest(P, state);
    if near == 0
      lost = true;
      return;
    end
    seen = state;
    if compensate
      for waiting = queue
        seen = move(seen, waiting, speed, lag);
      end
    end
    [index, off] = nearest(P, seen);
    if index == 0
      lost = true;
      return;
    end
    distance = lookahead;
    if distance == 0
      distance = 2.4 * speed - 120 * abs(bend(P, index)) + 3.6 * abs(off) * (abs(off) >= 0.5);
      distance = min(max(distance, 4.35), 15);
    end
    T = pose(seen(1), seen(2), seen(3));
    goal = meet(P, T, index, distance);
    if isempty(goal)
      lost = true;
      return;
    end
    command = min(max(atan2(2.79 * towards(inCar(T, goal)), 1), -0.7), 0.7);
    log(end + 1, :) = [state', command, distance, aside];
    if P(near, 4) >= P(end, 4) - speed * 0.025
      return;
    end
    queue(end + 1) = command;
    state = move(state, queue(1), speed, lag);
    queue(1) = [];
  end
end

function r = shortest(delay, lag)
  % r^2 s^2 e^(delay s) (1 + lag s) + 2 r s + 2 = 0 with s = i w
  gain = @(w, r) abs(2 * (1 + 1i * r * w) / (r^2 * w^2 * (1 + 1i * lag * w))) - 1;
  cross = @(r) fzero(@(w) gain(w, r), [1e-3, 1e3]);
  slack = @(r) atan(r * cross(r)) - delay * cross(r) - atan(lag * cross(r));
  r = fzero(slack, [0.2, 5], optimset('TolX', 1e-14));
end

here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% x, y and heading in degrees of the car, then x and y of the goal. The last rows turn the
% car around its rear axle while the goal stays 8 m to the east.
places = zeros(0, 5);
for q = [0, 0, 0; 3, -1, 30; -2, 4, 120; 5, 5, -75]'
  for g = [8, 1.5; 4, -3; 6, 0; -1, 7]'
    places(end + 1, :) = [q', g'];
  end
end
places = [places; [zeros(5, 2), [-40; -30; 0; 10; 30], 8 * ones(5, 1), zeros(5, 1)]];
goals = {};
for place = places'
  q = place(1:3);
  g = place(4:5);
  p = inCar(pose(q(1), q(2), deg2rad(q(3))), g);
  kappa = towards(p);
  psi = min(max(atan2(2.79 * kappa, 1), -0.7), 0.7);
  goals{end + 1} = sprintf('{ "pose": [%s], "goal": [%s], "inCar": [%s], "curvature": %s, "steer": %s }', ...
    num(q), num(g), num(p), num(kappa), num(psi));
end

% A front wheel rolls at right angles to the line from the centre of rotation (0, 1 / kappa).
wheels = {};
for kappa = [-0.3, -0.1, -0.02, 0.02, 0.05, 0.1, 0.2, 0.3]
  both = [0, 0];
  for side = [1, 2]
    roll = null([2.79, 0.82 * (3 - 2 * side) - 1 / kappa]);
    both(side) = atan(roll(2) / roll(1));
  end
  wheels{end + 1} = sprintf('{ "curvature": %s, "angles": [%s] }', num(kappa), num(both));
end

P = corner(20, 10, 25);
bends = {};
for i = [1, 100, 180, 201, 230, 280, 350, 400, 500, rows(P)]
  bends{end + 1} = sprintf('{ "index": %d, "curvature": %s }', i - 1, num(bend(P, i)));
end

runs = {};
% speed, look-ahead distance (0: Autoware's rule), dead time, lag, start offset, compensation
for c = [5, 4.35, 0, 0, 0, 0
         5, 8, 0, 0, 0, 0
         8, 8, 0, 0, 0, 0
         5, 15, 0, 0, 0, 0
         3, 4.5, 0.24, 0.27, 0, 0
         5, 4.5, 0.24, 0.27, 0, 0
         5, 8, 0.24, 0.27, 0, 0
         5, 15, 0.24, 0.27, 0, 0
         8, 6, 0.24, 0.27, 0, 0
         8, 12, 0.24, 0.27, 0, 0
         5, 3, 0.24, 0.27, 0, 0
         3, 0, 0.24, 0.27, 0, 0
         5, 0, 0.24, 0.27, 0, 0
         8, 0, 0.24, 0.27, 0, 0
         5, 0, 0.24, 0.27, 1.5, 0
         5, 3, 0.24, 0.27, 0, 1
         8, 5, 0.24, 0.27, 0, 1
         8, 0, 0.24, 0.27, 0, 1]'
  [log, lost] = drive(P, c(1), c(2), c(3), c(4), c(5), c(6));
  picked = round(linspace(1, rows(log), 6));
  states = cellfun(@(i) sprintf('[%s]', num([i - 1, log(i, :)])), num2cell(picked), 'UniformOutput', false);
  runs{end + 1} = sprintf(['{ "speed": %g, "lookahead": %g, "delay": %g, "lag": %g, "offset": %g, "compensate": %d, "lost": %d, ' ...
    '"steps": %d, "inside": %s, "outside": %s,\n      "states": [%s] }'], ...
    c, lost, rows(log), num(max(log(:, 7))), num(min(log(:, 7))), strjoin(states, ",\n        "));
end

fid = fopen(fullfile(here, 'pure-pursuit.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '{\n  "goals": [\n    %s\n  ],\n  "wheels": [\n    %s\n  ],\n  "bends": [\n    %s\n  ],\n  "runs": [\n    %s\n  ],\n', ...
  strjoin(goals, ",\n    "), strjoin(wheels, ",\n    "), strjoin(bends, ",\n    "), strjoin(runs, ",\n    "));
% The command waits 10 ticks of 0.025 s and is then held for one tick, half a tick on average.
% Compensation takes the 10 ticks away and leaves the hold.
fprintf(fid, '  "shortest": { "sample": %s, "compensated": %s }\n}\n', ...
  num(shortest(0.25 + 0.0125, 0.27)), num(shortest(0.0125, 0.27)));
assert(fclose(fid) == 0);
