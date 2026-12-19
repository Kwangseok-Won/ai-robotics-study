# Change the robot heading and keep the same sensor reading.
from math import cos, radians, sin

heading_deg = 30
bearing_deg = 60
distance_m = 2
robot_x, robot_y = 1, -1  # World position in metres

bearing = radians(bearing_deg)
sensor_x = distance_m * cos(bearing)
sensor_y = distance_m * sin(bearing)
direction = radians(heading_deg + bearing_deg)
world_x = robot_x + distance_m * cos(direction)
world_y = robot_y + distance_m * sin(direction)

print(f"Sensor = ({sensor_x:.4f}, {sensor_y:.4f}) m")
print(f"World = ({world_x:.4f}, {world_y:.4f}) m")
