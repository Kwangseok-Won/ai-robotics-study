% Reference values for the friction cone lesson (Modern Robotics Sections 12.2.1 and
% 12.2.3): Coulomb friction, the friction cone (12.16), inscribed and circumscribed
% pyramids, wrenches F = ([p] f, f), wrench cones, positive span and force closure.
% VecToso3, RpToTrans and Adjoint come from the Modern Robotics MATLAB library.
% Membership in a pyramid and positive span are decided with the linear program
% (12.14) of the textbook, solved by glpk; hull radii come from convhulln (Qhull).
% The TypeScript in src/friction.ts uses closed forms and enumeration instead, so the
% two sides are independent.
% Run with GNU Octave from packages/kinematics:
%   octave-cli --no-gui --quiet fixtures/make_friction_fixtures.m
% Writes packages/kinematics/fixtures/friction.json for test/friction.test.ts.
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

function c = rows_cell(m)
  % The rows of a matrix as a cell of row vectors, for nested JSON arrays.
  c = cell(1, rows(m));
  for i = 1:rows(m)
    c{i} = m(i, :);
  end
end

function [u, state] = park_miller(state)
  % Minimal standard generator: the same numbers in every Octave version.
  state = mod(16807 * state, 2147483647);
  u = state / 2147483647;
end

function [ok, k] = lp_solve(A, b, lb, strict)
  % Minimise 1' k subject to A k = b and k >= lb with glpk. ok says whether a
  % solution exists. Entries that are rounding noise, such as cos(pi / 2) = 6e-17,
  % are set to zero first: with them the presolver of glpk reported feasible
  % problems as infeasible. With strict, any answer other than "solved" or "no
  % feasible point" stops the script.
  A(abs(A) < 1e-12) = 0;
  [n, j] = size(A);
  param.msglev = 0;
  [k, ~, errnum, extra] = glpk(ones(j, 1), A, b, lb, [], repmat('S', 1, n), ...
                               repmat('C', 1, j), 1, param);
  ok = errnum == 0 && extra.status == 5;
  % 10: the presolver found no feasible point. 3, 4, 110: the simplex found none.
  if strict && ~(ok || errnum == 10 || (errnum == 0 && any(extra.status == [3, 4, 110])))
    error('glpk: unexpected result, errnum %d, status %d', errnum, extra.status);
  end
end

function [ok, k] = lp_positive(F, strict)
  % The linear program (12.14): minimise 1' k subject to F k = 0 and k_i >= 1.
  if nargin < 2
    strict = true;
  end
  [n, j] = size(F);
  [ok, k] = lp_solve(F, zeros(n, 1), ones(j, 1), strict);
  ok = ok && norm(F * k) < 1e-7 && min(k) > 1 - 1e-9;
end

function ok = lp_member(E, f)
  % Is f a combination of the columns of E with nonnegative weights?
  [ok, k] = lp_solve(E, f(:), zeros(columns(E), 1), true);
  ok = ok && norm(E * k - f(:)) < 1e-9;
end

function r = hull_radius(P)
  % Radius of the largest ball centred at the origin inside the convex hull of the
  % rows of P; 0 when the origin is not strictly inside or the hull is flat.
  r = 0;
  if rows(P) < 4 || rank(P - mean(P, 1), 1e-9) < 3
    return;
  end
  H = convhulln(P);
  inside = mean(P, 1);
  best = Inf;
  for i = 1:rows(H)
    a = P(H(i, 1), :);
    nrm = cross(P(H(i, 2), :) - a, P(H(i, 3), :) - a);
    len = norm(nrm);
    if len < 1e-12
      continue;
    end
    nrm = nrm / len;
    if dot(nrm, inside - a) > 0
      nrm = -nrm;
    end
    best = min(best, dot(nrm, a));
  end
  if isfinite(best) && best > 0
    r = best;
  end
end

function V = polygon_vertices(mu, n, kind, phase)
  % Vertices (rows) of the n-sided polygon at unit normal force.
  i = (0:n - 1)';
  if strcmp(kind, 'inscribed')
    radius = mu;
    ang = phase + 2 * pi * i / n;
  else
    radius = mu / cos(pi / n);
    ang = phase + pi / n + 2 * pi * i / n;
  end
  V = radius * [cos(ang), sin(ang)];
end

function r = ray_extent(V, gamma)
  % How far the ray from the centre in the direction gamma reaches inside the
  % convex polygon with the vertices V (rows, counterclockwise).
  u = [cos(gamma), sin(gamma)];
  n = rows(V);
  r = Inf;
  for i = 1:n
    a = V(i, :);
    b = V(mod(i, n) + 1, :);
    e = b - a;
    den = u(1) * e(2) - u(2) * e(1);
    if abs(den) < 1e-14
      continue;
    end
    % r u = a + t e
    rr = (a(1) * e(2) - a(2) * e(1)) / den;
    t = (a(1) * u(2) - a(2) * u(1)) / den;
    if rr > 0 && t > -1e-12 && t < 1 + 1e-12
      r = min(r, rr);
    end
  end
end

function [n, t] = contact_axes(ang)
  n = [cos(ang); sin(ang)];
  t = [-sin(ang); cos(ang)];
end

function w = planar_wrench(p, f)
  % (m_z, f_x, f_y) from the spatial wrench ([p] f, f) of the MR library.
  m = VecToso3([p(:); 0]) * [f(:); 0];
  w = [m(3); f(1); f(2)];
end

function W = grasp_wrenches(P, ang, mu, about, len)
  % Columns: F1 and F2 of each contact (columns of P, normal angles ang).
  W = zeros(3, 2 * columns(P));
  for i = 1:columns(P)
    [n, t] = contact_axes(ang(i));
    w1 = planar_wrench(P(:, i) - about(:), n + mu * t);
    w2 = planar_wrench(P(:, i) - about(:), n - mu * t);
    W(:, 2 * i - 1) = [w1(1) / len; w1(2:3)];
    W(:, 2 * i) = [w2(1) / len; w2(2:3)];
  end
end

function ok = closure_lp(P, ang, mu, strict)
  if nargin < 4
    strict = true;
  end
  F = grasp_wrenches(P, ang, mu, [0; 0], 1);
  ok = rank(F, 1e-9) == 3 && lp_positive(F, strict);
end

function [mu, beta1, beta2] = required_mu(P, ang)
  % Two contacts: the line of sight must lie strictly inside both cones.
  d = P(:, 2) - P(:, 1);
  d = d / norm(d);
  n1 = contact_axes(ang(1));
  n2 = contact_axes(ang(2));
  beta1 = acos(max(-1, min(1, dot(d, n1))));
  beta2 = acos(max(-1, min(1, dot(-d, n2))));
  a = min(max(beta1, beta2), max(pi - beta1, pi - beta2));
  if a < pi / 2 - 1e-12
    mu = tan(a);
  else
    mu = Inf;
  end
end

function mu = required_mu_lp(P, ang)
  % The same threshold found by bisection on the linear program.
  % Next to the threshold the weights k grow without bound and glpk may give up,
  % so these runs are not strict: giving up counts as no solution.
  hi = 40;
  if ~closure_lp(P, ang, hi, false)
    mu = Inf;
    return;
  end
  lo = 0;
  for it = 1:60
    mid = (lo + hi) / 2;
    if closure_lp(P, ang, mid, false)
      hi = mid;
    else
      lo = mid;
    end
  end
  mu = (lo + hi) / 2;
end

function [p, ang] = triangle_contact(edge, s)
  A = [-0.5; -sqrt(3) / 6];
  B = [0.5; -sqrt(3) / 6];
  C = [0; sqrt(3) / 3];
  switch edge
    case 'left'
      p = A + s * (C - A);
      ang = -pi / 6;
    case 'right'
      p = B + s * (C - B);
      ang = 7 * pi / 6;
    otherwise
      p = A + s * (B - A);
      ang = pi / 2;
  end
end

here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

% ------------------------------ Coulomb friction ------------------------------
mus = [0, 0.04, 0.1, 0.25, 0.3, 0.5, tan(pi / 6), 0.6, 1, 1.5, 2];
angles = cell(1, numel(mus));
for i = 1:numel(mus)
  angles{i} = struct('mu', mus(i), 'alpha', atan(mus(i)), 'alphaDeg', atan(mus(i)) * 180 / pi);
end

coneForces = [0 0 1; 0.3 0 1; 0.3 0.4 1; 0.3 0.4 0.9; 0.6 0 1; -0.2 0.1 0.5; ...
              0 0.25 1; 0.1 0 -1; 0 0 0; 1 1 1; 0.2 -0.2 2; 0.5 0 0];
coneMus = [0.25, 0.5, 1];
cone = {};
for m = coneMus
  for i = 1:rows(coneForces)
    f = coneForces(i, :);
    ft = norm(f(1:2));
    slack = m * f(3) - ft;
    if f(3) > 0
      req = ft / f(3);
    elseif f(3) == 0 && ft == 0
      req = 0;
    else
      req = Inf;
    end
    if norm(f) == 0
      ang = 0;
    else
      ang = acos(f(3) / norm(f));
    end
    cone{end + 1} = struct('mu', m, 'f', f, 'slack', slack, ...
                           'inCone', f(3) >= 0 && slack >= 0, 'angle', ang, 'required', req);
  end
end

% normal force, tangential load, mu_s, mu_k
coulombCases = [10 3 0.5 0.4; 10 5 0.5 0.4; 10 6 0.5 0.4; 10 6 0.5 0.5; 10 0 0.5 0.4; ...
                0 1 0.5 0.4; 2 1.9 1 0.8; 2 2.1 1 0.8; 5 1 0.04 0.04; 5 0.3 0.04 0.04];
coulomb = cell(1, rows(coulombCases));
for i = 1:rows(coulombCases)
  c = coulombCases(i, :);
  limit = c(3) * c(1);
  sticks = c(2) <= limit;
  if sticks
    fr = c(2);
  else
    fr = c(4) * c(1);
  end
  coulomb{i} = struct('normal', c(1), 'demand', c(2), 'muS', c(3), 'muK', c(4), ...
                      'limit', limit, 'sticks', sticks, 'friction', fr, 'net', c(2) - fr);
end

% tilt (degrees), mu_s, mu_k, weight
inclineCases = [0 0.5 0.5 1; 10 0.5 0.5 1; 20 0.5 0.5 1; 26 0.5 0.5 1; 27 0.5 0.5 1; ...
                30 0.5 0.5 1; 30 0.5 0.4 1; 45 1 1 1; 46 1 0.8 2; 14 0.25 0.25 3; ...
                15 0.25 0.25 3; 60 0.5 0.4 10; 90 0.5 0.4 1];
incline = cell(1, rows(inclineCases));
for i = 1:rows(inclineCases)
  c = inclineCases(i, :);
  th = c(1) * pi / 180;
  nrm = c(4) * cos(th);
  dem = c(4) * sin(th);
  limit = c(2) * nrm;
  sticks = dem <= limit;
  if sticks
    fr = dem;
  else
    fr = c(3) * nrm;
  end
  incline{i} = struct('thetaDeg', c(1), 'muS', c(2), 'muK', c(3), 'weight', c(4), ...
                      'normal', nrm, 'demand', dem, 'limit', limit, 'sticks', sticks, ...
                      'friction', fr, 'net', dem - fr, 'accelOverG', (dem - fr) / c(4));
end

% ---------------------------------- Pyramids ----------------------------------
kinds = {'inscribed', 'circumscribed'};
edgeCases = [0.5 4 0; 0.5 4 0.3; 1 6 0; 0.25 8 0.1; 0.5 3 0];
pyramidEdges = {};
for i = 1:rows(edgeCases)
  for kk = 1:2
    V = polygon_vertices(edgeCases(i, 1), edgeCases(i, 2), kinds{kk}, edgeCases(i, 3));
    pyramidEdges{end + 1} = struct('mu', edgeCases(i, 1), 'n', edgeCases(i, 2), ...
                                   'kind', kinds{kk}, 'phase', edgeCases(i, 3), ...
                                   'edges', {rows_cell([V, ones(rows(V), 1)])});
  end
end

% Forces (r cos(gamma), r sin(gamma), 1) tested with the linear program.
radii = [0, 0.3, 0.69, 0.72, 0.9, 0.99, 1.01, 1.2, 1.39, 1.43, 1.6];
gammasDeg = [0, 20, 45, 67.5, 90, 200, 315];
memberCases = [0.5 4 0; 0.5 4 0.3; 0.5 8 0; 0.5 8 0.3; 1 6 0];
members = cell(1, rows(memberCases));
for i = 1:rows(memberCases)
  mu = memberCases(i, 1);
  n = memberCases(i, 2);
  phase = memberCases(i, 3);
  Ein = [polygon_vertices(mu, n, 'inscribed', phase), ones(n, 1)]';
  Eout = [polygon_vertices(mu, n, 'circumscribed', phase), ones(n, 1)]';
  inIn = zeros(numel(radii), numel(gammasDeg));
  inOut = zeros(numel(radii), numel(gammasDeg));
  for a = 1:numel(radii)
    for b = 1:numel(gammasDeg)
      g = gammasDeg(b) * pi / 180;
      f = [mu * radii(a) * cos(g); mu * radii(a) * sin(g); 1];
      % Guard: no case may sit on a surface, where a tolerance would decide.
      rin = ray_extent(Ein(1:2, :)', g) / mu;
      rout = ray_extent(Eout(1:2, :)', g) / mu;
      if abs(radii(a) - rin) < 1e-6 || abs(radii(a) - rout) < 1e-6
        error('pyramid case on a surface: mu %g n %d r %g gamma %g', mu, n, radii(a), gammasDeg(b));
      end
      inIn(a, b) = lp_member(Ein, f);
      inOut(a, b) = lp_member(Eout, f);
    end
  end
  % Row-major: all angles of the first radius, then the second radius, ...
  members{i} = struct('mu', mu, 'n', n, 'phase', phase, 'radii', radii, ...
                      'gammasDeg', gammasDeg, 'inscribed', inIn'(:)', 'circumscribed', inOut'(:)');
end

ns = [3, 4, 6, 8, 12, 16, 32];
ratios = cell(1, numel(ns));
for i = 1:numel(ns)
  n = ns(i);
  Vin = polygon_vertices(1, n, 'inscribed', 0);
  Vout = polygon_vertices(1, n, 'circumscribed', 0);
  % Directions through every vertex and every side midpoint, and between them.
  g = (0:16 * n - 1) * (pi / n) / 8;
  rin = arrayfun(@(x) ray_extent(Vin, x), g);
  rout = arrayfun(@(x) ray_extent(Vout, x), g);
  ratios{i} = struct('n', n, 'inscribedWorst', min(rin), 'inscribedBest', max(rin), ...
                     'inscribedArea', polyarea(Vin(:, 1), Vin(:, 2)) / pi, ...
                     'circumscribedWorst', max(rout), 'circumscribedBest', min(rout), ...
                     'circumscribedArea', polyarea(Vout(:, 1), Vout(:, 2)) / pi);
end

capCases = [0 0.5 4 0; 30 0.5 4 0; 45 0.5 4 0; 100 0.5 4 0.3; 10 1 6 0; 77 0.25 8 0.1; 250 0.5 3 0];
capacity = {};
for i = 1:rows(capCases)
  for kk = 1:2
    c = capCases(i, :);
    V = polygon_vertices(c(2), c(3), kinds{kk}, c(4));
    capacity{end + 1} = struct('gammaDeg', c(1), 'mu', c(2), 'n', c(3), 'kind', kinds{kk}, ...
                               'phase', c(4), 'capacity', ray_extent(V, c(1) * pi / 180));
  end
end

% A hand-checked example: mu = 0.5, f = (0.2, 0.1, 1), k = (0.5, 0.3, 0.1, 0.1).
E4 = [polygon_vertices(0.5, 4, 'inscribed', 0), ones(4, 1)]';
kExample = [0.5; 0.3; 0.1; 0.1];
if norm(E4 * kExample - [0.2; 0.1; 1]) > 1e-15
  error('the weights of the hand-checked example do not give f');
end
weightsExample = struct('mu', 0.5, 'f', [0.2, 0.1, 1], 'k', kExample', 'sum', (E4 * kExample)');

% ---------------------------------- Wrenches ----------------------------------
seed = 20261215;
planar = cell(1, 8);
for i = 1:8
  v = zeros(1, 4);
  for q = 1:4
    [u, seed] = park_miller(seed);
    v(q) = 4 * u - 2;
  end
  planar{i} = struct('p', v(1:2), 'f', v(3:4), 'w', planar_wrench(v(1:2), v(3:4))');
end

spatial = cell(1, 8);
for i = 1:8
  v = zeros(1, 9);
  for q = 1:9
    [u, seed] = park_miller(seed);
    v(q) = 4 * u - 2;
  end
  p = v(1:3)';
  f = v(4:6)';
  o = v(7:9)';
  Fb = [VecToso3(p) * f; f];
  % The same wrench about the point o: frame {a} sits at o with the axes of {b}, and
  % F_a = [Ad_{T_ba}]' F_b.
  Fa = Adjoint(RpToTrans(eye(3), o))' * Fb;
  spatial{i} = struct('p', p', 'f', f', 'w', Fb', 'about', o', 'wAbout', Fa');
end

% Figure 12.19(a) and (b): a disk of radius r on the floor, frame at its centre.
r = 1;
mu = 0.5;
F19 = grasp_wrenches([0; -r], pi / 2, mu, [0; 0], 1);
% Figure 12.19(c) and (d): two contacts beside the frame, both normals along +y.
F19c = grasp_wrenches([-1 1; 0 0], [pi / 2, pi / 2], mu, [0; 0], 1);
% The disk again with moments about the contact point.
F19o = grasp_wrenches([0; -r], pi / 2, mu, [0; -r], 1);
figure1219 = struct('r', r, 'mu', mu, 'single', {rows_cell(F19')}, ...
                    'two', {rows_cell(F19c')}, 'aboutContact', {rows_cell(F19o')});

% -------------------------------- Positive span --------------------------------
F127 = [0 0 -1 2; -1 0 1 0; 0 -1 0 1];
[ok127, k127] = lp_positive(F127);
if ~ok127 || norm(k127 - [2; 1; 2; 1]) > 1e-9
  error('Example 12.7 did not return k = (2, 1, 2, 1)');
end
F127b = [0 0 0 -2; -1 0 1 0; 0 -1 0 -1];
if lp_positive(F127b)
  error('the second matrix of Example 12.7 must have no solution');
end
example127 = struct('F', {rows_cell(F127')}, 'k', k127', 'feasible', ok127, ...
                    'F2', {rows_cell(F127b')}, 'feasible2', false);

spanSets = {F127, F127b, F19c, [eye(3), -eye(3)], [eye(3), -[1; 1; 1]], ...
            [eye(3), -[1; 1; 0]], [1 0 -1 0; 0 1 0 -1; 0 0 0 0], ...
            [1 2 3; 0 0 0; 0 0 0], [1 0 0 -1 0 0; 0 1 0 0 -1 0; 1 1 1 1 1 -3]};
spanNames = {'Example 12.7', 'Example 12.7, finger moved', 'Figure 12.19(c)', ...
             'plus and minus the axes', 'axes and minus their sum', ...
             'axes and minus two of them', 'four vectors in a plane', ...
             'three vectors on a line', 'six vectors'};
for i = 1:40
  [u, seed] = park_miller(seed);
  count = 4 + floor(u * 4);
  M = zeros(3, count);
  for q = 1:3 * count
    [u, seed] = park_miller(seed);
    M(q) = 2 * u - 1;
  end
  spanSets{end + 1} = M;
  spanNames{end + 1} = sprintf('random %d', i);
end
span = cell(1, numel(spanSets));
spanTrue = 0;
for i = 1:numel(spanSets)
  M = spanSets{i};
  rk = rank(M, 1e-9);
  [feasible, kM] = lp_positive(M);
  spans = rk == 3 && feasible;
  spanTrue = spanTrue + spans;
  radius = hull_radius(M');
  if spans ~= (radius > 0)
    error('span case %s: linear program and hull radius disagree', spanNames{i});
  end
  % Four vectors of rank 3 have a one-dimensional null space, so the solution of
  % (12.14) is unique. lpK holds it for those sets and is empty for the others.
  lpK = [];
  if spans && columns(M) == 4
    lpK = kM';
  end
  span{i} = struct('name', spanNames{i}, 'vectors', {rows_cell(M')}, 'rank', rk, ...
                   'lpFeasible', feasible, 'spans', spans, 'radius', radius, 'lpK', lpK);
end

% --------------------------- Two-finger triangle grasps ---------------------------
presetNames = {'a', 'b', 'level'};
presetValues = [0.7 0.3 0.25; 0.45 0.55 1; 0.5 0.5 tan(pi / 6)];
graspLength = sqrt(3) / 3;  % circumradius of the triangle
presets = cell(1, 3);
for i = 1:3
  [p1, a1] = triangle_contact('left', presetValues(i, 1));
  [p2, a2] = triangle_contact('right', presetValues(i, 2));
  P = [p1, p2];
  ang = [a1, a2];
  m = presetValues(i, 3);
  [req, b1, b2] = required_mu(P, ang);
  W = grasp_wrenches(P, ang, m, [0; 0], 1);
  Wq = grasp_wrenches(P, ang, m, [0; 0], graspLength);
  closed = closure_lp(P, ang, m);
  % The solution k of (12.14) for the four edge wrenches; zeros without force closure.
  lpK = zeros(1, 4);
  if closed
    [~, kW] = lp_positive(W);
    lpK = kW';
  end
  presets{i} = struct('name', presetNames{i}, 'left', presetValues(i, 1), ...
                      'right', presetValues(i, 2), 'mu', m, 'p1', p1', 'p2', p2', ...
                      'wrenches', {rows_cell(W')}, 'rank', rank(W, 1e-9), ...
                      'closure', closed, 'lpK', lpK, 'beta1', b1, 'beta2', b2, ...
                      'requiredMu', req, 'requiredMuLp', required_mu_lp(P, ang), ...
                      'length', graspLength, 'quality', hull_radius(Wq'));
end

placements = [0.1, 0.3, 0.5, 0.7, 0.9];
gridMus = [0.25, 0.6, 1];
graspGrid = {};
for l = placements
  for rr = placements
    [p1, a1] = triangle_contact('left', l);
    [p2, a2] = triangle_contact('right', rr);
    P = [p1, p2];
    ang = [a1, a2];
    closure = zeros(1, numel(gridMus));
    quality = zeros(1, numel(gridMus));
    lpK = zeros(numel(gridMus), 4);
    for q = 1:numel(gridMus)
      closure(q) = closure_lp(P, ang, gridMus(q));
      quality(q) = hull_radius(grasp_wrenches(P, ang, gridMus(q), [0; 0], graspLength)');
      if closure(q)
        [~, kW] = lp_positive(grasp_wrenches(P, ang, gridMus(q), [0; 0], 1));
        lpK(q, :) = kW';
      end
    end
    graspGrid{end + 1} = struct('left', l, 'right', rr, 'mus', gridMus, 'closure', closure, ...
                                'lpK', {rows_cell(lpK)}, ...
                                'quality', quality, 'requiredMu', required_mu(P, ang), ...
                                'requiredMuLp', required_mu_lp(P, ang));
  end
end

% Other pairs of contacts: p1, normal 1 (degrees), p2, normal 2 (degrees).
pairCases = [-1 0 180 1 0 0; -1 0.3 0 1 -0.2 180; -1 0 90 1 0 90; 0 -1 90 -1 0 0; ...
             -1 0 0 1 0 180; -1 0 0 1 1 180; 0 0 45 2 1 200];
pairNames = {'two fingers spreading inside a hole', 'parallel jaws, offset 0.5', ...
             'both fingers under the body', 'floor and wall', ...
             'parallel jaws, aligned', 'parallel jaws, offset 1', 'general pair'};
pairs = cell(1, rows(pairCases));
for i = 1:rows(pairCases)
  c = pairCases(i, :);
  P = [c(1:2)', c(4:5)'];
  ang = [c(3), c(6)] * pi / 180;
  [req, b1, b2] = required_mu(P, ang);
  % Friction coefficients just below and just above the threshold. A pair that no
  % friction can close is tried with two large coefficients instead.
  if isinf(req)
    muBelow = 20;
    muAbove = 39;
  else
    muBelow = max(0, req - 0.01);
    muAbove = req + 0.01;
  end
  pairs{i} = struct('name', pairNames{i}, 'p1', c(1:2), 'normal1Deg', c(3), 'p2', c(4:5), ...
                    'normal2Deg', c(6), 'beta1', b1, 'beta2', b2, 'requiredMu', req, ...
                    'requiredMuLp', required_mu_lp(P, ang), ...
                    'muBelow', muBelow, 'closureBelow', closure_lp(P, ang, muBelow), ...
                    'muAbove', muAbove, 'closureAbove', closure_lp(P, ang, muAbove));
end

% The least friction over all placements on the two slanted edges.
ss = 0.02:0.02:0.98;
best = Inf;
bestAt = [0, 0];
for l = ss
  for rr = ss
    [p1, a1] = triangle_contact('left', l);
    [p2, a2] = triangle_contact('right', rr);
    req = required_mu([p1, p2], [a1, a2]);
    if req < best - 1e-12
      best = req;
      bestAt = [l, rr];
    end
  end
end
[p1, a1] = triangle_contact('left', 0.5);
[p2, a2] = triangle_contact('right', 0.5);
Plevel = [p1, p2];
angLevel = [a1, a2];
tan30 = tan(pi / 6);
Fedge = grasp_wrenches(Plevel, angLevel, tan30, [0; 0], 1);
boundary = struct('mu', tan30, 'closureAt', closure_lp(Plevel, angLevel, tan30), ...
                  'closureJustAbove', closure_lp(Plevel, angLevel, tan30 + 1e-6), ...
                  'closureJustBelow', closure_lp(Plevel, angLevel, tan30 - 1e-6), ...
                  'edgeForces', {rows_cell(Fedge(2:3, :)')}, 'maxFy', max(Fedge(3, :)));
if boundary.closureAt || ~boundary.closureJustAbove || boundary.closureJustBelow
  error('the boundary case of Figure 12.22 did not come out as expected');
end
triangle = struct('vertices', {rows_cell([-0.5 -sqrt(3)/6; 0.5 -sqrt(3)/6; 0 sqrt(3)/3])}, ...
                  'minRequiredMu', best, 'minAt', bestAt, 'tan30', tan30, 'boundary', boundary);

fid = fopen(fullfile(here, 'friction.json'), 'w');
fprintf(fid, '{\n"source": "Modern Robotics MATLAB library: VecToso3, RpToTrans, Adjoint; glpk for the linear program (12.14); convhulln for hull radii",\n');
fprintf(fid, '"octaveVersion": "%s",\n', version());
fprintf(fid, '"angles": %s,\n', to_json(angles));
fprintf(fid, '"cone": %s,\n', to_json(cone));
fprintf(fid, '"coulomb": %s,\n', to_json(coulomb));
fprintf(fid, '"incline": %s,\n', to_json(incline));
fprintf(fid, '"pyramidEdges": %s,\n', to_json(pyramidEdges));
fprintf(fid, '"pyramidMembers": %s,\n', to_json(members));
fprintf(fid, '"pyramidRatios": %s,\n', to_json(ratios));
fprintf(fid, '"pyramidCapacity": %s,\n', to_json(capacity));
fprintf(fid, '"weightsExample": %s,\n', to_json(weightsExample));
fprintf(fid, '"planarWrenches": %s,\n', to_json(planar));
fprintf(fid, '"spatialWrenches": %s,\n', to_json(spatial));
fprintf(fid, '"figure1219": %s,\n', to_json(figure1219));
fprintf(fid, '"example127": %s,\n', to_json(example127));
fprintf(fid, '"span": %s,\n', to_json(span));
fprintf(fid, '"graspPresets": %s,\n', to_json(presets));
fprintf(fid, '"graspGrid": %s,\n', to_json(graspGrid));
fprintf(fid, '"pairs": %s,\n', to_json(pairs));
fprintf(fid, '"triangle": %s\n}\n', to_json(triangle));
fclose(fid);

printf('wrote friction.json with Octave %s\n', version());
printf('Example 12.7: k = (%g, %g, %g, %g)\n', k127);
printf('span cases %d, of which %d span R^3\n', numel(span), spanTrue);
for i = 1:3
  printf('grasp %s: closure %d, required mu %.6f (LP %.6f), quality %.4f\n', presets{i}.name, ...
         presets{i}.closure, presets{i}.requiredMu, presets{i}.requiredMuLp, presets{i}.quality);
end
printf('least friction over the grid %.12f at (%g, %g); tan(30 deg) = %.12f\n', ...
       best, bestAt, tan30);
printf('boundary mu = tan(30 deg): closure %d; just above %d; largest edge f_y %.3g\n', ...
       boundary.closureAt, boundary.closureJustAbove, boundary.maxFy);
