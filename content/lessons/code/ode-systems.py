import numpy as np

v0 = 1.0
force = 0.0
center = force / 8
offset = 0.5 - center

print("t, x, v, a")
for t in [0, 0.5, 1, 2]:
    c, s = np.cos(2 * t), np.sin(2 * t)
    x = center + offset * c + (v0 / 2) * s
    v = -2 * offset * s + v0 * c
    a = force / 2 - 4 * x
    print(f"{t:.1f}, {x:.6f}, {v:.6f}, {a:.6f}")
