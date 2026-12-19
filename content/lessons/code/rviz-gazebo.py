# Change only the TF offset and compare the wall points in metres.
import numpy as np

tf_x_m = 0.25  # Try 0.0 without moving the physical laser
base = np.array([1.0, 1.0, 0.0])
mount_tf = np.array([tf_x_m, 0.0, 0.40])
laser_x_m = base[0] + 0.25
wall_x_m = 4.0

print("deg   range       x       y       z")
for deg in [-30, -15, 0, 15, 30]:
    theta = np.deg2rad(deg)
    direction = np.array([np.cos(theta), np.sin(theta), 0.0])
    distance = (wall_x_m - laser_x_m) / direction[0]
    point = distance * direction
    if 0.1 <= distance <= 6 and -3 <= base[1] + point[1] <= 5:
        # The laser, base_link and world axes are parallel.
        x, y, z = base + mount_tf + point
        print(f"{deg:3d} {distance:7.4f} {x:7.4f} {y:7.4f} {z:7.4f}")
