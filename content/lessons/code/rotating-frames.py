import numpy as np

speed = 1.0
rate = 1.0
radius = 2.0
alpha = 0.0
radial_acc = 0.0
turn = np.array([[0.0, -1.0], [1.0, 0.0]])
p = np.array([radius, 0.0])
relative = np.array([speed, 0.0])
velocity = relative + rate * (turn @ p)
acc = np.array([radial_acc, 0.0]) + alpha * (turn @ p)
acc += rate**2 * (turn @ turn @ p) + 2 * rate * (turn @ relative)
print("Velocity = %.2f %.2f m/s" % tuple(velocity))
print("Acceleration = %.2f %.2f m/s^2" % tuple(acc))
