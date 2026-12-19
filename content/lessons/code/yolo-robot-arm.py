# Change the assumed height of the apple centre above the table.
import numpy as np

height = 0.04  # Metres
camera_height = 0.60  # Metres
tilt = np.deg2rad(50)  # Down from horizontal
x1, y1, x2, y2 = 147.45, 298.77, 217.87, 373.27  # Apple box in pixels
u, v = (x1 + x2) / 2, (y1 + y2) / 2

# Undo the camera intrinsics and rotate the ray into the table frame.
xc, yc = (u - 320) / 500, (v - 240) / 500
c, s = np.cos(tilt), np.sin(tilt)
rotation = np.array([[0, -s, c], [-1, 0, 0], [0, -c, -s]])
dx, dy, dz = rotation @ np.array([xc, yc, 1])
if abs(dz) < 1e-12:
    raise ValueError("The ray is parallel to the table.")
depth = (height - camera_height) / dz
if depth <= 0:
    raise ValueError("The intersection must be in front of the camera.")

x, y = depth * dx, depth * dy
target = np.array([0.32, 0.17, 0.04])
error = np.linalg.norm(np.array([x, y, height]) - target)
print(f"Box centre = ({u:.2f}, {v:.2f}) px")
print(f"Point = ({x:.4f}, {y:.4f}, {height:.4f}) m")
print(f"Error = {1000 * error:.1f} mm")
