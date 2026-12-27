import numpy as np

target = np.array([90.0, 120.0])
camera = np.array([120.0, 10.0])
turn = np.array([[0, -1], [1, 0]])
print("Calibrated example:", turn @ camera + [100.0, 0.0])

x, y = target
radius = np.hypot(x, y)
if radius == 0:
    print("No unique bearing")
else:
    print("Radius = %.3f mm" % radius)
    print("atan2 = %.3f deg" % np.rad2deg(np.arctan2(y, x)))
    # The point on the horizontal circle should face the target.
    w = 0.0
    for step in range(10):
        along = x * np.cos(w) + y * np.sin(w)
        left = -x * np.sin(w) + y * np.cos(w)
        if along <= 1e-9 * radius:
            print("Choose a closer initial angle")
            break
        if abs(left) < 1e-8 * radius:
            print("Newton = %.3f deg" % np.rad2deg(w))
            break
        w += left / along
        print("Step %d = %.3f deg" % (step + 1, np.rad2deg(w)))
    else:
        print("Iteration limit reached")
