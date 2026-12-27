import numpy as np

c = 2
d = 1
A = np.array([[2, 1], [3, 4], [1, 2]])
B = np.column_stack((A, A[:, 0] + A[:, 1]))
p = A @ np.array([c, d])
q = B @ np.array([c - 1, d - 1, 1])
r = np.linalg.matrix_rank(B)
print("Point = %d %d %d" % tuple(p))
print("Rank =", r)
print("Nullity =", B.shape[1] - r)
print("Drift = %d %d %d" % tuple(q - p))
