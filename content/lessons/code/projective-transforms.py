import numpy as np

sine = 0.6
scale = 1.0
cosine = np.sqrt(1 - sine**2)
K = np.array([[160, 0, 160], [0, 160, 160], [0, 0, 1]])
H = K @ np.array([[1, 0, 0], [0, cosine, 0], [0, sine, 4 * scale]])
q = H @ [2 * scale, 4 * scale, 1]
pixel = q[:2] / q[2]
print("Depth = %.1f m" % q[2])
print("Pixel = %.1f %.1f" % tuple(pixel))
print("Far width = %.1f px" % (2 * (pixel[0] - 160)))
