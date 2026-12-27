import numpy as np

height = 0.6
mass, g, mu, b = 100.0, 10.0, 0.3, 0.15
for a in [2.0, 2.5, 3.0]:
    normals = np.linalg.solve([[1, 1], [-b, b]], [mass * g, mass * a * height])
    print("Trial %.1f: A = %.0f N, B = %.0f N" % (a, normals[0], normals[1]))
print("Limit = %.2f m/s^2" % min(mu * g, b * g / height))
