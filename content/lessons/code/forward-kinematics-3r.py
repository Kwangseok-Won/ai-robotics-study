# Bend one joint and track the direction of each link.
import numpy as np

joints_deg = [30, 45, -60]
lengths_m = [1.0, 0.8, 0.4]

# Each joint turns relative to the previous link.
headings_deg = np.cumsum(joints_deg)
angles = np.deg2rad(headings_deg)
x = np.dot(lengths_m, np.cos(angles))
y = np.dot(lengths_m, np.sin(angles))
for heading_deg in headings_deg:
    print(f"Link direction = {heading_deg:g} deg")

print(f"End-effector = ({x:.4f}, {y:.4f}) m")
print(f"Final direction = {headings_deg[-1]:g} deg")
