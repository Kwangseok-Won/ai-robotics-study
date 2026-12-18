% Run from the repository root with GNU Octave and the control package:
%   octave-cli --quiet packages/kinematics/fixtures/make_cart_lqr_fixtures.m
pkg load control;
here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));
A = [0 1 0 0; 0 0 -1 0; 0 0 0 1; 0 0 9 0];
B = [0; 0.1; 0; -0.1];
Q = diag([1 1 10 10]);
initial = [0.1 0 0.1 0; 0.1 0 0 0.1]';
rounded = @(v) round(v * 1e11) / 1e11;
rows = {};
for R = [0.1 0.01]
  [K, P, poles] = lqr(A, B, Q, R);
  assert(all(real(poles) < 0));
  assert(norm(A'*P + P*A + Q - P*B*K) < 1e-8);
  F = expm((A-B*K)/20);
  cases = {};
  for x0 = initial
    X = zeros(4, 401);
    for j = 0:400
      X(:, j+1) = expm((A-B*K)*(j/20))*x0;
    end
    [peak, idx] = max(X(1,:));
    % A clockwise tilt from vertical, with a unit rod for the drawing.
    tip = MatrixExp3(VecToso3([0; 0; -X(3,idx)]))*[0; 1; 0];
    cases{end+1} = struct('index', idx-1, 'peak', rounded(peak), ...
        'tip', rounded(tip(1:2)), 'cost', rounded(x0'*P*x0/2));
  end
  row = struct('r', R, 'gain', rounded(K), 'step', rounded(F));
  row.cases = cases;
  rows{end+1} = jsonencode(row);
end
fid = fopen(fullfile(here, 'cart-lqr.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
