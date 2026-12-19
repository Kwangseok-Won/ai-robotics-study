# Change the robot heading and keep the same sensor reading.
import numpy as np

heading_deg = 30
bearing_deg = 60
distance_m = 2
robot_x, robot_y = 1, -1  # World position in metres

bearing = np.deg2rad(bearing_deg)
reading = distance_m * np.array([np.cos(bearing), np.sin(bearing)])
sensor_x, sensor_y = reading
heading = np.deg2rad(heading_deg)
c, s = np.cos(heading), np.sin(heading)
rotation = np.array([[c, -s], [s, c]])
world_x, world_y = np.array([robot_x, robot_y]) + rotation @ reading

print(f"Sensor = ({sensor_x:.4f}, {sensor_y:.4f}) m")
print(f"World = ({world_x:.4f}, {world_y:.4f}) m")
