"""Offline checks for the paired Gazebo Jetty and RViz2 configurations."""

import math
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

import yaml

HERE = Path(__file__).resolve().parent
WORLD = ET.parse(HERE / "wall.sdf").find("world")
ROBOT = WORLD.find("model[@name='robot']")
WALL = WORLD.find("model[@name='wall']")
SENSOR = ROBOT.find("link[@name='base_link']/sensor")
VIEW = yaml.safe_load((HERE / "scan.rviz").read_text(encoding="utf-8"))[
    "Visualization Manager"
]


def numbers(element, path):
    return tuple(map(float, element.findtext(path).split()))


class WallDemo(unittest.TestCase):
    def test_static_geometry(self):
        self.assertEqual(numbers(ROBOT, "pose"), (1, 1, 0, 0, 0, 0))
        self.assertEqual(numbers(SENSOR, "pose"), (0.25, 0, 0.4, 0, 0, 0))
        self.assertEqual(numbers(WALL, "pose"), (4.05, 1, 0.75, 0, 0, 0))
        for model, size in [(ROBOT, (0.6, 0.45, 0.30)), (WALL, (0.1, 8, 1.5))]:
            self.assertEqual(model.findtext("static"), "true")
            for kind in ("visual", "collision"):
                box = model.find(f"link/{kind}")
                self.assertEqual(numbers(box, "geometry/box/size"), size)
                if model is ROBOT:
                    self.assertEqual(numbers(box, "pose"), (0, 0, 0.15, 0, 0, 0))

    def test_lidar(self):
        plugin = WORLD.find("plugin[@name='gz::sim::systems::Sensors']")
        self.assertEqual(plugin.findtext("render_engine"), "ogre2")
        self.assertEqual(SENSOR.get("type"), "gpu_lidar")
        self.assertEqual(SENSOR.findtext("frame_id"), "laser")
        self.assertEqual(SENSOR.findtext("topic"), "/scan")
        self.assertEqual(float(SENSOR.findtext("update_rate")), 10)
        self.assertIsNone(SENSOR.find(".//noise"))
        vertical = SENSOR.find("lidar/scan/vertical")
        self.assertEqual(int(vertical.findtext("samples")), 1)
        for bound in ("min_angle", "max_angle"):
            self.assertEqual(float(vertical.findtext(bound)), 0)

    def test_five_hits_on_front_face(self):
        x, y, z = [
            a + b for a, b in zip(numbers(ROBOT, "pose")[:3], numbers(SENSOR, "pose"))
        ]
        cx, cy, cz = numbers(WALL, "pose")[:3]
        depth, width, height = numbers(WALL, "link/visual/geometry/box/size")
        self.assertLess(abs(z - cz), height / 2)
        horizontal = SENSOR.find("lidar/scan/horizontal")
        count = int(horizontal.findtext("samples"))
        self.assertEqual(count, 5)
        self.assertEqual(float(horizontal.findtext("resolution")), 1)
        a = float(horizontal.findtext("min_angle"))
        b = float(horizontal.findtext("max_angle"))
        self.assertAlmostEqual(a, -math.pi / 6)
        self.assertAlmostEqual(b, math.pi / 6)
        limits = SENSOR.find("lidar/range")
        low, high = (float(limits.findtext(key)) for key in ("min", "max"))
        self.assertEqual((low, high), (0.1, 6))
        distances = []
        for i in range(count):
            angle = a + i * (b - a) / (count - 1)
            distance = (cx - depth / 2 - x) / math.cos(angle)
            self.assertTrue(low <= distance <= high)
            self.assertLess(abs(y + distance * math.sin(angle) - cy), width / 2)
            distances.append(round(distance, 3))
        self.assertEqual(distances, [3.175, 2.847, 2.75, 2.847, 3.175])

    def test_rviz_subscription(self):
        self.assertEqual(VIEW["Global Options"]["Fixed Frame"], "world")
        enabled = {d["Class"]: d for d in VIEW["Displays"] if d["Enabled"]}
        self.assertIn("rviz_default_plugins/TF", enabled)
        topic = enabled["rviz_default_plugins/LaserScan"]["Topic"]
        self.assertEqual(topic["Value"], SENSOR.findtext("topic"))
        self.assertEqual(topic["Reliability Policy"], "Best Effort")
        self.assertEqual(topic["Durability Policy"], "Volatile")


if __name__ == "__main__":
    unittest.main()
