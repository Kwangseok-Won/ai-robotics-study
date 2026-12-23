% Reference values for the lesson on rewards. Run with GNU Octave:
%   octave-cli --no-gui --quiet make_reward_design_fixtures.m
% Writes reward-design.json next to this file. The TypeScript module adds up the race with
% formulas; this script sails it second by second. It walks around the circle in short
% pieces, solves the grid world with matrices, and repeats a few trials of the learning
% robot with the same random numbers.
1;

function [points, hits] = sail(laps, limit, finish, per_second, fading)
  % laps < 0: stay on the circle until the time is up.
  way = [4 8 13 16 19 23 26 30 33 37];
  circle = [3 7 11];
  points = 0; hits = 0; place = 0; round = 0; angle = -1;
  earned = zeros(1, 3);
  for second = 1:limit
    points -= per_second;
    if angle < 0
      place += 1;
      if any(way == place)
        points += 10; hits += 1;
      end
      if place == 10 && laps != 0
        angle = 0;
      end
    else
      angle += 1;
      k = find(circle == angle);
      if !isempty(k)
        points += 10 * ifelse_(fading, 0.5 ^ earned(k), 1); hits += 1;
        earned(k) += 1;
      end
      if angle == 12
        round += 1;
        angle = ifelse_(round == laps, -1, 0);
      end
    end
    if place == 40
      points += finish;
      return;
    end
  end
end

function v = ifelse_(test, a, b)
  if test
    v = a;
  else
    v = b;
  end
end

function [state, u] = draw(state)
  state = mod(48271 * state, 2147483647);
  u = state / 2147483647;
end

function next = step(cell, move)
  % Cells and moves count from 0: right, up, left, down.
  column = mod(cell, 10) + (move == 0) - (move == 2);
  row = floor(cell / 10) + (move == 1) - (move == 3);
  next = cell;
  if column >= 0 && column < 10 && row >= 0 && row < 10
    next = 10 * row + column;
  end
end

function d = left(cell)
  d = (9 - mod(cell, 10)) + (9 - floor(cell / 10));
end

function f = extra(kind, a, b)
  gain = left(a) - left(b);
  switch kind
    case "none", f = 0;
    case "half", f = 0.5 * (gain / 0.8);
    case "full", f = gain / 0.8;
    case "closer", f = 3 * (gain > 0);
  end
end

function [state, choice] = choose(state, four)
  [state, u] = draw(state);
  if u < 0.1
    [state, u] = draw(state);
    choice = floor(4 * u);
    return;
  end
  best = -Inf; count = 0; choice = 0;
  for move = 0:3
    if four(move + 1) > best
      best = four(move + 1); count = 1; choice = move;
    elseif four(move + 1) == best
      count += 1;
      [state, u] = draw(state);
      if u * count < 1
        choice = move;
      end
    end
  end
end

function [steps, values] = learn(kind, trials, rate, state, most)
  values = zeros(4, 100);
  steps = zeros(1, trials);
  for trial = 1:trials
    cell = 0;
    [state, move] = choose(state, values(:, 1));
    count = 0;
    while cell != 99 && count < most
      [state, u] = draw(state);
      way = move;
      if u >= 0.8
        [state, u] = draw(state);
        way = floor(4 * u);
      end
      next = step(cell, way);
      target = -1 + extra(kind, cell, next);
      old = [move + 1, cell + 1];
      if next != 99
        [state, move] = choose(state, values(:, next + 1));
        target += values(move + 1, next + 1);
      end
      values(old(1), old(2)) += rate * (target - values(old(1), old(2)));
      cell = next;
      count += 1;
    end
    steps(trial) = count;
  end
end

% Every plan of the boat for a few sets of rules.
rules = [50 0 0 0; 50 30 0 0; 100 0 0 0; 100 30 0 0; 100 30 2 0; 100 30 3 0; ...
         50 0 0 1; 100 0 0 1; 160 45 1.5 1; 75 20 0.5 0];
record.rules = rules;
for i = 1:rows(rules)
  limit = rules(i, 1);
  plans = [0:floor((limit - 40) / 12), -1];
  points = hits = zeros(1, numel(plans));
  for k = 1:numel(plans)
    [points(k), hits(k)] = sail(plans(k), limit, rules(i, 2), rules(i, 3), rules(i, 4));
  end
  record.races{i} = struct("points", points, "hits", hits);
end

% 30 points now and again after every 12 s, 1 % less worth for each second.
total = 0;
for k = 0:5000
  total += 30 * 0.99 ^ (12 * k);
end
record.forever = total;

% The circle in 200000 short pieces: middle 4 m from the goal, or closer than the radius.
circles = [4 1 pi; 4 1 2*pi; 4 2.5 2*pi; 4 1 6*pi; 1 2 2*pi; 4 1 1; 4 1 4; 4 2 9.5];
for i = 1:rows(circles)
  a = linspace(0, circles(i, 3), 200001);
  d = hypot(circles(i, 1) + circles(i, 2) * cos(a), circles(i, 2) * sin(a));
  change = diff(d);
  record.circles(i, :) = [circles(i, :), -sum(change(change < 0)), sum(change(change > 0)), d(end)];
end

% The grid world without learning. Solve v = r + P v for a fixed way of choosing, improve
% the choice, and repeat until nothing changes (policy iteration).
function v = solve_world(kind)
  choice = zeros(1, 100);
  goal = 100;
  for cell = 0:98
    choice(cell + 1) = ifelse_(mod(cell, 10) < 9, 0, 1);
  end
  while true
    P = zeros(100); r = zeros(100, 1);
    for cell = 0:98
      for way = 0:3
        p = 0.05 + 0.8 * (way == choice(cell + 1));
        next = step(cell, way);
        r(cell + 1) += p * (-1 + extra(kind, cell, next));
        if next != 99
          P(cell + 1, next + 1) += p;
        end
      end
    end
    v = (eye(100) - P) \ r;
    better = choice;
    for cell = 0:98
      q = zeros(1, 4);
      for move = 0:3
        for way = 0:3
          p = 0.05 + 0.8 * (way == move);
          next = step(cell, way);
          q(move + 1) += p * (-1 + extra(kind, cell, next) + ifelse_(next == 99, 0, v(next + 1)));
        end
      end
      [top, k] = max(q);
      if top > q(choice(cell + 1) + 1) + 1e-9
        better(cell + 1) = k - 1;
      end
    end
    if isequal(better, choice)
      return;
    end
    choice = better;
  end
end

record.value = struct("none", solve_world("none")', "half", solve_world("half")', ...
                      "full", solve_world("full")');

kinds = {"none", "half", "full", "closer"};
for i = 1:4
  [steps, values] = learn(kinds{i}, 12, 0.2, 7, 400);
  record.learned.(kinds{i}) = struct("steps", steps, "values", values(:)');
end

here = fileparts(mfilename("fullpath"));
file = fopen(fullfile(here, "reward-design.json"), "w");
fprintf(file, "%s\n", jsonencode(record));
fclose(file);
