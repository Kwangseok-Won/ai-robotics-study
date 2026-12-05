// Robot vision: Example 3.19 of Modern Robotics, a pinhole camera and a stereo pair.
// Scilab has no Modern Robotics library, so TransInv and VecToso3 are written out.
// Run from the repository root with Scilab:
//   WScilex-cli -nb -quit -f content/lessons/code/robot_vision.sce
function Ti = trans_inv(T)
    R = T(1:3, 1:3);
    p = T(1:3, 4);
    Ti = [R', -R' * p; 0, 0, 0, 1];   // Eq. (3.64)
endfunction

function W = skew(w)
    W = [0, -w(3), w(2); w(3), 0, -w(1); -w(2), w(1), 0];   // Eq. (3.30)
endfunction

// 1. Example 3.19: the ceiling camera {d} measures T_db and T_de.
Tdb = [0, 0, -1, 250; 0, -1, 0, -150; -1, 0, 0, 200; 0, 0, 0, 1];
Tde = [0, 0, -1, 300; 0, -1, 0, 100; -1, 0, 0, 120; 0, 0, 0, 1];
Tbc = [0, -1/sqrt(2), -1/sqrt(2), 30; 0, 1/sqrt(2), -1/sqrt(2), -40; 1, 0, 0, 25; 0, 0, 0, 1];
Tce = trans_inv(Tdb * Tbc) * Tde;
mprintf("Tce =\n");
mprintf("%10.4f %10.4f %10.4f %10.4f\n", Tce);
mprintf("p_times_sqrt2 = %g %g\n", Tce(2:3, 4)' * sqrt(2));

// 2. A pinhole camera 0.8 m above the floor, looking along x_s.
K = [500, 0, 320; 0, 500, 240; 0, 0, 1];
Rsc = [0, 0, 1; -1, 0, 0; 0, -1, 0];
Tsc = [Rsc, [0; 0; 0.8]; 0, 0, 0, 1];
Tcs = trans_inv(Tsc);
xs = [2; 0.25; 0.5];
xc = Tcs * [xs; 1];
xc = xc(1:3);
uv = K * xc / xc(3);
mprintf("xc = %g %g %g\n", xc');
mprintf("uv = %g %g\n", uv(1:2)');
P = K * Tcs(1:3, :);
mprintf("P =\n");
mprintf("%8g %8g %8g %8g\n", P);

// 3. A second camera 0.5 m to the right of the first (along -y_s).
Tsc2 = [Rsc, [0; -0.5; 0.8]; 0, 0, 0, 1];
T21 = trans_inv(Tsc2) * Tsc;
R = T21(1:3, 1:3);
p = T21(1:3, 4);
E = skew(p) * R;
F = inv(K)' * E * inv(K);
mprintf("F =\n");
mprintf("%10g %10g %10g\n", F);
x1 = [uv(1:2); 1];
mprintf("l2 = %g %g %g\n", (F * x1)');
xc2 = R * xc + p;
x2 = K * xc2 / xc2(3);
mprintf("x2 = %g %g %g\n", x2');
mprintf("residual = %g\n", x2' * F * x1);
d = uv(1) - x2(1);
mprintf("disparity = %g, depth = %g\n", d, 500 * 0.5 / d);
