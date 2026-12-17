% Run from packages/kinematics with GNU Octave 9.4:
%   octave-cli --quiet fixtures/make_mpc_limits_fixtures.m
here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

% With z = [a; b], predicted states are x + e*z and x + f*z.
e = [1 0];
f = [1 1];
tol = 1e-9;
rows = {};
for U = 1:3
  bound = U * ones(2, 1);
  for exact = [false true]
    p = 2 * (~exact);
    H = 2 * (2*eye(2) + e'*e + p*f'*f);
    for d = [0 3]
      % jsonencode maps NaN to null for infeasible or unattempted plans.
      row = struct('limit', U, 'exact', exact, 'disturbance', d, ...
                   'initial', NaN, 'revised', NaN);
      x = 4;
      for k = 0:1
        A = [];
        rhs = [];
        if exact
          A = f;
          rhs = -x;
        end
        q = 2*x * (e' + p*f');
        [z, obj, info] = qp(zeros(2, 1), H, q, A, rhs, -bound, bound);
        if info.info == 6
          assert(exact && x > 2*U + tol);
          break;
        end
        assert(info.info == 0 && all(abs(z) <= bound + tol));
        next = EulerStep(x, z(1), 0, 1);
        final = EulerStep(next, z(2), 0, 1);
        assert(next >= -tol && final >= -tol);
        if exact
          assert(abs(final) < tol);
          final = 0;
        end
        % Restore the constant omitted from qp's quadratic objective.
        cost = obj + (2+p)*x^2;
        assert(abs(cost - (x^2 + 2*z'*z + next^2 + p*final^2)) < tol);
        % Round solver noise before encoding values very near integers.
        v = round([x z' next final cost] * 1e12) / 1e12;
        plan = struct('x', v(1), 'first', v(2), 'second', v(3), ...
                      'next', v(4), 'end', v(5), 'cost', v(6));
        if k == 0
          row.initial = plan;
          x = next + d;
        else
          row.revised = plan;
        end
      end
      rows{end+1} = jsonencode(row);
    end
  end
end
fid = fopen(fullfile(here, 'mpc-limits.json'), 'w');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
