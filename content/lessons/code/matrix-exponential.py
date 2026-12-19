# Reverse the rotation in Example 3.12 and compare the first column.
import numpy as np

angle_deg = 30
axis_tilt_deg = 30  # From +y towards +z

theta = np.deg2rad(angle_deg)
tilt = np.deg2rad(axis_tilt_deg)
axis = np.array([0, np.cos(tilt), np.sin(tilt)])
e_x = np.array([1, 0, 0])

# In Rodrigues' formula the component parallel to the axis is zero.
x, y, z = np.cos(theta) * e_x + np.sin(theta) * np.cross(axis, e_x)
print(f"First column = ({x:.4f}, {y:.4f}, {z:.4f})")
