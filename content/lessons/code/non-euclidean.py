# Compare two routes to the same point on a unit circle.
from math import cos, radians, sin

start_deg = 170
target_deg = -170
progress = 0.5  # 0 at the start, 1 at the finish

# Wrap both turns to less than one revolution.
ccw = (target_deg - start_deg) % 360
cw = -((start_deg - target_deg) % 360)
for direction, turn in [("CCW", ccw), ("CW", cw)]:
    angle = radians(start_deg + progress * turn)
    x = cos(angle)
    y = sin(angle)
    print(f"{direction} {turn:+g} deg")
    print(f"  Tip = ({x:.4f}, {y:.4f}) m")
