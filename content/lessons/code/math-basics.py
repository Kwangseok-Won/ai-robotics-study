import numpy as np

degrees = 90.0
a = np.deg2rad(degrees)
front = np.array([np.cos(a), np.sin(a)])
left = np.array([-np.sin(a), np.cos(a)])
rotation = np.column_stack((front, left))
offset = rotation @ np.array([3.0, 4.0])
point = np.array([2.0, 1.0]) + offset
print("Offset (m) = %.2f %.2f" % tuple(offset))
print("Point (m) = %.2f %.2f" % tuple(point))
print(f"Length (m) = {np.linalg.norm(offset):.2f}")
print(f"Forward (m) = {front @ offset:.2f}")
