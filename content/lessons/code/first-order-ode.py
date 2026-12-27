import numpy as np

initial = 40.0
for ramp in [0, 1]:
    for t in [0, 1, 2]:
        room = 25 + ramp * t
        gap = (initial - 25 + ramp / 2) * np.exp(-2 * t) - ramp / 2
        reading = room + gap
        slope = 2 * (room - reading)
        print(f"{ramp} {t} {reading:.6f} {slope:.6f}")

k = np.log(74 / 59) / 3
print(f"k = {k:.6f}, minutes = {np.log(37) / k:.6f}")
