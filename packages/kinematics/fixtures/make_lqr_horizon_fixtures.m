% Run from packages/kinematics with GNU Octave:
%   octave-cli --quiet fixtures/make_lqr_horizon_fixtures.m
% Solve the full quadratic program independently of the Riccati recursion.
here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

rows = {};
x0 = 4;
for R = [2, 6, 12]
  for N = 1:6
    for matched = [false, true]
      p = matched * (1 + sqrt(1 + 4*R)) / 2;
      % The vector of predicted states x_0,...,x_N is base + L*u.
      % qp minimizes 0.5*u'*H*u + q'*u. Add back the constant below.
      L = [zeros(1, N); tril(ones(N))];
      base = x0 * ones(N+1, 1);
      W = diag([ones(N, 1); p]);
      H = 2 * (R*eye(N) + L'*W*L);
      q = 2 * L'*W*base;
      [u, objective, info] = qp(zeros(N, 1), H, q);
      assert(info.info == 0);
      assert(norm(H*u + q, Inf) < 1e-10);
      cost = objective + base'*W*base;
      x = base + L*u;
      u(abs(u) < 1e-12) = 0;
      % EulerStep uses one second per sample, with angles in degrees.
      assert(norm(x(2:end) - EulerStep(x(1:N), u, zeros(N, 1), 1), Inf) < 1e-10);
      assert(all(x(1:N) > 0));  % Recover each gain from u_k = -K_k*x_k.
      gains = -u ./ x(1:N);
      row = struct('r', R, 'horizon', N, 'matched', matched, 'cost', cost);
      % Cell arrays preserve single-element vectors when N = 1.
      row.gains = num2cell(gains);
      row.inputs = num2cell(u);
      row.states = num2cell(x);
      rows{end+1} = jsonencode(row);
    end
  end
end

fid = fopen(fullfile(here, 'lqr-horizon.json'), 'w');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
