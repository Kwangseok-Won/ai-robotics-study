# Change the joint speed to see how damping affects actuator torque.
import numpy as np

target_deg = 30.0
current_deg = 0.0
speed_rad_s = 0.0
kp = 64.0
kv = 16.0

error_rad = np.deg2rad(target_deg - current_deg)
# Proportional torque corrects the error. Damping opposes the motion.
terms = np.array([kp, kv]) * np.array([error_rad, -speed_rad_s])
torque = np.sum(terms)

print(f"Angle error = {error_rad:.4f} rad")
print(f"Position term = {terms[0]:.2f} N m")
print(f"Actuator torque = {torque:.2f} N m")
