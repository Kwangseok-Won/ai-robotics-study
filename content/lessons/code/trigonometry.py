import numpy as np

degrees = 30.0
r = 2.0
theta = np.deg2rad(degrees)
x = r * np.cos(theta)
y = r * np.sin(theta)
print("Tip = %.3f %.3f" % (x, y))
print("Arc = %.3f m" % (r * theta))
if r > 0:
    print("asin = %.1f deg" % np.rad2deg(np.arcsin(y / r)))
    print("atan2 = %.1f deg" % np.rad2deg(np.arctan2(y, x)))
else:
    print("No direction from the origin")
