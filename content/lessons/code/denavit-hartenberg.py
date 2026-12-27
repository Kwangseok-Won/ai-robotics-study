# Modern Robotics Appendix C: link lengths in cm, angles in degrees.
import numpy as np


def dh(alpha, a, d, phi):
    ca, cp = np.cos(np.deg2rad([alpha, phi]))
    sa, sp = np.sin(np.deg2rad([alpha, phi]))
    return np.array([
        [cp, -sp, 0, a],
        [ca * sp, ca * cp, -sa, -d * sa],
        [sa * sp, sa * cp, ca, d * ca],
        [0, 0, 0, 1],
    ])


phi_deg = 90
row = dh(90, 2, 1, phi_deg)
marker = np.array([1, 0, 0, 1])
chain = dh(0, 0, 0, 90) @ dh(0, 2, 0, -90)
for label, point in [
    ("Origin", row[:, 3]),
    ("Marker", row @ marker),
    ("Tip", chain @ marker),
]:
    print("%s = %.4f %.4f %.4f" % (label, *point[:3]))
