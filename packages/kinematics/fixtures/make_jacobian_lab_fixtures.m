% From packages/kinematics: octave-cli --quiet fixtures/make_jacobian_lab_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
M = RpToTrans(eye(3), [2; 0; 0]);
S = [0, 0; 0, 0; 1, 1; 0, 0; 0, -1; 0, 0];
v = [0.1; 0];
data.cases = struct([]);
for degrees = [-150, -90, -5, 0, 1, 5, 30, 90, 150]
    q = [0; deg2rad(degrees)];
    T = FKinSpace(M, S, q);
    p = T(1:3, 4);
    % The linear velocity of the moving tip is omega cross p plus v_space.
    Js = JacobianSpace(S, q);
    J = Js(4:6, :) - VecToso3(p) * Js(1:3, :);
    J = J(1:2, :);
    exact = [];
    if rank(J) == 2
        exact = J \ v;
        assert(norm(J * exact - v) < 1e-12);
    end
    for lambda = [0.01, 0.1, 0.5]
        % Augmented least squares is independent of the expanded TS formula.
        damped = [J; lambda * eye(2)] \ [v; 0; 0];
        data.cases(end+1) = struct('degrees', degrees, 'lambda', lambda, ...
            'p', p(1:2), 'J', J, 'det', det(J), 'exact', exact, ...
            'damped', damped, 'achieved', J * damped, ...
            'error', norm(J * damped - v));
    end
end

% A single uniform thin rod with its local frame at the centre of mass.
half = RpToTrans(eye(3), [0.5; 0; 0]);
frames = cat(3, half, half);
inertia = diag([0, 3/12, 3/12, 3, 3, 3]);
data.rods = struct([]);
for degrees = [0, 60, 90, 120, 180]
    for alpha = [-2, 0, 2]
        torque = InverseDynamics(deg2rad(degrees), 0, alpha, [0; -9.8; 0], ...
            zeros(6, 1), frames, inertia, S(:, 1));
        assert(abs(torque - (alpha + 14.7 * cosd(degrees))) < 1e-12);
        data.rods(end+1) = struct('degrees', degrees, 'alpha', alpha, 'torque', torque);
    end
end

% ZYX at zero yaw and roll. Columns are spatial yaw, pitch and roll axes.
% With a 90 degree pitch, no rates generate world angular velocity (1,0,0).
data.gimbal = [];
for pitch = [0, 60, 89, 90]
    R = MatrixExp3(VecToso3([0; deg2rad(pitch); 0]));
    A = [[0; 0; 1], [0; 1; 0], R(:, 1)];
    rates = NaN(3, 1);
    if rank(A) == 3
        rates = A \ [1; 0; 0];
    end
    data.gimbal(end+1, :) = [pitch, R(1, 1), R(3, 1), abs(det(A)), ...
        rank(A), rates(1), rates(3)];
end

fid = fopen(fullfile(here, 'jacobian-lab.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '%s\n', jsonencode(data));
assert(fclose(fid) == 0);
