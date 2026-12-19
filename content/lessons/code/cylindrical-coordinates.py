# Double the horizontal radius and compare the tip speeds.
import numpy as np

radius_m = 2
theta_deg = 60
height_m = 1.5
turn_deg_per_s = 30

if radius_m < 0:
    raise ValueError("The radius must be nonnegative.")

theta = np.deg2rad(theta_deg)
x, y = radius_m * np.array([np.cos(theta), np.sin(theta)])
distance = np.linalg.norm([x, y, height_m])
speed = radius_m * abs(np.deg2rad(turn_deg_per_s))

print(f"P = ({x:.4f}, {y:.4f}, {height_m:.4f}) m")
print(f"Distance from origin = {distance:.4f} m")
print(f"Tip speed = {speed:.4f} m/s")
