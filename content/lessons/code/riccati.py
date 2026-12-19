# Compare the joint error with different terminal weights.
from math import cosh, sinh, sqrt

initial_deg = 4.0
duration_s = 2.0
terminal_weight = 0.0
a = terminal_weight / sqrt(2)


def u(s):
    return cosh(s) + a * sinh(s)


print("t (s)  gain (1/s)  error (deg)")
for t in (0, duration_s / 2, duration_s):
    s = (duration_s - t) / sqrt(2)
    slope = sinh(s) + a * cosh(s)
    gain = slope / (sqrt(2) * u(s))
    error = initial_deg * u(s) / u(duration_s / sqrt(2))
    print(f"{t:5.1f}  {gain:10.3f}  {error:11.3f}")
