# /// script
# requires-python = ">=3.10,<3.14"
# dependencies = ["numpy==2.2.6", "opencv-python-headless==4.12.0.88"]
# ///
"""Run 'uv run tools/orb-slam/describe.py' to refresh the four synthetic patches."""

import base64
import json
from pathlib import Path

import cv2
import numpy as np

TARGET = Path(__file__).resolve().parents[2] / "packages/kinematics/src/orb-patches.json"


def plate(*, alternate=False, worn=False):
    """A label on a shelf, with a second print and one damaged corner."""
    image = np.full((81, 81), 220, np.uint8)
    book = 34
    cv2.rectangle(image, (23, 23), (57, 57), book, 2)
    if alternate:
        for x in (28, 35, 42, 49):
            cv2.rectangle(image, (x, 28), (x + 3, 52), book, -1)
    else:
        cv2.rectangle(image, (28, 28), (39, 39), book, -1)
        cv2.circle(image, (33, 33), 2, 220, -1)
        cv2.rectangle(image, (44, 28), (52, 33), book, -1)
        cv2.rectangle(image, (44, 36), (48, 46), book, -1)
        cv2.rectangle(image, (28, 44), (36, 52), book, -1)
        cv2.rectangle(image, (40, 49), (52, 52), book, -1)
    if worn:
        cv2.rectangle(image, (34, 34), (39, 38), 210, -1)
    return image


def main():
    # Use the same keypoint and angle to isolate descriptor differences.
    orb = cv2.ORB_create(nlevels=1, WTA_K=2)
    results = {}
    first = None
    for name, image in (
        ("left", plate()),
        ("A", plate()),
        ("B", plate(worn=True)),
        ("C", plate(alternate=True)),
    ):
        _, bits = orb.compute(image, [cv2.KeyPoint(40, 40, 31, 0)])
        # Only the central crop is shown. The uniform border is padding.
        ok, png = cv2.imencode(".png", image[20:61, 20:61])
        assert ok and bits.shape == (1, 32)
        if first is None:
            first = bits
        results[name] = {
            "png": base64.b64encode(png).decode("ascii"),
            "hex": bits.tobytes().hex(),
            "distance": int(cv2.norm(first, bits, cv2.NORM_HAMMING)),
        }
    TARGET.write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
