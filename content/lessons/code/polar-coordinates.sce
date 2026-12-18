// Convert signed polar pairs, then rotate and translate the points.
rad = %pi / 180;
yaw = 30 * rad;
R = [cos(yaw), -sin(yaw); sin(yaw), cos(yaw)];
pairs = [2 60; 2 -300; -2 240; 0 90];
for i = 1:4
    r = pairs(i,1);
    a = pairs(i,2) * rad;
    p = r * [cos(a); sin(a)];
    if r == 0 then
        p = [0; 0];
    end
    q = [1; -1] + R * p;
    mprintf("r=%d theta=%d deg\n", r, pairs(i,2));
    mprintf("  sensor (%.4f, %.4f)\n", p(1), p(2));
    mprintf("  world  (%.4f, %.4f)\n", q(1), q(2));
end

// Use both signs to recover the bearing. Skip the pole.
xy = [-1 1; -1 -1; -3 5; 0 0];
for i = 1:4
    x = xy(i,1);
    y = xy(i,2);
    d = sqrt(x*x + y*y);
    if d == 0 then
        mprintf("0 m: no bearing\n");
    else
        mprintf("%.4f m at %.4f deg\n", d, atan(y,x) / rad);
    end
end

// Only forward intersections within 6 m count.
for angle = [0 30 60 65 90 120]
    if abs(angle) <= 60 then
        distance = 3 / cos(angle * rad);
        mprintf("%d deg: %.4f m\n", angle, distance);
    else
        mprintf("%d deg: no hit\n", angle);
    end
end
