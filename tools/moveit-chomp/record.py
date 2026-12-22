"""Record how MoveIt 2's CHOMP planner moves the paths of a Panda arm away from a pole.

Run it inside the container moveit/moveit2:lyrical-release, as README.md shows. No screen
and no robot are needed. CHOMP reads its parameters when the node starts, so every plan
runs in a process of its own. Lengths are in metres, angles in radians, and positions are
in the frame of the arm's base: x ahead of it, y to its left and z up.
"""

import json
import os
import re
import subprocess
import sys
from pathlib import Path

# The arm turns its base from -1 to 1 rad while the other six joints keep the ready pose.
READY = [-0.785398, 0.0, -2.356194, 0.0, 1.570796, 0.785398]
START, GOAL = [-1.0, *READY], [1.0, *READY]
# The hand above the base, where the arm can turn behind the pole.
ABOVE = [0.0, -1.1, 0.0, -1.5, 0.0, 1.8, 0.785398]
POLE_RADIUS, POLE_HEIGHT = 0.04, 1.2
NEAR, FAR = 0.26, 0.30

# CHOMP updates every point of the path at each iteration, so a run gives the same path again.
BASE = {"use_stochastic_descent": False}
# CHOMP hands out a path only when it calls the plan a success. With this threshold it
# always does, right after the wanted number of updates, so the paths on the way can be read.
WATCH = {**BASE, "max_iterations": 100000, "collision_threshold": 1e9}

SCENES = [
    {"name": "far", "pole": FAR, "legs": [(START, GOAL)], "updates": [0, 1, 2, 3, 4, 5, 9]},
    {"name": "near", "pole": NEAR, "legs": [(START, GOAL)], "updates": [0, 1, 2, 3, 4]},
    {"name": "via", "pole": NEAR, "legs": [(START, ABOVE), (ABOVE, GOAL)], "updates": [0, 1]},
]
# Other settings and another planner for the scene in which CHOMP stays stuck.
TRIALS = [
    {"name": "random point", "params": {}},
    {"name": "learning rate 0.002", "params": {**BASE, "learning_rate": 0.002}},
    {"name": "ridge factor 0.001", "params": {**BASE, "ridge_factor": 0.001}},
    {"name": "failure recovery", "params": {**BASE, "enable_failure_recovery": True}},
    {"name": "OMPL", "pipeline": "ompl", "params": {}},
]
SAMPLES = 21


def plan(job):
    """Plan once and print the result as one line of JSON. Needs a fresh process."""
    import numpy as np
    from geometry_msgs.msg import Pose
    from moveit.core.collision_detection import CollisionRequest, CollisionResult
    from moveit.core.robot_state import RobotState
    from moveit.planning import MoveItPy, PlanRequestParameters
    from moveit_configs_utils import MoveItConfigsBuilder
    from moveit_msgs.msg import CollisionObject
    from rclpy.logging import LoggingSeverity, set_logger_level
    from shape_msgs.msg import SolidPrimitive

    pipeline = job.get("pipeline", "chomp")
    config = (
        MoveItConfigsBuilder("moveit_resources_panda")
        .robot_description(file_path="config/panda.urdf.xacro")
        .planning_pipelines(pipelines=[pipeline])
        .to_moveit_configs()
        .to_dict()
    )
    config[pipeline].update(job["params"])
    # Keep CHOMP's own 101 points instead of the points of the time parameterization.
    config[pipeline].pop("response_adapters", None)
    config["planning_scene_monitor_options"] = {
        "name": "planning_scene_monitor",
        "robot_description": "robot_description",
        "joint_state_topic": "/joint_states",
        "attached_collision_object_topic": "/moveit_cpp/planning_scene_monitor",
        "publish_planning_scene_topic": "/moveit_cpp/publish_planning_scene",
        "monitored_planning_scene_topic": "/moveit_cpp/monitored_planning_scene",
        "wait_for_initial_state_timeout": 0.0,
    }
    config["planning_pipelines"] = {"pipeline_names": [pipeline]}
    robot = MoveItPy(node_name="moveit_py", config_dict=config)
    if job.get("costs"):
        set_logger_level("", LoggingSeverity.DEBUG)
    arm = robot.get_planning_component("panda_arm")
    monitor = robot.get_planning_scene_monitor()
    model = robot.get_robot_model()

    def put_pole(radius):
        pole = CollisionObject(id="pole", operation=CollisionObject.ADD)
        pole.header.frame_id = "panda_link0"
        shape = SolidPrimitive(type=SolidPrimitive.CYLINDER)
        shape.dimensions = [POLE_HEIGHT, radius]
        pose = Pose()
        pose.position.x, pose.position.z = job["pole"], POLE_HEIGHT / 2
        pole.primitives.append(shape)
        pole.primitive_poses.append(pose)
        with monitor.read_write() as scene:
            scene.apply_collision_object(pole)
            scene.current_state.update()

    def state_at(angles):
        state = RobotState(model)
        state.set_to_default_values()
        state.set_joint_group_positions("panda_arm", np.array(angles, dtype=float))
        state.update()
        return state

    def touches(state):
        with monitor.read_only() as scene:
            request, result = CollisionRequest(), CollisionResult()
            request.joint_model_group_name = "panda_arm"
            scene.check_collision(
                collision_request=request, collision_result=result, state=state
            )
            return bool(result.collision)

    def distances(states):
        """Distance from the arm to the pole at each state, by growing the pole in 5 mm steps.

        A state that touches the pole gets a negative number: how much smaller the radius
        of the pole would have to be. None means that even a radius of 4 mm is too large.
        """
        found, waiting = [None] * len(states), list(range(len(states)))
        for step, grow in enumerate(np.arange(0.004 - POLE_RADIUS, 0.4, 0.005)):
            put_pole(POLE_RADIUS + float(grow))
            for i in [i for i in waiting if touches(states[i])]:
                waiting.remove(i)
                if step > 0:
                    found[i] = round(float(grow) - 0.0025, 4)
        put_pole(POLE_RADIUS)
        return found

    def points_of(state):
        """Elbow, wrist, flange and the point between the fingertips."""
        hand = state.get_global_link_transform("panda_hand")
        places = [
            state.get_global_link_transform(link)[:3, 3]
            for link in ("panda_link4", "panda_link6", "panda_link8")
        ]
        places.append(hand[:3, 3] + 0.1034 * hand[:3, 2])
        return [[round(float(v), 3) for v in place] for place in places]

    put_pole(POLE_RADIUS)
    arm.set_start_state(robot_state=state_at(job["start"]))
    arm.set_goal_state(robot_state=state_at(job["goal"]))
    request = PlanRequestParameters(robot, "")
    request.planning_pipeline = pipeline
    request.planning_attempts = 1
    request.planning_time = 10.0
    request.max_velocity_scaling_factor = 1.0
    request.max_acceleration_scaling_factor = 1.0
    result = arm.plan(single_plan_parameters=request)
    answer = {"success": bool(result)}
    if result:
        path = result.trajectory.get_robot_trajectory_msg().joint_trajectory.points
        states = [state_at(point.positions) for point in path]
        answer["points"] = len(states)
        answer["touching"] = sum(touches(state) for state in states)
        if job.get("measure"):
            kept = np.linspace(0, len(states) - 1, SAMPLES).round().astype(int)
            answer["arm"] = [points_of(states[i]) for i in kept]
            answer["touch"] = [touches(states[i]) for i in kept]
            answer["distance"] = distances([states[i] for i in kept])
    print("ANSWER " + json.dumps(answer), flush=True)
    os._exit(0)  # MoveItPy's threads can hang while Python shuts down.


def run(job):
    """Plan in a new process and read its answer and CHOMP's own report from the log."""
    done = subprocess.run(
        [sys.executable, __file__, "--plan", json.dumps(job)],
        capture_output=True,
        text=True,
        timeout=120,
    )
    log = done.stdout + done.stderr
    lines = [line for line in done.stdout.splitlines() if line.startswith("ANSWER ")]
    if not lines:
        sys.exit(f"{job['name']} gave no answer:\n{log[-3000:]}")
    answer = json.loads(lines[-1][7:])
    costs = re.findall(r"Collision cost ([\d.]+), smoothness cost: ([\d.]+)", log)
    answer["cost"] = [round(float(obstacle), 2) for obstacle, _ in costs]
    # The number of updates after which the path had the lowest cost. MoveIt returns that path.
    totals = [float(obstacle) + float(smooth) for obstacle, smooth in costs]
    answer["best"] = totals.index(min(totals)) if totals else None
    answer["iterations"] = [int(n) for n in re.findall(r"Terminated after (\d+) iterations", log)]
    return answer


def version():
    """The MoveIt release and the ROS 2 release of this container."""
    from ament_index_python.packages import get_package_share_directory

    package = Path(get_package_share_directory("moveit_core"), "package.xml")
    number = re.search(r"<version>([\d.]+)</version>", package.read_text(encoding="utf-8"))
    return f"MoveIt {number[1]} (ROS 2 {os.environ['ROS_DISTRO'].capitalize()})"


def record(path):
    scenes = []
    for scene in SCENES:
        legs = []
        for start, goal in scene["legs"]:
            job = {"name": scene["name"], "pole": scene["pole"], "start": start, "goal": goal}
            result = run({**job, "params": BASE, "costs": True})
            frames = []
            for updates in scene["updates"]:
                params = {**WATCH, "max_iterations_after_collision_free": updates}
                frame = run({**job, "params": params, "costs": True, "measure": True})
                if frame["best"] != updates:
                    sys.exit(f"{scene['name']}: asked for {updates}, got {frame['best']}")
                frames.append(frame)
            legs.append(
                {
                    "success": result["success"],
                    "iterations": result["iterations"][-1],
                    "cost": result["cost"],
                    "frames": [
                        {
                            "updates": updates,
                            **{key: frame[key] for key in ("touching", "touch", "distance", "arm")},
                        }
                        for updates, frame in zip(scene["updates"], frames, strict=True)
                    ],
                }
            )
            print(
                scene["name"],
                "success" if result["success"] else "stuck",
                "after",
                result["iterations"][-1],
                "iterations; touching points",
                [frame["touching"] for frame in frames],
                flush=True,
            )
        scenes.append({"name": scene["name"], "pole": scene["pole"], "legs": legs})
    trials = []
    for trial in TRIALS:
        result = run({"pole": NEAR, "start": START, "goal": GOAL, **trial})
        trials.append(
            {
                "name": trial["name"],
                "success": result["success"],
                "iterations": result["iterations"],
            }
        )
        print(trials[-1], flush=True)
    with open(path, "w", encoding="utf-8") as file:
        source = f"{version()}, recorded with tools/moveit-chomp"
        data = {"source": source, "radius": POLE_RADIUS, "scenes": scenes, "trials": trials}
        json.dump(data, file, separators=(",", ":"))
        file.write("\n")


if __name__ == "__main__":
    if sys.argv[1] == "--plan":
        plan(json.loads(sys.argv[2]))
    else:
        record(sys.argv[1])
