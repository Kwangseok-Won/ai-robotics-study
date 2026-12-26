import numpy as np

steps = 1
rate = 3 / 8
x = np.array([-2.0, 0.0, 2.0])
y = np.array([2.0, 0.0, 2.0])
line = np.column_stack((x, np.ones_like(x)))
hidden = np.column_stack((np.maximum(-x, 0), np.maximum(x, 0)))

for name, features in [("Line", line), ("ReLU", hidden)]:
    weights = np.zeros(2)
    for _ in range(steps):
        errors = features @ weights - y
        gradient = 2 * features.T @ errors / len(y)
        weights -= rate * gradient
    loss = np.mean((features @ weights - y) ** 2)
    print(f"{name} weights: {weights[0]:.4f} {weights[1]:.4f}")
    print(f"{name} loss: {loss:.4f}")
