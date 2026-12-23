# Where does the horizon land on the picture of a camera that looks down?
import numpy as np

pitch = np.radians(26.5)  # Try 0
f = 543.5  # Pixels, as in the photo from Mars

print("beside       pinhole   r = f theta")
for degrees in [0, 20, 40, 60]:
    beside = np.radians(degrees)
    # Direction to the horizon: x to the right, y up, z ahead of the camera
    x = np.sin(beside)
    y = np.cos(beside) * np.sin(pitch)
    z = np.cos(beside) * np.cos(pitch)
    across = max(np.hypot(x, y), 1e-12)
    theta = np.arctan2(across, z)
    row = f"{degrees:4} deg"
    for r in [f * np.tan(theta), f * theta]:
        right, up = r * x / across, r * y / across
        row += f"  ({right:4.0f}, {up:4.0f})"
    print(row)

# An obstacle appears 400 pixels to the right of the middle.
right = 400
print(f"r = f theta: {np.degrees(right / f):.1f} deg to the right")
print(f"pinhole:     {np.degrees(np.arctan(right / f)):.1f} deg to the right")
