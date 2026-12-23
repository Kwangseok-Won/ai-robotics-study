"""Find the horizon in the fisheye photo PIA24430 of the Perseverance rover.

    curl -O https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia24/pia24430/PIA24430.jpg
    uv run --no-project --with numpy --with pillow python tools/fisheye/find_horizon.py \
        PIA24430.jpg > packages/kinematics/src/mars-horizon.json

In every eighth column the script takes the steepest fall from the bright sky to the darker
ground. It drops columns that stand out from their neighbours (parts of the rover) and the right
part of the photo, where distant hills rise above the plain.
"""

import json
import sys

import numpy as np
from PIL import Image

STEP = 8  # Columns between two measurements
HILLS = 1000  # The distant hills begin here
SKY = 95  # Darkest grey value of the sky


def find_horizon(grey: np.ndarray) -> list[list[int]]:
    """Return [column, row] pairs in pixels from the top left corner."""
    kernel = np.ones(7) / 7
    smooth = np.apply_along_axis(lambda c: np.convolve(c, kernel, "same"), 0, grey)
    rows = np.arange(150, 420)
    found = []
    for x in range(100, grey.shape[1] - STEP, STEP):
        column = smooth[:, x - 2 : x + 3].mean(axis=1)
        fall = column[rows - 4] - column[rows + 4]
        fall[column[rows - 6] <= SKY] = -1
        best = int(np.argmax(fall))
        if fall[best] > 14:
            found.append((x, int(rows[best])))
    y = np.pad([row for _, row in found], 4)
    middle = [np.median(y[i : i + 9]) for i in range(len(found))]
    return [
        [x, row]
        for (x, row), near in zip(found, middle)
        if abs(row - near) < 5 and x < HILLS
    ]


def main() -> None:
    image = Image.open(sys.argv[1]).convert("L")
    points = find_horizon(np.asarray(image).astype(float))
    print(json.dumps({"width": image.width, "height": image.height, "points": points}))


if __name__ == "__main__":
    main()
