% Compare both product orders for the same planar 3R arm in SE(3).
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
M = RpToTrans(eye(3), [2.2; 0; 0]);
S = [0 0 1 0 0 0; 0 0 1 0 -1 0; 0 0 1 0 -1.8 0]';
B = Adjoint(TransInv(M)) * S;
cases = [0 0 0; 90 -90 0; 30 45 -60; -30 -45 60];
for joint = 1:3
    for angle = [-180:15:-15, 15:15:180]
        single_joint = zeros(1, 3);
        single_joint(joint) = angle;
        cases(end + 1, :) = single_joint;
    end
end
samples = [];
for k = 1:rows(cases)
    q = deg2rad(cases(k, :)');
    body = FKinBody(M, B, q);
    space = FKinSpace(M, S, q);
    wrong = FKinBody(M, S, q);
    assert(norm(body - space) < 1e-12);
    samples(end + 1, :) = [cases(k, :), body(1:2, 4)', space(1:2, 4)', ...
                         wrong(1:2, 4)', body(1:2, 1)'];
end
dlmwrite(fullfile(here, 'body-poe.csv'), samples, 'precision', '%.16g');
