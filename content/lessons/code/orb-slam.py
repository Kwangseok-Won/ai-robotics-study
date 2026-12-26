# Rectified stereo. Both image points lie on row cy = 240 px.
import numpy as np

fx, cx, baseline = 400, 320, 0.12  # px, px, m
u_left = 360
u_right = [336, 348, 354]

# Both robot poses have a 90 degree counterclockwise turn.
map_from_base = np.array([[0, -1, 3], [1, 0, 2], [0, 0, 1]])
odom_from_base = np.array([[0, -1, 2], [1, 0, 1], [0, 0, 1]])
map_from_odom = map_from_base @ np.linalg.inv(odom_from_base)
tx, ty = map_from_odom[:2, 2]
print(f"map <- odom shift = ({tx:.1f}, {ty:.1f}) m")

print(" uR  d    Z    X  Z(d+1)  map_x map_y")
for right in u_right:
    d = u_left - right
    if d <= 0:
        raise ValueError("Disparity must be positive.")
    z = fx * baseline / d
    x = (u_left - cx) * z / fx
    z_plus = fx * baseline / (d + 1)
    # Camera right is robot right. The base y axis points left.
    point_base = np.array([z, -x, 1])
    mx, my, _ = map_from_odom @ odom_from_base @ point_base
    print(f"{right:3d} {d:2d} {z:4.2f} {x:4.2f} {z_plus:6.3f} {mx:6.2f} {my:5.2f}")
