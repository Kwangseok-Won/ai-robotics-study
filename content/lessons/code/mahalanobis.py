# Change the correlation to see which observation passes the 95% gate.
from math import log, sqrt

rho = 0.8
sigma_x, sigma_y = 0.4, 0.2  # Standard deviations in metres
errors = {"A": (0.4, 0.2), "B": (0.4, -0.2)}
if not -1 < rho < 1:
    raise ValueError("Correlation must be between -1 and 1, excluding both.")

limit = -2 * log(0.05)  # Two dimensions
print(f"95% limit for d^2 = {limit:.4f}")
for name, (x, y) in errors.items():
    u = x / sigma_x
    v = (y / sigma_y - rho * u) / sqrt(1 - rho**2)
    squared_distance = u**2 + v**2
    result = "keep" if squared_distance <= limit else "reject"
    print(f"{name}  d^2 = {squared_distance:.4f}  {result}")
