% Reference values for the grasp wrench space and the grasp wrench hull of the friction
% cone lesson, computed from the definitions of the Stanford CS237B notes on grasping
% (cs237b_lecture_7.pdf, Sections 5.1.3 and 5.2): the notes draw their figures without
% coordinates, so the lesson uses its own square object.
% Moments come from VecToso3 of the Modern Robotics MATLAB library. Volumes and hull
% radii come from convhulln (Qhull), areas from convhull and polyarea, and the least
% normal force against a disturbance from a linear program solved by glpk. The
% TypeScript in src/wrench-hull.ts enumerates planes and bases instead, so the two sides
% are independent.
% Run with GNU Octave from packages/kinematics:
%   octave-cli --no-gui --quiet fixtures/make_wrench_hull_fixtures.m
% Writes packages/kinematics/fixtures/wrench-hull.json for test/wrench-hull.test.ts.
% Numbers are written with %.17g; Inf is written as null. jsonencode is not used,
% because Octave 8.4 writes -0.9999999999999999 as 0 with it.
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
  elseif isscalar(v)
    s = num_json(v);
  else
    s = ['[' strjoin(arrayfun(@num_json, v(:)', 'UniformOutput', false), ', ') ']'];
  end
end

function [u, state] = park_miller(state)
  % Minimal standard generator: the same numbers in every Octave version.
  state = mod(16807 * state, 2147483647);
  u = state / 2147483647;
end

function W = edge_wrenches(P, ang, mu, about, len)
  % Columns: the wrenches (m_z / len, f_x, f_y) of the two cone edges of each contact.
  % P holds the contacts as columns, ang the directions of the inward normals.
  W = zeros(3, 2 * columns(P));
  for i = 1:columns(P)
    n = [cos(ang(i)); sin(ang(i))];
    t = [-n(2); n(1)];
    d = P(:, i) - about(:);
    for side = [1, -1]
      f = n + side * mu * t;
      m = VecToso3([d; 0]) * [f; 0];
      W(:, 2 * i - (side == 1)) = [m(3) / len; f];
    end
  end
  W(abs(W) < 1e-15) = 0;
end

function P = space_points(W)
  % Sums of one of {0, w_i1, w_i2} per contact: their hull is the wrench space.
  P = zeros(3, 1);
  for i = 1:2:columns(W)
    S = [zeros(3, 1), W(:, i), W(:, i + 1)];
    Q = zeros(3, 0);
    for k = 1:3
      Q = [Q, P + S(:, k)];
    end
    P = Q;
  end
end

function [r, volume] = hull3(P)
  % Largest ball about the origin inside the hull of the columns of P, and its volume.
  r = 0;
  volume = 0;
  c = mean(P, 2);
  if columns(P) < 4 || rank(P - c, 1e-9) < 3
    return;
  end
  [H, volume] = convhulln(P');
  best = Inf;
  for i = 1:rows(H)
    a = P(:, H(i, 1));
    n = cross(P(:, H(i, 2)) - a, P(:, H(i, 3)) - a);
    if norm(n) < 1e-12
      continue;
    end
    n = n / norm(n);
    if dot(n, c - a) > 0
      n = -n;
    end
    best = min(best, dot(n, a));
  end
  if isfinite(best) && best > 1e-9
    r = best;
  end
end

function area = hull2(P)
  % Area of the hull seen along f_x: the coordinates (f_y, m).
  X = P([3, 1], :);
  if rank(X - mean(X, 2), 1e-9) < 2
    area = 0;
    return;
  end
  k = convhull(X(1, :)', X(2, :)');
  area = polyarea(X(1, k), X(2, k));
end

function total = least_force(W, d)
  % Minimise the sum of k >= 0 with W k = -d. Inf when there is no such k.
  j = columns(W);
  param.msglev = 0;
  [k, ~, errnum, extra] = glpk(ones(j, 1), W, -d, zeros(j, 1), [], 'SSS', ...
                               repmat('C', 1, j), 1, param);
  if errnum == 0 && extra.status == 5 && norm(W * k + d) < 1e-9
    total = sum(k);
  elseif errnum == 10 || (errnum == 0 && any(extra.status == [3, 4, 110]))
    total = Inf;
  else
    error('glpk: unexpected result, errnum %d, status %d', errnum, extra.status);
  end
end

function c = grasp_case(P, ang, mu, about, len)
  W = edge_wrenches(P, ang, mu, about, len);
  S = space_points(W);
  [quality, volume] = hull3(W);
  [~, space_volume] = hull3(S);
  % Unit disturbances (m / len, f_x, f_y): turn left, turn right, right, left, up, down.
  D = [1, -1, 0, 0, 0, 0; 0, 0, 1, -1, 0, 0; 0, 0, 0, 0, 1, -1];
  force = zeros(1, 6);
  for i = 1:6
    force(i) = least_force(W, D(:, i));
  end
  contacts = cell(1, columns(P));
  for i = 1:columns(P)
    contacts{i} = [P(:, i)', ang(i)];
  end
  c = struct('mu', mu, 'about', about(:)', 'len', len);
  c.contacts = contacts;
  c.edges = mat2cell(W', ones(1, columns(W)), 3)';
  c.quality = quality;
  c.volume = volume;
  c.spaceVolume = space_volume;
  c.outlineArea = hull2(W);
  c.spaceOutlineArea = hull2(S);
  c.force = force;
end

here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

% The square of the lesson: contact 1 on the top edge, contacts 2 and 3 on the bottom.
square = {};
positions = [-0.5, 0.5, -0.5; -0.3, 0.5, -0.5; -0.9, 0.9, -0.9; 0.2, -0.4, 0.6; -0.5, 0.1, -0.5];
for p = 1:rows(positions)
  x = positions(p, :);
  P = [x; 1, -1, -1];
  ang = [-pi / 2, pi / 2, pi / 2];
  for mu = [0, 0.05, 0.3, 0.35, 0.5, 0.55, 0.6, 1]
    for selection = {[1, 2], [1, 3], [1, 2, 3]}
      s = selection{1};
      c = grasp_case(P(:, s), ang(s), mu, [0; 0], 1);
      c.selection = s;
      square{end + 1} = to_json(c);
    end
  end
end

% Arbitrary contacts: directions, positions, moment centre and length all vary.
random = {};
state = 20261222;
for i = 1:40
  u = zeros(1, 13);
  for k = 1:13
    [u(k), state] = park_miller(state);
  end
  count = 2 + (u(1) > 0.4);
  P = 2 * reshape(u(2:7), 2, 3) - 1;
  ang = 2 * pi * u(8:10) - pi;
  c = grasp_case(P(:, 1:count), ang(1:count), 0.1 + 1.1 * u(11), ...
                 [u(12) - 0.5; 0.2], 0.5 + 1.5 * u(13));
  random{end + 1} = to_json(c);
end

fid = fopen(fullfile(here, 'wrench-hull.json'), 'w');
assert(fid >= 0);
fprintf(fid, '{\n"source": "Modern Robotics MATLAB library: VecToso3; convhulln (Qhull), convhull and polyarea; glpk for the least normal force",\n');
fprintf(fid, '"octaveVersion": "%s",\n', version());
fprintf(fid, '"square": [\n%s\n],\n', strjoin(square, ",\n"));
fprintf(fid, '"random": [\n%s\n]\n}\n', strjoin(random, ",\n"));
assert(fclose(fid) == 0);
printf('Wrote %d square and %d random grasps.\n', numel(square), numel(random));
