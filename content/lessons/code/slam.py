# Change the reading of A and watch the estimate of B move too.
import numpy as np

reading_a = 3.0  # Metres from the robot to A
robot, a, b = 2.0, 6.0, 8.0  # Prior positions in metres
var_robot, var_a, var_sensor = 0.5, 0.25, 0.25  # Square metres
cov_robot_b = 0.25  # Shared drive error in square metres

state = np.array([robot, a, b])
# The sensor measures A minus the robot position and does not see B.
observation = np.array([-1, 1, 0])
innovation = reading_a - observation @ state
cross_covariance = np.array([-var_robot, var_a, -cov_robot_b])
variance = observation @ cross_covariance + var_sensor
gain = cross_covariance / variance
updated = state + gain * innovation

print(f"Kalman gain for B = {gain[2]:.2f}")
print(f"Robot = {updated[0]:.2f} m")
print(f"A = {updated[1]:.2f} m")
print(f"B = {updated[2]:.2f} m")
