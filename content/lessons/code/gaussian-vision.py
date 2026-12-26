import numpy as np

sigma = 1 / np.sqrt(2 * np.log(2))
offsets = np.array([-1.0, 0.0, 1.0])
weights = np.exp(-0.5 * (offsets / sigma) ** 2)
weights /= weights.sum()
kernel = np.outer(weights, weights)
print(f"Stripes: {weights[1]:.5f} {2 * weights[0]:.5f}")
print(f"Dot center: {kernel[1, 1]:.5f}")

x = 1.0
y = 0.0
h = 1.0


def light(u, v):
    return np.exp(-(u * u + v * v) / 2)


p = np.array([x, y])
value = light(x, y)
gradient = -value * p + 0.0
hessian = value * (np.outer(p, p) - np.eye(2))
neighbors = light(x + h, y) + light(x - h, y) + light(x, y + h) + light(x, y - h)
print(f"Gradient: {gradient[0]:.5f} {gradient[1]:.5f}")
print(f"Mixed: {hessian[0, 1]:.5f}")
print(f"Laplacian: {np.trace(hessian):.5f}")
print(f"Five points: {(neighbors - 4 * value) / h**2:.5f}")
