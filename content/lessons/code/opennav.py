# Turn the cart on and see how many extra metres the robot travels.
import numpy as np

include_cart = False
x, y = np.meshgrid(np.arange(10) + 0.5, np.arange(7) + 0.5)


def cells(box):
    # Image rows count down from the top of a 7 m map.
    left, top, right, bottom = np.array(box) / 100
    return (left <= x) & (x < right) & (7 - bottom <= y) & (y < 7 - top)


shelf = cells([400, 200, 600, 500])
cart = cells([400, 100, 500, 200])
blocked = shelf | cart if include_cart else shelf
print(f"Shelf cells = {shelf.sum()}")
print(f"Cart cells = {cart.sum()}")
print(f"Blocked cells = {blocked.sum()}")

# BFS visits one new layer per metre. Padding prevents edge wraparound.
front = (x == 1.5) & (y == 4.5) & ~blocked
goal = (x == 8.5) & (y == 4.5)
seen = front | blocked
distance = 0
while not np.any(front & goal):
    if not np.any(front):
        raise ValueError("No path to the goal.")
    p = np.pad(front, 1)
    vertical = p[:-2, 1:-1] | p[2:, 1:-1]
    horizontal = p[1:-1, :-2] | p[1:-1, 2:]
    front = (vertical | horizontal) & ~seen
    seen |= front
    distance += 1
print(f"Shortest path = {distance} m")
