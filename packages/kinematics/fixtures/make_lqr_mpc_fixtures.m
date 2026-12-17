% Run from packages/kinematics with GNU Octave:
%   octave-cli --quiet fixtures/make_lqr_mpc_fixtures.m
% Solve the state and input problem with qp. Check the predicted
% angles independently with EulerStep from the Modern Robotics library.
here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

rows = {};
for mode = {'matched', 'short', 'pause'}
  p = 2 * ~strcmp(mode{1}, 'short');
  for k = 0:2
    for x = [-6, -4, 0, 1, 4, 6]
      % Decision variables z = [u0; u1; x1]. Drop the constant x^2.
      % qp minimizes 0.5*z'*H*z subject to A*z = b.
      terminal = [0, 1, 1];  % x2 = x1 + u1 = terminal * z.
      H = 2 * (diag([2, 2, 1]) + p * (terminal' * terminal));
      A = [-1, 0, 1];
      b = x;
      if strcmp(mode{1}, 'pause') && k <= 1
        % Only absolute step 1 is unavailable.
        A = [A; k, 1-k, 0];
        b = [b; 0];
      end
      [z, cost, info] = qp([0; 0; x], H, zeros(3, 1), A, b);
      assert(info.info == 0);
      assert(norm(A * z - b, Inf) < 1e-10);

      % At a one-second sample period u degrees means u degrees per second.
      x1 = EulerStep(x, z(1), 0, 1);
      x2 = EulerStep(x1, z(2), 0, 1);
      z(4) = terminal * z;
      assert(norm(z(3:4) - [x1; x2], Inf) < 1e-10);
      z(abs(z) < 1e-12) = 0;
      rows{end+1} = jsonencode(struct('x', x, 'mode', mode{1}, 'step', k, ...
          'first', z(1), 'second', z(2), 'next', z(3), 'end', z(4), ...
          'cost', x^2 + cost));
    end
  end
end

fid = fopen(fullfile(here, 'lqr-mpc.json'), 'w');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
