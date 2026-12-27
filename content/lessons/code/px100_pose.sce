// PX100 (Interbotix). Each row gives waist, shoulder, elbow, wrist in degrees.
poses = [0 0   0  0;
         0 0 -90 90;
        90 0 -90 90;
        30 0   0  0];
omega = 1;  // Only the waist turns, in rad/s.
for k = 1:size(poses, 1)
    q = poses(k, :) * %pi / 180;
    yaw = q(1);
    a = q(2);
    b = a + q(3);
    c = b + q(4);

    // Side view in mm. At zero the upper arm goes 35 out and 100 up.
    r = 35*cos(a) + 100*sin(a) + 100*cos(b) + 113.575*cos(c);
    z = 93.1 - 35*sin(a) + 100*cos(a) - 100*sin(b) - 113.575*sin(c);
    x = r*cos(yaw);
    y = r*sin(yaw);
    tip = [x, y, z];
    tool_x = [cos(yaw)*cos(c), sin(yaw)*cos(c), -sin(c)];
    velocity = omega * [-y, x, 0];

    // Compare with the change in position over 2*h seconds.
    h = 1e-5;
    angles = yaw + omega * [-h, h];
    xy = r * [cos(angles); sin(angles)];
    estimate = (xy(:, 2) - xy(:, 1)) / (2*h);
    if norm(estimate - velocity(1:2)') > 1e-6 then
        error("Velocity check failed");
    end

    // Hide round-off near zero only in the printed values.
    data = [tip; tool_x; velocity];
    data(abs(data) < 1e-10) = 0;
    mprintf("q (deg) = %g %g %g %g\n", poses(k, :));
    mprintf("  tip (mm) = %.4f %.4f %.4f\n", data(1, :));
    mprintf("  tool x = %.6f %.6f %.6f\n", data(2, :));
    mprintf("  v (mm/s) = %.4f %.4f %.4f\n", data(3, :));
end
