# Steer a car round a corner towards a point ahead of it (pure pursuit).
import numpy as np

wheels_react_late = True  # Try False for wheels that turn at once
wheelbase, speed, dt = 2.79, 5.0, 0.025
delay_steps, lag = (10, 0.27) if wheels_react_late else (0, 0.001)

# 20 m straight ahead, a left corner with a radius of 10 m, then straight on.
s = np.linspace(0, 60 + 5 * np.pi, 7572)
turned = np.clip((s - 20) / 10, 0, np.pi / 2)
path_x = np.minimum(s, 20) + 10 * np.sin(turned)
path_y = 10 * (1 - np.cos(turned)) + np.maximum(s - 20 - 5 * np.pi, 0)


def steering_angle(ahead, left):
    curvature = 2 * left / (ahead**2 + left**2)
    return np.arctan(wheelbase * curvature)


for distance in [5.0, 10.0]:
    ahead = np.sqrt(distance**2 - 1.5**2)
    angle = np.rad2deg(steering_angle(ahead, 1.5))
    print(f"Goal {distance:4.1f} m away: {angle:4.1f} deg")

for lookahead in [5.0, 8.0, 15.0]:
    x = y = heading = steer = worst = 0.0
    commands = [0.0] * delay_steps
    while y < 35:
        dx, dy = path_x - x, path_y - y
        distance = np.hypot(dx, dy)
        near = distance.argmin()
        worst = max(worst, distance[near])
        goal = near + np.argmax(distance[near:] >= lookahead)
        ahead = np.cos(heading) * dx[goal] + np.sin(heading) * dy[goal]
        left = np.cos(heading) * dy[goal] - np.sin(heading) * dx[goal]
        commands.append(steering_angle(ahead, left))
        # The front wheels get the command late and then approach it.
        change = (commands.pop(0) - steer) * (1 - np.exp(-dt / lag))
        turn = speed * dt * np.tan(steer + change / 2) / wheelbase
        x += speed * dt * np.cos(heading + turn / 2)
        y += speed * dt * np.sin(heading + turn / 2)
        heading += turn
        steer += change
    print(f"Look {lookahead:4.1f} m ahead: {worst:.2f} m off the path at most")
