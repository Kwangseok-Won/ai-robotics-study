% Reference values for the configuration space lessons: a 2R planar arm among three
% disks (Modern Robotics Figure 10.2), its 36 x 36 C-space grid, connected components
% on the torus and on the square, wavefront cost-to-go (Figure 10.11), distance
% transforms, A* search (Algorithm 10.1) and heuristic admissibility.
% The joint 2 and tip positions come from FKinSpace of the Modern Robotics MATLAB
% library. Everything else is written here again, independently of the TypeScript.
% Run with GNU Octave from packages/kinematics:
%   octave-cli --no-gui --quiet fixtures/make_cspace_fixtures.m
% Writes packages/kinematics/fixtures/cspace.json for test/cspace.test.ts.
% Numbers are written with %.17g; Inf is written as null.
1;

function s = num_json(x)
  if isinf(x)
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

function d = seg_dist(a, b, p)
  % Distance from point p to the segment from a to b.
  ab = b - a;
  l2 = ab(1)^2 + ab(2)^2;
  t = 0;
  if l2 > 0
    t = ((p(1) - a(1)) * ab(1) + (p(2) - a(2)) * ab(2)) / l2;
  end
  t = max(0, min(1, t));
  q = a + t * ab - p;
  d = sqrt(q(1)^2 + q(2)^2);
end

function steps = nbr_steps(conn)
  steps = [1 0; -1 0; 0 1; 0 -1];
  if conn == 8
    steps = [steps; 1 1; 1 -1; -1 1; -1 -1];
  end
end

function n = step_index(idx, st, K, wrap)
  % 0-based node index idx = i1 * K + i2; -1 when the step leaves the square.
  i1 = floor(idx / K) + st(1);
  i2 = mod(idx, K) + st(2);
  if wrap
    i1 = mod(i1, K);
    i2 = mod(i2, K);
  elseif i1 < 0 || i1 >= K || i2 < 0 || i2 >= K
    n = -1;
    return;
  end
  n = i1 * K + i2;
end

function c = step_cost(st)
  if st(1) ~= 0 && st(2) ~= 0
    c = sqrt(2);
  else
    c = 1;
  end
end

function k = cost_key(c)
  k = floor(c * 1e9 + 0.5);
end

function d = grid_delta(a, b, K, wrap)
  d = abs(a - b);
  if wrap
    d = min(d, K - d);
  end
end

function h = dist_formula(kind, d1, d2)
  switch kind
    case 'zero'
      h = 0;
    case 'manhattan'
      h = d1 + d2;
    case 'euclidean'
      h = sqrt(d1 * d1 + d2 * d2);
    case 'chebyshev'
      h = max(d1, d2);
    case 'octile'
      h = max(d1, d2) + (sqrt(2) - 1) * min(d1, d2);
  end
end

function h = node_distance(kind, a, b, K, wrap)
  h = dist_formula(kind, grid_delta(floor(a / K), floor(b / K), K, wrap), ...
                   grid_delta(mod(a, K), mod(b, K), K, wrap));
end

function [labels, sizes] = components(free, K, wrap, conn)
  % Flood fill; labels numbered in order of the smallest node index (0-based labels).
  N = K * K;
  labels = -ones(N, 1);
  sizes = [];
  steps = nbr_steps(conn);
  for seed = 0:N - 1
    if ~free(seed + 1) || labels(seed + 1) ~= -1
      continue;
    end
    lab = numel(sizes);
    labels(seed + 1) = lab;
    stack = seed;
    count = 0;
    while ~isempty(stack)
      idx = stack(end);
      stack(end) = [];
      count = count + 1;
      for s = 1:rows(steps)
        n = step_index(idx, steps(s, :), K, wrap);
        if n >= 0 && free(n + 1) && labels(n + 1) == -1
          labels(n + 1) = lab;
          stack(end + 1) = n;
        end
      end
    end
    sizes(end + 1) = count;
  end
end

function dist = wavefront(free, K, goal, wrap, conn)
  % Exact cost-to-go: breadth-first search (4 neighbours) or Dijkstra (8 neighbours).
  N = K * K;
  dist = Inf(N, 1);
  if ~free(goal + 1)
    return;
  end
  steps = nbr_steps(conn);
  dist(goal + 1) = 0;
  if conn == 4
    queue = goal;
    head = 1;
    while head <= numel(queue)
      idx = queue(head);
      head = head + 1;
      for s = 1:rows(steps)
        n = step_index(idx, steps(s, :), K, wrap);
        if n >= 0 && free(n + 1) && isinf(dist(n + 1))
          dist(n + 1) = dist(idx + 1) + 1;
          queue(end + 1) = n;
        end
      end
    end
    return;
  end
  done = false(N, 1);
  while true
    cand = find(~done & isfinite(dist));
    if isempty(cand)
      break;
    end
    keys = cost_key(dist(cand));
    cand = cand(keys == min(keys));
    idx = cand(1) - 1;
    done(idx + 1) = true;
    for s = 1:rows(steps)
      n = step_index(idx, steps(s, :), K, wrap);
      if n >= 0 && free(n + 1) && ~done(n + 1)
        d = dist(idx + 1) + step_cost(steps(s, :));
        if d < dist(n + 1) - 1e-9
          dist(n + 1) = d;
        end
      end
    end
  end
end

function dist = obstacle_distance(free, K, wrap, metric)
  N = K * K;
  dist = Inf(N, 1);
  obst = find(~free) - 1;
  dist(obst + 1) = 0;
  if strcmp(metric, 'euclidean')
    for idx = 0:N - 1
      if free(idx + 1)
        for o = obst'
          dist(idx + 1) = min(dist(idx + 1), node_distance('euclidean', idx, o, K, wrap));
        end
      end
    end
    return;
  end
  if strcmp(metric, 'cityblock')
    steps = nbr_steps(4);
  else
    steps = nbr_steps(8);
  end
  queue = obst';
  head = 1;
  while head <= numel(queue)
    idx = queue(head);
    head = head + 1;
    for s = 1:rows(steps)
      n = step_index(idx, steps(s, :), K, wrap);
      if n >= 0 && isinf(dist(n + 1))
        dist(n + 1) = dist(idx + 1) + 1;
        queue(end + 1) = n;
      end
    end
  end
end

function h = heuristic_field(free, K, goal, wrap, conn, kind, hwrap)
  N = K * K;
  if strcmp(kind, 'exact')
    h = wavefront(free, K, goal, wrap, conn);
    return;
  end
  h = zeros(N, 1);
  for idx = 0:N - 1
    h(idx + 1) = node_distance(kind, idx, goal, K, hwrap);
  end
end

function r = astar(free, K, start, goal, wrap, conn, kind, hwrap, w, maxExp)
  % Algorithm 10.1 with OPEN kept as a set and sorted on each pass: the first node has
  % the smallest est_total_cost = past_cost + w * h, then the smallest w * h, then the
  % smallest node index (both costs compared after cost_key).
  N = K * K;
  h = heuristic_field(free, K, goal, wrap, conn, kind, hwrap);
  past = Inf(N, 1);
  parent = -ones(N, 1);
  closed = false(N, 1);
  inOpen = false(N, 1);
  expanded = [];
  found = false;
  steps = nbr_steps(conn);
  if free(start + 1) && free(goal + 1)
    past(start + 1) = 0;
    inOpen(start + 1) = true;
  end
  while any(inOpen) && numel(expanded) < maxExp
    cand = find(inOpen);
    k1 = cost_key(past(cand) + w * h(cand));
    cand = cand(k1 == min(k1));
    k2 = cost_key(w * h(cand));
    cand = cand(k2 == min(k2));
    current = cand(1) - 1;
    inOpen(current + 1) = false;
    closed(current + 1) = true;
    expanded(end + 1) = current;
    if current == goal
      found = true;
      break;
    end
    for s = 1:rows(steps)
      n = step_index(current, steps(s, :), K, wrap);
      if n < 0 || ~free(n + 1) || closed(n + 1)
        continue;
      end
      tentative = past(current + 1) + step_cost(steps(s, :));
      if tentative < past(n + 1) - 1e-9
        past(n + 1) = tentative;
        parent(n + 1) = current;
        inOpen(n + 1) = true;
      end
    end
  end
  % OPEN in its sorted order when the search stopped.
  cand = find(inOpen);
  keys = [cost_key(past(cand) + w * h(cand)), cost_key(w * h(cand)), cand - 1];
  keys = sortrows(keys);
  path = [];
  cost = Inf;
  if found
    idx = goal;
    while idx ~= -1
      path = [idx, path];
      idx = parent(idx + 1);
    end
    cost = past(goal + 1);
  end
  r = struct('found', found, 'path', path, 'cost', cost, 'expanded', expanded, ...
             'open', keys(:, 3)');
end

function r = admissibility(free, K, goal, exact, kind, hwrap, w)
  % Compare w * h(n) with the exact cost-to-go at every node that can reach the goal.
  if strcmp(kind, 'exact')
    h = exact;
  else
    h = heuristic_field(free, K, goal, true, 4, kind, hwrap);
  end
  maxExcess = 0;
  worst = -1;
  over = 0;
  checked = 0;
  for idx = 0:K * K - 1
    c = exact(idx + 1);
    if isinf(c)
      continue;
    end
    checked = checked + 1;
    excess = w * h(idx + 1) - c;
    if excess <= 1e-9
      continue;
    end
    over = over + 1;
    if excess > maxExcess + 1e-9
      maxExcess = excess;
      worst = idx;
    end
  end
  r = struct('admissible', over == 0, 'maxExcess', maxExcess, 'worstNode', worst, ...
             'overCount', over, 'checked', checked);
end

function r = consistency(free, K, goal, exact, conn, kind, hwrap, w)
  % w * h(goal) = 0 and w * h(u) <= cost(u, v) + w * h(v) for every permitted step
  % (u, v) between free nodes that can reach the goal (the torus, neighbours conn).
  if strcmp(kind, 'exact')
    h = exact;
  else
    h = heuristic_field(free, K, goal, true, conn, kind, hwrap);
  end
  steps = nbr_steps(conn);
  viol = 0;
  maxV = 0;
  worst = [-1 -1];
  checked = 0;
  if free(goal + 1) && w * h(goal + 1) > 1e-9
    viol = 1;
    maxV = w * h(goal + 1);
    worst = [goal goal];
  end
  for u = 0:K * K - 1
    if isinf(exact(u + 1))
      continue;
    end
    for s = 1:rows(steps)
      v = step_index(u, steps(s, :), K, true);
      if v < 0 || ~free(v + 1)
        continue;
      end
      checked = checked + 1;
      gap = w * h(u + 1) - step_cost(steps(s, :)) - w * h(v + 1);
      if gap <= 1e-9
        continue;
      end
      viol = viol + 1;
      if gap > maxV + 1e-9
        maxV = gap;
        worst = [u v];
      end
    end
  end
  r = struct('consistent', viol == 0, 'violations', viol, 'maxViolation', maxV, ...
             'worstEdge', worst, 'checked', checked);
end

function path = downhill(dist, free, K, from, conn)
  % From `from`, step to the neighbour with the smallest step cost + dist (the first
  % in neighbour order on ties) until dist is 0. Empty when the goal is unreachable.
  path = [];
  if ~free(from + 1) || isinf(dist(from + 1))
    return;
  end
  steps = nbr_steps(conn);
  path = from;
  cur = from;
  while dist(cur + 1) > 1e-9
    best = -1;
    bestValue = Inf;
    for s = 1:rows(steps)
      n = step_index(cur, steps(s, :), K, true);
      if n < 0 || ~free(n + 1)
        continue;
      end
      value = step_cost(steps(s, :)) + dist(n + 1);
      if value < bestValue - 1e-9
        bestValue = value;
        best = n;
      end
    end
    path(end + 1) = best;
    cur = best;
  end
end

function r = graph_astar(N, E, h, start, goal, reopen)
  % Algorithm 10.1 on an undirected graph (0-based nodes, E = [a b cost] rows).
  % OPEN is sorted by past + h, then h, then the node number. Without reopen a
  % CLOSED node is skipped (line 9); with reopen it returns to OPEN when its past
  % cost drops.
  past = Inf(1, N);
  parent = -ones(1, N);
  closed = false(1, N);
  inOpen = false(1, N);
  past(start + 1) = 0;
  inOpen(start + 1) = true;
  expanded = [];
  found = false;
  while any(inOpen)
    cand = find(inOpen);
    k1 = cost_key(past(cand) + h(cand));
    cand = cand(k1 == min(k1));
    k2 = cost_key(h(cand));
    cand = cand(k2 == min(k2));
    cur = cand(1) - 1;
    inOpen(cur + 1) = false;
    closed(cur + 1) = true;
    expanded(end + 1) = cur;
    if cur == goal
      found = true;
      break;
    end
    for e = 1:rows(E)
      if E(e, 1) == cur
        nb = E(e, 2);
      elseif E(e, 2) == cur
        nb = E(e, 1);
      else
        continue;
      end
      if closed(nb + 1) && ~reopen
        continue;
      end
      t = past(cur + 1) + E(e, 3);
      if t < past(nb + 1) - 1e-9
        past(nb + 1) = t;
        parent(nb + 1) = cur;
        closed(nb + 1) = false;
        inOpen(nb + 1) = true;
      end
    end
  end
  path = [];
  cost = Inf;
  if found
    idx = goal;
    while idx ~= -1
      path = [idx, path];
      idx = parent(idx + 1);
    end
    cost = past(goal + 1);
  end
  r = struct('reopen', reopen, 'found', found, 'path', path, 'cost', cost, ...
             'expanded', expanded);
end

here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

% Scenario: packages/kinematics/src/cspace.ts (CSPACE_K, TWO_LINK_ARM, CSPACE_OBSTACLES).
K = 36;
L1 = 1;
L2 = 1;
rad = 0.05;
names = {'A', 'B', 'C'};
disks = [-1.25 -1.55 0.3; -0.9 0.1 0.2; -0.1 -0.95 0.2];
presetNames = {'seam', 'near', 'blocked'};
presets = [5 30 5 6; 14 8 14 16; 22 18 22 28];   % start i1 i2, goal i1 i2
defaultConfig = [3 6];

% Joint 2 and the tip by the product of exponentials (Chapter 4), screw axes at the
% base and at joint 2, home position stretched along x.
Melbow = [1 0 0 L1; 0 1 0 0; 0 0 1 0; 0 0 0 1];
Mtip = [1 0 0 L1 + L2; 0 1 0 0; 0 0 1 0; 0 0 0 1];
S1 = [0; 0; 1; 0; 0; 0];
S2 = [0; 0; 1; 0; -L1; 0];
N = K * K;
bits = zeros(N, 1);
minClearance = Inf;
for i1 = 0:K - 1
  for i2 = 0:K - 1
    th = [2 * pi * i1 / K; 2 * pi * i2 / K];
    Te = FKinSpace(Melbow, S1, th(1));
    Tt = FKinSpace(Mtip, [S1, S2], th);
    e = Te(1:2, 4)';
    tip = Tt(1:2, 4)';
    % The trigonometric form agrees with the product of exponentials.
    assert(norm(e - L1 * [cos(th(1)), sin(th(1))]) < 1e-12);
    assert(norm(tip - e - L2 * [cos(sum(th)), sin(sum(th))]) < 1e-12);
    for n = 1:3
      c = disks(n, 1:2);
      clearance = min(seg_dist([0 0], e, c), seg_dist(e, tip, c)) - (disks(n, 3) + rad);
      minClearance = min(minClearance, abs(clearance));
      if clearance <= 0
        bits(i1 * K + i2 + 1) = bits(i1 * K + i2 + 1) + 2^(n - 1);
      end
    end
  end
end
assert(minClearance > 1e-6);
free = bits == 0;
perObstacle = [sum(bitand(bits, 1) > 0), sum(bitand(bits, 2) > 0), sum(bitand(bits, 4) > 0)];
overlap = sum(bits == 3 | bits == 5 | bits == 6 | bits == 7);

comps = {};
for wrap = [true false]
  for conn = [4 8]
    [labels, sizes] = components(free, K, wrap, conn);
    comps{end + 1} = struct('wrap', wrap, 'connectivity', conn, 'count', numel(sizes), ...
                            'sizes', sizes, 'labels', labels');
  end
end

waves = {};
for p = 1:rows(presets)
  goal = presets(p, 3) * K + presets(p, 4);
  for wrap = [true false]
    for conn = [4 8]
      waves{end + 1} = struct('preset', presetNames{p}, 'goal', goal, 'wrap', wrap, ...
                              'connectivity', conn, ...
                              'cost', wavefront(free, K, goal, wrap, conn)');
    end
  end
end

dts = {};
for wrap = [true false]
  for metric = {'cityblock', 'chessboard', 'euclidean'}
    dts{end + 1} = struct('wrap', wrap, 'metric', metric{1}, ...
                          'dist', obstacle_distance(free, K, wrap, metric{1})');
  end
end

kinds = {'zero', 'manhattan', 'euclidean', 'chebyshev', 'octile'};
runs = {};
for p = 1:rows(presets)
  start = presets(p, 1) * K + presets(p, 2);
  goal = presets(p, 3) * K + presets(p, 4);
  for conn = [4 8]
    cases = {};
    for k = 1:numel(kinds)
      for hwrap = [true false]
        cases{end + 1} = {true, kinds{k}, hwrap, 1};
      end
    end
    for w = [2 5]
      for hwrap = [true false]
        cases{end + 1} = {true, 'manhattan', hwrap, w};
      end
    end
    cases{end + 1} = {true, 'exact', true, 1};
    cases{end + 1} = {false, 'manhattan', false, 1};   % the square: no gluing at all
    for c = 1:numel(cases)
      cc = cases{c};
      r = astar(free, K, start, goal, cc{1}, conn, cc{2}, cc{3}, cc{4}, Inf);
      runs{end + 1} = struct('preset', presetNames{p}, 'start', start, 'goal', goal, ...
                             'wrap', cc{1}, 'connectivity', conn, 'heuristic', cc{2}, ...
                             'heuristicWrap', cc{3}, 'weight', cc{4}, 'maxExpansions', -1, ...
                             'found', r.found, 'cost', r.cost, 'path', r.path, ...
                             'expanded', r.expanded, 'open', r.open);
    end
  end
end
% Searches stopped after a few expansions, as the step slider of the widget shows them.
for m = [0 1 5 40]
  for p = 1:2
    start = presets(p, 1) * K + presets(p, 2);
    goal = presets(p, 3) * K + presets(p, 4);
    r = astar(free, K, start, goal, true, 4, 'manhattan', true, 1, m);
    runs{end + 1} = struct('preset', presetNames{p}, 'start', start, 'goal', goal, ...
                           'wrap', true, 'connectivity', 4, 'heuristic', 'manhattan', ...
                           'heuristicWrap', true, 'weight', 1, 'maxExpansions', m, ...
                           'found', r.found, 'cost', r.cost, 'path', r.path, ...
                           'expanded', r.expanded, 'open', r.open);
  end
end

adm = {};
for p = 1:rows(presets)
  goal = presets(p, 3) * K + presets(p, 4);
  for conn = [4 8]
    exact = wavefront(free, K, goal, true, conn);
    cases = {{'zero', true, 1}};
    for w = 1:0.5:5
      for k = 2:numel(kinds)
        for hwrap = [true false]
          cases{end + 1} = {kinds{k}, hwrap, w};
        end
      end
      cases{end + 1} = {'exact', true, w};
    end
    for c = 1:numel(cases)
      cc = cases{c};
      r = admissibility(free, K, goal, exact, cc{1}, cc{2}, cc{3});
      r.preset = presetNames{p};
      r.goal = goal;
      r.connectivity = conn;
      r.heuristic = cc{1};
      r.heuristicWrap = cc{2};
      r.weight = cc{3};
      adm{end + 1} = r;
    end
  end
end

pairs = {};
for p = 1:rows(presets)
  start = presets(p, 1) * K + presets(p, 2);
  goal = presets(p, 3) * K + presets(p, 4);
  for k = 2:numel(kinds)
    pairs{end + 1} = struct('preset', presetNames{p}, 'kind', kinds{k}, ...
                            'square', node_distance(kinds{k}, start, goal, K, false), ...
                            'torus', node_distance(kinds{k}, start, goal, K, true));
  end
end

cons = {};
for p = 1:rows(presets)
  goal = presets(p, 3) * K + presets(p, 4);
  for conn = [4 8]
    exact = wavefront(free, K, goal, true, conn);
    cases = {{'zero', true, 1}, {'exact', true, 1}, {'exact', true, 2}};
    for w = [1 2]
      for k = 2:numel(kinds)
        for hwrap = [true false]
          cases{end + 1} = {kinds{k}, hwrap, w};
        end
      end
    end
    for c = 1:numel(cases)
      cc = cases{c};
      r = consistency(free, K, goal, exact, conn, cc{1}, cc{2}, cc{3});
      r.preset = presetNames{p};
      r.goal = goal;
      r.connectivity = conn;
      r.heuristic = cc{1};
      r.heuristicWrap = cc{2};
      r.weight = cc{3};
      cons{end + 1} = r;
    end
  end
end

% Downhill walks on the wavefront (torus) from each preset start to its goal.
downs = {};
for p = 1:rows(presets)
  start = presets(p, 1) * K + presets(p, 2);
  goal = presets(p, 3) * K + presets(p, 4);
  for conn = [4 8]
    dist = wavefront(free, K, goal, true, conn);
    downs{end + 1} = struct('preset', presetNames{p}, 'start', start, 'goal', goal, ...
                            'connectivity', conn, 'path', downhill(dist, free, K, start, conn));
  end
end

% The regression graph S, A, B, G (Section 4 of the lesson): admissible but not
% consistent at B -> A. Without reopening, Algorithm 10.1 returns S-A-G (8).
gE = [0 1 6; 0 2 3; 1 2 2; 1 3 2];
gH = [0 0 4 0];
graphRuns = {graph_astar(4, gE, gH, 0, 3, false), graph_astar(4, gE, gH, 0, 3, true), ...
             graph_astar(4, gE, zeros(1, 4), 0, 3, false)};

fid = fopen(fullfile(here, 'cspace.json'), 'w');
fprintf(fid, '{\n"source": "Modern Robotics MATLAB library: FKinSpace (joint 2 and tip positions)",\n');
fprintf(fid, '"octaveVersion": "%s",\n', version());
fprintf(fid, '"k": %d,\n"arm": %s,\n', K, to_json(struct('L1', L1, 'L2', L2, 'linkRadius', rad)));
fprintf(fid, '"disks": %s,\n', to_json(disks'));
fprintf(fid, '"presets": %s,\n', to_json(presets'));
fprintf(fid, '"defaultConfig": %s,\n', to_json(defaultConfig));
fprintf(fid, '"minClearance": %s,\n', num_json(minClearance));
fprintf(fid, '"grid": %s,\n', to_json(bits'));
fprintf(fid, '"freeCount": %d,\n"perObstacle": %s,\n"overlapCount": %d,\n', ...
        sum(free), to_json(perObstacle), overlap);
fprintf(fid, '"components": %s,\n', to_json(comps));
fprintf(fid, '"wavefronts": %s,\n', to_json(waves));
fprintf(fid, '"distanceTransforms": %s,\n', to_json(dts));
fprintf(fid, '"astar": %s,\n', to_json(runs));
fprintf(fid, '"admissibility": %s,\n', to_json(adm));
fprintf(fid, '"consistency": %s,\n', to_json(cons));
fprintf(fid, '"downhill": %s,\n', to_json(downs));
fprintf(fid, '"graphExample": %s,\n', to_json(graphRuns));
fprintf(fid, '"pairDistances": %s\n}\n', to_json(pairs));
fclose(fid);
printf('wrote %d A* runs, %d admissibility and %d consistency checks with Octave %s\n', ...
       numel(runs), numel(adm), numel(cons), version());
printf('free %d, per obstacle %d %d %d, components torus %d, square %d, min clearance %.3g\n', ...
       sum(free), perObstacle, comps{1}.count, comps{3}.count, minClearance);
printf('regression graph: no reopening %g, reopening %g, Dijkstra %g\n', ...
       graphRuns{1}.cost, graphRuns{2}.cost, graphRuns{3}.cost);
