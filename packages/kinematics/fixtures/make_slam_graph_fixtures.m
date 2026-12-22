% Reference values of slam-graph.test.ts. Run from packages/kinematics with GNU Octave:
%   octave-cli --no-gui --quiet fixtures/make_slam_graph_fixtures.m
%
% The graph of the SLAM lesson: the robot starts at 2 m, sees A at +4 m, drives +3 m,
% sees B at +3 m, drives -3 m and sees A again at +3 m. The TypeScript module eliminates
% the normal equations. This script composes the positions from transforms and solves the
% whitened equations with the backslash operator, which factors them orthogonally. It
% checks the result against the joint Kalman filter of the lesson and against the rule
% that the one loop shares its gap in proportion to the variances.
here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

move = @(d) MatrixExp6(VecTose3([0; 0; 0; d; 0; 0]));
between = @(T1, T2) (TransInv(T1) * T2)(1, 4);
x0 = move(2);
x1 = x0 * move(3);
x2 = x1 * move(-3);
A = x0 * move(4);
B = x1 * move(3);
before = [x1(1,4); x2(1,4); A(1,4); B(1,4)];
assert(isequal(before, [5; 2; 6; 8]));

% Rows: x0-A, x0-x1, x1-B, x1-x2, x2-A. Unknowns: x1, x2, A, B.
measured = [between(x0, A); between(x0, x1); between(x1, B); between(x1, x2); 3];
J = [ 0  0  1  0;
      1  0  0  0;
     -1  0  0  1;
     -1  1  0  0;
      0 -1  1  0];
known = [x0(1,4); x0(1,4); 0; 0; 0];

list = @(v) strjoin(arrayfun(@(x) sprintf('%.17g', x), v(:)', 'UniformOutput', false), ', ');
rows = {};
for rStd = 0.25:0.25:1.5
  sd = [0.5; 0.5; 0.5; 0.5; rStd];
  whiten = diag(1 ./ sd);
  after = (whiten * J) \ (whiten * (measured + known));
  residual = measured + known - J * after;
  sum0 = sumsq((measured + known - J * before) ./ sd);
  sum1 = sumsq(residual ./ sd);

  % The joint filter over [x2 A B], as in make_slam_fixtures.m.
  L = [1 1 0 0; 0 0 1 0; 1 0 0 1];
  P = L * diag([0.25 0.25 0.25 0.25]) * L';
  H = [-1 1 0];
  S = H * P * H' + rStd^2;
  prior = before(2:4);
  posterior = prior + P * H' / S * (3 - H * prior);
  assert(norm(posterior - after(2:4)) < 1e-13);

  % Around the loop x0-x1-x2-A-x0 the measurements miss by 3 - 3 + 3 - 4 = -1 m.
  share = sd.^2 .* [-1; 1; 0; 1; 1] / S;
  assert(norm(residual - share * -1) < 1e-13);
  assert(abs(sum1 - 1 / S) < 1e-13);

  rows{end+1} = sprintf(['{"rStd": %.17g, "after": [%s], "residuals": [%s], ' ...
    '"sumBefore": %.17g, "sumAfter": %.17g}'], rStd, list(after), list(residual), sum0, sum1);
end

fid = fopen(fullfile(here, 'slam-graph.json'), 'w');
assert(fid >= 0);
fprintf(fid, '{\n"source": "%s",\n"octaveVersion": "%s",\n', ...
  'Modern Robotics MATLAB library: MatrixExp6, VecTose3 and TransInv; orthogonal least squares', version());
fprintf(fid, '"before": [%s],\n"measured": [%s],\n"cases": [\n%s\n]\n}\n', ...
  list(before), list(measured), strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
printf('Wrote %d noise levels.\n', numel(rows));
