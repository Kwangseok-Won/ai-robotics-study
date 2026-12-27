% Compare the 2D (x,y,w) calculation with full 3D rigid transforms in the xy plane.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
rows = [];
q = [2; 0; 0; 1];
d = [2; 0; 0; 0];
indices = [1 2 4];
for degrees = -180:15:180
    R = MatrixExp3(VecToso3([0; 0; deg2rad(degrees)]));
    spin = RpToTrans(R, zeros(3, 1));
    for shifted = 0:1
        shift = RpToTrans(eye(3), shifted * [3; 1; 0]);
        point = shift * spin * q;
        displacement = shift * spin * d;
        translated = shift * q;
        reversed = spin * shift * q;
        rows(end+1,:) = [degrees, shifted, point(indices)', displacement(indices)', ...
                         translated(indices)', reversed(indices)'];
    end
end
dlmwrite(fullfile(here, 'homogeneous.csv'), rows, 'precision', '%.16g');
