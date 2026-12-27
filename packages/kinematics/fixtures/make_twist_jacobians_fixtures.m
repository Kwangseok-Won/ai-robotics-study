% Reduce the 6D Modern Robotics Jacobians to the three active planar rows.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
S = [0 0 1 0 0 0; 0 0 1 0 -1 0]';
home_tip = RpToTrans(eye(3), [1.8; 0; 0]);
home_elbow = RpToTrans(eye(3), [1; 0; 0]);
B = Adjoint(TransInv(home_tip)) * S;
samples = [];
for a = [-180 -90 -30 0 30 90 180]
    for b = -180:15:180
        q = deg2rad([a; b]);
        tip = FKinSpace(home_tip, S, q);
        elbow = FKinSpace(home_elbow, S(:, 1), q(1));
        Js = JacobianSpace(S, q);
        Jb = JacobianBody(B, q);
        assert(norm(Js - Adjoint(tip) * Jb) < 1e-12);
        % Rotate the velocity at the tip from body to space coordinates.
        Jp = tip(1:3, 1:3) * Jb(4:6, :);
        samples(end + 1, :) = [a, b, tip(1:2, 4)', elbow(1:2, 4)', ...
            reshape(Js(3:5, :)', 1, 6), reshape(Jb(3:5, :)', 1, 6), ...
            reshape(Jp(1:2, :)', 1, 4)];
    end
end
dlmwrite(fullfile(here, 'twist-jacobians.csv'), samples, 'precision', '%.16g');
