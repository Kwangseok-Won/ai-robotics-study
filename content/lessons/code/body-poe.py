import numpy as np


def turn(q, angle):
    # Rotate about (q, 0). The translation is (I - R) @ [q, 0].
    c, s = np.cos(angle), np.sin(angle)
    return np.array([[c, -s, q * (1 - c)], [s, c, -q * s], [0, 0, 1]])


home = np.eye(3)
home[0, 2] = 2.2
axes = np.array([0, 1, 1.8])
cases = [(0, 0, 0), (0, 90, 0), (90, -90, 0), (30, 45, -60)]
print("angles (deg)     space (m)       body (m)        wrong (m)")
for angles in cases:
    space = np.eye(3)
    body = home.copy()
    for q, angle in zip(axes, np.deg2rad(angles)):
        space = space @ turn(q, angle)
        body = body @ turn(q - 2.2, angle)
    wrong = home @ space
    space = space @ home
    assert np.allclose(space, body)
    label = "%3d %3d %3d" % angles
    tips = [pose[:2, 2] for pose in (space, body, wrong)]
    print(label, *[f"{x:7.4f} {y:7.4f}" for x, y in tips])
