import numpy as np

mass_kg = 2.0
radius_m = 0.04
efficiency = 0.80
ratio = np.array([40, 80, 120]) / 20
torque = mass_kg * 9.81 * radius_m
capacity = 0.30 * efficiency * ratio
speed = radius_m * 12 / ratio
meets = (capacity >= torque) & (speed >= 1.20 / 12)
print(f"Load torque (Nm): {torque:.4f}")
print("Limit (Nm): %.2f %.2f %.2f" % tuple(capacity))
print("Speed at 12 rad/s (m/s): %.2f %.2f %.2f" % tuple(speed))
print("Pass: %d %d %d" % tuple(meets))
