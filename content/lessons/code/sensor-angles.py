# How much does a small error of an accelerometer change the tilt angle?
import numpy as np

error = 0.01  # the sensor reads this much too little, in g

tilts = np.array([0.0, 60.0, 80.0, 90.0])  # true tilt in degrees
along = np.sin(np.radians(tilts)) - error  # x axis, with the error
across = np.cos(np.radians(tilts))  # z axis, without error

# One axis: the angle whose sine is the reading.
one_axis = np.degrees(np.arcsin(along))
# Two axes: the direction of the arrow (across, along).
two_axes = np.degrees(np.arctan2(along, across))

print(f"The reading is {error} g too small.")
for tilt, a, b in zip(tilts, one_axis, two_axes):
    print(f"tilt {tilt:2.0f} deg: arcsin is off by {tilt - a:.4f} deg,"
          f" atan2 by {tilt - b:.4f} deg")
