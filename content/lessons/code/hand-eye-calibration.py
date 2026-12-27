import numpy as np


def pose(rotation, translation):
    return np.vstack((np.column_stack((rotation, translation)), [0, 0, 0, 1]))


# A and B are measured motions. Only the first one comes from Exercise 3.25.
I = np.eye(3)
Ry = np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]])
Rz = np.array([[0, -1, 0], [1, 0, 0], [0, 0, 1]])
A1 = pose(Ry, [0, 1, 0])
A2 = pose(Rz, [0, 0, 0])
X = pose(I, [1, 0, 0])
B1 = np.linalg.inv(X) @ A1 @ X
B2 = pose(Rz, [-1, 1, 0])
print("B1 offset = %g %g %g" % tuple(B1[:3, 3]))

# Check a candidate, then recover the translation with R_X fixed at I.
candidate = pose(I, [1, 1, 0])
for A, B in [(A1, B1), (A2, B2)]:
    print("Gap = %.4f" % np.linalg.norm(A @ candidate - candidate @ B))
C = np.vstack((Ry - I, Rz - I))
rhs = np.r_[B1[:3, 3] - A1[:3, 3], B2[:3, 3] - A2[:3, 3]]
p, _, rank, _ = np.linalg.lstsq(C, rhs, rcond=None)
print("Ranks = %d %d" % (np.linalg.matrix_rank(Ry - I), rank))
print("Fit = %.4f %.4f %.4f" % tuple(np.where(abs(p) < 1e-10, 0, p)))
