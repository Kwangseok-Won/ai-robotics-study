# Change the pull on a block that starts at rest.
pull_n = 5.0
normal_n = 10.0
mu_static = 0.5
mu_kinetic = 0.4

limit_n = mu_static * normal_n
if abs(pull_n) <= limit_n:
    print("Sticking")
    friction_n = -pull_n
else:
    print("Sliding")
    direction = 1 if pull_n > 0 else -1
    friction_n = -direction * mu_kinetic * normal_n

print(f"Static limit = {limit_n:.2f} N")
print(f"Friction magnitude = {abs(friction_n):.2f} N")
print(f"Net force = {pull_n + friction_n:.2f} N")
