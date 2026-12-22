% Reference values for potential-traps.ts. Run from packages/kinematics with GNU Octave:
%   octave-cli --no-gui --quiet fixtures/make_potential_traps_fixtures.m
% Part 1 repeats the walk with the helper force with EulerStep of the Modern Robotics
% library. Part 2 finds the stationary points of the three-disk field with fsolve and
% follows its steepest descent with lsode, which uses neither the fixed steps nor the
% early stop of the TypeScript code.
1;

function [force, potential] = field(q, goal, centers, radii, range)
  delta = q - centers;
  from_center = sqrt(sum(delta.^2, 1));
  d = from_center - radii;
  excess = max(1 ./ d - 1 / range, 0);
  potential = 0.1 * sum((goal - q).^2) + 0.15 * sum(excess.^2);
  force = 0.2 * (goal - q) + (delta ./ from_center) * (0.3 * excess ./ d.^2)';
end

function heading = clear_heading(q, goal, centers, radii, view_range)
  % Distances at which each ray meets each circle: solve |t*ray - w|^2 = r^2 for t.
  headings = 0:10:350;
  rays = [cosd(headings); sind(headings)];
  view = view_range * ones(size(headings));
  for i = 1:columns(centers)
    w = centers(:, i) - q;
    b = w' * rays;
    disc = b.^2 - (w' * w - radii(i)^2);
    t = b - sqrt(max(disc, 0));
    hit = disc > 0 & b > 0;
    view(hit) = min(view(hit), t(hit));
  end
  to_goal = (goal - q) / norm(goal - q);
  widest = find(view == max(view));
  [~, k] = max(to_goal' * rays(:, widest));
  heading = headings(widest(k));
end

function out = walk(centers, push_steps)
  goal = [8.1; 0];
  radii = 0.25 * ones(1, columns(centers));
  q = [1; 0.5];
  path = q;
  starts = []; headings = [];
  push_end = 0;
  farthest = NaN;
  for step = 0:600
    distance = norm(goal - q);
    if !isempty(starts)
      farthest = max(farthest, distance);
    end
    if distance < 0.1
      status = 'goal'; break;
    elseif step == 600
      status = 'limit'; break;
    end
    if step >= push_end + 20 && norm(q - path(:, end - 20)) < 0.02
      if push_steps == 0
        status = 'stuck'; break;
      end
      starts(end + 1) = step;
      headings(end + 1) = clear_heading(q, goal, centers, radii, 3);
      push_end = step + push_steps;
      farthest = max(farthest, distance);
    end
    force = field(q, goal, centers, radii, 1.5);
    if step < push_end
      force = force + 2 * [cosd(headings(end)); sind(headings(end))];
    end
    velocity = force / max(1, norm(force));
    q = EulerStep(q, velocity, zeros(2, 1), 0.1);
    path(:, end + 1) = q;
  end
  out = struct('status', status, 'steps', step, 'last', q, 'starts', starts, ...
               'headings', headings, 'farthest', farthest);
end

function s = numbers(values)
  s = ['[' strjoin(arrayfun(@(v) sprintf('%.17g', v), values(:)', 'UniformOutput', false), ', ') ']'];
end

here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% Part 1. Posts of radius 0.25 that touch each other.
short = [5 5 5; -0.5 0 0.5];
long = [5 * ones(1, 9); -2:0.5:2];
arm = 3.5:0.5:5.5;
cup = [6 * ones(1, 7), arm, arm; -1.5:0.5:1.5, 1.5 * ones(1, 5), -1.5 * ones(1, 5)];
shapes = {'short', short; 'long', long; 'cup', cup};
rows = {};
for i = 1:3
  for push_steps = 0:10:50
    r = walk(shapes{i, 2}, push_steps);
    if isnan(r.farthest), farthest = 'null'; else farthest = sprintf('%.17g', r.farthest); end
    rows{end + 1} = sprintf(['{"shape": "%s", "pushSteps": %d, "status": "%s", "steps": %d, ' ...
      '"last": %s, "starts": %s, "headings": %s, "farthest": %s}'], shapes{i, 1}, push_steps, ...
      r.status, r.steps, numbers(r.last), numbers(r.starts), numbers(r.headings), farthest);
  end
end
walks = ['[' strjoin(rows, ",\n") ']'];

% Part 2. Three disks, equation (10.3): no limit on the range.
centers = [-2.5 -2.5 2; 1 -1 -2];
radii = [0.5 0.5 1.5];
force = @(q) field(q, [0; 0], centers, radii, Inf);
height = @(q) nthargout(2, @field, q, [0; 0], centers, radii, Inf);
guesses = [0 -3.4 -3.7 -3.7 -2.6 3.5; 0.3 0 1.4 -1.4 0 -3.5];
options = optimset('TolX', 1e-13, 'TolFun', 1e-13);
rows = {};
for i = 1:columns(guesses)
  [q, value, info] = fsolve(force, guesses(:, i), options);
  assert(info > 0 && norm(value) < 1e-10);
  h = 1e-5;
  H = -[force(q + [h; 0]) - force(q - [h; 0]), force(q + [0; h]) - force(q - [0; h])] / (2 * h);
  rows{end + 1} = sprintf('{"point": %s, "potential": %.17g, "curvatures": %s}', ...
    numbers(q), height(q), numbers(eig((H + H') / 2)));
end
stationary = ['[' strjoin(rows, ",\n") ']'];

% Steepest descent with unit speed far from a stationary point, by lsode.
lsode_options('relative tolerance', 1e-8);
lsode_options('absolute tolerance', 1e-8);
descent = @(q, t) force(q) / (0.05 + norm(force(q)));
trapped = @(q0) lsode(descent, q0, [0 60])(2, 1) < -3;
rows = {};
for x = -4.8:0.8:4.8
  for y = -4.8:0.8:4.8
    q = [x; y];
    if min(sqrt(sum((q - centers).^2, 1)) - radii) < 0.05, continue; end
    rows{end + 1} = sprintf('[%.17g, %.17g, %d]', x, y, trapped(q));
  end
end
basins = ['[' strjoin(rows, ', ') ']'];
rows = {};
for x = [-5 -4.5 -4 -3.5]
  for side = [1 -1]
    inside = 0; outside = 4;
    while outside - inside > 1e-4
      middle = (inside + outside) / 2;
      if trapped([x; side * middle]), inside = middle; else outside = middle; end
    end
    rows{end + 1} = sprintf('[%.17g, %.17g]', x, side * (inside + outside) / 2);
  end
end
edges = ['[' strjoin(rows, ', ') ']'];

fid = fopen(fullfile(here, 'potential-traps.json'), 'w');
assert(fid >= 0);
fprintf(fid, '{"walks": %s,\n"stationary": %s,\n"basins": %s,\n"edges": %s}\n', walks, stationary, basins, edges);
assert(fclose(fid) == 0);
