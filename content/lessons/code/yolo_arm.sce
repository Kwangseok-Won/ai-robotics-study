// YOLO on a robot arm: from the apple's detection box to the joint values of an RRRP arm.
// Scilab has no Modern Robotics library: expm gives the matrix exponentials.
// Run from the repository root with Scilab:
//   WScilex-cli -nb -quit -f content/lessons/code/yolo_arm.sce
function W = skew(w)
    W = [0, -w(3), w(2); w(3), 0, -w(1); -w(2), w(1), 0];   // Eq. (3.30)
endfunction

function T = fk_space(M, Slist, theta)
    // Product of exponentials, space form (Eq. 4.14)
    T = eye(4, 4);
    for i = 1:size(Slist, 2)
        S = Slist(:, i);
        T = T * expm([skew(S(1:3)), S(4:6); 0, 0, 0, 0] * theta(i));
    end
    T = T * M;
endfunction

// 1. The camera: K and R_sc (0.6 m above joint 1, tilted 50 degrees down).
K = [500, 0, 320; 0, 500, 240; 0, 0, 1];
R0 = [0, 0, 1; -1, 0, 0; 0, -1, 0];
Rsc = R0 * expm(skew([1; 0; 0]) * (-50 * %pi / 180));
psc = [0; 0; 0.6];

// 2. The apple's box (x1, y1, x2, y2) and its centre (u, v).
box = [147.45, 298.77, 217.87, 373.27];
uv = [(box(1) + box(3)) / 2; (box(2) + box(4)) / 2];
mprintf("uv = %.2f %.2f\n", uv');

// 3. Back-projection to the plane z_s = h.
dc = K \ [uv; 1];
ds = Rsc * dc;
h = 0.04;
t = (h - psc(3)) / ds(3);
p = psc + t * ds;
mprintf("dc = %.5f %.5f %.5f\n", dc');
mprintf("ds = %.5f %.5f %.5f\n", ds');
mprintf("t = %.4f\n", t);
mprintf("p = %.6f %.6f %.6f\n", p');
xc = Rsc' * (p - psc);
uv_check = K * xc / xc(3);
mprintf("uv_check = %.2f %.2f\n", uv_check(1:2)');
mprintf("error_mm = %.4f\n", norm(p - [0.32; 0.17; 0.04]) * 1000);

// 4. Inverse kinematics of the RRRP arm.
L = [0.30, 0.24, 0.12];
zt = 0.17;
phi = atan(p(2), p(1));
w = p(1:2) - L(3) * [cos(phi); sin(phi)];
r = norm(w);
bet = acos((L(1)^2 + L(2)^2 - r^2) / (2 * L(1) * L(2)));
alp = acos((r^2 + L(1)^2 - L(2)^2) / (2 * L(1) * r));
gam = atan(w(2), w(1));
mprintf("phi_deg = %.4f\n", phi * 180 / %pi);
mprintf("w = %.4f %.4f\n", w');
mprintf("beta alpha gamma (deg) = %.4f %.4f %.4f\n", [bet, alp, gam] * 180 / %pi);
righty = [gam - alp, %pi - bet];
lefty = [gam + alp, bet - %pi];
theta_r = [righty, phi - sum(righty), zt - p(3)];
theta_l = [lefty, phi - sum(lefty), zt - p(3)];
mprintf("righty = %.4f %.4f %.4f deg, theta4 = %.4f m\n", theta_r(1:3) * 180 / %pi, theta_r(4));
mprintf("lefty = %.4f %.4f %.4f deg, theta4 = %.4f m\n", theta_l(1:3) * 180 / %pi, theta_l(4));

// 5. Forward kinematics checks both solutions.
M = [1, 0, 0, sum(L); 0, 1, 0, 0; 0, 0, 1, zt; 0, 0, 0, 1];
Slist = [[0; 0; 1; 0; 0; 0], [0; 0; 1; 0; -L(1); 0], ..
         [0; 0; 1; 0; -(L(1) + L(2)); 0], [0; 0; 0; 0; 0; -1]];
T = fk_space(M, Slist, theta_r);
mprintf("fk_error_righty = %.1e\n", norm(T(1:3, 4) - p));
T = fk_space(M, Slist, theta_l);
mprintf("fk_error_lefty = %.1e\n", norm(T(1:3, 4) - p));

// 6. The bottle's box: the point is out of reach.
box = [137.8, 37.43, 191.85, 154.3];
dc = K \ [(box(1) + box(3)) / 2; (box(2) + box(4)) / 2; 1];
ds = Rsc * dc;
p = psc + (0.07 - psc(3)) / ds(3) * ds;
phi = atan(p(2), p(1));
w = p(1:2) - L(3) * [cos(phi); sin(phi)];
mprintf("bottle_wrist_distance = %.4f, reach_limit = %.2f\n", norm(w), L(1) + L(2));
