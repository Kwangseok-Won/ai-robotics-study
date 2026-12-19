# Reverse the rotation in Example 3.12 and compare the first column.
from math import cos, radians, sin

angle_deg = 30
axis_tilt_deg = 30  # From +y towards +z

theta = radians(angle_deg)
tilt = radians(axis_tilt_deg)
axis_y = cos(tilt)
axis_z = sin(tilt)

# Rodrigues' formula for the unit vector along +x.
# The rotation axis lies in the yz-plane, perpendicular to +x.
x = cos(theta)
y = axis_z * sin(theta)
z = -axis_y * sin(theta)
print(f"First column = ({x:.4f}, {y:.4f}, {z:.4f})")
