# Turn joint 2 and check the gap to each disk in metres.
import numpy as np

joint_1_deg = 230
joint_2_deg = 0
link_radius = 0.05
disks = {
    "A": (-1.25, -1.55, 0.30),
    "B": (-0.90, 0.10, 0.20),
    "C": (-0.10, -0.95, 0.20),
}

angles = np.deg2rad([joint_1_deg, joint_1_deg + joint_2_deg])
links = np.column_stack((np.cos(angles), np.sin(angles)))

for name, (cx, cy, radius) in disks.items():
    start = np.zeros(2)
    gaps = []
    for link in links:
        offset = np.array([cx, cy]) - start
        # Project the disk centre onto the 1 m link, including its endpoints.
        t = np.clip(np.dot(offset, link), 0, 1)
        distance = np.linalg.norm(offset - t * link)
        gaps.append(distance - radius - link_radius)
        start += link
    print(f"Disk {name} gap = {min(gaps):.4f} m")
