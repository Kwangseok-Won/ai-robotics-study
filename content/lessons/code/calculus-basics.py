import numpy as np

steps = 4
h = 2 / steps
t = np.linspace(0, 2, steps + 1)
x = (t - 1) ** 2
v = 2 * (t - 1)
print(f"First mean = {(x[1] - x[0]) / h:.2f} m/s")
print(f"Initial v = {v[0]:.2f} m/s")
areas = (v[:-1] + v[1:]) * h / 2
print(f"Displacement = {areas.sum():.2f} m")
print(f"Distance = {np.abs(x[1:] - x[:-1]).sum():.2f} m")

position, speed = 1.0, -2.0
for k in range(steps):
    position += speed * h
    speed += 2 * h
print(f"Euler x(2) = {position:.2f} m")

# Compare fixed and moving targets at t = 0.5 s.
time = 0.5
for target_speed in [0, 1]:
    error = (time - 1) ** 2 - target_speed * time
    gradient = np.array([error, -error])
    rates = np.array([2 * (time - 1), target_speed])
    print(f"Target {target_speed} m/s, dL/dt = {gradient @ rates:.2f} m^2/s")
