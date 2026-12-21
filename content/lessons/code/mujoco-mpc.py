import numpy as np

r = 0.1
dt = 0.2
goal = 0.25
labels = ["0", "A", "B", "C"]
forces = np.array([
    [0, 0, 0,  0,  0],
    [1, 1, 0, -1, -1],
    [1, 0, 0,  0,  0],
    [1, 1, 1,  1,  1],
], dtype=float)

# One row per plan. Each column advances time by dt.
velocity = np.cumsum(dt * forces, axis=1)
position = np.cumsum(dt * velocity, axis=1)
stage = 5 * (position - goal)**2 + 0.1 * velocity**2 + r * forces**2
cost = stage.sum(axis=1)
for i, label in enumerate(labels):
    print(f"{label}  x = {position[i, -1]:.2f} m  J = {cost[i]:.4f}")
print("Best plan =", labels[np.argmin(cost)])
