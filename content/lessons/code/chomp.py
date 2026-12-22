# Push a straight path off two poles, a little with every update.
import numpy as np

string_weight = 0.02  # Try 0.25 for a tighter string
start, goal = np.array([1.0, 0.0]), np.array([8.1, 0.0])
poles = np.array([[2.9, 0.4], [6.2, -0.4]])
pole_radius, robot_radius, zone = 0.9, 0.3, 0.5  # m
n = 30  # points between the start and the goal
h = 1 / (n + 1)


def clearance(points):
    to_poles = np.linalg.norm(points[:, None] - poles, axis=2)
    return to_poles.min(axis=1) - pole_radius - robot_radius


def cost(points):
    d = clearance(points)
    outside = np.maximum(zone - d, 0) ** 2 / (2 * zone)
    near = np.where(d < 0, zone / 2 - d, outside)
    path = np.vstack([start, points, goal])
    speed = np.linalg.norm(path[2:] - path[:-2], axis=1) / (2 * h)
    string = np.sum(np.diff(path, axis=0) ** 2) / (2 * h)
    return h * np.sum(near * speed) + string_weight * string


def slopes(points, tiny=1e-6):
    # Move one coordinate at a time and see how the cost changes.
    result = np.zeros_like(points)
    for index in np.ndindex(points.shape):
        move = np.zeros_like(points)
        move[index] = tiny
        change = cost(points + move) - cost(points - move)
        result[index] = change / (2 * tiny)
    return result


def smallest_clearance(points):
    # Look between the points as well.
    path = np.vstack([start, points, goal])
    part = np.linspace(0, 1, 50)[:, None, None]
    between = path[:-1] + part * np.diff(path, axis=0)
    return clearance(between.reshape(-1, 2)).min()


# Each push also moves the neighbours, as if the points were on a string.
share = h * np.linalg.inv(2 * np.eye(n) - np.eye(n, k=1) - np.eye(n, k=-1))
points = start + np.arange(1, n + 1)[:, None] * h * (goal - start)
for update in range(21):
    gap = 100 * smallest_clearance(points)
    state = "free" if gap > 0 else "inside a pole"
    print(f"{update:2d}: cost {cost(points):.2f}, {abs(gap):4.1f} cm {state}")
    if gap > 0:
        break
    move = -share @ slopes(points)
    while cost(points + move) > cost(points):
        move /= 2
    points = points + move
