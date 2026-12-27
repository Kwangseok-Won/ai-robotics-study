// Modern Robotics Appendix C: link lengths in cm, angles in degrees.
function T = dh(alpha, a, d, phi)
    ca = cosd(alpha); sa = sind(alpha);
    cp = cosd(phi); sp = sind(phi);
    T = [cp, -sp, 0, a;
         ca*sp, ca*cp, -sa, -d*sa;
         sa*sp, sa*cp, ca, d*ca;
         0, 0, 0, 1];
endfunction

row = dh(90, 2, 1, 90);
marker = [1; 0; 0; 1];
chain = dh(0, 0, 0, 90) * dh(0, 2, 0, -90);
p = row * marker;
tip = chain * marker;
mprintf("Origin = %.4f %.4f %.4f\n", (row(1:3,4))');
mprintf("Marker = %.4f %.4f %.4f\n", (p(1:3))');
mprintf("Tip = %.4f %.4f %.4f\n", (tip(1:3))');
