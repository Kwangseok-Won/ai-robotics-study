% From the root folder: octave-cli --quiet packages/kinematics/fixtures/make_small_rotations_fixtures.m
%
% Reference values for src/small-rotations.ts, worked out another way:
%   - a turn in N steps as the N-th power of the 2 x 2 matrix of one step (the module repeats
%     the step on a vector); the half-angle step as the Cayley transform (I - uJ)^-1 (I + uJ),
%     the exact step with the matrix exponential expm,
%   - the 1 % angles of the small-angle approximations with fzero (the module bisects),
%   - the angle-sum products from the product of two rotation matrices,
%   - the chassis motion of equation (13.34) with the pseudoinverse of the wheel matrix H(0),
%   - the exact odometry of equation (13.35) with MatrixExp6 of the Modern Robotics library,
%     the two simpler rules with complex numbers,
%   - the frame after first-order steps as a matrix power, its shape with norm, dot and det,
%   - Rodrigues' formula with MatrixExp3 of the library,
%   - (1 - cos w) / w from its series.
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

here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
fid = fopen(fullfile(here, 'small-rotations.json'), 'wb');
J = [0 -1; 1 0];

% One full turn: [steps, length, angle turned] for each rule.
counts = [12 36 72 360 3600];
turns = struct('simple', [], 'normalized', [], 'half', [], 'exact', []);
for n = counts
  d = 2 * pi / n;
  p = (eye(2) + d * J)^n * [1; 0];
  turns.simple(end + 1, :) = [n, norm(p), n * atan(d), p'];
  a = n * atan(d);
  turns.normalized(end + 1, :) = [n, 1, a, cos(a), sin(a)];
  u = d / 2;
  p = ((eye(2) - u * J) \ (eye(2) + u * J))^n * [1; 0];
  turns.half(end + 1, :) = [n, norm(p), n * 2 * atan(u), p'];
  p = expm(d * J)^n * [1; 0];
  turns.exact(end + 1, :) = [n, norm(p), 2 * pi, p'];
end
fprintf(fid, '{\n  "turns": {\n');
names = fieldnames(turns);
for i = 1:numel(names)
  comma = ',';
  if i == numel(names)
    comma = '';
  end
  fprintf(fid, '    "%s": %s%s\n', names{i}, rows_json(turns.(names{i})), comma);
end
fprintf(fid, '  },\n');

% Growth of the simple step: [d, factor of one step, steps until 1 %, steps until double].
growth = [];
for deg = [0.09 0.9 1 10]
  d = deg * pi / 180;
  factor = sqrt(det(eye(2) + d * J));
  growth(end + 1, :) = [d, factor, log(1.01) / log(factor), log(2) / log(factor)];
end
fprintf(fid, '  "growth": %s,\n', rows_json(growth));

% Small angles: [x, sin x, tan x, cos x] and the angles where the error reaches a tolerance.
angles = [1 2 5 8 8.1 9.9 10 13.9 14 20 30 37.9 38 45 60]' * pi / 180;
fprintf(fid, '  "functions": %s,\n', rows_json([angles sin(angles) tan(angles) cos(angles)]));
limits = [];
for tolerance = [0.001 0.01 0.05]
  limits(end + 1, :) = [tolerance, ...
    fzero(@(x) x / sin(x) - 1 - tolerance, [0.01 1.5]), ...
    fzero(@(x) 1 - x / tan(x) - tolerance, [0.01 1.5]), ...
    fzero(@(x) 1 / cos(x) - 1 - tolerance, [0.01 1.5]), ...
    fzero(@(x) 1 - (1 - x^2 / 2) / cos(x) - tolerance, [0.01 1.2])];
end
fprintf(fid, '  "limits": %s,\n', rows_json(limits));

% R(a) R(b): [a, b, first column of the product, cos a cos b, sin a sin b, sin a cos b, cos a sin b].
R = @(t) [cos(t) -sin(t); sin(t) cos(t)];
sums = [];
for pair = [30 45; 30 -30; 30 30; 40 5; 120 100; -75 20; 200 250]' * pi / 180
  A = R(pair(1));
  B = R(pair(2));
  P = A * B;
  sums(end + 1, :) = [pair', P(:, 1)', A(1, 1) * B(1, 1), A(2, 1) * B(2, 1), ...
                      A(2, 1) * B(1, 1), A(1, 1) * B(2, 1)];
end
fprintf(fid, '  "sums": %s,\n', rows_json(sums));

% Equation (13.34) for the robot of the lesson: [left, right, omega, way].
r = 0.05;
d = 0.15;
H0 = [-d 1 0; d 1 0] / r;  % wheel speeds from the chassis twist (omega, vx, vy)
F = pinv(H0);
chassis = [];
for wheels = [1 1.4; 2.617993877991494 3.665191429188092; -1 1; 2 2; 3 -0.5]'
  twist = F * wheels;
  chassis(end + 1, :) = [wheels', twist(1), twist(2)];
end
fprintf(fid, '  "chassis": %s,\n', rows_json(chassis));

% A quarter circle of radius 0.9 m: [step in degrees, error with the direction at the start,
% in the middle, with equation (13.35)], and the believed end points.
curve = 0.9;
arcs = [];
for step = [1 2 5 10 15 30 45]
  n = 90 / step;
  w = step * pi / 180;
  way = curve * w;
  goal = curve + 1i * curve;
  from_start = sum(way * exp(1i * w * (0:n - 1)));
  from_middle = sum(way * exp(1i * w * ((0:n - 1) + 0.5)));
  T = eye(4);
  for k = 1:n
    T = T * MatrixExp6(VecTose3([0; 0; w; way; 0; 0]));
  end
  exact = T(1, 4) + 1i * T(2, 4);
  arcs(end + 1, :) = [step, abs(from_start - goal), abs(from_middle - goal), ...
                      abs(exact - goal), real(from_start), imag(from_start), ...
                      real(from_middle), imag(from_middle)];
end
fprintf(fid, '  "arcs": %s,\n', rows_json(arcs));

% One step of the chassis by (13.35): [way, omega, dx, dy] from MatrixExp6.
steps = [];
for pair = [0.06 0.0666666666666667; 0.15707963267948966 0.17453292519943295; 0.3 1.2; 0.2 -0.7; 0.1 0]'
  T = MatrixExp6(VecTose3([0; 0; pair(2); pair(1); 0; 0]));
  steps(end + 1, :) = [pair', T(1, 4), T(2, 4)];
end
fprintf(fid, '  "chassisSteps": %s,\n', rows_json(steps));

% First-order steps of a frame: [axis, step in degrees, steps, three lengths, three angles
% between the columns (xy, xz, yz), determinant].
frames = [];
for axis = [0 0 1; 1/3 2/3 2/3]'
  for step = [1 2 5 10]
    n = 360 / step;
    M = (eye(3) + VecToso3(axis) * step * pi / 180)^n;
    len = [norm(M(:, 1)) norm(M(:, 2)) norm(M(:, 3))];
    between = @(i, j) acos(dot(M(:, i), M(:, j)) / (len(i) * len(j)));
    frames(end + 1, :) = [axis', step, n, len, between(1, 2), between(1, 3), between(2, 3), det(M)];
  end
end
fprintf(fid, '  "frames": %s,\n', rows_json(frames));

% Rodrigues' formula: [axis, angle, the nine entries row by row].
rotations = [];
for sample = [0 0 1 0.5; 1/3 2/3 2/3 1; 1/3 2/3 2/3 6.283185307179586; 2/7 -3/7 6/7 2.3]'
  M = MatrixExp3(VecToso3(sample(1:3) * sample(4)));
  rotations(end + 1, :) = [sample', reshape(M', 1, 9)];
end
fprintf(fid, '  "rotations": %s,\n', rows_json(rotations));

% (1 - cos w) / w from the series w/2 - w^3/24 + w^5/720 - w^7/40320.
versines = [];
for w = [1e-8 1e-6 1e-4 1e-2 0.1]
  versines(end + 1, :) = [w, w / 2 - w^3 / 24 + w^5 / 720 - w^7 / 40320 + w^9 / 3628800];
end
fprintf(fid, '  "versines": %s\n}\n', rows_json(versines));
assert(fclose(fid) == 0);
