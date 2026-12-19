# Change the reading of A and watch the estimate of B move too.
reading_a = 3.0  # Metres from the robot to A
robot, a, b = 2.0, 6.0, 8.0  # Prior positions in metres
var_robot, var_a, var_sensor = 0.5, 0.25, 0.25  # Square metres
cov_robot_b = 0.25  # Shared drive error in square metres

expected = a - robot
innovation = reading_a - expected
variance = var_robot + var_a + var_sensor
gain_robot = -var_robot / variance
gain_a = var_a / variance
gain_b = -cov_robot_b / variance

print(f"Kalman gain for B = {gain_b:.2f}")
print(f"Robot = {robot + gain_robot * innovation:.2f} m")
print(f"A = {a + gain_a * innovation:.2f} m")
print(f"B = {b + gain_b * innovation:.2f} m")
