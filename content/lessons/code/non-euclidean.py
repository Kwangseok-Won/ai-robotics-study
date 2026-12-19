# Compare two routes to the same point on a unit circle.
import numpy as np

start_deg = 170
target_deg = -170
progress = 0.5  # 0 at the start, 1 at the finish

# Wrap both turns to less than one revolution.
ccw = (target_deg - start_deg) % 360
cw = -((start_deg - target_deg) % 360)
turns = np.array([ccw, cw])
angles = np.deg2rad(start_deg + progress * turns)
tips = np.column_stack((np.cos(angles), np.sin(angles)))
for direction, turn, (x, y) in zip(["CCW", "CW"], turns, tips):
    print(f"{direction} {turn:+g} deg")
    print(f"  Tip = ({x:.4f}, {y:.4f}) m")
