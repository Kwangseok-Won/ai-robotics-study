# Change the gap between two circles and test the force on the centerline.
from math import hypot

gap = 0.6
x = 3.1
radius = 0.9
goal_x = 8.1

# The two circles exert equal horizontal forces and opposite vertical forces.
dx = x - 4.0
center_y = radius + gap / 2
distance = hypot(dx, center_y)
clearance = distance - radius
if clearance <= 0:
    raise ValueError("Choose a point outside both obstacles.")

a = max(0, 1 / clearance - 1 / 1.5)
push_x = 0.3 * a / clearance**2 * dx / distance
pull_x = 0.2 * (goal_x - x)
net_x = pull_x + 2 * push_x

print(f"Goal force = {pull_x:.3f}")
print(f"Obstacle forces = {2 * push_x:.3f}")
print(f"Next x = {x + 0.1 * net_x:.3f}")
