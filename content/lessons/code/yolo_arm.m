% YOLO on a robot arm: from the apple's detection box to the joint values of an RRRP arm.
% The box is the one YOLO26s returned for the MuJoCo render of apps/yolo-arm.
% Run from the repository root with GNU Octave:
%   octave-cli --no-gui --quiet content/lessons/code/yolo_arm.m
addpath('third_party/modern-robotics/matlab');

% 1. The camera: K and T_sc (0.6 m above joint 1, tilted 50 degrees down).
K = [500 0 320; 0 500 240; 0 0 1];
R0 = [0 0 1; -1 0 0; 0 -1 0];                   % x_c = -y_s, y_c = -z_s, z_c = x_s
Rsc = R0 * MatrixExp3(VecToso3([1; 0; 0]) * (-50 * pi / 180));
psc = [0; 0; 0.6];
Tsc = RpToTrans(Rsc, psc);

% 2. The apple's box (x1, y1, x2, y2) and its centre (u, v).
box = [147.45 298.77 217.87 373.27];             % conf 0.8219, class 47 (apple)
uv = [(box(1) + box(3)) / 2, (box(2) + box(4)) / 2]

% 3. Back-projection: the ray x_s = p_sc + t R_sc K^{-1} (u, v, 1) meets z_s = h.
dc = (K \ [uv'; 1])'                             % the ray in {c}, z_c = 1
ds = (Rsc * dc')'                                % the same ray in {s}
h = 0.04;                                        % the apple's centre is 4 cm above the table
t = (h - psc(3)) / ds(3)
p = psc' + t * ds
xc = TransInv(Tsc) * [p'; 1];                    % check: p projects to the box centre
uv_check = (K * xc(1:3) / xc(3))';
uv_check = uv_check(1:2)
error_mm = norm(p - [0.32 0.17 0.04]) * 1000     % against the true centre in MuJoCo

% 4. Inverse kinematics of the RRRP arm (Figure 6.1 for joints 1 and 2).
L = [0.30 0.24 0.12];
zt = 0.17;                                       % tool height when theta4 = 0
phi = atan2(p(2), p(1));
phi_deg = phi * 180 / pi
w = p(1:2) - L(3) * [cos(phi), sin(phi)]         % joint 3 must sit here
r = norm(w);
beta = acos((L(1)^2 + L(2)^2 - r^2) / (2 * L(1) * L(2)));
alpha = acos((r^2 + L(1)^2 - L(2)^2) / (2 * L(1) * r));
gamma = atan2(w(2), w(1));
beta_alpha_gamma_deg = [beta, alpha, gamma] * 180 / pi
righty = [gamma - alpha, pi - beta];
lefty = [gamma + alpha, beta - pi];
theta_righty = [righty, phi - sum(righty), zt - p(3)];
theta_lefty = [lefty, phi - sum(lefty), zt - p(3)];
righty_deg = [theta_righty(1:3) * 180 / pi, theta_righty(4)]
lefty_deg = [theta_lefty(1:3) * 180 / pi, theta_lefty(4)]

% 5. Forward kinematics with the product of exponentials checks both solutions.
M = [1 0 0 sum(L); 0 1 0 0; 0 0 1 zt; 0 0 0 1];
Slist = [[0; 0; 1; 0; 0; 0], [0; 0; 1; 0; -L(1); 0], ...
         [0; 0; 1; 0; -(L(1) + L(2)); 0], [0; 0; 0; 0; 0; -1]];
T = FKinSpace(M, Slist, theta_righty');
fk_error_righty = norm(T(1:3, 4)' - p)
T = FKinSpace(M, Slist, theta_lefty');
fk_error_lefty = norm(T(1:3, 4)' - p)

% 6. Newton-Raphson (Section 6.2) reaches the same pose from a guess.
Tsd = [cos(phi) -sin(phi) 0 p(1); sin(phi) cos(phi) 0 p(2); 0 0 1 p(3); 0 0 0 1];
[theta, success] = IKinSpace(Slist, M, Tsd, [0; pi / 2; 0; 0], 1e-10, 1e-12);
success
newton_deg = [theta(1:3)' * 180 / pi, theta(4)]

% 7. The bottle's box: the point is out of reach.
box = [137.8 37.43 191.85 154.3];                % conf 0.3038, class 39 (bottle)
dc = K \ [(box(1) + box(3)) / 2; (box(2) + box(4)) / 2; 1];
ds = Rsc * dc;
p = psc + (0.07 - psc(3)) / ds(3) * ds;
phi = atan2(p(2), p(1));
w = p(1:2)' - L(3) * [cos(phi), sin(phi)];
bottle_wrist_distance = norm(w)
reach_limit = L(1) + L(2)
