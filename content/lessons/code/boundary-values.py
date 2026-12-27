import numpy as np

c = -1.0
x = np.array([0, np.pi / 4, np.pi / 2])
y = np.cos(2 * x) + c * np.sin(2 * x)
print(f"y(0) = {y[0]:.3f}, y(pi/4) = {y[1]:.3f}, y(pi/2) = {y[2]:.3f}")
print(f"initial slope = {2 * c:.3f}")
for t in [0, 1, 2]:
    print(f"t = {t}, center = {np.exp(-t) * np.sin(np.pi / 2):.6f}")
