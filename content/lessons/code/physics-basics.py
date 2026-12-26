# Change the signed velocity (m/s) or the positive brake magnitude (N).
import numpy as np

mass = 2.0
velocity = 2.0
brake = 2.0

force = -np.sign(velocity) * brake
stop = mass * abs(velocity) / brake
t = np.linspace(0.0, stop, 3)
v = velocity + force * t / mass
x = (velocity + v) * t / 2
energy = mass * v**2 / 2
work = force * x
work[0] = 0.0
print("t(s)  v(m/s)  x(m)  K(J)  W(J)")
for i in range(len(t)):
    print(f"{t[i]:.2f}  {v[i]:.2f}  {x[i]:.2f}  {energy[i]:.2f}  {work[i]:.2f}")
print(f"distance = {abs(x[-1]):.2f} m")
assert np.allclose(work, energy - energy[0])
