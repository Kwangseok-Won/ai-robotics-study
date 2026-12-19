% From packages/kinematics: octave-cli --quiet fixtures/make_spherical_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% RRP arm at home: yaw about z, tilt about y, extend along z.
S = [[0;0;1;0;0;0], [0;1;0;0;0;0], [0;0;0;0;0;1]];
% Each row: rho, theta, phi, drho, dtheta, dphi in m, deg and rates per second.
cases = [4       60   0             0    30   0;
         4       60  30             0    30   0;
         4       60  90             0    30   0;
         4       60 150             0    30   0;
         4       60 180             0    30   0;
         2.5     60 atan2d(2,1.5)   0    30   0;
         2     -300  45             0.5 -30  15;
         2       60  45             0.5 -30  15;
         sqrt(8) 180 135            0.1  90 -20;
         2      135 135             0    60   0;
         sqrt(3)  45 atan2d(sqrt(2),1) 0.3  0  30;
         3      -90 180            -0.4  20 -45;
         2        0   0             0    30  45;
         1.5   -180  90             0.5   0   0;
         0       60  30             0    30  20;
         0      -45 120             0.4  60  30];
rounded = @(v) round(v * 1e13) / 1e13;
rows = {};
for c = cases'
    q = [deg2rad(c(2)); deg2rad(c(3)); c(1)];
    rate = [deg2rad(c(5)); deg2rad(c(6)); c(4)];
    T = FKinSpace(eye(4), S, q);
    p = T(1:3,4);
    twist = JacobianSpace(S, q) * rate;
    v = twist(4:6) + cross(twist(1:3), p);
    r = c(1) * sind(c(3));
    assert(norm(p - [r*cosd(c(2)); r*sind(c(2)); c(1)*cosd(c(3))]) < 1e-12);
    assert(abs(norm(v)^2 - (c(4)^2 + (r*rate(1))^2 + (c(1)*rate(2))^2)) < 1e-12);
    rows{end+1} = jsonencode(struct('rho', c(1), 'thetaDeg', c(2), ...
        'phiDeg', c(3), 'drho', c(4), 'dthetaDeg', c(5), 'dphiDeg', c(6), ...
        'point', rounded(p), 'velocity', rounded(v)));
end
fid = fopen(fullfile(here, 'spherical.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
