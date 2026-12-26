// Rectified stereo. Both image points lie on row cy = 240 px.
fx = 400; cx = 320; baseline = 0.12;  // px, px, m
u_left = 360;
u_right = [336, 348, 354];

// Both robot poses have a 90 degree counterclockwise turn.
map_from_base = [0 -1 3; 1 0 2; 0 0 1];
odom_from_base = [0 -1 2; 1 0 1; 0 0 1];
map_from_odom = map_from_base / odom_from_base;
mprintf("map <- odom shift = (%.1f, %.1f) m\n", ..
    map_from_odom(1,3), map_from_odom(2,3));

mprintf(" uR  d    Z    X  Z(d+1)  map_x map_y\n");
for right = u_right
    d = u_left - right;
    if d <= 0 then
        error("Disparity must be positive.");
    end
    z = fx * baseline / d;
    x = (u_left - cx) * z / fx;
    z_plus = fx * baseline / (d + 1);
    // Camera right is robot right. The base y axis points left.
    point_base = [z; -x; 1];
    p = map_from_odom * odom_from_base * point_base;
    mprintf("%3d %2d %4.2f %4.2f %6.3f %6.2f %5.2f\n", ..
        right, d, z, x, z_plus, p(1), p(2));
end
