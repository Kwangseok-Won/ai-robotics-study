// Equations 4.1 to 4.3 of Modern Robotics for the planar 3R arm (Figure 4.1).
// Run from the repository root with Scilab:
//   WScilex-cli -nb -quit -f content/lessons/code/fk_planar_3r.sce
L = [1.0, 0.8, 0.4];
th = [30, 45, -60] * %pi / 180;
x = L(1)*cos(th(1)) + L(2)*cos(th(1)+th(2)) + L(3)*cos(sum(th));
y = L(1)*sin(th(1)) + L(2)*sin(th(1)+th(2)) + L(3)*sin(sum(th));
phi_deg = sum(th) * 180 / %pi;
mprintf("x = %.4f, y = %.4f, phi = %.1f deg\n", x, y, phi_deg);
