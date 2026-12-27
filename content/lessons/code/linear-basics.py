import numpy as np

degrees = 30.0
a = np.deg2rad(degrees)
c, s = np.cos(a), np.sin(a)
A = np.array([[c, s], [c, -s]])
b = A @ np.array([2.0, 1.0]) + np.array([0.1, -0.1])
point = np.linalg.pinv(A) @ b
print("Readings = %.3f %.3f" % tuple(b))
print("Estimate = %.3f %.3f" % tuple(point))
print("Weights = %.3f %.3f" % tuple(np.diag(A.T @ A)))
