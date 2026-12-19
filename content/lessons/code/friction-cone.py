# Change the pull on a block that starts at rest.
import numpy as np

pull_n = 5.0
normal_n = 10.0
mu_static = 0.5
mu_kinetic = 0.4

# Both friction magnitudes depend on the same normal force.
limit_n, sliding_n = normal_n * np.array([mu_static, mu_kinetic])
if abs(pull_n) <= limit_n:
    print("Sticking")
    friction_n = -pull_n
else:
    print("Sliding")
    friction_n = -np.sign(pull_n) * sliding_n

print(f"Static limit = {limit_n:.2f} N")
print(f"Friction magnitude = {abs(friction_n):.2f} N")
print(f"Net force = {pull_n + friction_n:.2f} N")
