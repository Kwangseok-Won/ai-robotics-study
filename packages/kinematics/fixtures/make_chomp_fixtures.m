% From the root folder: octave-cli --quiet packages/kinematics/fixtures/make_chomp_fixtures.m
%
% Reference values for src/chomp.ts, worked out another way:
%   - all sums over a path as products with difference matrices, the gradient by the chain
%     rule on these products,
%   - the covariant update with the backslash operator in place of two passes,
%   - the distance of a path from a pole by least squares on every segment,
%   - the places and Jacobians of the arm's body points from the product of exponentials
%     (FKinSpace and JacobianSpace of the Modern Robotics library),
%   - every gradient once more by finite differences of the cost.
1;

function out = num(value)
  out = strjoin(arrayfun(@(v) sprintf('%.17g', v), value(:)', 'UniformOutput', false), ', ');
end

function out = rows_json(M)
  lines = cell(1, rows(M));
  for i = 1:rows(M)
    lines{i} = ['[' num(M(i, :)) ']'];
  end
  out = ['[' strjoin(lines, ', ') ']'];
end

function c = cost(D, epsilon)
  c = (D < 0) .* (epsilon / 2 - D) + (D >= 0 & D <= epsilon) .* (D - epsilon) .^ 2 / (2 * epsilon);
end

function s = slope(D, epsilon)
  s = -(D < 0) + (D >= 0 & D <= epsilon) .* (D - epsilon) / epsilon;
end

% Signed distance of the points P (one per row) and the unit vectors away from the pole.
function [D, away] = field(P, poles, radius)
  D = Inf(rows(P), 1);
  away = zeros(rows(P), 2);
  for i = 1:rows(poles)
    off = P - poles(i, 1:2);
    reach = sqrt(sum(off .^ 2, 2));
    closer = reach - poles(i, 3) - radius < D;
    D(closer) = reach(closer) - poles(i, 3) - radius;
    away(closer, :) = off(closer, :) ./ reach(closer);
  end
end

function [K, V] = differences(n)
  K = diff(eye(n + 2));                               % q(t+1) - q(t)
  V = eye(n + 2)(3:end, :) - eye(n + 2)(1:n, :);      % q(t+1) - q(t-1)
end

function T = string_matrix(n)
  T = 2 * eye(n) - diag(ones(n - 1, 1), 1) - diag(ones(n - 1, 1), -1);
end

% Costs of a disc robot: [total, obstacle, smooth, nearest point, length], and the gradient
% of the total divided by h.
function [value, g] = disc_cost(q, w)
  n = rows(q);
  [K, V] = differences(n);
  P = [w.start; q; w.goal];
  steps = K * P;
  v = V * P;
  s = sqrt(sum(v .^ 2, 2));
  [D, away] = field(q, w.poles, w.radius);
  c = cost(D, w.epsilon);
  smooth = (n + 1) / 2 * trace(steps' * steps);
  obstacle = c' * s / 2;
  value = [obstacle + w.lambda * smooth, obstacle, smooth, min(D), sum(sqrt(sum(steps .^ 2, 2)))];
  inside = 2:n + 1;
  g = w.lambda * (n + 1) * K(:, inside)' * steps;
  g += (s .* slope(D, w.epsilon) .* away + V(:, inside)' * (c .* v ./ s)) / 2;
  g *= n + 1;
end

function least = disc_clearance(q, w)
  P = [w.start; q; w.goal];
  least = Inf;
  for t = 1:rows(P) - 1
    u = (P(t + 1, :) - P(t, :))';
    for i = 1:rows(w.poles)
      part = u \ (w.poles(i, 1:2) - P(t, :))';
      part = min(max(part, 0), 1);
      foot = P(t, :) + part * u';
      least = min(least, norm(foot - w.poles(i, 1:2)) - w.poles(i, 3) - w.radius);
    end
  end
end

function q = straight(w, n, bend)
  part = (1:n)' / (n + 1);
  q = w.start + part * (w.goal - w.start) + sin(pi * part) * bend;
end

% Covariant updates, halved until the cost falls. One row of values per path.
function [table, paths] = improve(q, w, count, evaluate, measure)
  T = string_matrix(rows(q));
  h = 1 / (rows(q) + 1);
  [value, g] = evaluate(q, w);
  table = [value, measure(q, w)];
  paths = {q};
  for k = 1:count
    move = h ^ 2 * (T \ g);
    found = false;
    for halved = 0:29
      tried = q - move / 2 ^ halved;
      [next, slopes] = evaluate(tried, w);
      if next(1) < value(1)
        found = true;
        break;
      end
    end
    if ~found
      return;
    end
    q = tried;
    value = next;
    g = slopes;
    table(end + 1, :) = [value, measure(q, w)];
    paths{end + 1} = q;
  end
end

% Largest difference between a gradient and central differences of the cost.
function worst = check_gradient(q, w, evaluate)
  [~, g] = evaluate(q, w);
  worst = 0;
  e = 1e-6;
  for i = 1:numel(q)
    up = q;
    up(i) += e;
    down = q;
    down(i) -= e;
    slope_i = (evaluate(up, w)(1) - evaluate(down, w)(1)) / (2 * e);
    worst = max(worst, abs(slope_i - g(i) / (rows(q) + 1)));
  end
end

function count = until_free(w, n, together)
  q = straight(w, n, [0 0]);
  T = string_matrix(n);
  h = 1 / (n + 1);
  for count = 0:300
    if disc_clearance(q, w) > 0
      return;
    end
    [~, g] = disc_cost(q, w);
    if together
      q -= h ^ 2 * (T \ g);
    else
      q -= h ^ 2 / (4 * w.lambda) * g;
    end
  end
  count = -1;
end

% Equations (11) and (12) of the paper, used by the example that is worked out by hand.
function g = paper_gradient(q, w)
  n = rows(q);
  h = 1 / (n + 1);
  P = [w.start; q; w.goal];
  v = (P(3:end, :) - P(1:n, :)) / (2 * h);
  a = (P(3:end, :) - 2 * q + P(1:n, :)) / h ^ 2;
  [D, away] = field(q, w.poles, w.radius);
  g = zeros(n, 2);
  for t = 1:n
    speed = norm(v(t, :));
    unit = v(t, :)' / speed;
    across = eye(2) - unit * unit';
    push = slope(D(t), w.epsilon) * away(t, :)';
    curvature = across * a(t, :)' / speed ^ 2;
    g(t, :) = (speed * (across * push - cost(D(t), w.epsilon) * curvature) - w.lambda * a(t, :)')';
  end
end

% Body points of the arm: five on each link, with the velocity that each joint gives them.
function [P, J] = body(q)
  S = [0 0 1 0 0 0; 0 0 1 0 -1 0]';
  P = zeros(10, 2);
  J = zeros(10, 2, 2);
  for link = 1:2
    Js = JacobianSpace(S(:, 1:link), q(1:link)');
    for spot = 1:5
      M = [eye(3), [link - 1 + spot / 5; 0; 0]; 0 0 0 1];
      T = FKinSpace(M, S(:, 1:link), q(1:link)');
      p = T(1:3, 4);
      u = 5 * (link - 1) + spot;
      P(u, :) = p(1:2)';
      for k = 1:link
        turned = VecToso3(Js(1:3, k)) * p + Js(4:6, k);
        J(u, :, k) = turned(1:2)';
      end
    end
  end
end

function [value, g] = arm_cost(q, w)
  n = rows(q);
  [K, V] = differences(n);
  Q = [w.start; q; w.goal];
  X = zeros(n + 2, 10);
  Y = X;
  J = zeros(n + 2, 10, 2, 2);
  for t = 1:n + 2
    [P, Jt] = body(Q(t, :));
    X(t, :) = P(:, 1)';
    Y(t, :) = P(:, 2)';
    J(t, :, :, :) = Jt;
  end
  steps = K * Q;
  smooth = (n + 1) / 2 * trace(steps' * steps);
  g = w.lambda * (n + 1) * K(:, 2:n + 1)' * steps;
  obstacle = 0;
  nearest = Inf;
  for u = 1:10
    P = [X(:, u), Y(:, u)];
    v = V * P;
    s = sqrt(sum(v .^ 2, 2));
    [D, away] = field(P(2:n + 1, :), w.poles, w.radius);
    c = cost(D, w.epsilon);
    obstacle += c' * s / 2;
    nearest = min(nearest, min(D));
    pushes = (s .* slope(D, w.epsilon) .* away + V(:, 2:n + 1)' * (c .* v ./ max(s, realmin))) / 2;
    for k = 1:2
      columns_k = reshape(J(2:n + 1, u, :, k), n, 2);
      g(:, k) += sum(columns_k .* pushes, 2);
    end
  end
  g *= n + 1;
  value = [obstacle + w.lambda * smooth, obstacle, smooth, nearest, sum(sqrt(sum(steps .^ 2, 2)))];
end

function least = arm_clearance(q, w)
  Q = [w.start; q; w.goal];
  least = Inf;
  for t = 1:rows(Q) - 1
    for i = 0:10
      now = Q(t, :) + i / 10 * (Q(t + 1, :) - Q(t, :));
      elbow = [cos(now(1)), sin(now(1))];
      ends = [0 0; elbow; elbow + [cos(sum(now)), sin(sum(now))]];
      for link = 1:2
        u = (ends(link + 1, :) - ends(link, :))';
        for k = 1:rows(w.poles)
          part = min(max(u \ (w.poles(k, 1:2) - ends(link, :))', 0), 1);
          foot = ends(link, :) + part * u';
          least = min(least, norm(foot - w.poles(k, 1:2)) - w.poles(k, 3) - 0.05);
        end
      end
    end
  end
end

here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

floor_ = struct('start', [1 0], 'goal', [8.1 0], 'epsilon', 0.5, 'lambda', 0.02);
two = floor_;
two.radius = 0.3;
two.poles = [2.9 0.4 0.9; 6.2 -0.4 0.9];
gap = floor_;
gap.radius = 0.4;
gap.poles = [4 1.2 0.9; 4 -1.2 0.9];
three = struct('start', [0 0], 'goal', [4 0], 'epsilon', 0.5, 'lambda', 0.1, 'radius', 0, 'poles', [2 0.5 1]);
arm = struct('start', [120 60] * pi / 180, 'goal', [120 170] * pi / 180, 'epsilon', 0.2, 'lambda', 0.02, ...
             'radius', 0.12, 'poles', [-1.25 -1.55 0.3; -0.9 0.1 0.2; -0.1 -0.95 0.2]);

out = {};

% One point: cost and slope over the distance.
D = [-0.5 -0.3 -0.1 0 0.1 0.25 0.4 0.5 0.7]';
for epsilon = [0.2 0.5]
  out{end + 1} = sprintf('"point %g": %s', epsilon, rows_json([D, cost(D, epsilon), slope(D, epsilon)]));
end

% Strings between two nails.
pushes = eye(7);
pushes = [pushes; pushes(2, :) + pushes(6, :); ones(1, 7)];
out{end + 1} = sprintf('"pushes": %s', rows_json(pushes));
out{end + 1} = sprintf('"moves": %s', rows_json((string_matrix(7) \ pushes')'));
wave = cos((1:30) .^ 2);
out{end + 1} = sprintf('"wave": [%s]', num(wave));
out{end + 1} = sprintf('"waveMoves": [%s]', num(string_matrix(30) \ wave'));

% Two poles in the way: lambda, number of points, then the values of 20 updates.
lines = {};
for setting = [0.02 0.2 0.21 0.25 0.02; 3 30 30 30 30]
  w = two;
  w.lambda = setting(1);
  [table, paths] = improve(straight(w, setting(2), [0 0]), w, 20, @disc_cost, @disc_clearance);
  assert(check_gradient(paths{4}, w, @disc_cost) < 1e-7);
  lines{end + 1} = sprintf('{"lambda": %g, "n": %d, "values": %s, "last": %s}', ...
                           setting(1), setting(2), rows_json(table), rows_json(paths{end}));
end
out{end + 1} = sprintf('"twoPoles": [\n    %s\n  ]', strjoin(lines, sprintf(',\n    ')));
% The path of 30 points after three updates, from the last run above.
[~, g] = disc_cost(paths{4}, two);
out{end + 1} = sprintf('"gradientPath": %s', rows_json(paths{4}));
out{end + 1} = sprintf('"gradient": %s', rows_json(g));

counts = [];
for n = [10 20 30 80]
  counts(end + 1, :) = [n, until_free(two, n, false), until_free(two, n, true)];
end
out{end + 1} = sprintf('"untilFree": %s', rows_json(counts));

% The narrow gap: how much the first path is bent.
lines = {};
for bend = [0 1.2 1.3 1.4]
  table = improve(straight(gap, 30, [0 bend]), gap, 20, @disc_cost, @disc_clearance);
  lines{end + 1} = sprintf('{"bend": %g, "values": %s}', bend, rows_json(table));
end
out{end + 1} = sprintf('"narrowGap": [\n    %s\n  ]', strjoin(lines, sprintf(',\n    ')));

% The example worked out by hand, and the same with 31 points.
lines = {};
for n = [3 31]
  q = straight(three, n, [0 0]);
  table = [];
  first = paper_gradient(q, three);
  for k = 0:3
    table(end + 1, :) = [min(q(:, 2)), disc_cost(q, three)(1:3), disc_clearance(q, three)];
    paths{k + 1} = q;
    q -= (string_matrix(n) \ paper_gradient(q, three)) / (n + 1) ^ 2;
  end
  lines{end + 1} = sprintf('{"n": %d, "gradient": %s, "second": %s, "values": %s}', ...
                           n, rows_json(first), rows_json(paths{2}), rows_json(table));
end
out{end + 1} = sprintf('"threePoints": [\n    %s\n  ]', strjoin(lines, sprintf(',\n    ')));

% The arm past the disk.
[table, paths] = improve(straight(arm, 30, [0 0]), arm, 10, @arm_cost, @arm_clearance);
assert(check_gradient(paths{4}(1:30, :), arm, @arm_cost) < 1e-7);
out{end + 1} = sprintf('"arm": {"values": %s, "fifth": %s}', rows_json(table), rows_json(paths{6} * 180 / pi));

file = fopen(fullfile(here, 'chomp.json'), 'wb');
fprintf(file, '{\n  %s\n}\n', strjoin(out, sprintf(',\n  ')));
fclose(file);
