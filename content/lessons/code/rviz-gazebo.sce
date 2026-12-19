// Change only the TF offset and compare the wall points in metres.
tf_x_m = 0.25;  // Try 0.0 without moving the physical laser
base = [1.0; 1.0; 0.0];
mount_tf = [tf_x_m; 0.0; 0.40];
laser_x_m = base(1) + 0.25;
wall_x_m = 4.0;

mprintf("deg   range       x       y       z\n");
for deg = [-30, -15, 0, 15, 30]
    theta = deg * %pi / 180;
    direction = [cos(theta); sin(theta); 0.0];
    distance = (wall_x_m - laser_x_m) / direction(1);
    point = distance * direction;
    wall_y = base(2) + point(2);
    if distance >= 0.1 & distance <= 6 & wall_y >= -3 & wall_y <= 5 then
        // The laser, base_link and world axes are parallel.
        hit = base + mount_tf + point;
        mprintf("%3d %7.4f %7.4f %7.4f %7.4f\n", ...
                deg, distance, hit(1), hit(2), hit(3));
    end
end
