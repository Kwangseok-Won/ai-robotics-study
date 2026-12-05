% Robot vision: Example 3.19 of Modern Robotics, a pinhole camera and a stereo pair.
% Run from the repository root with GNU Octave:
%   octave-cli --no-gui --quiet content/lessons/code/robot_vision.m
addpath('third_party/modern-robotics/matlab');

% 1. Example 3.19: the ceiling camera {d} measures T_db and T_de.
Tdb = [0 0 -1 250; 0 -1 0 -150; -1 0 0 200; 0 0 0 1];
Tde = [0 0 -1 300; 0 -1 0 100; -1 0 0 120; 0 0 0 1];
Tbc = [0 -1/sqrt(2) -1/sqrt(2) 30; 0 1/sqrt(2) -1/sqrt(2) -40; 1 0 0 25; 0 0 0 1];
Tce = TransInv(Tdb * Tbc) * Tde
p_times_sqrt2 = Tce(2:3, 4)' * sqrt(2)   % the errata's -260 and 160

% 2. A pinhole camera 0.8 m above the floor, looking along x_s.
K = [500 0 320; 0 500 240; 0 0 1];      % f = 500 pixels, principal point (320, 240)
Rsc = [0 0 1; -1 0 0; 0 -1 0];          % columns: x_c, y_c, z_c seen from {s}
Tsc = RpToTrans(Rsc, [0; 0; 0.8]);
Tcs = TransInv(Tsc);                     % Eq. (3.64)
xs = [2; 0.25; 0.5];                     % a corner of the cube
xc = Tcs * [xs; 1];                      % Eq. (3.65)
xc = xc(1:3)'
uv = (K * xc' / xc(3))';
uv = uv(1:2)
P = K * Tcs(1:3, :)                      % camera matrix K [R_cs | p_cs]
h = P * [xs; 1];
uv_from_P = h(1:2)' / h(3)

% 3. A second camera 0.5 m to the right of the first (along -y_s).
Tsc2 = RpToTrans(Rsc, [0; -0.5; 0.8]);
T21 = TransInv(Tsc2) * Tsc;              % T_{c2c1} = (R, p)
[R, p] = TransToRp(T21);
E = VecToso3(p) * R                      % essential matrix [p]R
F = inv(K)' * E * inv(K)                 % fundamental matrix
x1 = [uv'; 1];
l2 = (F * x1)'                           % epipolar line in image 2
xc2 = R * xc' + p;
x2 = (K * xc2 / xc2(3))'
residual = x2 * F * x1                   % epipolar constraint x2' F x1 = 0
disparity = uv(1) - x2(1)
depth = 500 * 0.5 / disparity            % z = f b / (u1 - u2)
