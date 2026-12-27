% Verify the side-view trigonometry with the space product of exponentials.
% Interbotix mr_descriptions.py, class px100 (interbotix_ros_toolboxes, 27f7628).
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% Screw axes in the base frame. Distances in metres until CSV output.
S = [0 0 1  0       0 0;
     0 1 0 -0.0931  0 0;
     0 1 0 -0.1931  0 0.035;
     0 1 0 -0.1931  0 0.135]';
home = [0 0 0; 0 0 0.0931; 0.035 0 0.1931; 0.135 0 0.1931; 0.248575 0 0.1931]';
[waist, shoulder, elbow, wrist] = ndgrid([0 90], [0 20], [0 -90], [0 90]);
poses = [waist(:) shoulder(:) elbow(:) wrist(:); 30 0 0 0; 45 10 -45 45; 60 15 -30 75; ...
         90 -45 0 45; 90 -22.5 -45 67.5];
rows = [];
for angles = poses'
    q = deg2rad(angles);
    points = home;
    for k = 1:4
        M = RpToTrans(eye(3), home(:,k+1));
        T = FKinSpace(M, S(:,1:k), q(1:k));
        points(:,k+1) = T(1:3,4);
    end
    R = T(1:3,1:3);
    twist = JacobianSpace(S, q) * [1; 0; 0; 0];
    velocity = cross(twist(1:3), points(:,5)) + twist(4:6);
    % Four angles (degrees), five XYZ points (mm), R row by row, velocity (mm/s).
    rows(end+1,:) = [angles' 1000*points(:)' reshape(R',1,9) 1000*velocity'];
end
dlmwrite(fullfile(here, 'px100.csv'), rows, 'precision', '%.16g');
