# Build a command that jumps from 0 to 60 degrees out of sine waves.
import numpy as np

n_waves = 10  # try 50

TARGET = 60.0  # degrees
# Half a second after the jump, a point every 0.05 ms.
t = np.linspace(0.0, 0.5, 10001)

# A jump holds every odd frequency: 0.5 Hz, 1.5 Hz, 2.5 Hz, ...
command = np.full_like(t, 0.5)
for k in range(n_waves):
    odd = 2 * k + 1
    command += 2 / np.pi * np.sin(odd * np.pi * t) / odd
command *= TARGET

top = np.argmax(command)
over = 100 * (command[top] - TARGET) / TARGET
print(f"sine waves: {n_waves}, the fastest at {n_waves - 0.5:.1f} Hz")
print(f"highest command: {command[top]:.2f} deg at {1000 * t[top]:.1f} ms")
print(f"that is {over:.2f} % above 60 deg")

# With more waves the peak moves towards the jump but keeps its height:
# 1/2 + Si(pi) / pi, where Si(x) is the integral of sin(s) / s from 0 to x.
terms = np.arange(40)
factorials = np.cumprod(np.concatenate(([1.0], np.arange(1.0, 80.0))))
odd = 2 * terms + 1
sine_integral = np.sum((-1.0) ** terms * np.pi**odd / (odd * factorials[odd]))
limit = TARGET * (0.5 + sine_integral / np.pi)
print(f"Si(pi) = {sine_integral:.4f}")
limit_over = 100 * (limit / TARGET - 1)
print(f"limit for many waves: {limit:.2f} deg, {limit_over:.2f} % above")

# A first-order low-pass filter with its corner at 5 Hz lets the command
# rise smoothly.
tau = 1 / (2 * np.pi * 5.0)
smooth = TARGET * (1 - np.exp(-t / tau))
print(f"low-pass filter: time constant {1000 * tau:.1f} ms")
print(f"highest command behind the filter: {smooth.max():.2f} deg")
