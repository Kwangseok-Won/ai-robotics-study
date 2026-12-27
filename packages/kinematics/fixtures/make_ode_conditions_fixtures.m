% Independent check of the boundary data via Modern Robotics planar rotations.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
rows = [];
for c = -2:0.5:2
    for x = linspace(0, pi/2, 25)
        rotation = MatrixExp3(VecToso3([0;0;2*x]));
        y = [1 c 0] * rotation * [1;0;0];
        rows(end+1,:) = [c x y];
    end
end
dlmwrite(fullfile(here, 'ode-conditions.csv'), rows, 'precision', '%.16g');
