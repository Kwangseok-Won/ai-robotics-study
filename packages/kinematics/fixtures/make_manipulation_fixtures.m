% From the root folder: octave-cli --quiet packages/kinematics/fixtures/make_manipulation_fixtures.m
%
% Reference values for src/manipulation.ts, worked out another way:
%   - the slow stick by moving the finger in steps of 0.01 mm and comparing the friction
%     of both fingers in each step,
%   - the block on two fingers from the wrenches of equation (12.33) and the backslash operator,
%   - the arch with the solver glpk instead of the simplex method of the module,
%   - the smallest friction of the arch at rest from the formula worked out by hand.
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

% One row for each change of the finger that slips: right finger, centre. The last row is the
% end of the motion. When both fingers have reached their limits in the same step, the stick
% slips on both from then on and the share of the way comes from the ratio of the loads.
function table = slow_stick(mu_left, mu_right, ratio, stop)
  left = 0.1;
  start = 0.6;
  center = 0.5;
  step = 1e-5;
  slips_left = true;
  table = zeros(0, 2);
  for i = 1:round((start - stop) / step)
    right = start - i * step;
    if slips_left
      center -= step;
    end
    load_left = (right - center) / (right - left);
    load_right = 1 - load_left;
    if slips_left
      change = mu_left * load_left > ratio * mu_right * load_right;
    else
      change = mu_right * load_right > ratio * mu_left * load_left;
    end
    if change
      if ratio > 1 || isempty(table)
        table(end + 1, :) = [right, center];
      end
      slips_left = ~slips_left;
    end
  end
  table(end + 1, :) = [right, center];
end

function w = wrench(p, f)
  w = [p(1) * f(2) - p(2) * f(1); f(:)];
end

% k1, k2 and k3 over the weight for the acceleration a (over g) to the left.
function k = block_weights(a, mu)
  F1 = wrench([-3, -1], [-mu, 1] / hypot(1, mu));
  F2 = wrench([-3, -1], [mu, 1] / hypot(1, mu));
  F3 = wrench([1, 1], [-1, 0]);
  k = [F1, F2, F3] \ [0; -a; 1];
end

% Corners, centre and weight of the three stones and their eight contacts, as in the module.
function [stones, contacts] = arch()
  h = sqrt(3) / 2;
  trapezoids = {[-2 0; -1 0; -0.5 h; -1 2*h], [1 2*h; 0.5 h; 1 0; 2 0], [-0.5 h; 0.5 h; 1 2*h; -1 2*h]};
  stones = zeros(3, 2);
  for i = 1:3
    % Centre of mass from two triangles.
    P = trapezoids{i};
    A1 = det([P(2, :) - P(1, :); P(3, :) - P(1, :)]) / 2;
    A2 = det([P(3, :) - P(1, :); P(4, :) - P(1, :)]) / 2;
    stones(i, :) = (A1 * mean(P([1 2 3], :)) + A2 * mean(P([1 3 4], :))) / (A1 + A2);
  end
  % Point, normal into the first stone, the two stones (0 is the tray).
  contacts = [
    -2 0 0 1 1 0
    -1 0 0 1 1 0
    -0.5 h -h -0.5 1 3
    -1 2*h -h -0.5 1 3
    0.5 h h -0.5 2 3
    1 2*h h -0.5 2 3
    1 0 0 1 2 0
    2 0 0 1 2 0];
end

% true when forces k >= 0 along the edges of all friction cones make the stones follow the tray.
function found = arch_holds(mu, a)
  [stones, contacts] = arch();
  A = zeros(9, 16);
  for c = 1:8
    p = contacts(c, 1:2);
    n = contacts(c, 3:4);
    t = [-n(2), n(1)];
    for side = 0:1
      w = wrench(p, n + (1 - 2 * side) * mu * t);
      column = 2 * c - 1 + side;
      A(3 * contacts(c, 5) - 2:3 * contacts(c, 5), column) = w;
      if contacts(c, 6) > 0
        A(3 * contacts(c, 6) - 2:3 * contacts(c, 6), column) = -w;
      end
    end
  end
  b = zeros(9, 1);
  for i = 1:3
    % The tray gives each stone the acceleration (-a, 0) against its weight.
    b(3 * i - 2:3 * i) = wrench(stones(i, :), [-a, 1]) / 3;
  end
  [~, ~, code, extra] = glpk(zeros(16, 1), A, b, zeros(16, 1), [], repmat('S', 1, 9), repmat('C', 1, 16), 1, struct('msglev', 0));
  found = code == 0 && any(extra.status == [2 5]);
end

function edge = bisect(holds, inside, outside)
  while abs(outside - inside) > 1e-7
    middle = (inside + outside) / 2;
    if holds(middle)
      inside = middle;
    else
      outside = middle;
    end
  end
  edge = inside;
end

frictions = [0.5 0.5 1; 1 0.5 1; 0.5 1 1; 0.5 0.5 1.5; 0.5 0.5 1.2];
sticks = cell(1, rows(frictions));
for i = 1:rows(frictions)
  f = frictions(i, :);
  sticks{i} = ['{"friction": [' num(f) '], "changes": ' rows_json(slow_stick(f(1), f(2), f(3), 0.14)) '}'];
end

accelerations = 0:6;
weights = zeros(7, 3);
for i = 1:7
  weights(i, :) = block_weights(accelerations(i), 1)';
end
range = zeros(3, 3);
friction_values = [0.5 1 1.5];
for i = 1:3
  mu = friction_values(i);
  fits = @(a) all(block_weights(a, mu) >= -1e-12);
  range(i, :) = [mu, bisect(fits, 3, -1), bisect(fits, 3, 7)];
end

shakes = [0 0.1 0.2 0.3 0.36 0.45 0.6];
needed = zeros(1, numel(shakes));
for i = 1:numel(shakes)
  needed(i) = bisect(@(mu) arch_holds(mu, shakes(i)), 2, 0);
end
mus = [0.35 0.4 0.5 0.6 0.8 1];
limits = zeros(1, numel(mus));
for i = 1:numel(mus)
  limits(i) = bisect(@(a) arch_holds(mus(i), a), 0, 2);
end

here = fileparts(mfilename('fullpath'));
file = fopen(fullfile(here, 'manipulation.json'), 'wb');
fprintf(file, '{\n');
fprintf(file, '  "sticks": [%s],\n', strjoin(sticks, ', '));
fprintf(file, '  "blockWeights": %s,\n', rows_json(weights));
fprintf(file, '  "blockRange": %s,\n', rows_json(range));
fprintf(file, '  "archNeeds": %s,\n', rows_json([shakes; needed]'));
fprintf(file, '  "archLimits": %s,\n', rows_json([mus; limits]'));
fprintf(file, '  "archAtRest": %s\n', num((sqrt(13) - 2) / (3 * sqrt(3))));
fprintf(file, '}\n');
fclose(file);
