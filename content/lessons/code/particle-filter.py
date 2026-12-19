# Add a wall reading to separate the two likely robot positions.
import numpy as np

use_wall = False
beacon_range = 2.0  # Metres from the beacon at x = 5 m
wall_range = 3.0  # Metres from the wall at x = 0 m
sigma = 0.5  # Standard deviation in metres
positions = [1, 2, 3, 4, 6, 7, 8, 9]  # Equal prior weights
if sigma <= 0:
    raise ValueError("Use a positive standard deviation.")

locations = np.array(positions)
expected = np.abs(locations - 5)
error = ((beacon_range - expected) / sigma) ** 2
if use_wall:
    error += ((wall_range - locations) / sigma) ** 2

log_weights = -0.5 * error
weights = np.exp(log_weights - log_weights.max())
fractions = weights / weights.sum()
for x, fraction in zip(positions, fractions):
    print(f"x = {x} m  weight = {fraction:.4e} ({fraction:.2%})")
