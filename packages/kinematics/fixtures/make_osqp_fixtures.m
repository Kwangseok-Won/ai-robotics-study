% From packages/kinematics: octave-cli --quiet fixtures/make_osqp_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% Compute the quadratic form from the original state and control costs.
% [x0; x1; x2] = initial + D * [a; b] for one-second steps.
initial = 4 * ones(3, 1);
D = [0, 0; 1, 0; 1, 1];
W = diag([1, 1, 2]);
P = 2 * (2 * eye(2) + D' * W * D);
q = 2 * D' * W * initial;
offset = initial' * W * initial;

% Algorithm 1 in arXiv:1711.08013. Solve the full saddle-point system
% independently of the two-by-two system used by the teaching examples.
A = eye(2);
rho = 4;
sigma = 1;
K = [P + sigma * eye(2), A'; A, -eye(2) / rho];
x = z = y = zeros(2, 1);
data.trace = {};
for step = 0:40
    if step > 0
        solution = K \ [sigma * x - q; z - y / rho];
        x = solution(1:2);
        nu = solution(3:4);
        z_tilde = z + (nu - y) / rho;
        z = min(1.5, max(-1.5, z_tilde + y / rho));
        y = y + rho * (z_tilde - z);
    end
    if any(step == [0, 1, 2, 5, 10, 20, 40])
        data.trace{end+1} = struct('step', step, 'x', x, 'z', z, 'y', y, ...
            'primal', norm(A * x - z, Inf), 'dual', norm(P * x + q + A' * y, Inf));
    end
end

% Octave's active-set solver supplies an independent optimum or status.
data.cases = {};
for hard = [false, true]
    equality = target = [];
    if hard
        equality = [1, 1];
        target = -4;
    end
    for limit = 1:0.5:3
        bound = limit * ones(2, 1);
        [u, objective, info] = qp(zeros(2, 1), P, q, equality, target, -bound, bound);
        feasible = info.info == 0;
        assert(feasible == (~hard || 2 * limit >= 4));
        if feasible
            angle = initial + D * u;
            next = EulerStep(angle(1:2), u, zeros(2, 1), 1);
            assert(norm(next - angle(2:3), Inf) < 1e-10);
            cost = 16 + 2 * sum(u.^2) + next(1)^2 + 2 * next(2)^2;
            assert(abs(cost - objective - offset) < 1e-10);
        else
            assert(info.info == 6);
            u = cost = NaN;  % jsonencode writes null for an infeasible plan.
        end
        data.cases{end+1} = struct('limit', limit, 'hard', hard, ...
            'feasible', feasible, 'x', u, 'cost', cost);
    end
end
fid = fopen(fullfile(here, 'osqp.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '%s\n', jsonencode(data));
assert(fclose(fid) == 0);
