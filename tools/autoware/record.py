"""Drive round one corner of Autoware's sample map and record what the controller does.

Run it inside the container of the planning simulation, as README.md shows. The start and
the goal lie on lane centres, so every drive takes the same road. The output holds ten
samples per second in the frame of the start: x ahead of it and y to its left, in metres
and radians.
"""

import json
import math
import sys
import time
from collections import deque

import rclpy
from autoware_adapi_v1_msgs.srv import (
    ChangeOperationMode,
    ClearRoute,
    InitializeLocalization,
    SetRoutePoints,
)
from autoware_control_msgs.msg import Control
from autoware_planning_msgs.msg import Trajectory
from autoware_vehicle_msgs.msg import SteeringReport
from geometry_msgs.msg import Pose, PoseWithCovarianceStamped
from nav_msgs.msg import Odometry
from rclpy.node import Node
from rclpy.qos import qos_profile_sensor_data
from std_msgs.msg import Header

MAP = Header(frame_id="map")
# x and y in metres and the heading in radians.
START = (3726.573, 73725.811, 0.48175)
GOAL = (3780.212, 73717.993, -1.09127)
TICK = 0.1
# Autoware spaces the plan by 0.1 m behind the car and by 0.1 s of driving ahead of it.
# Keep every second point, from 45 behind the car (4.5 m) to 140 ahead of it.
BEHIND, AHEAD, THIN = 45, 140, 2


def newest(messages, moment):
    """The newest message that had arrived by this moment."""
    return next(message for arrived, message in reversed(messages) if arrived <= moment)


def make_pose(x, y, heading):
    pose = Pose()
    pose.position.x, pose.position.y = x, y
    pose.orientation.z = math.sin(heading / 2)
    pose.orientation.w = math.cos(heading / 2)
    return pose


def from_start(pose):
    """x, y and heading of a pose of the map in the frame of the start."""
    dx, dy = pose.position.x - START[0], pose.position.y - START[1]
    cos, sin = math.cos(START[2]), math.sin(START[2])
    turned = 2 * math.atan2(pose.orientation.z, pose.orientation.w) - START[2]
    heading = math.atan2(math.sin(turned), math.cos(turned))
    return cos * dx + sin * dy, cos * dy - sin * dx, heading


class Driver(Node):
    def __init__(self):
        super().__init__("study_driver")
        self.poses = self.follow(Odometry, "/localization/kinematic_state")
        self.plans = self.follow(Trajectory, "/planning/trajectory")
        self.commands = self.follow(Control, "/control/command/control_cmd")
        self.wheels = self.follow(SteeringReport, "/vehicle/status/steering_status")

    def follow(self, kind, topic):
        """Collect the last messages of a topic with the times at which they arrived."""
        messages = deque(maxlen=20)
        self.create_subscription(
            kind,
            topic,
            lambda message: messages.append((time.time(), message)),
            qos_profile_sensor_data,
        )
        return messages

    def wait(self, duration):
        end = time.monotonic() + duration
        while (left := end - time.monotonic()) > 0:
            rclpy.spin_once(self, timeout_sec=left)

    def ask(self, kind, service, tries=1, **fields):
        """Call a service of Autoware's API, up to `tries` times, one second apart."""
        client = self.create_client(kind, service)
        if not client.wait_for_service(60):
            sys.exit(f"{service} is not there. Is the simulation running?")
        for _ in range(tries):
            future = client.call_async(kind.Request(**fields))
            rclpy.spin_until_future_complete(self, future, timeout_sec=30)
            status = future.result().status if future.done() else None
            if status and status.success:
                return
            self.wait(1)
        sys.exit(f"{service} refused: {status.message if status else 'no answer'}")

    def prepare(self):
        self.ask(ChangeOperationMode, "/api/operation_mode/change_to_stop")
        self.ask(ClearRoute, "/api/routing/clear_route")
        start = PoseWithCovarianceStamped(header=MAP)
        start.pose.pose = make_pose(*START)
        self.ask(InitializeLocalization, "/api/localization/initialize", pose=[start])
        self.wait(3)
        self.ask(
            SetRoutePoints,
            "/api/routing/set_route_points",
            header=MAP,
            goal=make_pose(*GOAL),
        )
        self.wait(3)

    def sample(self):
        """A command with the pose and the plan that the controller had when it made it."""
        # By now everything that arrived before the last command but one has been read.
        _, command = self.commands[-2]
        made = command.stamp.sec + command.stamp.nanosec * 1e-9
        odometry, plan, wheel = (
            newest(messages, made) for messages in (self.poses, self.plans, self.wheels)
        )
        x, y, heading = from_start(odometry.pose.pose)
        points = [from_start(point.pose) for point in plan.points]
        near = min(range(len(points)), key=lambda i: math.dist(points[i][:2], (x, y)))
        px, py, along = points[near]
        piece = points[max(0, near - BEHIND) : near + AHEAD + 1 : THIN]
        return {
            "x": x,
            "y": y,
            "heading": heading,
            "speed": odometry.twist.twist.linear.x,
            "command": command.lateral.steering_tire_angle,
            "wheel": wheel.steering_tire_angle,
            # Distance from the plan, positive when the car is to its left.
            "offset": math.cos(along) * (y - py) - math.sin(along) * (x - px),
            "plan": [point[:2] for point in piece],
        }

    def record(self):
        """Samples from the moment the car moves until it has stood still for a second."""
        rows, still = [], 0
        begun = due = time.monotonic()
        while still < 1 / TICK:
            due += TICK
            self.wait(due - time.monotonic())
            row = self.sample()
            moving = row["speed"] > 0.05
            if rows or moving:
                rows.append(row)
                still = 0 if moving else still + 1
            elif due - begun > 30:
                sys.exit("The car has not moved for 30 seconds. Is something in its way?")
        return rows


def rounded(value):
    if isinstance(value, (list, tuple)):
        return [rounded(item) for item in value]
    return round(value, 4)


def main():
    rclpy.init()
    driver = Driver()
    driver.prepare()
    # The mode becomes available once the plan has arrived.
    driver.ask(ChangeOperationMode, "/api/operation_mode/change_to_autonomous", tries=30)
    rows = driver.record()
    drive = {name: rounded([row[name] for row in rows]) for name in rows[0]}
    with open(sys.argv[1], "w", encoding="utf-8") as file:
        json.dump({"tick": TICK, **drive}, file)
    print(f"Drive: {len(rows) * TICK:.1f} s, up to {max(drive['speed']):.2f} m/s")
    for name in ("command", "wheel"):
        print(f"Largest {name} angle: {math.degrees(max(map(abs, drive[name]))):.1f} deg")


if __name__ == "__main__":
    main()
