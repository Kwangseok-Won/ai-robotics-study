# Turn joint 2 and check the gap to each disk in metres.
from math import cos, hypot, radians, sin

joint_1_deg = 230
joint_2_deg = 0
link_radius = 0.05
disks = {
    "A": (-1.25, -1.55, 0.30),
    "B": (-0.90, 0.10, 0.20),
    "C": (-0.10, -0.95, 0.20),
}

for name, (cx, cy, radius) in disks.items():
    x, y = 0, 0
    gaps = []
    for angle in [joint_1_deg, joint_1_deg + joint_2_deg]:
        ux, uy = cos(radians(angle)), sin(radians(angle))
        # Project the disk centre onto the 1 m link.
        along = (cx - x) * ux + (cy - y) * uy
        t = min(1, max(0, along))
        distance = hypot(cx - x - t * ux, cy - y - t * uy)
        gaps.append(distance - radius - link_radius)
        x, y = x + ux, y + uy
    print(f"Disk {name} gap = {min(gaps):.4f} m")
