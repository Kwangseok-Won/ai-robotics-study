"""Data and interface checks. These tests do not start a ROS graph."""

import math
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, patch

import yaml

import get_path
from synthetic import STEP, motion, ray
from watch_cart import cart_cells

HERE = Path(__file__).resolve().parent
DATA = HERE.parent / "data"


def read_yaml(name):
    return yaml.safe_load((HERE / name).read_text(encoding="utf-8"))


def costmap_params(name):
    return read_yaml(name)["global_costmap"]["global_costmap"]["ros__parameters"]


class Warehouse(unittest.TestCase):
    def test_static_shelf_in_map_coordinates(self):
        info = read_yaml(DATA / "warehouse.yaml")
        self.assertEqual(info["origin"], [0, 0, 0])
        self.assertEqual(info["resolution"], 0.1)
        self.assertEqual(info["negate"], 0)
        magic, w, h, peak, data = (DATA / info["image"]).read_bytes().split(maxsplit=4)
        self.assertEqual((magic, w, h, peak), (b"P5", b"100", b"70", b"255"))
        self.assertEqual(len(data), 7000)
        # PGM starts at the top, whereas map y starts at the bottom.
        for index, value in enumerate(data):
            row, x = divmod(index, 100)
            y = 69 - row
            probability = 1 - value / 255
            if 40 <= x < 60 and 20 <= y < 50:
                self.assertGreater(probability, info["occupied_thresh"])
            else:
                self.assertLess(probability, info["free_thresh"])

    def test_commander_contract_without_ros(self):
        nav = Mock(spec=["waitUntilNav2Active", "get_clock", "getPath", "getTaskError"])
        start, goal = Mock(), Mock()
        for obj, x in [(start, 1.5), (goal, 8.5)]:
            obj.pose.position.x, obj.pose.position.y = x, 4.5
        nav.getPath.return_value = SimpleNamespace(
            header=SimpleNamespace(frame_id="map"), poses=[start, goal]
        )
        with patch.object(get_path, "pose", side_effect=[start, goal]) as pose:
            points = get_path.request_path(nav)
        self.assertEqual(points, [(1.5, 4.5), (8.5, 4.5)])
        self.assertEqual([call.args[:2] for call in pose.call_args_list], points)
        nav.waitUntilNav2Active.assert_called_once_with(
            localizer="map_server", navigator="planner_server"
        )
        nav.getPath.assert_called_once_with(
            start, goal, planner_id="GridBased", use_start=True
        )
        nav.getPath.return_value = None
        with patch.object(get_path, "pose"), self.assertRaises(RuntimeError):
            get_path.request_path(nav)

    def test_costmap_layers(self):
        params = costmap_params("planner.yaml")
        self.assertEqual(params["resolution"], 0.1)
        self.assertEqual(params["robot_radius"], 0.25)
        self.assertEqual(params["plugins"], ["static_layer", "inflation_layer"])
        for overlay in ("npvl.yaml", "stvl.yaml"):
            cfg = costmap_params(overlay)
            self.assertEqual(
                cfg["plugins"], ["static_layer", "cart_layer", "inflation_layer"]
            )
            source = cfg["cart_layer"]["cart"]
            self.assertEqual(source["topic"], "/warehouse/obstacles")
            self.assertEqual(source["data_type"], "PointCloud2")
            self.assertLess(source["min_obstacle_height"], 0.75)
            self.assertGreater(source["max_obstacle_height"], 1.5)

    def test_cart_counter_excludes_shelf_and_inflation(self):
        origin = SimpleNamespace(
            position=SimpleNamespace(x=0, y=0), orientation=SimpleNamespace(w=1)
        )
        grid = SimpleNamespace(
            header=SimpleNamespace(frame_id="map"),
            metadata=SimpleNamespace(size_x=100, size_y=70, resolution=0.1, origin=origin),
            data=bytearray(7000),
        )
        grid.data[4942] = 254
        grid.data[5241] = 253
        grid.data[5243] = 255
        self.assertEqual(cart_cells(grid), 0)
        for index in [5242, 5247, 5742, 5747]:
            grid.data[index] = 254
        self.assertEqual(cart_cells(grid), 4)
        grid.metadata.resolution = 1.0
        with self.assertRaises(ValueError):
            cart_cells(grid)

    def test_synthetic_motion_and_ranges(self):
        self.assertEqual(motion(0), (1.5, 0.0))
        self.assertEqual(motion(9), (2.25, 0.15))
        self.assertEqual(motion(15), (3.0, 0.0))
        for x in (1.5, 2.25, 3.0):
            distances = [ray(x, -math.pi + i * STEP) for i in range(360)]
            self.assertTrue(all(0.05 <= r <= 12 for r in distances))
            self.assertEqual(distances[0], x)
            self.assertEqual(distances[90], 4.5)
            self.assertEqual(distances[180], 4 - x)
            self.assertEqual(distances[270], 2.5)
            self.assertAlmostEqual(distances[225], 2.5 * math.sqrt(2))

    def test_mapping_and_coverage(self):
        ekf = read_yaml("ekf.yaml")["ekf_filter_node"]["ros__parameters"]
        slam = read_yaml("slam.yaml")["slam_toolbox"]["ros__parameters"]
        self.assertEqual(ekf["world_frame"], slam["odom_frame"])
        self.assertEqual(ekf["base_link_frame"], slam["base_frame"])
        for key, index in [("odom0_config", 6), ("imu0_config", 11)]:
            self.assertEqual(ekf[key], [i == index for i in range(15)])
        goal = read_yaml("coverage_goal.yaml")
        self.assertFalse(goal["generate_path"] or goal["generate_route"])
        self.assertEqual(goal["swath_mode"]["mode"], "SET_ANGLE")
        self.assertAlmostEqual(goal["swath_mode"]["best_angle"], math.pi / 2)
        ring = goal["polygons"][0]["coordinates"]
        self.assertEqual(ring[0], ring[-1])
        self.assertEqual(max(point["axis1"] for point in ring), 3.5)


if __name__ == "__main__":
    unittest.main()
