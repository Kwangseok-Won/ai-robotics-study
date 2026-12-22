# Let a robot drift down a river and compare it with a gauge on a post.
import numpy as np

width_end = 1.0  # m, try 3.0
width_start, river_length = 2.0, 4.0  # m
flow = 1.0  # m^2/s, the same through every cross-section
gauge_x = 2.0  # m
dt = 0.001  # s


def water_speed(x):
    width = width_start + (width_end - width_start) * x / river_length
    return flow / width


# The robot always moves with the water at the place where it is now.
places = [0.0]
while places[-1] < river_length:
    places.append(places[-1] + dt * water_speed(places[-1]))
places = np.array(places)
robot = water_speed(places)
gauge = water_speed(gauge_x)

print("time    robot at   robot       gauge")
for i in range(0, len(places), 1000):
    print(f"{i * dt:3.0f} s   {places[i]:.2f} m   {robot[i]:.3f} m/s", end="")
    print(f"   {gauge:.3f} m/s")

# How fast does the robot gain speed while it passes the gauge?
i = np.searchsorted(places, gauge_x)
gain = (robot[i + 1] - robot[i - 1]) / (2 * dt)
slope = (water_speed(gauge_x + 0.001) - water_speed(gauge_x - 0.001)) / 0.002
print(f"Gain beside the gauge: {gain:.3f} m/s every second")
print(f"Speed x slope: {gauge:.3f} x {slope:.3f} = {gauge * slope:.3f}")
