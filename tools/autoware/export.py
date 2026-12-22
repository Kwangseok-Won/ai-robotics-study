"""Cut the corner out of two recorded drives for the widget of the Autoware lesson.

usage: python3 export.py mpc.json pure_pursuit.json ../../packages/widgets/src/autoware-drive.json
"""

import json
import sys

# Ten seconds that hold the whole corner, counted in ticks from the start of the car.
FIRST, LAST = 80, 180
# Autoware plans ten times per second. The plan of every fourth tick keeps the file small.
PLAN_EVERY = 4


def cut(path, names):
    with open(path, encoding="utf-8") as file:
        drive = json.load(file)
    return {name: drive[name][FIRST : LAST + 1] for name in names}, drive["tick"]


def main():
    mpc, tick = cut(sys.argv[1], ["x", "y", "speed", "command", "offset"])
    names = ["x", "y", "heading", "speed", "command", "wheel", "offset", "plan"]
    pure_pursuit, _ = cut(sys.argv[2], names)
    plans = [
        [[round(value, 3) for value in point] for point in plan]
        for plan in pure_pursuit.pop("plan")[::PLAN_EVERY]
    ]
    result = {
        "source": "Autoware 2.0.0 planning simulation, recorded with tools/autoware",
        "tick": tick,
        "mpc": mpc,
        "purePursuit": pure_pursuit,
        "planEvery": PLAN_EVERY,
        "plans": plans,
    }
    with open(sys.argv[3], "w", encoding="utf-8") as file:
        json.dump(result, file, separators=(",", ":"))
        file.write("\n")


if __name__ == "__main__":
    main()
