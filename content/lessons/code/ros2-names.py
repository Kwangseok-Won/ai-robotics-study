# Find the full name of a topic the way ROS 2 does, then mix up two base_links.
import numpy as np

namespace = "/robot_b"  # Try "/"
node = "driver"
rules = {}  # Try {"/cmd_vel": "cmd_vel"}


def full_name(written):
    if written.startswith("/"):  # Absolute: keep it
        return written
    if written.startswith("~"):  # Private: the node comes in front as well
        written = node + written[1:]
    return namespace.rstrip("/") + "/" + written


def remapped(written):
    name = full_name(written)
    for old, new in rules.items():
        if full_name(old) == name:  # The first rule that fits is the last one
            return full_name(new)
    return name


for written in ["cmd_vel", "/cmd_vel", "~/status"]:
    print(f"{written:8} -> {remapped(written)}")

# Robot A stands at (1, 0). Robot B stands at (6, 1) and has turned by 90 degrees.
base_link = {
    "A": np.array([[1, 0, 1], [0, 1, 0], [0, 0, 1]]),
    "B": np.array([[0, -1, 6], [1, 0, 1], [0, 0, 1]]),
}
for robot, pose in base_link.items():
    x, y, _ = pose @ [2, 0, 1]  # 2 m ahead of base_link
    print(f"base_link of {robot}: obstacle at ({x}, {y})")
