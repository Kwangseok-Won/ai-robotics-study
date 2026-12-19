% Convert a cylindrical point, keeping the azimuth.
rad = pi / 180;
r = 2;
theta = 60 * rad;
z = 1.5;
rho = sqrt(r^2 + z^2);
phi = atan2(r,z);
printf("rho=%.4f theta=%.1f deg phi=%.4f deg\n", rho, theta / rad, phi / rad);

% Turn at 30 degrees per second at two different tilts.
rho = 4;
dtheta = 30 * rad;
for tilt = [30 90]
    phi = tilt * rad;
    r = rho * sin(phi);
    x = r * cos(theta);
    y = r * sin(theta);
    z = rho * cos(phi);
    printf("phi=%d deg r=%.4f\n", tilt, r);
    printf("  P=(%.4f, %.4f, %.4f)\n", x, y, z);
    printf("  speed=%.4f m/s\n", r * dtheta);
end

% Recover angles only where the point determines them.
points = [-2 0 -2; -1 1 -sqrt(2); 1 1 1; 0 0 4; 0 0 -3; 0 0 0];
for i = 1:6
    x = points(i,1);
    y = points(i,2);
    z = points(i,3);
    r = sqrt(x^2 + y^2);
    rho = sqrt(r^2 + z^2);
    printf("rho=%.4f ", rho);
    if rho == 0
        printf("both angles undefined\n");
    elseif r == 0
        printf("theta=undefined phi=%.1f deg\n", atan2(r,z) / rad);
    else
        theta = atan2(y,x);
        phi = atan2(r,z);
        printf("theta=%.1f deg phi=%.4f deg\n", theta / rad, phi / rad);
    end
end
