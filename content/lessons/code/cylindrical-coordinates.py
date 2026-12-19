# Double the horizontal radius and compare the tip speeds.
from math import cos, hypot, radians, sin

radius_m = 2
theta_deg = 60
height_m = 1.5
turn_deg_per_s = 30

if radius_m < 0:
    raise ValueError("The radius must be nonnegative.")

theta = radians(theta_deg)
x = radius_m * cos(theta)
y = radius_m * sin(theta)
distance = hypot(radius_m, height_m)
speed = radius_m * abs(radians(turn_deg_per_s))

print(f"P = ({x:.4f}, {y:.4f}, {height_m:.4f}) m")
print(f"Distance from origin = {distance:.4f} m")
print(f"Tip speed = {speed:.4f} m/s")
