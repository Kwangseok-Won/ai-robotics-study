# Count the bridges at each place, then walk over every bridge once.
import numpy as np

extra_bridges = []  # Try ["NS"], then ["NS", "WE"]
bridges = ["NW", "NW", "SW", "SW", "NE", "SE", "WE"] + extra_bridges

# North bank, south bank, west island, east island
places = "NSWE"
unused = np.zeros((4, 4), dtype=int)
for a, b in bridges:
    i, j = places.index(a), places.index(b)
    unused[i, j] += 1
    unused[j, i] += 1

degree = unused.sum(axis=1)
odd = np.flatnonzero(degree % 2)
for place, count in zip(places, degree):
    print(f"{place}: {count} bridges,", "odd" if count % 2 else "even")

if len(odd) > 2:
    print("No walk uses every bridge once")
else:
    # Walk on while a bridge is left here. At a dead end, write down the
    # place and step back until a place with an unused bridge comes up.
    trail, walk = [odd[0] if len(odd) else 0], []
    while trail:
        here = trail[-1]
        if unused[here].any():
            there = np.flatnonzero(unused[here])[0]
            unused[here, there] -= 1
            unused[there, here] -= 1
            trail.append(there)
        else:
            walk.append(places[trail.pop()])
    print(f"All {len(walk) - 1} bridges:", "-".join(walk[::-1]))
