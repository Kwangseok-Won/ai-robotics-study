// Change t to compare the robot's local and Earth-fixed positions.
t = 10;  // Seconds since the robot started facing east
if ~(0 <= t & t <= 40) then
    error("Use a time from 0 to 40 seconds.");
end

yaw = 2 * %pi * t / 40;
east = 20 * sin(yaw);
if t == 40 then
    east = 0;
end
north = 20 * (1 - cos(yaw));

// WGS84 origin at zero ellipsoidal height.
lon = 127 * %pi / 180;
lat = 37 * %pi / 180;
f = 1 / 298.257223563;
e2 = f * (2 - f);
radius = 6378137 / sqrt(1 - e2 * sin(lat)^2);
x0 = radius * cos(lat) * cos(lon);
y0 = radius * cos(lat) * sin(lon);
z0 = radius * (1 - e2) * sin(lat);

// Rotate the east and north offsets into ECEF and add the origin.
x = x0 - sin(lon) * east - sin(lat) * cos(lon) * north;
y = y0 + cos(lon) * east - sin(lat) * sin(lon) * north;
z = z0 + cos(lat) * north;
mprintf("t = %.2f s, yaw = %.2f deg\n", t, yaw * 180 / %pi);
mprintf("East = %.4f m, North = %.4f m\n", east, north);
mprintf("ECEF = (%.4f, %.4f, %.4f) m\n", x, y, z);
