% Modern Robotics Fig. 3.15 and Jia, Homogeneous Transformations, Example 2.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
rz = @(angle) MatrixExp3(VecToso3([0; 0; angle]));
Tsb = RpToTrans([0 0 1; 0 -1 0; 1 0 0], [0; -2; 0]);
move = @(u) RpToTrans(eye(3), [0; 2*u; 0]);
turn = @(u) RpToTrans(rz(u*pi/2), zeros(3,1));
rows = [];
for percent = 0:5:100
    a = min(1,percent/50);
    b = max(0,percent/50-1);
    L = move(b) * turn(a) * Tsb;
    R = Tsb * move(a) * turn(b);
    rows(end+1,:) = [percent reshape(L',1,16) reshape(R',1,16)];
end
dlmwrite(fullfile(here,'frame-actions.csv'), rows, 'precision', '%.16g');

corners = [1 2 2 1; 1 1 2 2; zeros(1,4); ones(1,4)];
pivot = RpToTrans(eye(3), [2; 1; 0]);
rows = [];
for angle = 0:5:90
    turned = pivot * turn(angle/90) * TransInv(pivot) * corners;
    rows(end+1,:) = [angle reshape(turned(1:2,:),1,8)];
end
dlmwrite(fullfile(here,'pivot-square.csv'), rows, 'precision', '%.16g');

% Sensor coordinates in cm: angle, E origin (P), tool marker (Q).
Tbe = RpToTrans(rz(-pi/2), [2; 0; 0]);
rows = [];
for angle = 0:5:90
    Tse = RpToTrans(rz(deg2rad(angle)), [3; 1; 0]) * Tbe;
    Q = Tse * [1; 0; 0; 1];
    rows(end+1,:) = [angle Tse(1:2,4)' Q(1:2)'];
end
dlmwrite(fullfile(here,'wrist-marker.csv'), rows, 'precision', '%.16g');
