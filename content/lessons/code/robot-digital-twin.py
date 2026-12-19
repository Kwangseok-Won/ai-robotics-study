# Change t to compare the robot's local and Earth-fixed positions.
from math import cos, pi, radians, sin, sqrt

import numpy as np

t = 10  # Seconds since the robot started facing east
if not 0 <= t <= 40:
    raise ValueError("Use a time from 0 to 40 seconds.")

yaw = 2 * pi * t / 40
east = 0 if t == 40 else 20 * sin(yaw)
north = 20 * (1 - cos(yaw))

# WGS84 origin at zero ellipsoidal height.
lon, lat = radians(127), radians(37)
f = 1 / 298.257223563
e2 = f * (2 - f)
radius = 6378137 / sqrt(1 - e2 * sin(lat) ** 2)
x0 = radius * cos(lat) * cos(lon)
y0 = radius * cos(lat) * sin(lon)
z0 = radius * (1 - e2) * sin(lat)

# Scale the two local unit vectors and add the ECEF origin.
origin = np.array([x0, y0, z0])
e = np.array([-sin(lon), cos(lon), 0])
n = np.array([-sin(lat) * cos(lon), -sin(lat) * sin(lon), cos(lat)])
x, y, z = origin + east * e + north * n
print(f"t = {t:.2f} s, yaw = {yaw * 180 / pi:.2f} deg")
print(f"East = {east:.4f} m, North = {north:.4f} m")
print(f"ECEF = ({x:.4f}, {y:.4f}, {z:.4f}) m")
