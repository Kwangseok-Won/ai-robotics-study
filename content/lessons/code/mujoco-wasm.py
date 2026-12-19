# Change the joint speed to see how damping affects actuator torque.
from math import radians

target_deg = 30.0
current_deg = 0.0
speed_rad_s = 0.0
kp = 64.0
kv = 16.0

error_rad = radians(target_deg - current_deg)
position_torque = kp * error_rad
torque = position_torque - kv * speed_rad_s

print(f"Angle error = {error_rad:.4f} rad")
print(f"Position term = {position_torque:.2f} N m")
print(f"Actuator torque = {torque:.2f} N m")
