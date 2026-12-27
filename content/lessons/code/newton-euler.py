import numpy as np

degrees = 0
angle = np.deg2rad(degrees)
direction = np.array([np.cos(angle), np.sin(angle)])
a2 = np.array([0.0, 1.0]) + 1.5 * np.array([-direction[1], direction[0]])
force = 3 * a2
t2 = 0.25 * 3 + 0.5 * (direction[0] * force[1] - direction[1] * force[0])
t1 = 0.25 + 0.75 + t2 + force[1]
c = direction[0]
M = np.array([[5 + 3*c, 1 + 1.5*c], [1 + 1.5*c, 1]])
print("Torques = %.2f %.2f Nm" % (t1, t2))
print("Accelerations = %.2f %.2f rad/s^2" % tuple(np.linalg.solve(M, [t1, t2])))
