import numpy as np

# a = 0 deg, b = 90 deg. Planar twist order: wz, vx, vy.
js = np.array([[1, 1], [0, 0], [0, -1]])
jb = np.array([[1, 1], [1, 0], [0.8, 0.8]])
turn = np.array([[0, -1], [1, 0]])
tip = np.array([1, 0.8])


def row(values):
    return "".join(f"{value:5.1f}" for value in values)


print(" u  v |     Vs (w x y) |     Vb (w x y) | tip (x y)")
cases = [[1, 0], [0, 1], [1, -1]]
for rates in cases:
    vs = js @ rates
    vb = jb @ rates
    velocity = vs[1:] + vs[0] * (turn @ tip)
    assert np.allclose(velocity, turn @ vb[1:])
    print(f"{rates[0]:2d} {rates[1]:2d} |{row(vs)} |{row(vb)} |{row(velocity)}")
