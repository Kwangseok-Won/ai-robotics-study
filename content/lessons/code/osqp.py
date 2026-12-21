# Two moves with a terminal penalty. Change the limit from 1.5 to 2.0.
import numpy as np

limit = 1.5
P = np.array([[10.0, 4.0], [4.0, 8.0]])
q = np.array([24.0, 16.0])
rho, sigma = 4.0, 1.0
x, z, y = np.zeros((3, 2))

# Algorithm 1 with A = I and alpha = 1. Eliminate the auxiliary variable.
K = P + (sigma + rho) * np.eye(2)
print("step     x[0]    z[0]   primal     dual")
for step in range(1, 41):
    x = np.linalg.solve(K, sigma * x - q + rho * z - y)
    z = np.clip(x + y / rho, -limit, limit)
    y += rho * (x - z)
    if step in (1, 2, 10, 40):
        primal = np.max(np.abs(x - z))
        dual = np.max(np.abs(P @ x + q + y))
        print(f"{step:4}  {x[0]:7.4f} {z[0]:7.4f} {primal:8.2e} {dual:8.2e}")

# The projected pair is always inside the box.
a, b = z
cost = 16 + 2*a**2 + (4 + a)**2 + 2*b**2 + 2*(4 + a + b)**2
print(f"Plan = ({a:.4f}, {b:.4f})")
print(f"Cost = {cost:.4f}")
