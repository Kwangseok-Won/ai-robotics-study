% Forward kinematics of the planar 3R arm in Modern Robotics, Figure 4.1.
% Run from the repository root with GNU Octave:
%   octave-cli --no-gui --quiet content/lessons/code/fk_planar_3r.m
addpath('third_party/modern-robotics/matlab');

L1 = 1.0; L2 = 0.8; L3 = 0.4;
M = [1 0 0 L1+L2+L3; 0 1 0 0; 0 0 1 0; 0 0 0 1];
Slist = [[0; 0; 1; 0; 0; 0], ...
         [0; 0; 1; 0; -L1; 0], ...
         [0; 0; 1; 0; -(L1+L2); 0]];
thetalist = deg2rad([30; 45; -60]);

T = FKinSpace(M, Slist, thetalist)

% Equations 4.1 to 4.3 give the same position and orientation.
th = thetalist;
x = L1*cos(th(1)) + L2*cos(th(1)+th(2)) + L3*cos(sum(th))
y = L1*sin(th(1)) + L2*sin(th(1)+th(2)) + L3*sin(sum(th))
phi_deg = rad2deg(sum(th))
