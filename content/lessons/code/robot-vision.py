# Move the point forward and compare it with a point on the original ray.
import numpy as np

depth = 2.0  # Metres along the optical axis
focal_length = 500.0  # Pixels
cx, cy = 320, 240  # Principal point in pixels
if depth <= 0:
    raise ValueError("The point must be in front of the camera.")

intrinsics = np.array([[focal_length, 0, cx], [0, focal_length, cy], [0, 0, 1]])


def project(x, y, z):
    image = intrinsics @ np.array([x, y, z])
    return image[:2] / image[2]


x0, y0, z0 = -0.25, 0.30, 2.0  # Initial camera coordinates in metres
u, v = project(x0, y0, depth)
print(f"Forward only: ({u:.2f}, {v:.2f}) px")
scale = depth / z0
u, v = project(x0 * scale, y0 * scale, depth)
print(f"Same ray:     ({u:.2f}, {v:.2f}) px")
