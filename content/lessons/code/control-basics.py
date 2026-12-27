import numpy as np

gain = 2.0
h = 0.25
x = 0.0
for _ in range(2):
    speed = gain * (1 - x)
    x += h * speed
print(f"Position = {x:.4f} m")

# Each case starts from rest. The cart has mass 1 kg.
A = np.array([[1, h], [0, 1]])
B = np.array([h * h / 2, h])
cases = [
    ("P", 0, 0, 0),
    ("PD", 3, 0, 0),
    ("PD loaded", 3, 0, 1),
    ("PID loaded", 3, 2, 1),
    ("PID limited", 3, 2, 1),
    ("PID guarded", 3, 2, 1),
]
for name, kd, ki, load in cases:
    state = np.zeros(2)
    area = 0.0
    for k in range(40):
        error = 1 - state[0]
        request = 4 * error + ki * area - kd * state[1]
        force = request
        if name in ("PID limited", "PID guarded"):
            force = np.clip(request, -1.5, 1.5)
        if name != "PID guarded" or (request - force) * error <= 0:
            area += h * error
        state = A @ state + B * (force - load)
        if k + 1 in (1, 4, 12, 40):
            print(f"{name} k={k + 1} x={state[0]:.4f} m")
