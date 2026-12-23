# Pull one of two fingers in under a stick and watch on which finger it slips.
import numpy as np

finger_speed = 0.01  # m/s, try 0.6 and 1.5
static = 0.6  # friction coefficient until the stick slips
kinetic = 0.4  # friction coefficient while it slips, try 0.55
gravity = 9.81  # m/s^2
time_step = 1e-4  # s

left, right, stop = 0.10, 0.60, 0.14  # places of the fingers in m
center = 0.50  # centre of mass of the stick in m
stick_speed = 0.0  # m/s, to the left
grip = "left"  # the finger that holds the stick without slipping
time = 0.0

# The two loads add up to the weight, and they do not turn the stick about x = 0.
loads = np.linalg.solve([[1, 1], [left, right]], [1, center])
print(f"The fingers carry {loads[0]:.0%} and {loads[1]:.0%} of the weight.")
print("time s   right finger cm   centre cm   the stick slips on")

while left <= center <= right and (right > stop or stick_speed > 0):
    pull_speed = finger_speed if right > stop else 0.0
    # The finger nearer to the centre of mass carries more of the weight.
    right_load = (center - left) / (right - left)
    left_load = 1 - right_load
    held = grip
    if grip == "left" and kinetic * right_load > static * left_load:
        grip = None
    if grip == "right" and kinetic * left_load > static * right_load:
        grip = None
    if stick_speed > pull_speed:
        grip = None  # the finger has stopped, the stick has not
    if grip is None:
        # The left finger brakes. The right one pulls a stick that is slower than it is.
        slower = stick_speed <= pull_speed
        push = right_load if slower else -right_load
        stick_speed += kinetic * gravity * (push - left_load) * time_step
        if stick_speed <= 0:
            grip, stick_speed = "left", 0.0
        elif slower and stick_speed >= pull_speed:
            grip, stick_speed = "right", pull_speed
    if grip and grip != held and right > stop:
        other = "left" if grip == "right" else "right"
        print(f"{time:6.2f} {100 * right:14.1f} {100 * center:13.1f}      {other}")
    center -= stick_speed * time_step
    right = max(stop, right - pull_speed * time_step)
    time += time_step

if left <= center <= right:
    print(f"The centre stops at {100 * center:.1f} cm, between the fingers.")
else:
    side = "left" if center < left else "right"
    print(f"After {time:.2f} s the centre passes the {side} finger: the stick falls.")
