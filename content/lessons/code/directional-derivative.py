import numpy as np


def temperature(point):
    x, y = point
    return 20 + x**2 + 2 * y**2


p = np.array([1.0, 1.0])
d = np.array([3.0, 4.0])
gradient = np.array([2 * p[0], 4 * p[1]])
distance = np.linalg.norm(d)
velocity = d / 1.0  # Cover d in one second at constant velocity.
print(f"T(P) = {temperature(p):.2f} C")
print(f"distance = {distance:.4f} m")
print(f"initial rate = {gradient @ velocity:.4f} C/s")

if distance == 0:
    print("Zero displacement: no unit direction.")
else:
    u = d / distance
    print(f"u = ({u[0]:.4f}, {u[1]:.4f})")
    print(f"slope = {gradient @ u:.4f} C/m")
    print("h forward central")
    for h in [1.0, 0.5, 0.1, 0.01]:
        ahead = temperature(p + h * u)
        behind = temperature(p - h * u)
        forward = (ahead - temperature(p)) / h
        central = (ahead - behind) / (2 * h)
        print(f"{h:.2f} {forward:.4f} {central:.4f}")
