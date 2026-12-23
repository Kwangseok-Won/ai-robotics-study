% From the root folder: octave-cli --quiet packages/kinematics/fixtures/make_harmonic_potential_fixtures.m
%
% Reference values for src/harmonic-potential.ts, worked out another way:
%   - the map "mean of the neighbours" as one sparse linear system with the backslash
%     operator instead of sweeps,
%   - the pull and push map with whole matrices and its pits by comparing shifted copies,
%   - the wavefront numbers by repeating "smallest neighbour plus one" until nothing changes
%     instead of a breadth-first search,
%   - the distance map by sweeping in one direction only until nothing changes,
%   - the corridor in real single precision (the class single) and as a linear system,
%   - the factor per cell of the corridor from the solved system.
1;

function out = num(value)
  out = strjoin(arrayfun(@(v) sprintf('%.17g', v), value(:)', 'UniformOutput', false), ', ');
end

% Walls of the room of 40 x 40 cells. wall(y + 1, x + 1) belongs to the cell (x, y).
function wall = u_room()
  wall = false(40, 40);
  wall([1 40], :) = true;
  wall(:, [1 40]) = true;
  wall(13:28, 25) = true;
  wall(13, 15:25) = true;
  wall(28, 15:25) = true;
end

% Walls 1, goal 0 and every free cell the mean of its four neighbours, as A u = b.
function u = mean_map(wall, goal)
  [h, w] = size(wall);
  id = reshape(1:h * w, h, w);
  fixed = wall;
  fixed(goal(2) + 1, goal(1) + 1) = true;
  free = find(~fixed);
  rows_ = [free; free; free; free; free];
  cols_ = [free; free - 1; free + 1; free - h; free + h];
  vals_ = [ones(numel(free), 1); -0.25 * ones(4 * numel(free), 1)];
  A = sparse(rows_, cols_, vals_, h * w, h * w);
  u = double(wall(:));
  b = -A(free, fixed(:)) * u(fixed(:));
  u(free) = A(free, free) \ b;
  u = reshape(u, h, w);
end

% The four neighbours of every cell as shifted copies, with Inf outside the map.
function [e, w, n, s] = shifted(f)
  e = [f(:, 2:end), inf(rows(f), 1)];
  w = [inf(rows(f), 1), f(:, 1:end - 1)];
  n = [f(2:end, :); inf(1, columns(f))];
  s = [inf(1, columns(f)); f(1:end - 1, :)];
end

function list = pits_of(f, wall, goal)
  [e, w, n, s] = shifted(f);
  pit = ~wall & ~(e < f | w < f | n < f | s < f);
  pit(goal(2) + 1, goal(1) + 1) = false;
  [y, x] = find(pit);
  list = sortrows([x - 1, y - 1], [2 1]);
end

% A corridor 3 cells wide, swept in place until no number changes.
function [gap, reach] = corridor(len, kind)
  u = ones(5, len + 2, kind);
  u(2:4, 1) = 0;
  quarter = cast(0.25, kind);
  do
    changed = false;
    for y = 2:4
      for x = 2:len + 1
        v = quarter * (((u(y, x - 1) + u(y, x + 1)) + u(y - 1, x)) + u(y + 1, x));
        if v ~= u(y, x)
          u(y, x) = v;
          changed = true;
        end
      end
    end
  until ~changed
  gap = double(1 - u(3, 2:len + 1));
  reach = 0;
  for x = 2:len + 1
    here = u(3, x);
    if u(3, x - 1) < here || u(3, x + 1) < here || u(2, x) < here || u(4, x) < here
      reach = x - 1;
    else
      break;
    end
  end
end

here = fileparts(mfilename('fullpath'));
fid = fopen(fullfile(here, 'harmonic-potential.json'), 'wb');
wall = u_room();
goal = [34 20];
start = [18 20];
[X, Y] = meshgrid(0:39, 0:39);

% Mean of the neighbours.
u = mean_map(wall, goal);
moved = mean_map(wall, [35 20]);
both = ~wall;
both(21, 35:36) = false;
change = abs(moved(both) - u(both));
fprintf(fid, '{\n  "free": %d,\n', nnz(~wall) - 1);
fprintf(fid, '  "meanRow20": [%s],\n', num(u(21, :)));
fprintf(fid, '  "meanRow30": [%s],\n', num(u(31, :)));
fprintf(fid, '  "meanColumn11": [%s],\n', num(u(:, 12)));
fprintf(fid, '  "meanPits": %d,\n', rows(pits_of(u, wall, goal)));
fprintf(fid, '  "movedGoal": {"cells": %d, "unchanged": %d, "least": %s, "most": %s},\n', ...
        numel(change), nnz(change == 0), num(min(change)), num(max(change)));

% Pull and push, lengths in metres (0.25 m for a cell).
[wy, wx] = find(wall);
d = inf(40, 40);
for k = 1:numel(wx)
  d = min(d, sqrt((X - (wx(k) - 1)).^2 + (Y - (wy(k) - 1)).^2));
end
a = max(0, 1 ./ (0.25 * d) - 1 / 1.5);
P = 0.1 * 0.0625 * ((X - goal(1)).^2 + (Y - goal(2)).^2) + 0.15 * a.^2;
P(wall) = Inf;
pits = pits_of(P, wall, goal);
fprintf(fid, '  "pullPushRow20": [%s],\n', strrep(num(P(21, :)), 'Inf', 'null'));
fprintf(fid, '  "pullPushPits": [%s],\n', ...
        strjoin(arrayfun(@(i) sprintf('[%d, %d]', pits(i, 1), pits(i, 2)), 1:rows(pits), ...
                         'UniformOutput', false), ', '));
fprintf(fid, '  "wallDistanceRow30": [%s],\n', num(d(31, :)));

% Wavefront numbers: smallest neighbour plus one, until nothing changes.
steps = inf(40, 40);
steps(goal(2) + 1, goal(1) + 1) = 0;
do
  before = steps;
  [e, w, n, s] = shifted(steps);
  steps = min(steps, min(min(e, w), min(n, s)) + 1);
  steps(wall) = Inf;
until isequal(steps, before)
fprintf(fid, '  "stepsRow20": [%s],\n', strrep(num(steps(21, :)), 'Inf', 'null'));
fprintf(fid, '  "stepsRow38": [%s],\n', strrep(num(steps(39, :)), 'Inf', 'null'));

% Distance map: the same update in one sweep direction, until nothing changes.
T = inf(40, 40);
T(goal(2) + 1, goal(1) + 1) = 0;
do
  changed = false;
  for y = 2:39
    for x = 2:39
      if wall(y, x) || (x == goal(1) + 1 && y == goal(2) + 1)
        continue;
      end
      p = min(T(y, x - 1), T(y, x + 1));
      q = min(T(y - 1, x), T(y + 1, x));
      if isinf(min(p, q))
        continue;
      end
      if abs(p - q) < 1
        v = (p + q + sqrt(2 - (p - q)^2)) / 2;
      else
        v = min(p, q) + 1;
      end
      if v < T(y, x)
        T(y, x) = v;
        changed = true;
      end
    end
  end
until ~changed
fprintf(fid, '  "distanceRow20": [%s],\n', strrep(num(T(21, :)), 'Inf', 'null'));
fprintf(fid, '  "distanceRow38": [%s],\n', strrep(num(T(39, :)), 'Inf', 'null'));

% The corridor.
fprintf(fid, '  "corridors": [\n');
lengths = [10 22 23 30 49 50 60];
for i = 1:numel(lengths)
  [gs, rs] = corridor(lengths(i), 'single');
  [gd, rd] = corridor(lengths(i), 'double');
  fprintf(fid, '    {"length": %d, "single": {"reach": %d, "gap": [%s]}, "double": {"reach": %d, "gap": [%s]}}%s\n', ...
          lengths(i), rs, num(gs), rd, num(gd), ifelse(i < numel(lengths), ',', ''));
end
fprintf(fid, '  ],\n');

% The same corridor of 60 cells as a linear system, and the factor from cell to cell.
w = false(5, 62);
w([1 5], :) = true;
w(:, 62) = true;
free = ~w;
free(2:4, 1) = false;
id = zeros(5, 62);
id(free) = 1:nnz(free);
A = speye(nnz(free));
b = zeros(nnz(free), 1);
[fy, fx] = find(free);
for k = 1:numel(fy)
  for step = [0 1; 0 -1; 1 0; -1 0]'
    y = fy(k) + step(1);
    x = fx(k) + step(2);
    if free(y, x)
      A(id(fy(k), fx(k)), id(y, x)) = -0.25;
    elseif w(y, x)
      b(id(fy(k), fx(k))) += 0.25;
    end
  end
end
solved = zeros(5, 62);
solved(free) = A \ b;
gap = 1 - solved(3, 2:61);
fprintf(fid, '  "corridorSolved": [%s],\n', num(gap(1:30)));
fprintf(fid, '  "corridorFactor": %s\n}\n', num(gap(11) / gap(10)));
assert(fclose(fid) == 0);
