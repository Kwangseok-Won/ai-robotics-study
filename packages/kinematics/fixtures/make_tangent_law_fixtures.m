% From the repo root: octave-cli --quiet packages/kinematics/fixtures/make_tangent_law_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% Place C at the origin and rotate CA away from CB. Measure the interior
% angles directly with cross and dot products, independently of half-angles.
angle_between = @(u, v) atan2d(norm(cross(u, v)), dot(u, v));
rows = [];
for a = 3:0.5:5
    b = 8 - a;
    for C = [60 75 90 96 110 130]
        CA = MatrixExp3(VecToso3([0; 0; C*pi/180])) * [b; 0; 0];
        CB = [a; 0; 0];
        AB = CB - CA;
        A = angle_between(-CA, AB);
        B = angle_between(-CB, -AB);
        M = (A + B)/2;
        D = (A - B)/2;
        rows(end+1,:) = [a b C A B norm(AB) M D tand(D)/tand(M) tand(D)];
    end
end
dlmwrite(fullfile(here, 'tangent-law.csv'), rows, 'precision', '%.16g');
