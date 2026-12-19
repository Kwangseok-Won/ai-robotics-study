// Keep the same projection while changing the height.
rad = %pi / 180;
r = 2;
theta = 60 * rad;
x = r * cos(theta);
y = r * sin(theta);
for z = [1.5 -1.5]
    d = sqrt(x^2 + y^2 + z^2);
    mprintf("P=(%.4f, %.4f, %.1f) d=%.4f m\n", x, y, z, d);
end

// Recover the azimuth from both signs, except on the z-axis.
points = [-1 1 -2; -1 -1 2; 0 0 1.5];
for i = 1:3
    x = points(i,1);
    y = points(i,2);
    z = points(i,3);
    r = sqrt(x^2 + y^2);
    if r == 0 then
        mprintf("r=0 theta=undefined z=%.1f\n", z);
    else
        angle = atan(y,x) / rad;
        mprintf("r=%.4f theta=%.1f deg z=%.1f\n", r, angle, z);
    end
end

// Rotate for one second at fixed radius and height.
omega = 30 * rad;
delta = omega * 1;
for r = [2 4]
    speed = r * omega;
    vx = -speed * sin(theta);
    vy = speed * cos(theta);
    arc = r * delta;
    chord = 2 * r * sin(delta / 2);
    mprintf("r=%d v=(%.4f, %.4f, 0) m/s\n", r, vx, vy);
    mprintf("  speed=%.4f m/s\n", speed);
    mprintf("  arc=%.4f m chord=%.4f m\n", arc, chord);
end
