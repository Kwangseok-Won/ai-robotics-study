import numpy as np

rate = 2.0
R = np.diag([-1, 1, -1])
p = np.array([4.0, 0.4, 0.0])
px = np.array([[0, -p[2], p[1]], [p[2], 0, -p[0]], [-p[1], p[0], 0]])
A = np.block([[R, np.zeros((3, 3))], [px @ R, R]])
wb = np.array([0.0, 0.0, -rate])
Vb = np.r_[wb, np.cross([2, -1.4, 0], wb)]
Vs = A @ Vb
Fb = np.array([0, 0, 0, 0, 1, 0])
Fs = np.linalg.solve(A.T, Fb)
print("Spatial velocity = %.1f %.1f" % tuple(Vs[3:5]))
print("Moment = %.1f Nm" % Fs[2])
print("Power = %.1f %.1f W" % (Vb @ Fb, Vs @ Fs))
