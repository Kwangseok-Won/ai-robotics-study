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

# One backward pass at x = 2. Both ReLU inputs are positive.
u, v, w = 0.5, 1.0, 1.0
r1 = max(0, u * 2)
r2 = max(0, v * r1)
g = 2 * (w * r2 - 2)
grad = g * np.array([w * v * 2, w * r1, r2])
u, v, w = np.array([u, v, w]) - grad / 16
new_output = w * max(0, v * max(0, u * 2))
print("Grad: %.1f %.1f %.1f" % tuple(grad))
print(f"Updated output: {new_output:.4f}")
