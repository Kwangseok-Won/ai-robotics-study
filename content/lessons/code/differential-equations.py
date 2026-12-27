import numpy as np

mass = 2.0
b = 2.0
force = 4.0
v0 = 0.0
terminal = force / b
tau = mass / b

for t in [1, 2]:
    decay = np.exp(-t / tau)
    v = terminal + (v0 - terminal) * decay
    x = terminal * t + (v0 - terminal) * tau * (1 - decay)
    a = (force - b * v) / mass
    print(f"x({t}) = {x:.6f}, v({t}) = {v:.6f}, a({t}) = {a:.6f}")

print("Euler h, x(2), v(2)")
for h in [1, 0.5, 0.25, 0.125]:
    x, v = 0.0, v0
    for k in range(round(2 / h)):
        x += h * v
        v += h * (force - b * v) / mass
    print(f"{h:.3f}, {x:.6f}, {v:.6f}")
