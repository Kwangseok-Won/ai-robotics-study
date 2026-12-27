% Reference projection and least squares recovery with axes from Modern Robotics.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
rows = [];
for degrees = 0:5:90
    R = MatrixExp3(VecToso3([0; 0; degrees*pi/180]));
    A = [R(1:2,1)'; R(1,1:2)];
    A(abs(A) < 1e-14) = 0;
    for bias = [0, 0.1, 0.2]
        b = A * [2; 1] + [bias; -bias];
        rows(end+1,:) = [degrees, bias, b', (pinv(A)*b)', det(A), diag(A'*A)'];
    end
end
dlmwrite(fullfile(here, 'linear-basics.csv'), rows, 'precision', '%.14g');
