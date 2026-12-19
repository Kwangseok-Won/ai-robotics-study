# Add a wall reading to separate the two likely robot positions.
from math import exp

use_wall = False
beacon_range = 2.0  # Metres from the beacon at x = 5 m
wall_range = 3.0  # Metres from the wall at x = 0 m
sigma = 0.5  # Standard deviation in metres
positions = [1, 2, 3, 4, 6, 7, 8, 9]  # Equal prior weights
if sigma <= 0:
    raise ValueError("Use a positive standard deviation.")

log_weights = []
for x in positions:
    expected = abs(x - 5)
    error = ((beacon_range - expected) / sigma) ** 2
    if use_wall:
        error += ((wall_range - x) / sigma) ** 2
    log_weights.append(-0.5 * error)

peak = max(log_weights)
weights = [exp(value - peak) for value in log_weights]
total = sum(weights)
for x, weight in zip(positions, weights):
    fraction = weight / total
    print(f"x = {x} m  weight = {fraction:.4e} ({fraction:.2%})")
