# Change the gap between two circles and test the force on the centerline.
import numpy as np

gap = 0.6
x = 3.1
radius = 0.9
goal_x = 8.1

# Each row points from one obstacle center to the robot.
center_y = radius + gap / 2
centers = np.array([[4.0, center_y], [4.0, -center_y]])
offsets = np.array([x, 0]) - centers
distances = np.linalg.norm(offsets, axis=1)
clearance = distances - radius
if np.any(clearance <= 0):
    raise ValueError("Choose a point outside both obstacles.")

# The vertical forces cancel. Add the two horizontal components.
a = np.maximum(0, 1 / clearance - 1 / 1.5)
push_x = 0.3 * a / clearance**2 * offsets[:, 0] / distances
pull_x = 0.2 * (goal_x - x)
net_x = pull_x + np.sum(push_x)

print(f"Goal force = {pull_x:.3f}")
print(f"Obstacle forces = {np.sum(push_x):.3f}")
print(f"Next x = {x + 0.1 * net_x:.3f}")
