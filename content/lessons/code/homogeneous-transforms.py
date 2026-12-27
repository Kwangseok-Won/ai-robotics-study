import numpy as np


def pose(rotation, offset):
    top = np.column_stack((rotation, offset))
    return np.vstack((top, [0, 0, 0, 1]))


# Distances in cm. S is the world, B the wrist, E the tool.
r_sb = np.array([[0, -1, 0], [1, 0, 0], [0, 0, 1]])
p_sb = np.array([3, 1, 0])
t_sb = pose(r_sb, p_sb)
q_b = np.array([2, 0, 0])
print("Point P in S =", *(t_sb @ np.r_[q_b, 1]))
print("Displacement in S =", *(t_sb @ np.r_[q_b, 0]))
print("Move then turn =", *(r_sb @ (q_b + p_sb)), 1)

# Track a second marker Q from E through B to S.
r_be = np.array([[0, 1, 0], [-1, 0, 0], [0, 0, 1]])
t_be = pose(r_be, [2, 0, 0])
t_se = t_sb @ t_be
print("T_se =")
for row in t_se:
    print(*row)
q_e = np.array([1, 0, 0, 1])
q_s = t_se @ q_e
print("Q in B =", *(t_be @ q_e))
print("Q via B =", *(t_sb @ (t_be @ q_e)))
print("Q in S =", *q_s)

r_se = t_se[:3, :3]
p_se = t_se[:3, 3]
t_es = pose(r_se.T, -r_se.T @ p_se)
print("Q back in E =", *(t_es @ q_s))

# Independent 3D example in the book's length units.
t_sb = np.array([[0, 0, 1, 0], [0, -1, 0, -2],
                 [1, 0, 0, 0], [0, 0, 0, 1]])
t_sc = np.array([[-1, 0, 0, -1], [0, 0, 1, 1],
                 [0, 1, 0, 0], [0, 0, 0, 1]])
t_bc = np.linalg.inv(t_sb) @ t_sc
print("3D T_bc =")
for row in t_bc:
    print("%g %g %g %g" % tuple(row))
v_b = np.array([0, 0, 1.5, 1])
print("3D v in S = %g %g %g %g" % tuple(t_sb @ v_b))

# Figure 3.15: compare the origins in the last columns.
d = np.array([[0, -1, 0, 0], [1, 0, 0, 2],
              [0, 0, 1, 0], [0, 0, 0, 1]])
print("Origin of D T_sb =", *(d @ t_sb)[:, 3])
print("Origin of T_sb D =", *(t_sb @ d)[:, 3])

# Jia, Example 2: move the pivot to the origin, rotate and move it back.
degrees = 45
angle = np.deg2rad(degrees)
c, s = np.cos(angle), np.sin(angle)
spin = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
shift = np.array([[1, 0, 2], [0, 1, 1], [0, 0, 1]])
p4 = shift @ spin @ np.linalg.inv(shift) @ [1, 2, 1]
print("Rotated p4 = %.4f %.4f %g" % tuple(p4))
