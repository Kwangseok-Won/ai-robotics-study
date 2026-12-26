import numpy as np

a = 0.5
b = 1.0
time = 0.5
jac = np.array([[a, -b], [b, a]])
angle = b * time
point = np.exp(a * time) * np.array([np.cos(angle), np.sin(angle)])
print(f"Robot: {point[0]:.5f} {point[1]:.5f}")
print(f"Area: {2 * np.exp(2 * a * time):.5f}")
print(f"Divergence: {np.trace(jac):.2f}")
print(f"Curl z: {jac[1, 0] - jac[0, 1]:.2f}")

scale = 2.0
basis = np.diag([scale, 1.0])
move = np.linalg.solve(basis, [2.0, 1.0])
row = np.array([3.0, -2.0]) @ basis
errors = np.array([[1, -1, 1, -1], [1, -1, 0, 0]])
samples = np.linalg.solve(basis, errors)
cov = np.cov(samples, bias=True)
print(f"Steps: {move[0]:.2f} {move[1]:.2f}")
print(f"Temperature change: {row @ move:.2f}")
print(f"Covariance: {cov[0, 1]:.3f}")
print(f"Temperature variance: {row @ cov @ row.T:.2f}")
