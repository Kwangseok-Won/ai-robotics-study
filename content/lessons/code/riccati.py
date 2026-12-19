# Compare the joint error with different terminal weights.
from math import sqrt

import numpy as np

initial_deg = 4.0
duration_s = 2.0
terminal_weight = 0.0
a = terminal_weight / sqrt(2)

# Evaluate the start, midpoint and end of the same plan together.
times = np.linspace(0, duration_s, 3)
s = (duration_s - times) / sqrt(2)
u = np.cosh(s) + a * np.sinh(s)
slope = np.sinh(s) + a * np.cosh(s)
gains = slope / (sqrt(2) * u)
errors = initial_deg * u / u[0]

print("t (s)  gain (1/s)  error (deg)")
for t, gain, error in zip(times, gains, errors):
    print(f"{t:5.1f}  {gain:10.3f}  {error:11.3f}")
