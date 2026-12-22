% Reference values for the figures that the LQR and MPC lesson rebuilds from the text of
% its sources, because the originals may not be copied.
% Run with GNU Octave from packages/kinematics:
%   octave-cli --no-gui --quiet fixtures/make_lqr_figures_fixtures.m
% Writes packages/kinematics/fixtures/lqr-figures.json for test/lqr-figures.test.ts.
% The lesson's joint moves by EulerStep of the Modern Robotics MATLAB library. No Octave
% package is needed. Numbers are written with %.17g. jsonencode is not used, because
% Octave 8.4 writes -0.9999999999999999 as 0 with it.
1;

function s = num_json(x)
  if ~isfinite(x)
    s = 'null';
  elseif x == round(x) && abs(x) < 1e15
    s = sprintf('%d', x);
  else
    s = sprintf('%.17g', x);
  end
end

function s = to_json(v)
  if isstruct(v)
    names = fieldnames(v);
    items = cell(1, numel(names));
    for i = 1:numel(names)
      items{i} = ['"' names{i} '": ' to_json(v.(names{i}))];
    end
    s = ['{' strjoin(items, ', ') '}'];
  elseif iscell(v)
    s = ['[' strjoin(cellfun(@to_json, v, 'UniformOutput', false), ', ') ']'];
  elseif ischar(v)
    s = ['"' v '"'];
  elseif isscalar(v)
    s = num_json(v);
  else
    s = ['[' strjoin(arrayfun(@num_json, v(:)', 'UniformOutput', false), ', ') ']'];
  end
end

% 1. Spring whose top is moved by one of two controllers (MIT 6.3100, slides 10 and 16).
% The controller itself is built here: Ackermann's formula places the printed poles, and
% the top follows from the feedback law u = kr - K x. The TypeScript goes the other way,
% from the closed-form motion through the equation of motion.
function rows = spring_cases()
  rows = {};
  names = 'AB';
  poles = {[-2.58 + 2.77i, -2.58 - 2.77i], [-5, -5.5]};
  damping = 1.4;
  ticks = [0 10 20 26 27 42 43 50 90 113 150 200];
  for i = 1:2
    c = real(poly(poles{i}));
    for stiffness = [2 4 8]
      A = [0, 1; -stiffness, -damping];
      B = [0; stiffness];
      K = [0, 1] / [B, A * B] * (A * A + c(2) * A + c(3) * eye(2));
      F = A - B * K;
      kr = -1 / ([1, 0] / F * B);
      assert(norm(sort(real(eig(F))) - sort(real(poles{i}(:)))) < 1e-9);
      % A constant state 1 carries the step of the target.
      M = [F, B * kr; 0, 0, 0];
      height = @(t) [1, 0, 0] * expm(M * t) * [0; 0; 1];
      top = @(t) kr - K * [eye(2), [0; 0]] * expm(M * t) * [0; 0; 1];
      row = struct('controller', names(i), 'stiffness', stiffness, 'ticks', ticks);
      row.y = arrayfun(height, ticks / 100);
      row.v = arrayfun(@(t) [0, 1, 0] * expm(M * t) * [0; 0; 1], ticks / 100);
      row.u = arrayfun(top, ticks / 100);
      row.turn = fzero(@(t) top(t) - height(t), [0.1, 1], optimset('TolX', 1e-14));
      % The highest point of the mass within the two seconds of the graph.
      t = 0:0.001:2;
      row.highest = max(arrayfun(height, t));
      rows{end + 1} = to_json(row);
    end
  end
end

% 2. Two intervals of the joint, cost x^2 + 2 u^2 per interval and none at the end (UW
% CSE 478, slides 20 to 23). qp chooses both inputs at once, without the backward pass
% that the TypeScript uses. Then the cost of returning a given share of the error first.
function rows = parabola_cases()
  rows = {};
  for x0 = [-4 -2.5 -1 0.5 2 3 4]
    % x0^2 + 2 a^2 + (x0 + a)^2 + 2 b^2 with z = [a; b]
    [z, value, info] = qp([0; 0], [6, 0; 0, 4], [2 * x0; 0]);
    assert(info.info == 0);
    row = struct('x0', x0, 'best', z(:)', 'least', value + 2 * x0^2);
    row.ratios = [0, 1/30, 0.3, 1/3, 0.5, 1];
    row.x1 = arrayfun(@(r) EulerStep(x0, -r * x0, 0, 1), row.ratios);
    row.total = arrayfun(@(r, x1) x0^2 + 2 * (r * x0)^2 + x1^2, row.ratios, row.x1);
    rows{end + 1} = to_json(row);
  end
end

% 3. Least cost of returning 4 degrees within T intervals of at most U degrees, ending at
% 0 (Stanford EE364b, MPC slides, PDF page 9). glpk finds the smallest end error that the
% limit allows. Where that is 0, qp minimizes the cost over all inputs at once. The cost
% without a fixed end is the one of 40 intervals, which no longer changes.
function [u, cost, info] = shortest_plan(U, T)
  L = tril(ones(T), -1);  % the errors are 4 + L * u
  H = 2 * (L' * L + 2 * eye(T));
  q = 8 * L' * ones(T, 1);
  start = -4 / T * ones(T, 1);
  [u, value, status] = qp(start, H, q, ones(1, T), -4, -U * ones(T, 1), U * ones(T, 1));
  cost = value + 16 * T;
  info = status.info;
end

function rows = horizon_cases()
  rows = {};
  for U = [1 2 4]
    [~, endless, info] = shortest_plan(U, 40);
    assert(info == 0);
    for T = 1:8
      % Variables: T inputs and the end error e >= 0 with sum(u) - e = -4.
      c = [zeros(T, 1); 1];
      [~, left, err] = glpk(c, [ones(1, T), -1], -4, [-U * ones(T, 1); 0], ...
                            [U * ones(T, 1); 10], 'S', repmat('C', 1, T + 1), 1);
      assert(err == 0);
      row = struct('limit', U, 'steps', T, 'left', left, 'endless', endless);
      if left > 1e-9
        row.cost = NaN;
        row.states = [];
      else
        [u, row.cost, info] = shortest_plan(U, T);
        assert(info == 0);
        row.states = zeros(1, T + 1);
        row.states(1) = 4;
        for k = 1:T
          row.states(k + 1) = EulerStep(row.states(k), u(k), 0, 1);
        end
      end
      rows{end + 1} = to_json(row);
    end
  end
end

% The LQR gain of a continuous-time system, from the stable half of the Hamiltonian's
% eigenvectors, because lqr belongs to the control package.
function K = steady_gain(A, B, Q, R)
  n = rows(A);
  [V, D] = eig([A, -B * (R \ B'); -Q, -A']);
  V = V(:, real(diag(D)) < 0);
  assert(columns(V) == n);
  P = real(V(n + 1:end, :) / V(1:n, :));
  K = R \ (B' * P);
  assert(norm(A' * P + P * A - P * B * K + Q) < 1e-9 * norm(P));
  assert(all(real(eig(A - B * K)) < 0));
end

% 4. Cart with a pole, design 1 of the UT Arlington notes (pages 6 and 7). expm gives the
% state at each measurement directly from the start.
function out = cart_case()
  A = [0 1 0 0; 0 0 -1 0; 0 0 0 1; 0 0 9 0];
  B = [0; 0.1; 0; -0.1];
  K = steady_gain(A, B, diag([1 1 10 10]), 0.1);
  ticks = {};
  for i = 0:12
    x = expm((A - B * K) * 0.25 * i) * [0.1; 0; 0.1; 0];
    parts = -K' .* x;
    ticks{end + 1} = to_json(struct('time', 0.25 * i, 'state', x', 'parts', parts', ...
                                    'force', sum(parts)));
  end
  out = sprintf('{"gain": %s, "ticks": [\n%s\n]}', to_json(K), strjoin(ticks, ",\n"));
end

% 5. Car that turns towards the centre of its lane at 1 deg/s for n intervals and then
% keeps the wheel straight or turns back for n intervals (Stanford EE392m, slides 14-22
% to 14-25). expm carries heading, offset and turning rate through each interval at once.
% `curved` is the last offset of the model with sin(alpha) instead of alpha.
function rows = lane_cases()
  V = 50 * 0.44704;
  Ts = 0.2;
  deg = pi / 180;
  M = expm([0 0 1; V 0 0; 0 0 0] * Ts);
  rows = {};
  for back = [0 1]
    for n = 1:10
      rate = [-ones(1, n), back * ones(1, n), zeros(1, 20)](1:20) * deg;
      x = [0; 1];
      for k = 1:20
        next = M * [x(:, k); rate(k)];
        x(:, k + 1) = next(1:2);
      end
      heading = @(t) interp1((0:20) * Ts, x(1, :), t);
      curved = 1 + quadgk(@(t) V * sin(heading(t)), 0, 4, 'Waypoints', (1:19) * Ts);
      rows{end + 1} = to_json(struct('back', back, 'turn', n, 'headings', x(1, :) / deg, ...
                                     'offsets', x(2, :), 'curved', curved));
    end
  end
end

% 6. Two masses below a movable support (MIT 6.3100, slides 21 to 45) with m = 1, k = 2 and
% b = 1.4 from slide 27, for the weights of slide 39 and one run of slide 40. The input is
% u = Kr - K x with Kr from slide 36, and expm gives each state directly from the start.
function rows = weight_cases()
  m = 1; k = 2; b = 1.4;
  A = [-b/m, -2*k/m, 0, k/m; 1, 0, 0, 0; 0, k/m, -b/m, -k/m; 0, 0, 1, 0];
  B = [k/m; 0; 0; 0];
  C = [0, 0, 0, 1];
  names = {'I', '10I', '100I', 'positions'};
  weights = {[1 1 1 1], [10 10 10 10], [100 100 100 100], [0 100 0 100]};
  rows = {};
  for i = 1:numel(names)
    K = steady_gain(A, B, diag(weights{i}), 1);
    Acl = A - B * K;
    Kr = -1 / (C * (Acl \ B));
    rest = -Acl \ (B * Kr);
    x = zeros(4, 41);
    for j = 1:41
      x(:, j) = rest - expm(Acl * 0.1 * (j - 1)) * rest;
    end
    rows{end + 1} = to_json(struct('name', names{i}, 'weights', weights{i}, 'gain', K, ...
                                   'u', Kr - K * x, 'v', x(3, :), 'x', x(4, :)));
  end
end

here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
spring = spring_cases();
parabola = parabola_cases();
horizon = horizon_cases();
cart = cart_case();
lane = lane_cases();
weights = weight_cases();
fid = fopen(fullfile(here, 'lqr-figures.json'), 'w');
assert(fid >= 0);
fprintf(fid, '{\n"octaveVersion": "%s",\n', version());
fprintf(fid, '"spring": [\n%s\n],\n', strjoin(spring, ",\n"));
fprintf(fid, '"parabola": [\n%s\n],\n', strjoin(parabola, ",\n"));
fprintf(fid, '"horizon": [\n%s\n],\n', strjoin(horizon, ",\n"));
fprintf(fid, '"cart": %s,\n', cart);
fprintf(fid, '"lane": [\n%s\n],\n', strjoin(lane, ",\n"));
fprintf(fid, '"weights": [\n%s\n]\n}\n', strjoin(weights, ",\n"));
assert(fclose(fid) == 0);
printf('Wrote %d spring, %d parabola, %d horizon, %d lane and %d weight cases and the cart.\n', ...
       numel(spring), numel(parabola), numel(horizon), numel(lane), numel(weights));
