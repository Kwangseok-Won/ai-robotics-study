% Independent 3D reference for a planar tree, using space screw axes.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
S = [0 0 1 0 0 0; 0 0 1 0 -1 0]';
elbow_home = RpToTrans(eye(3), [1; 0; 0]);
tip_home = RpToTrans(eye(3), [1.8; 0; 0]);
camera_home = RpToTrans(eye(3), [0.5; 0.2; 0]);
samples = [];
for a = [-180 -90 -30 0 30 90 180]
    for b = -180:15:180
        q = deg2rad([a; b]);
        elbow = FKinSpace(elbow_home, S, q);
        tip = FKinSpace(tip_home, S, q);
        % The camera branch contains only the first revolute joint.
        camera = FKinSpace(camera_home, S(:, 1), q(1));
        samples(end + 1, :) = [a, b, elbow(1:2, 4)', tip(1:2, 4)', camera(1:2, 4)'];
    end
end
dlmwrite(fullfile(here, 'urdf.csv'), samples, 'precision', '%.16g');

% UR5 URDF in Modern Robotics, May 2017, p. 156. Units are millimetres.
xyz = [0 0 0; 0 0 89.159; 0 135.85 0; 0 -119.7 425; 0 0 392.25; ...
       0 93 0; 0 0 94.65; 0 82.3 0];
pitch = [0 0 pi/2 0 pi/2 0 0 0];
positions = [];
for apply_pitch = [1 0]
    T = eye(4);
    for k = 1:rows(xyz)
        R = MatrixExp3(VecToso3([0; apply_pitch * pitch(k); 0]));
        T = T * RpToTrans(R, xyz(k, :)');
        positions(end+1, :) = [apply_pitch k-1 T(1:3, 4)'];
    end
end
dlmwrite(fullfile(here, 'ur5-home.csv'), positions, 'precision', '%.16g');
