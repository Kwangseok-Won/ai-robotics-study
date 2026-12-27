import numpy as np


def joint(x, degrees):
    t = np.deg2rad(degrees)
    c, s = np.cos(t), np.sin(t)
    return np.array([[c, -s, x], [s, c, 0], [0, 0, 1]])


# Base coordinates in metres. The camera branches off the upper link.
print(" a   b     elbow (m)         tip (m)       camera (m)")
cases = [(0, 0), (0, 90), (90, -90), (30, 60)]
for a, b in cases:
    upper = joint(0, a)
    forearm = upper @ joint(1, b)
    elbow = forearm @ [0, 0, 1]
    tip = forearm @ [0.8, 0, 1]
    camera = upper @ [0.5, 0.2, 1]
    points = [elbow, tip, camera]
    print(f"{a:2d} {b:3d}", *[f"{x:7.4f} {y:7.4f}" for x, y, _ in points])
