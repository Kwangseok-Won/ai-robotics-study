# Change the correlation to see which observation passes the 95% gate.
import numpy as np

rho = 0.8
sigma_x, sigma_y = 0.4, 0.2  # Standard deviations in metres
errors = {"A": (0.4, 0.2), "B": (0.4, -0.2)}
if not -1 < rho < 1:
    raise ValueError("Correlation must be between -1 and 1, excluding both.")

cov_xy = rho * sigma_x * sigma_y
covariance = np.array([[sigma_x**2, cov_xy], [cov_xy, sigma_y**2]])
limit = -2 * np.log(0.05)  # Two dimensions
print(f"95% limit for d^2 = {limit:.4f}")
for name, error in errors.items():
    delta = np.array(error)
    # Solve covariance @ scaled = delta without forming an inverse.
    scaled = np.linalg.solve(covariance, delta)
    squared_distance = delta @ scaled
    result = "keep" if squared_distance <= limit else "reject"
    print(f"{name}  d^2 = {squared_distance:.4f}  {result}")
