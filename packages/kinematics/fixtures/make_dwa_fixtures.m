% Reference values for the dynamic window approach lesson (lesson 7).
% The search is the one of the DWA module (dongjeokchang, 'dynamic window') in
% section 14.5 of the course book
% (playideas/python-book, build-src/vol3/v3c14), written here again in Octave,
% independently of the TypeScript in packages/kinematics/src/dwa.ts:
%   window  [v - a_v dt, v + a_v dt] x [w - a_w dt, w + a_w dt], clipped to the limits
%   grid    nV x nW candidates, numpy.linspace spacing, order w-major (meshgrid, ravel)
%   rollout Euler steps of 0.1 s that turn first and then move
%   discard clearance <= 0 (touch) or v > sqrt(2 a_v clearance) (too close)
%   score   -1.0 * end distance + 0.6 * min(clearance, 0.5) + 0.4 * v, first maximum wins
% The paper's dist(v, w) (Fox, Burgard and Thrun 1997, Eq. 14) is measured here by
% walking along the exact circle (or ray) in 1 mm steps and bisecting the first
% step that touches; the TypeScript solves the same contact in closed form.
% The run repeats the decision every period and moves along the exact unicycle arc.
% Run with GNU Octave from packages/kinematics:
%   octave-cli --no-gui --quiet fixtures/make_dwa_fixtures.m
% Writes packages/kinematics/fixtures/dwa.json for test/dwa.test.ts.
% Numbers are written with %.17g; Inf is written as null.
1;

function s = num_json(x)
  if isinf(x) || isnan(x)
    s = 'null';
  elseif x == round(x) && abs(x) < 1e15
    s = sprintf('%d', x);
  else
    s = sprintf('%.17g', x);
  end
end

function s = to_json(v)
  if ischar(v)
    s = ['"' v '"'];
  elseif islogical(v) && isscalar(v)
    if v
      s = 'true';
    else
      s = 'false';
    end
  elseif isnumeric(v) || islogical(v)
    v = double(v);
    if isempty(v)
      s = '[]';
    elseif isscalar(v)
      s = num_json(v);
    else
      s = ['[' strjoin(arrayfun(@num_json, v(:)', 'UniformOutput', false), ',') ']'];
    end
  elseif iscell(v)
    if isempty(v)
      s = '[]';
    else
      s = ["[\n" strjoin(cellfun(@to_json, v, 'UniformOutput', false), ",\n") "\n]"];
    end
  elseif isstruct(v)
    names = fieldnames(v);
    items = cell(1, numel(names));
    for i = 1:numel(names)
      items{i} = ['"' names{i} '": ' to_json(v.(names{i}))];
    end
    s = ['{' strjoin(items, ', ') '}'];
  else
    error('to_json: unsupported type %s', class(v));
  end
end

function y = np_linspace(a, b, n)
  % numpy.linspace: k * step + a, the last value set to b.
  if n == 1
    y = a;
    return;
  end
  step = (b - a) / (n - 1);
  y = (0:n - 1) * step + a;
  y(end) = b;
end

function P = rollout(R, pose, v, w)
  % Poses after each Euler step (the start pose is not included).
  steps = round(R.horizon / R.rollStep);
  dt = R.rollStep;
  x = pose(1); y = pose(2); th = pose(3);
  P = zeros(steps, 3);
  for k = 1:steps
    th = th + w * dt;
    x = x + v * cos(th) * dt;
    y = y + v * sin(th) * dt;
    P(k, :) = [x y th];
  end
end

function c = rollout_clearance(R, P, obs)
  if isempty(obs)
    c = R.sensorRange;
    return;
  end
  best = Inf;
  for k = 1:rows(P)
    d = sqrt((P(k, 1) - obs(:, 1)) .^ 2 + (P(k, 2) - obs(:, 2)) .^ 2);
    best = min(best, min(d));
  end
  c = best - R.bodyRadius;
end

function D = decide(R, pose, v, w, goal, obs)
  D.window = [max(R.vMin, v - R.accV * R.period), min(R.vMax, v + R.accV * R.period), ...
              max(-R.wMax, w - R.accW * R.period), min(R.wMax, w + R.accW * R.period)];
  D.vs = np_linspace(D.window(1), D.window(2), R.nV);
  D.ws = np_linspace(D.window(3), D.window(4), R.nW);
  near = sqrt((obs(:, 1) - pose(1)) .^ 2 + (obs(:, 2) - pose(2)) .^ 2) < R.sensorRange;
  used = obs(near, :);
  n = R.nV * R.nW;
  D.v = zeros(1, n); D.w = zeros(1, n);
  D.clearance = zeros(1, n); D.endDistance = zeros(1, n); D.rawScore = zeros(1, n);
  D.collides = false(1, n); D.feasible = false(1, n);
  D.endX = zeros(1, n); D.endY = zeros(1, n);
  best = 0; bestScore = -Inf;
  for iw = 1:R.nW
    for iv = 1:R.nV
      k = (iw - 1) * R.nV + iv;
      cv = D.vs(iv); cw = D.ws(iw);
      P = rollout(R, pose, cv, cw);
      c = rollout_clearance(R, P, used);
      coll = ~(c > 0);
      ok = ~coll && cv <= sqrt(2 * R.accV * max(c, 0));
      e = sqrt((P(end, 1) - goal(1)) ^ 2 + (P(end, 2) - goal(2)) ^ 2);
      s = -R.wGoal * e + R.wClear * min(c, R.clearanceCap) + R.wSpeed * cv;
      D.v(k) = cv; D.w(k) = cw; D.clearance(k) = c; D.endDistance(k) = e;
      D.rawScore(k) = s; D.collides(k) = coll; D.feasible(k) = ok;
      D.endX(k) = P(end, 1); D.endY(k) = P(end, 2);
      if ok && s > bestScore
        bestScore = s;
        best = k;
      end
    end
  end
  D.best = best - 1;  % 0-based, -1 when every candidate is discarded
  D.blocked = best == 0;
  if D.blocked
    D.command = [0 0];
  else
    D.command = [D.v(best) D.w(best)];
  end
  D.collisions = sum(D.collides);
  D.tooClose = sum(~D.collides & ~D.feasible);
  D.used = rows(used);
end

function p = arc_point(pose, v, w, s)
  % Point reached after travelling s metres along the exact arc of (v, w).
  x = pose(1); y = pose(2); th = pose(3);
  if abs(w) < 1e-9
    p = [x + s * cos(th), y + s * sin(th)];
  else
    r = v / w;
    a = th + s * w / v;
    p = [x + r * (sin(a) - sin(th)), y - r * (cos(a) - cos(th))];
  end
end

function g = gap_at(pose, v, w, s, obs, radius)
  p = arc_point(pose, v, w, s);
  g = min(sqrt((obs(:, 1) - p(1)) .^ 2 + (obs(:, 2) - p(2)) .^ 2)) - radius;
end

function d = arc_contact(pose, v, w, obs, radius)
  % Arc length to the first touch, by walking in 1 mm steps and bisecting.
  if gap_at(pose, v, w, 0, obs, radius) <= 0
    d = 0;
    return;
  end
  if v <= 0
    d = Inf;
    return;
  end
  if abs(w) < 1e-9
    L = 20;
  else
    L = 2 * pi * abs(v / w);
  end
  ds = 1e-3;
  s = (0:ds:L)';
  if s(end) < L
    s(end + 1) = L;
  end
  x = pose(1); y = pose(2); th = pose(3);
  if abs(w) < 1e-9
    px = x + s * cos(th); py = y + s * sin(th);
  else
    r = v / w;
    a = th + s * w / v;
    px = x + r * (sin(a) - sin(th)); py = y - r * (cos(a) - cos(th));
  end
  g = inf(size(s));
  for j = 1:rows(obs)
    g = min(g, sqrt((px - obs(j, 1)) .^ 2 + (py - obs(j, 2)) .^ 2));
  end
  g = g - radius;
  hit = find(g <= 0, 1);
  if isempty(hit)
    d = Inf;
    return;
  end
  lo = s(hit - 1); hi = s(hit);
  for it = 1:60
    mid = (lo + hi) / 2;
    if gap_at(pose, v, w, mid, obs, radius) <= 0
      hi = mid;
    else
      lo = mid;
    end
  end
  d = hi;
end

function q = advance(pose, v, w, dt)
  x = pose(1); y = pose(2); th = pose(3);
  if abs(w) < 1e-9
    q = [x + v * dt * cos(th), y + v * dt * sin(th), th];
  else
    r = v / w;
    th2 = th + w * dt;
    q = [x + r * (sin(th2) - sin(th)), y - r * (cos(th2) - cos(th)), th2];
  end
end

function obs = circle_points(cx, cy, rad, n)
  a = (0:n - 1)' * (2 * pi / n);
  obs = [cx + rad * cos(a), cy + rad * sin(a)];
end

here = fileparts(mfilename('fullpath'));

R0 = struct('vMin', 0, 'vMax', 0.5, 'wMax', 1.5, 'accV', 1.0, 'accW', 3.0, ...
            'period', 0.1, 'horizon', 1.5, 'rollStep', 0.1, 'bodyRadius', 0.2, ...
            'sensorRange', 3.0, 'clearanceCap', 0.5, 'nV', 7, 'nW', 15, ...
            'wGoal', 1.0, 'wClear', 0.6, 'wSpeed', 0.4);
goal = [2.5 0];

% name, pillar centre and radius, current v and w, robot overrides
specs = {
  'deck',          [1.1  0.05 0.25], 0.4,  0.0, struct();
  'pillar-below',  [1.1 -0.05 0.25], 0.4,  0.0, struct();
  'slow',          [1.1  0.05 0.25], 0.2,  0.0, struct();
  'clipped',       [1.1  0.05 0.25], 0.05, 1.4, struct();
  'blocked',       [0.55 0.0  0.25], 0.5,  0.0, struct();
  'acc-v-2',       [1.1  0.05 0.25], 0.4,  0.0, struct('accV', 2.0);
  'acc-w-6',       [1.1  0.05 0.25], 0.4,  0.0, struct('accW', 6.0);
  'period-0.2',    [1.1  0.05 0.25], 0.4,  0.0, struct('period', 0.2);
  'horizon-3',     [1.1  0.05 0.25], 0.4,  0.0, struct('horizon', 3.0);
  'horizon-0.5',   [1.1  0.05 0.25], 0.4,  0.0, struct('horizon', 0.5);
  'turning',       [1.1  0.05 0.25], 0.3, -0.6, struct();
};

scenarios = cell(1, rows(specs));
for i = 1:rows(specs)
  R = R0;
  over = specs{i, 5};
  f = fieldnames(over);
  for j = 1:numel(f)
    R.(f{j}) = over.(f{j});
  end
  pil = specs{i, 2};
  obs = circle_points(pil(1), pil(2), pil(3), 40);
  pose = [0 0 0];
  D = decide(R, pose, specs{i, 3}, specs{i, 4}, goal, obs);
  arc = zeros(1, numel(D.v));
  for k = 1:numel(D.v)
    arc(k) = arc_contact(pose, D.v(k), D.w(k), obs, R.bodyRadius);
  end
  paperOk = D.v <= sqrt(2 * R.accV * arc);
  sc = struct();
  sc.name = specs{i, 1};
  sc.pillar = pil;
  sc.v0 = specs{i, 3};
  sc.w0 = specs{i, 4};
  sc.robot = struct('accV', R.accV, 'accW', R.accW, 'period', R.period, 'horizon', R.horizon);
  sc.window = D.window;
  sc.vs = D.vs;
  sc.ws = D.ws;
  sc.clearance = D.clearance;
  sc.collides = D.collides;
  sc.feasible = D.feasible;
  sc.endDistance = D.endDistance;
  sc.endX = D.endX;
  sc.endY = D.endY;
  sc.rawScore = D.rawScore;
  sc.best = D.best;
  sc.blocked = D.blocked;
  sc.command = D.command;
  sc.collisions = D.collisions;
  sc.tooClose = D.tooClose;
  sc.used = D.used;
  sc.arcDistance = arc;
  sc.paperDiscarded = sum(~paperOk);
  scenarios{i} = sc;
  printf('%-13s window v %.3f..%.3f w %+.3f..%+.3f  discarded %3d (touch %3d, too close %3d)  best %3d  command v %.4f w %+.4f  paper rule discards %d\n', ...
         sc.name, D.window(1), D.window(2), D.window(3), D.window(4), D.collisions + D.tooClose, ...
         D.collisions, D.tooClose, D.best, D.command(1), D.command(2), sc.paperDiscarded);
end

% The run of the widget's step button: decide, hold the command for one period, repeat.
R = R0;
obs = circle_points(1.1, 0.05, 0.25, 40);
pose = [0 0 0]; v = 0.4; w = 0.0;
states = [0 pose v w];
discarded = [];
blockedRun = [];
minClear = min(sqrt((obs(:, 1) - pose(1)) .^ 2 + (obs(:, 2) - pose(2)) .^ 2)) - R.bodyRadius;
arrived = false;
for cycle = 1:200
  D = decide(R, pose, v, w, goal, obs);
  discarded(end + 1) = D.collisions + D.tooClose;
  blockedRun(end + 1) = D.blocked;
  v = D.command(1); w = D.command(2);
  pose = advance(pose, v, w, R.period);
  states(end + 1, :) = [cycle pose v w];
  minClear = min(minClear, min(sqrt((obs(:, 1) - pose(1)) .^ 2 + (obs(:, 2) - pose(2)) .^ 2)) - R.bodyRadius);
  if sqrt((pose(1) - goal(1)) ^ 2 + (pose(2) - goal(2)) ^ 2) < 0.1
    arrived = true;
    break;
  end
end
run = struct('cycle', states(:, 1)', 'x', states(:, 2)', 'y', states(:, 3)', 'th', states(:, 4)', ...
             'v', states(:, 5)', 'w', states(:, 6)', 'discarded', discarded, 'blocked', blockedRun, ...
             'arrived', arrived, 'minClearance', minClear);
printf('run: arrived %d after %d cycles at (%.4f, %.4f), smallest body clearance %.4f m\n', ...
       arrived, states(end, 1), states(end, 2), states(end, 3), minClear);

fid = fopen(fullfile(here, 'dwa.json'), 'w');
fprintf(fid, '{\n"source": "Octave port of the DWA module of the course book (playideas/python-book ef89393, build-src/vol3/v3c14)",\n');
fprintf(fid, '"octaveVersion": "%s",\n', version());
fprintf(fid, '"robot": %s,\n', to_json(R0));
fprintf(fid, '"goal": %s,\n', to_json(goal));
fprintf(fid, '"scenarios": %s,\n', to_json(scenarios));
fprintf(fid, '"run": %s\n}\n', to_json(run));
fclose(fid);
printf('wrote %s\n', fullfile(here, 'dwa.json'));
