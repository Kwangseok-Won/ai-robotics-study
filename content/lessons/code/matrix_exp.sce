// Rodrigues' formula (3.51) and Equation (3.88) of Modern Robotics, checked
// against Scilab's general-purpose expm.
// Run from the repository root with Scilab:
//   WScilex-cli -nb -quit -f content/lessons/code/matrix_exp.sce
function W = skew(w)
    W = [0, -w(3), w(2); w(3), 0, -w(1); -w(2), w(1), 0];
endfunction

// Example 3.12: rotate 30 degrees about the unit axis (0, 0.866, 0.5).
w = [0; cosd(30); sind(30)];
th = %pi / 6;
W = skew(w);
R = eye(3, 3) + sin(th) * W + (1 - cos(th)) * W * W;
mprintf("R =\n");
mprintf("%8.4f %8.4f %8.4f\n", R);
mprintf("max |R - expm| = %.1e\n", max(abs(R - expm(W * th))));

// Example 3.26: zero-pitch screw axis along z through q, 30 degrees.
a = (5 + sqrt(3)) / 2;
q = [a; a; 0];
s = [0; 0; 1];
h = 0;
v = -cross(s, q) + h * s;
Ws = skew(s);
Rs = eye(3, 3) + sin(th) * Ws + (1 - cos(th)) * Ws * Ws;
G = eye(3, 3) * th + (1 - cos(th)) * Ws + (th - sin(th)) * Ws * Ws;
T = [Rs, G * v; 0, 0, 0, 1];
mprintf("max |T - expm| = %.1e\n", max(abs(T - expm([Ws * th, v * th; 0, 0, 0, 0]))));
Tsb = [cosd(30), -sind(30), 0, 1; sind(30), cosd(30), 0, 2; 0, 0, 1, 0; 0, 0, 0, 1];
mprintf("Tsc =\n");
mprintf("%8.4f %8.4f %8.4f %8.4f\n", T * Tsb);
