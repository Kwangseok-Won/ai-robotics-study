import numpy as np

# a = 0 deg. Joint rates in rad/s, tip velocity in m/s.
print("  b   major   minor   scale")
angles = [0, 30, 45, 90, 135, 180]
for b in angles:
    angle = np.deg2rad(b)
    x = 0.8 * np.cos(angle)
    y = 0.8 * np.sin(angle)
    jp = np.array([[-y, -y], [1 + x, x]])
    major, minor = np.linalg.svd(jp, compute_uv=False)
    print(f"{b:3d} {major:7.4f} {minor:7.4f} {major * minor:7.4f}")
