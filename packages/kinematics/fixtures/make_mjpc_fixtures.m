% From packages/kinematics: octave-cli --quiet fixtures/make_mjpc_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% Each column is a plan for a 1 kg particle starting from rest at x = 0.
forces = [0 0 0  0  0;
          1 1 0 -1 -1;
          1 0 0  0  0;
          1 1 1  1  1]';
dt = 0.2;
goal = 0.25;
% Integrate all plans at once. Each row uses the updated velocity.
integral = dt * tril(ones(rows(forces)));
v = integral * forces;
x = integral * v;

% Cross-check with two explicit Euler substeps from Modern Robotics.
position = speed = zeros(1, columns(forces));
for k = 1:rows(forces)
    [~, speed] = EulerStep(position, speed, forces(k, :), dt);
    position = EulerStep(position, speed, zeros(size(speed)), dt);
    assert(norm(speed - v(k, :), Inf) < 1e-12);
    assert(norm(position - x(k, :), Inf) < 1e-12);
end

cases = {};
for r = [0.1 0]
    stage = 5*(x - goal).^2 + 0.1*v.^2 + r*forces.^2;
    plans = {};
    for i = 1:columns(forces)
        plans{i} = struct('u', forces(:, i), 'x', x(:, i), 'v', v(:, i), ...
                          'stage', stage(:, i), 'total', sum(stage(:, i)));
    end
    cases{end+1} = struct('r', r, 'plans', {plans});
end
fid = fopen(fullfile(here, 'mjpc.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '%s\n', jsonencode(cases));
assert(fclose(fid) == 0);
