# Bend one joint and track the direction of each link.
from math import cos, radians, sin

joints_deg = [30, 45, -60]
lengths_m = [1.0, 0.8, 0.4]

x, y = 0, 0
heading_deg = 0
for joint, length in zip(joints_deg, lengths_m):
    # Each joint turns relative to the previous link.
    heading_deg += joint
    x += length * cos(radians(heading_deg))
    y += length * sin(radians(heading_deg))
    print(f"Link direction = {heading_deg:g} deg")

print(f"End-effector = ({x:.4f}, {y:.4f}) m")
print(f"Final direction = {heading_deg:g} deg")
