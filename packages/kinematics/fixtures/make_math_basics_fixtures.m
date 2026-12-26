% Compare the planar construction with an SE(3) transform in Modern Robotics.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
rows = [];
for angle = 0:5:360
    R = MatrixExp3(VecToso3([0; 0; angle*pi/180]));
    T = RpToTrans(R, [2; 1; 0]);
    for sample = [3, 0, -1, 0; 4, 0, 2, -4]
        q = [sample; 0];
        d = R*q;
        p = T*[q; 1];
        corner = T*[q(1); 0; 0; 1];
        rows(end+1,:) = [angle, sample', corner(1:2)', d(1:2)', p(1:2)', norm(d), R(:,1)'*d];
    end
end
dlmwrite(fullfile(here, 'math-basics.csv'), rows, 'precision', '%.14g');
