% From the root folder: octave-cli --quiet packages/kinematics/fixtures/make_triangulation_fixtures.m
%
% Reference values for src/triangulation.ts, worked out another way:
%   - the corners of the region of two bearings by intersecting the rays with the backslash
%     operator, and the slope of the distance by a central difference,
%   - the place from two ranges by Newton's method on the two circle equations, and the place
%     from three ranges with the backslash operator,
%   - the possible ranges to the second landmark by walking along the line of sight and looking
%     for the places where the distance to the first landmark passes d,
%   - the gap between two readings with Octave's single precision numbers,
%   - the closest points of two lines by least squares.
1;

function out = num(value)
  out = strjoin(arrayfun(@(v) sprintf('%.17g', v), value(:)', 'UniformOutput', false), ', ');
end

% Where the ray from (-l/2, 0) under the angle a meets the ray from (l/2, 0) under pi - b.
function p = cross_rays(l, a, b)
  s = [cos(a), cos(b); sin(a), -sin(b)] \ [l; 0];
  p = [-l / 2 + s(1) * cos(a), s(1) * sin(a)];
end

function p = newton_two(a, d1, d2, start)
  p = start(:);
  for i = 1:60
    r = [p(1)^2 + p(2)^2 - d1^2; (p(1) - a)^2 + p(2)^2 - d2^2];
    J = [2 * p(1), 2 * p(2); 2 * (p(1) - a), 2 * p(2)];
    p = p - J \ r;
  end
end

function r2 = walk_ray(r1, rho, d)
  L1 = r1 * [cos(rho), sin(rho)];
  miss = @(t) hypot(t - L1(1), L1(2)) - d;
  t = linspace(1e-6, 14, 28001);
  v = arrayfun(miss, t);
  r2 = [];
  for i = find(v(1:end - 1) .* v(2:end) < 0)
    r2(end + 1) = fzero(miss, [t(i), t(i + 1)], optimset('TolX', 1e-15));
  end
end

function c = gap_cosine(a, b, g)
  % The cosine is rounded once, from its exact value, as Math.fround(Math.cos(x)) does.
  c = sqrt(a * a + b * b - single(2) * a * b * single(cos(double(g))));
end

function c = gap_half(a, b, g)
  s = single(sin(double(g / single(2))));
  c = sqrt((a - b) * (a - b) + single(4) * a * b * s * s);
end

function c = gap_tangent(a, b, g)
  t = single(tan(double(g / single(2))));
  delta = single(2) * single(atan(double((b - a) / (b + a) / t)));
  alpha = (single(pi) - g - delta) / single(2);
  c = a * single(sin(double(g))) / single(sin(double(alpha)));
end

here = fileparts(mfilename('fullpath'));
fid = fopen(fullfile(here, 'triangulation.json'), 'wb');
deg = pi / 180;

% [distance, baseline, tolerance in degrees, near y, left x, left y, far y or -1, slope]
fprintf(fid, '{\n  "bearings": [\n');
cases = [1 0.5 0.5; 5 0.5 0.5; 10 0.5 0.5; 10 1 0.5; 10 0.5 1.5; 3 2 0.1; 7 0.2 0.5; 2.5 1.3 2];
for i = 1:rows(cases)
  d = cases(i, 1); l = cases(i, 2); tol = cases(i, 3) * deg;
  a = atan2(d, l / 2);
  near = cross_rays(l, a - tol, a - tol);
  left = cross_rays(l, a + tol, a - tol);
  far = -1;
  if 2 * (a + tol) < pi
    far = cross_rays(l, a + tol, a + tol)(2);
  end
  h = 1e-6;
  slope = (cross_rays(l, a + h, a)(2) - cross_rays(l, a - h, a)(2)) / (2 * h);
  comma = ','; if i == rows(cases), comma = ''; end
  fprintf(fid, '    [%s]%s\n', num([cases(i, :), near(2), left, far, slope]), comma);
end

% [x, y, error of d1, x and y from two ranges (or -1 -1), x and y from three ranges]
fprintf(fid, '  ],\n  "ranges": [\n');
L = [0 0; 4 0; 0 3];
cases = [1 2 0; 1 2 0.05; 1 2 -0.05; 1 0.2 0.05; 1 0.2 -0.05; 1 0.5 0.05; 2.5 1.1 -0.03; 3.2 2.7 0.08];
for i = 1:rows(cases)
  p = cases(i, 1:2);
  d = sqrt(sum((L - p) .^ 2, 2))';
  d(1) += cases(i, 3);
  two = [-1 -1];
  if d(1) + d(2) >= 4
    two = newton_two(4, d(1), d(2), p + [0 0.3])';
  end
  A = 2 * (L(2:3, :) - L(1, :));
  b = d(1)^2 - d(2:3)'.^2 + sum(L(2:3, :).^2, 2) - sum(L(1, :).^2);
  three = (A \ b)';
  comma = ','; if i == rows(cases), comma = ''; end
  fprintf(fid, '    [%s]%s\n', num([cases(i, :), two, three]), comma);
end

% [r1, rho in degrees, d, number of answers, first, second] with -1 for a missing answer.
% The touching case d = r1 sin(rho) is not found by a change of sign; the test checks it by itself.
fprintf(fid, '  ],\n  "ssa": [\n');
cases = [5 30 2.4; 5 30 2.6; 5 30 3; 5 30 4; 5 30 5.5; 5 30 6; 5 120 3; 5 120 6; 2 75 1.95; 3 45 2.9];
for i = 1:rows(cases)
  r2 = walk_ray(cases(i, 1), cases(i, 2) * deg, cases(i, 3));
  out = [numel(r2), -1, -1];
  out(2:1 + numel(r2)) = r2;
  comma = ','; if i == rows(cases), comma = ''; end
  fprintf(fid, '    [%s]%s\n', num([cases(i, :), out]), comma);
end

% [a, b, angle in degrees, cosine law, half-angle form, tangent law, reference], sides in metres
fprintf(fid, '  ],\n  "gaps": [\n');
steps = [5 1 0.25 0.1 0.01 0.001];
k = 0;
for far = [10.002 10]
  for step = steps
    k++;
    a = single(10); b = single(far); g = single(step * deg);
    ref = sqrt((double(a) - double(b))^2 + 4 * double(a) * double(b) * sin(double(g) / 2)^2);
    comma = ','; if k == 2 * numel(steps), comma = ''; end
    fprintf(fid, '    [%s]%s\n', num([10, far, step, double(gap_cosine(a, b, g)), ...
      double(gap_half(a, b, g)), double(gap_tangent(a, b, g)), ref]), comma);
  end
end

% [error in degrees, p1, p2, gap] for the two cameras of the 3D view
fprintf(fid, '  ],\n  "lines": [\n');
c1 = [-0.25 0 1]'; c2 = [0.25 0 1]'; ball = [0 3 1]';
u1 = (ball - c1) / norm(ball - c1);
u2 = (ball - c2) / norm(ball - c2);
right = cross(u2, [0 0 1]'); right /= norm(right);
up = cross(right, u2);
errors = [0.2 0.5 1 2 3];
for i = 1:numel(errors)
  e = errors(i) * deg;
  u = cos(e) * u2 + sin(e) * (right + up) / sqrt(2);
  st = [u1, -u] \ (c2 - c1);
  p1 = c1 + st(1) * u1; p2 = c2 + st(2) * u;
  comma = ','; if i == numel(errors), comma = ''; end
  fprintf(fid, '    [%s]%s\n', num([errors(i), p1', p2', norm(p1 - p2)]), comma);
end
fprintf(fid, '  ]\n}\n');
assert(fclose(fid) == 0);
