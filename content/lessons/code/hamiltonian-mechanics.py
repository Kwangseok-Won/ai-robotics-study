# Swap two lines of a simulation and watch the energy of a pendulum.
import numpy as np

momentum_first = False  # Try True
step = 0.04  # s
mass, length, gravity = 1.0, 1.0, 9.81


def energy(angle, momentum):
    kinetic = momentum**2 / (2 * mass * length**2)
    return kinetic + mass * gravity * length * (1 - np.cos(angle))


def angle_rate(momentum):
    return momentum / (mass * length**2)


def momentum_rate(angle):
    return -mass * gravity * length * np.sin(angle)


# Let go at 90 degrees. Stop after 20 s or when it passes the top.
angle, momentum = np.pi / 2, 0.0
energies = [energy(angle, momentum)]
while len(energies) <= round(20 / step) and abs(angle) < np.pi:
    if momentum_first:
        momentum += step * momentum_rate(angle)
        angle += step * angle_rate(momentum)
    else:
        old_angle = angle
        angle += step * angle_rate(momentum)
        momentum += step * momentum_rate(old_angle)
    energies.append(energy(angle, momentum))

time = (len(energies) - 1) * step
print(f"Start: {energies[0]:.2f} J, after one step: {energies[1]:.2f} J")
if abs(angle) >= np.pi:
    print(f"Over the top after {time:.2f} s with {energies[-1]:.2f} J")
else:
    print(f"Still swinging after {time:.2f} s")
    print(f"Always between {min(energies):.2f} and {max(energies):.2f} J")
