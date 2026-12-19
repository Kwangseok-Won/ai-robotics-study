% From packages/kinematics: octave-cli --quiet fixtures/make_cylindrical_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% Ideal RPP arm: rotate about z, extend along local x, move vertically.
S = [[0;0;1;0;0;0], [0;0;0;1;0;0], [0;0;0;0;0;1]];
% Rows: r [m], theta [deg], z [m], dr [m/s], omega [deg/s], dz [m/s].
cases = [2    60  1.5  0    30   0;
         2    60 -1.5  0    30   0;
         2  -300  1.5  0    30   0;
         4    60  1.5  0    30   0;
         4   120 -2    0    30   0;
         0    60  1.5  0    30   0;
         0   -90  1.5  0.4 -45   0.5;
         1.5 180  0    0.3 -60  -0.5;
         2.5 -45 -1.5 -0.2  60   0.1;
         3     0  1   -0.4   0  -0.3;
         1    90  2    0    90   0;
         1  -180 -2    0    30   0;
         2   360  0    0    30   0];
% Round tiny residuals on the axes before serializing with Octave 9.4.
rounded = @(v) round(v * 1e13) / 1e13;
rows = {};
for c = cases'
    q = [deg2rad(c(2)); c(1); c(3)];
    rate = [deg2rad(c(5)); c(4); c(6)];
    T = FKinSpace(eye(4), S, q);
    p = T(1:3,4);
    twist = JacobianSpace(S, q) * rate;
    v = twist(4:6) + cross(twist(1:3), p);
    assert(norm(p - [c(1)*cosd(c(2)); c(1)*sind(c(2)); c(3)]) < 1e-12);
    assert(abs(norm(v)^2 - (c(4)^2 + (c(1)*rate(1))^2 + c(6)^2)) < 1e-12);
    rows{end+1} = jsonencode(struct('r', c(1), 'deg', c(2), 'z', c(3), ...
        'dr', c(4), 'degPerSec', c(5), 'dz', c(6), ...
        'point', rounded(p), 'velocity', rounded(v)));
end
fid = fopen(fullfile(here, 'cylindrical.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
