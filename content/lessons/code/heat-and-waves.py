# How far does an ultrasonic sensor think a wall is when the air is warm?
import numpy as np

air_temperature = 20.0  # degrees Celsius; try 40.0

WALL = 2.0  # true distance from the sensor to the wall, in metres
CELL = 0.005  # length of one cell of air, in metres
ASSUMED = 331.5 + 0.6 * 20.0  # speed of sound in the sensor's program

speed = 331.5 + 0.6 * air_temperature  # speed of sound in this air, m/s
step = CELL / speed  # in one time step the sound crosses one cell

SENSOR = 2  # cell of the sensor; the wall is the last cell, held at 0
cells = SENSOR + int(round(WALL / CELL)) + 1
now = np.zeros(cells)
now[SENSOR - 1:SENSOR + 2] = [0.5, 1.0, 0.5]  # a click at the sensor
before = np.zeros(cells)
before[SENSOR - 2:SENSOR + 1] = [0.5, 1.0, 0.5]  # it moves to the right

steps = 0
while steps == 0 or abs(now[SENSOR]) < 0.999:
    # The wave rule: new = left + right - value of two steps ago.
    after = np.zeros(cells)
    after[1:-1] = now[2:] + now[:-2] - before[1:-1]
    before, now = now, after
    steps += 1

echo = steps * step
reading = ASSUMED * echo / 2
print(f"speed of sound at {air_temperature:.0f} C: {speed:.1f} m/s")
print(f"echo after {steps} steps = {echo * 1000:.3f} ms,",
      f"height {now[SENSOR]:+.1f}")
print(f"the sensor reports {reading:.3f} m, the wall is at {WALL:.3f} m")
error = round((reading - WALL) * 100, 1) + 0.0  # + 0.0 turns -0.0 into 0.0
print(f"error: {error:+.1f} cm")
