% Differentiate the Cartesian trajectory via a symmetric five-point stencil.
% The instantaneous rail angle is zero, so x is radial and y is transverse.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
% Keep alpha*t^2/2 above the Modern Robotics NearZero threshold at w = 0.
h = 0.003;
times = [-2, -1, 0, 1, 2]*h;
rows = [];
for w = [-1, 0, 1]
    for u = -1:0.125:1
        for inputs = [2 0 0; 2 0 2; 1 1 0]'
            r = inputs(1);
            alpha = inputs(2);
            a = inputs(3);
            points = [];
            for t = times
                angle = w*t + alpha*t^2/2;
                R = MatrixExp3(VecToso3([0; 0; angle]));
                points(:,end+1) = R*[r+u*t+a*t^2/2; 0; 0];
            end
            v = points*[1; -8; 0; 8; -1]/(12*h);
            acc = points*[-1; 16; -30; 16; -1]/(12*h^2);
            rows(end+1,:) = [u w r alpha a v(1:2)' acc(1:2)'];
        end
    end
end
dlmwrite(fullfile(here, 'rotating-frames.csv'), rows, 'precision', '%.16g');
