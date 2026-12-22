# Find the motor torques of a two-link arm from its energies alone.
import numpy as np

joint_2_speed = 0.0  # rad/s, try 1.0
joint_1_speed = 1.0  # rad/s
elbow_deg = 90.0
gravity = 0.0  # m/s^2: 0 for an arm on a table, 9.81 for one that stands up


def lagrangian(angle, speed):
    # Two links of 1 m. The elbow and the hand weigh 1 kg each.
    a, b = angle[0], angle[0] + angle[1]
    elbow_velocity = speed[0] * np.array([-np.sin(a), np.cos(a)])
    link_2 = np.array([-np.sin(b), np.cos(b)])
    hand_velocity = elbow_velocity + (speed[0] + speed[1]) * link_2
    kinetic = (np.sum(elbow_velocity**2) + np.sum(hand_velocity**2)) / 2
    potential = gravity * (2 * np.sin(a) + np.sin(b))
    return kinetic - potential


def slopes(function, point, tiny=1e-4):
    # Move one entry at a time and see how much the result changes.
    up = [function(point + move) for move in tiny * np.eye(2)]
    down = [function(point - move) for move in tiny * np.eye(2)]
    return (np.array(up) - np.array(down)) / (2 * tiny)


angle = np.radians([0.0, elbow_deg])
speed = np.array([joint_1_speed, joint_2_speed])


def speed_slopes(time):
    # Both joints keep their speed, so only the angles change with time.
    return slopes(lambda s: lagrangian(angle + speed * time, s), speed)


growth = (speed_slopes(1e-4) - speed_slopes(-1e-4)) / 2e-4
angle_slopes = slopes(lambda a: lagrangian(a, speed), angle)
torque = growth - angle_slopes

print("         growth - slope = torque in N m")
for joint in range(2):
    row = np.round([growth[joint], angle_slopes[joint], torque[joint]], 2)
    print("Joint %d   %6.2f  %6.2f   %6.2f" % (joint + 1, *(row + 0.0)))
