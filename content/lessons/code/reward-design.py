# Which way does a robot take when it knows what every step will bring?
import numpy as np

goal = 5  # Squares 0 to 5 in a row; the robot starts on square 2
prize = 5  # Try 9
discount = 0.95


def reward(rule, here, there):
    points = prize if there == goal else 0
    if rule == "closer only" and there > here:
        points += 1
    if rule == "difference":  # The potential is minus the squares that are left
        points += discount * (there - goal) - (here - goal)
    return points


def worth(rule, here, there):
    return reward(rule, here, there) + discount * value[there]


for rule in ["goal only", "closer only", "difference"]:
    value = np.zeros(goal + 1)
    for _ in range(500):
        for here in range(goal):
            value[here] = max(worth(rule, here, max(here - 1, 0)), worth(rule, here, here + 1))
    way = [2]
    while way[-1] != goal and len(way) < 10:
        here = way[-1]
        way.append(max(here + 1, max(here - 1, 0), key=lambda there: worth(rule, here, there)))
    print(f"{rule:12}", *way, "arrived" if way[-1] == goal else "...")
