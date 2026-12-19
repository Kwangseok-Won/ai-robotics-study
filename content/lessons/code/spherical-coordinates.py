# Tilt the arm while keeping its length and turn rate fixed.
from math import cos, radians, sin

rho_m = 4
theta_deg = 60
phi_deg = 30  # Measured down from the positive z-axis
turn_deg_per_s = 30

if rho_m < 0 or not 0 <= phi_deg <= 180:
    raise ValueError("Use rho >= 0 and a polar angle from 0 to 180 degrees.")

theta = radians(theta_deg)
phi = radians(phi_deg)
radius = 0 if phi_deg == 180 else rho_m * sin(phi)
x = radius * cos(theta)
y = radius * sin(theta)
z = rho_m * cos(phi)
speed = radius * abs(radians(turn_deg_per_s))

print(f"Horizontal radius = {radius:.4f} m")
print(f"P = ({x:.4f}, {y:.4f}, {z:.4f}) m")
print(f"Tip speed = {speed:.4f} m/s")
