import numpy as np

degrees = 5.0
damping = 0.1
s, c = np.sin(np.deg2rad(degrees)), np.cos(np.deg2rad(degrees))
jac = np.array([[-s, -s], [1 + c, c]])
target = np.array([0.1, 0.0])
print(f"det(J) = {np.linalg.det(jac):.5f}")
if abs(s) < 1e-12:
    print("Exact: horizontal motion unavailable")
else:
    exact = np.linalg.solve(jac, target)
    print(f"Exact: {exact[0]:.5f} {exact[1]:.5f} rad/s")

system = jac.T @ jac + damping**2 * np.eye(2)
rates = np.linalg.solve(system, jac.T @ target)
actual = jac @ rates
print(f"DLS: {rates[0]:.5f} {rates[1]:.5f} rad/s")
print(f"Tip: {actual[0]:.5f} {actual[1]:.5f} m/s")
print(f"Error: {np.linalg.norm(actual - target):.5f} m/s")

for pitch in [60, 89, 90]:
    volume = abs(np.cos(np.deg2rad(pitch)))
    print(f"ZYX {pitch} deg: {volume:.5f}")

rod_degrees = 0.0
alpha = 2.0
torque = 1.0 * alpha + 14.7 * np.cos(np.deg2rad(rod_degrees))
print(f"Torque: {torque:.2f} N m")
