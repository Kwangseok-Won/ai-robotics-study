% Reference values for A* on small graphs, one pass of the loop at a time (Modern
% Robotics, May 2017 preprint, Section 10.2.4.1 and Algorithm 10.1, pages 365 to 367).
% The search follows the pseudocode with the data structures of the book: a matrix cost
% with negative entries where there is no edge, and a sorted list OPEN into which a node is
% inserted at its place. The TypeScript in src/graph-search.ts keeps an edge list and
% sorts OPEN instead. The true costs come from an enumeration of every simple path, not
% from a search.
% Run with GNU Octave from packages/kinematics:
%   octave-cli --no-gui --quiet fixtures/make_graph_search_fixtures.m
% Writes packages/kinematics/fixtures/graph-search.json for test/graph-search.test.ts.
% Node numbers in the file start at 0. Numbers are written with %.17g; Inf is written as
% null, and -1 stands for no parent and for no current node.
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
  if isstruct(v)
    names = fieldnames(v);
    items = cell(1, numel(names));
    for i = 1:numel(names)
      items{i} = ['"' names{i} '": ' to_json(v.(names{i}))];
    end
    s = ['{' strjoin(items, ', ') '}'];
  elseif iscell(v)
    s = ['[' strjoin(cellfun(@to_json, v, 'UniformOutput', false), ', ') ']'];
  elseif islogical(v)
    if v
      s = 'true';
    else
      s = 'false';
    end
  elseif isscalar(v)
    s = num_json(v);
  else
    s = ['[' strjoin(arrayfun(@num_json, v(:)', 'UniformOutput', false), ', ') ']'];
  end
end

function c = as_list(v)
  % A vector as a cell of numbers, which to_json writes as a list for every length. The
  % outer braces keep struct() from making a struct array out of it.
  c = {num2cell(v(:)')};
end

function [u, state] = park_miller(state)
  % Minimal standard generator: the same numbers in every Octave version.
  state = mod(16807 * state, 2147483647);
  u = state / 2147483647;
end

function C = cost_matrix(n, E)
  % cost(i, j) of the book; -1 where no edge exists.
  C = -ones(n);
  for k = 1:rows(E)
    C(E(k, 1), E(k, 2)) = E(k, 3);
    C(E(k, 2), E(k, 1)) = E(k, 3);
  end
end

function [best, bestPath] = all_paths(C, node, goal, path, cost, best, bestPath)
  % Walks every simple path from node to goal and keeps the cheapest.
  path(end + 1) = node;
  if node == goal
    if cost < best - 1e-9
      best = cost;
      bestPath = path;
    end
    return;
  end
  for nbr = find(C(node, :) >= 0)
    if ~any(path == nbr)
      [best, bestPath] = ...
        all_paths(C, nbr, goal, path, cost + C(node, nbr), best, bestPath);
    end
  end
end

function yes = goes_before(p, q)
  % Order of OPEN for rows [est_total_cost, h, node]: the smaller sum, then the smaller
  % h, then the smaller node number.
  d = round((p - q) * 1e9);
  k = find(d, 1);
  yes = ~isempty(k) && d(k) < 0;
end

function r = run_search(C, h, start, goal, reopen)
  % Algorithm 10.1. With reopen, a cheaper path takes a node back out of CLOSED.
  n = numel(h);
  past = Inf(1, n);                                     % line 2
  past(start) = 0;
  parent = zeros(1, n);
  OPEN = [past(start) + h(start), h(start), start];     % line 1
  CLOSED = [];
  steps = {struct('current', -1, 'open', as_list(OPEN(:, 3) - 1), 'closed', as_list([]), ...
                  'past', as_list(past), 'parent', as_list(parent - 1))};
  found = false;
  while ~isempty(OPEN)                                  % line 3
    current = OPEN(1, 3);                               % line 4
    OPEN(1, :) = [];
    CLOSED(end + 1) = current;                          % line 5
    found = current == goal;                            % line 6
    if ~found
      for nbr = find(C(current, :) >= 0)
        inClosed = any(CLOSED == nbr);
        if inClosed && ~reopen                          % line 9
          continue;
        end
        tentative = past(current) + C(current, nbr);    % line 10
        if tentative < past(nbr) - 1e-9                 % line 11
          past(nbr) = tentative;                        % line 12
          parent(nbr) = current;                        % line 13
          CLOSED(CLOSED == nbr) = [];
          OPEN(OPEN(:, 3) == nbr, :) = [];
          row = [past(nbr) + h(nbr), h(nbr), nbr];      % line 14
          at = 1;
          while at <= rows(OPEN) && goes_before(OPEN(at, :), row)
            at = at + 1;
          end
          OPEN = [OPEN(1:at - 1, :); row; OPEN(at:end, :)];
        end
      end
    end
    steps{end + 1} = struct('current', current - 1, 'open', as_list(OPEN(:, 3) - 1), ...
                            'closed', as_list(CLOSED - 1), 'past', as_list(past), ...
                            'parent', as_list(parent - 1));
    if found
      break;                                            % line 7
    end
  end
  path = [];
  cost = Inf;
  if found
    cost = past(goal);
    node = goal;
    while node > 0
      path = [node - 1, path];
      node = parent(node);
    end
  end
  r = struct('reopen', reopen, 'found', found, 'cost', cost, 'path', as_list(path), ...
             'steps', {steps});
end

function c = make_case(E, h, start, goal)
  % The graph, the true cost-to-go of every node, the cheapest path and both searches.
  n = numel(h);
  C = cost_matrix(n, E);
  toGo = Inf(1, n);
  for node = 1:n
    [toGo(node), p] = all_paths(C, node, goal, [], 0, Inf, []);
    if node == start
      best = p;
    end
  end
  consistent = abs(h(goal)) < 1e-9;
  for k = 1:rows(E)
    d = abs(h(E(k, 1)) - h(E(k, 2)));
    consistent = consistent && d <= E(k, 3) + 1e-9;
  end
  c = struct('edges', {num2cell(E - [1, 1, 0], 2)'}, 'h', as_list(h), ...
             'start', start - 1, 'goal', goal - 1, 'toGo', as_list(toGo), ...
             'best', as_list(best - 1), ...
             'admissible', all(h <= toGo + 1e-9), 'consistent', consistent, ...
             'runs', {{run_search(C, h, start, goal, false), ...
                       run_search(C, h, start, goal, true)}});
end

% The video on Section 10.2.4: costs and straight-line distances of its transcript. The
% cost between nodes 2 and 3 is not in the transcript; 12 is the lesson's own.
E = [1 3 18; 1 4 12; 1 5 30; 2 3 12; 3 6 15; 4 5 8; 4 6 20; 5 6 10];
video = make_case(E, [20 10 10 10 10 0], 1, 6);

% The counterexample of the lesson: S = 1, A = 2, B = 3, G = 4.
E = [1 2 6; 1 3 3; 2 3 2; 2 4 2];
counterexample = make_case(E, [0 0 4 0], 1, 4);

% Random graphs. The first 12 use the straight-line distance as the heuristic, and every
% edge is at least that long, so it is consistent. In the others every node gets either 0
% or its true cost-to-go, which is admissible but often not consistent: 8 of them are kept
% where Algorithm 10.1 misses the cheapest path, and 8 where it finds one.
state = 20261222;
random = {};
kept = [0 0];
while sum(kept) < 16
  geometric = numel(random) < 12;
  [u, state] = park_miller(state);
  n = 5 + floor(4 * u);
  P = zeros(2, n);
  for i = 1:2 * n
    [u, state] = park_miller(state);
    P(i) = floor(21 * u);
  end
  E = zeros(0, 3);
  for i = 1:n - 1
    for j = i + 1:n
      [u, state] = park_miller(state);
      [v, state] = park_miller(state);
      if geometric && u < 0.45
        E(end + 1, :) = [i, j, max(1, ceil(norm(P(:, i) - P(:, j))) + floor(6 * v))];
      elseif ~geometric && u < 0.55
        E(end + 1, :) = [i, j, 1 + floor(9 * v)];
      end
    end
  end
  if geometric
    random{end + 1} = make_case(E, sqrt(sum((P - P(:, n)) .^ 2, 1)), 1, n);
    continue;
  end
  C = cost_matrix(n, E);
  h = zeros(1, n);
  for i = 1:n
    [u, state] = park_miller(state);
    d = all_paths(C, i, n, [], 0, Inf, []);
    if u < 0.5 && isfinite(d)
      h(i) = d;
    end
  end
  c = make_case(E, h, 1, n);
  k = 1 + (c.runs{1}.cost > c.toGo{1} + 1e-9);
  if kept(k) < 8
    kept(k) = kept(k) + 1;
    random{end + 1} = c;
  end
end

here = fileparts(mfilename('fullpath'));
fid = fopen(fullfile(here, 'graph-search.json'), 'w');
fprintf(fid, '{\n"video": %s,\n"counterexample": %s,\n"random": [\n%s\n]\n}\n', ...
        to_json(video), to_json(counterexample), ...
        strjoin(cellfun(@to_json, random, 'UniformOutput', false), sprintf(',\n')));
fclose(fid);

printf('video: cost %d; counterexample: %d, with reopening %d\n', ...
       video.runs{1}.cost, counterexample.runs{1}.cost, counterexample.runs{2}.cost);
printf('%d random graphs, %d where the search misses the cheapest path\n', ...
       numel(random), kept(2));
