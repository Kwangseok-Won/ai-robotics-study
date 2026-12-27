// a = 0 deg, b = 90 deg. Planar twist order: wz, vx, vy.
Js = [1 1; 0 0; 0 -1];
Jb = [1 1; 1 0; 0.8 0.8];
turn = [0 -1; 1 0];
tip = [1; 0.8];
mprintf(" u  v |     Vs (w x y) |     Vb (w x y) | tip (x y)\n");
for rates = [1 0 1; 0 1 -1]
    Vs = Js * rates;
    Vb = Jb * rates;
    velocity = Vs(2:3) + Vs(1) * turn * tip;
    if norm(velocity - turn * Vb(2:3)) > 1e-12 then error("Mismatch"); end
    mprintf("%2d %2d |", rates');
    mprintf("%5.1f%5.1f%5.1f |", Vs');
    mprintf("%5.1f%5.1f%5.1f |", Vb');
    mprintf("%5.1f%5.1f\n", velocity');
end
