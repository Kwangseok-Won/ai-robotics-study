% Intersect two rotated viewing rays from the ends of a baseline.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
rows = [];
for scale = [1, 36000]
    for n = 1:45
        p = n * pi / (180 * scale);
        % MatrixExp3 deliberately snaps sub-microradian rotations to zero.
        R = expm(VecToso3([0;0;p]));
        ray = [0;1;0];
        left = R' * ray;
        right = R * ray;
        distances = [left(1:2), -right(1:2)] \ [2;0];
        rows(end+1,:) = [scale, n, distances(1)*left(2)];
    end
end
dlmwrite(fullfile(here,'parallax.csv'), rows, 'precision', '%.16g');
