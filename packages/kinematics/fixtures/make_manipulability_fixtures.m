% Recover the world tip Jacobian from the 6D body Jacobian, then apply SVD.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
S = [0 0 1 0 0 0; 0 0 1 0 -1 0]';
M = RpToTrans(eye(3), [1.8; 0; 0]);
B = Adjoint(TransInv(M)) * S;
samples = [];
for b = -180:15:180
    q = [0; deg2rad(b)];
    T = FKinSpace(M, S, q);
    Jb = JacobianBody(B, q);
    Jp = T(1:2, 1:3) * Jb(4:6, :);
    [U, D, V] = svd(Jp);
    for t = [0 45 90 135]
        velocity = Jp * [cosd(t); sind(t)];
        samples(end + 1, :) = [b, t, T(1:2, 4)', velocity', reshape(Jp', 1, 4), ...
            D(1, 1), D(2, 2), abs(det(Jp)), rank(Jp), U(:, 1)'];
    end
end
dlmwrite(fullfile(here, 'manipulability.csv'), samples, 'precision', '%.16g');
