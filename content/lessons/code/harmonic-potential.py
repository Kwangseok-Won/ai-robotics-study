"""Random walkers in the room: the share that ends at the goal is 1 - u."""

import numpy as np

start = (30, 24)

SIZE, GOAL, WALKERS = 40, (34, 20), 10_000
wall = np.zeros((SIZE, SIZE), dtype=bool)  # wall[y, x]
wall[[0, -1], :] = True
wall[:, [0, -1]] = True
wall[12:28, 24] = True  # the back of the U
wall[[12, 27], 14:25] = True  # its two arms

# Every free cell becomes the mean of its four neighbours, sweep after sweep.
free = ~wall
free[GOAL[1], GOAL[0]] = False
u = np.ones((SIZE, SIZE))
u[GOAL[1], GOAL[0]] = 0.0
for sweeps in range(1, 20_001):
    mean = 0.25 * (
        np.roll(u, 1, 0) + np.roll(u, -1, 0)
        + np.roll(u, 1, 1) + np.roll(u, -1, 1)
    )
    change = np.abs(mean - u)[free].max()
    u[free] = mean[free]
    if change < 1e-12:
        break
expected = 1 - u[start[1], start[0]]

# Each walker steps to one of its four neighbours at random until it
# stands on a wall or on the goal.
rng = np.random.default_rng(6)
steps = np.array([(1, 0), (-1, 0), (0, 1), (0, -1)])
at = np.tile(start, (WALKERS, 1))
moving = np.ones(WALKERS, dtype=bool)
while moving.any():
    at[moving] += steps[rng.integers(4, size=moving.sum())]
    x, y = at[:, 0], at[:, 1]
    home = (x == GOAL[0]) & (y == GOAL[1])
    moving &= ~wall[y, x] & ~home
arrived = int(home.sum())
spread = np.sqrt(expected * (1 - expected) / WALKERS)

print(f"The map settled after {sweeps} sweeps.")
print(f"1 - u at {start}: {expected:.6f}")
print(f"Expected at the goal: {expected * WALKERS:.1f} of {WALKERS} walkers")
print(f"Counted at the goal:  {arrived} of {WALKERS} walkers")
print(f"Share {arrived / WALKERS:.4f}, usual spread {spread:.4f}")
