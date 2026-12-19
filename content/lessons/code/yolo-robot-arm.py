# Change the assumed height of the apple centre above the table.
from math import cos, dist, radians, sin

height = 0.04  # Metres
camera_height = 0.60  # Metres
tilt = radians(50)  # Down from horizontal
x1, y1, x2, y2 = 147.45, 298.77, 217.87, 373.27  # Apple box in pixels
u, v = (x1 + x2) / 2, (y1 + y2) / 2

# Undo the camera intrinsics and rotate the ray into the table frame.
xc, yc = (u - 320) / 500, (v - 240) / 500
dx = cos(tilt) - yc * sin(tilt)
dy = -xc
dz = -sin(tilt) - yc * cos(tilt)
depth = (height - camera_height) / dz
if depth <= 0:
    raise ValueError("The intersection must be in front of the camera.")

x, y = depth * dx, depth * dy
error = dist((x, y, height), (0.32, 0.17, 0.04))
print(f"Box centre = ({u:.2f}, {v:.2f}) px")
print(f"Point = ({x:.4f}, {y:.4f}, {height:.4f}) m")
print(f"Error = {1000 * error:.1f} mm")
