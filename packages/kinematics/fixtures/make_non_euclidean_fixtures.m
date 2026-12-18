% Run from packages/kinematics with GNU Octave 9.4:
%   octave-cli --quiet fixtures/make_non_euclidean_fixtures.m
here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

% Recover both arc lengths from the relative rotation. Check which arcs
% cross the closed 10-degree sector about the negative x-axis.
rot = @(degrees) MatrixExp3(VecToso3([0; 0; deg2rad(degrees)]));
joints = {};
for goal = -170:10:-10
  R = rot(170)' * rot(goal);
  positive = mod(round(atan2d(R(2,1), R(1,1))), 360);
  arcs = [positive - 360, positive];
  collision = false(1,2);
  for i = 1:2
    assert(norm(rot(170) * rot(arcs(i)) - rot(goal)) < 1e-12);
    % All endpoints and sector boundaries are integer degrees.
    path = 170 + (0:sign(arcs(i)):arcs(i));
    collision(i) = any(cosd(path) <= cosd(175));
  end
  [~, shortest] = min(abs(arcs));
  assert(sum(!collision) == 1);
  joints{end+1} = jsonencode(struct('goal', goal, 'arcs', arcs, ...
      'open', arcs(shortest), 'blocked', arcs(!collision)));
end

% Independent embedded constructions. Compute side lengths from chords
% and angles from tangent vectors, using the Lorentz metric for K = -1.
triangles = {};
O = [0; 0; 1];
for degrees = 30:15:90
  r = deg2rad(degrees);
  for K = [1 0 -1]
    G = diag([1 1 K]);
    if K == 1
      kind = 'sphere';
      A = MatrixExp3(VecToso3([0; r; 0])) * O;
      B = MatrixExp3(VecToso3([-r; 0; 0])) * O;
      side = 2 * asin(norm(A-B) / 2);
      area = 2 * atan(tan(r/2)^2);
    elseif K == 0
      kind = 'plane';
      A = [r; 0; 1];
      B = [0; r; 1];
      side = norm(A-B);
      area = abs(det([A B O])) / 2;
    else
      kind = 'hyperbolic';
      A = [sinh(r); 0; cosh(r)];
      B = [0; sinh(r); cosh(r)];
      side = 2 * asinh(sqrt((A-B)' * G * (A-B)) / 2);
      area = 2 * atan(tanh(r/2)^2);
    end
    % Tangent directions at A toward O and B.
    project = @(v) v - K * A * (A' * G * v);
    u = project(O-A);
    v = project(B-A);
    angle = acosd((u' * G * v) / sqrt((u' * G * u) * (v' * G * v)));
    triangles{end+1} = jsonencode(struct('kind', kind, 'degrees', degrees, ...
        'r', r, 'side', side, 'angle', angle, 'area', area));
  end
end

fid = fopen(fullfile(here, 'non-euclidean.json'), 'w');
assert(fid >= 0);
fprintf(fid, '{"joints":[\n%s\n],\n"triangles":[\n%s\n]}\n', ...
        strjoin(joints, ",\n"), strjoin(triangles, ",\n"));
assert(fclose(fid) == 0);
