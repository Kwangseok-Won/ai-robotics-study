% Modern Robotics, Exercise 3.25(a), corrected A, and a second motion about z.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
X = RpToTrans(eye(3), [1; 0; 0]);
rows = [];
for axis = 2:3
    unit = zeros(3, 1);
    unit(axis) = 1;
    R = MatrixExp3(VecToso3(unit * pi / 2));
    A = RpToTrans(round(R), [0; axis == 2; 0]);
    B = TransInv(X) * A * X;
    for x = 0:2
        for y = -1:1
            guess = RpToTrans(eye(3), [x; y; 0]);
            left = A * guess;
            right = guess * B;
            rows(end+1,:) = [axis, x, y, left(1:3,4)', right(1:3,4)', norm(left-right,'fro')];
        end
    end
end
dlmwrite(fullfile(here,'hand-eye.csv'), rows, 'precision', '%.16g');

% Prescribed screw sweep, in metres. World frame = initial camera frame.
rows = [];
X = RpToTrans(eye(3), [.1; 0; 0]);
for angle = 0:5:90
    A = RpToTrans(MatrixExp3(VecToso3([0; deg2rad(angle); 0])), [0; .1*angle/90; 0]);
    T = A * X;
    local = TransInv(A) * T;
    rows(end+1,:) = [angle A(1:3,4)' T(1:3,4)' local(1:3,4)'];
end
dlmwrite(fullfile(here,'hand-eye-motion.csv'), rows, 'precision', '%.16g');
