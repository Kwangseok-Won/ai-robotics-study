"""Record what ROS 2 does with names, for packages/kinematics/fixtures/ros2-names.json.

Run it inside a ROS 2 container, from the root of this repository:

    source /opt/ros/lyrical/setup.bash
    python3 tools/ros/record_names.py > packages/kinematics/fixtures/ros2-names.json

It asks rclpy to check, expand and create names, starts nodes with remapping rules, runs two
equal robots side by side, looks up a frame that two robots publish, and builds one package per
name. Nothing is written outside a temporary directory.
"""

import json
import os
import pathlib
import subprocess
import sys
import tempfile
import time

CHILD = r"""
import json, sys
import rclpy
from std_msgs.msg import String
from rclpy.exceptions import InvalidNamespaceException, InvalidNodeNameException
asks, node_name, space, args = json.loads(sys.argv[1])
try:
    rclpy.init(args=["prog", *args])
    node = rclpy.create_node(node_name, namespace=space or None)
except Exception as error:
    print(json.dumps({"error": type(error).__name__ + ": " + str(error)})); sys.exit()
got = {"node": node.get_name(), "namespace": node.get_namespace(), "topics": {}, "services": {}}
for ask in asks:
    try: got["topics"][ask] = node.create_publisher(String, ask, 1).topic_name
    except Exception as error: got["topics"][ask] = {"error": type(error).__name__ + ": " + str(error)}
    try: got["services"][ask] = node.resolve_service_name(ask)
    except Exception as error: got["services"][ask] = {"error": type(error).__name__ + ": " + str(error)}
print(json.dumps(got))
"""

ROBOT = r"""
import sys
import rclpy
from geometry_msgs.msg import Twist
from nav_msgs.msg import Odometry
start, written = float(sys.argv[1]), sys.argv[2]
rclpy.init()
node = rclpy.create_node("driver")
x = [start]
def drive(message): x[0] += message.linear.x
node.create_subscription(Twist, written, drive, 10)
odom = node.create_publisher(Odometry, "odom", 10)
def tell():
    message = Odometry(); message.pose.pose.position.x = x[0]; odom.publish(message)
node.create_timer(0.1, tell)
try: rclpy.spin(node)
except BaseException: pass
"""

WATCH = r"""
import json, sys, time
import rclpy
from geometry_msgs.msg import Twist
from nav_msgs.msg import Odometry
rclpy.init(); node = rclpy.create_node("operator"); seen = {}
def spin(seconds):
    end = time.time() + seconds
    while time.time() < end: rclpy.spin_once(node, timeout_sec=0.05)
names = lambda kind: sorted(n for n, t in node.get_topic_names_and_types() if t == [kind])
robots = lambda: sorted((space.rstrip("/") + "/" + name) for name, space in node.get_node_names_and_namespaces() if name != "operator" and name[0] != "_")
start = time.time()
while (len(robots()) < 2 or sum(map(node.count_publishers, names("nav_msgs/msg/Odometry"))) < 2) and time.time() - start < 15: spin(0.2)
spin(1.0)
got = {"nodes": robots(),
       "cmd_vel": names("geometry_msgs/msg/Twist"), "odom": names("nav_msgs/msg/Odometry"), "after": {}}
subs = {name: node.create_subscription(Odometry, name, lambda m, name=name: seen.setdefault(name, []).append(m.pose.pose.position.x), 10) for name in got["odom"]}
def positions():
    seen.clear(); spin(1.2); return {name: sorted(set(values)) for name, values in sorted(seen.items())}
got["before"] = positions()
for name in got["cmd_vel"]:
    pub = node.create_publisher(Twist, name, 10); spin(0.8)
    message = Twist(); message.linear.x = 1.0; pub.publish(message); spin(0.4)
    got["after"][name] = positions()
print(json.dumps(got))
"""

FRAMES = r"""
import json, sys, time
import rclpy
from geometry_msgs.msg import TransformStamped
from rclpy.time import Time
from tf2_ros import Buffer, TransformBroadcaster, TransformListener
children = json.loads(sys.argv[1])
rclpy.init(); casts = []
for i, child in enumerate(children):
    node = rclpy.create_node("driver", namespace="/robot_" + "ab"[i], use_global_arguments=False); casts.append((node, TransformBroadcaster(node), child, [1.0, 6.0][i]))
watch = rclpy.create_node("watcher"); buffer = Buffer(); TransformListener(buffer, watch); seen = {child: [] for child in children}
for k in range(40):
    node, cast, child, x = casts[k % 2]
    t = TransformStamped(); t.header.stamp = node.get_clock().now().to_msg(); t.header.frame_id = "map"; t.child_frame_id = child
    t.transform.translation.x = x; t.transform.rotation.w = 1.0; cast.sendTransform(t)
    end = time.time() + 0.05
    while time.time() < end: rclpy.spin_once(watch, timeout_sec=0.01)
    for name in seen:
        if buffer.can_transform("map", name, Time()): seen[name].append(buffer.lookup_transform("map", name, Time()).transform.translation.x)
print(json.dumps({"topics": sorted({p.topic_name for n, *_ in casts for p in n.publishers if "tf" in p.topic_name}), "seen": {k: sorted(set(v)) for k, v in seen.items()}, "changes": {k: sum(a != b for a, b in zip(v, v[1:])) for k, v in seen.items()}}))
"""

NAMES = [
    # Valid in the ROS 2 design document
    "foo", "abc123", "_foo", "Foo", "BAR", "~", "foo/bar", "~/foo", "{foo}_bar", "foo/{ping}/bar", "foo/_bar", "foo_/bar",
    "foo_", "/foo", "/bar/baz",
    # Not valid in the design document
    "123abc", "123", "  ", "foo bar", "foo//bar", "/~", "~foo", "foo~", "foo~/bar", "foo/~bar", "foo/~/bar", "foo/", "foo__bar",
    # What a beginner tries
    "", "/", "scan", "/scan", "~/scan", "Scan", "robot_b/scan", "/robot_b/scan", "robot b/scan", "/robot-b/scan", "/2robot/scan",
    "2d_scan", "/robot_b/2d_scan", "/robot_b//scan", "/robot_b/scan/", "scan!", "로봇/scan", "cmd-vel", "cmd.vel", "~scan",
    "{node}/scan", "{ns}/scan", "{robot}/scan", "{node/scan", "node}/scan", "{2}/scan", "{}/scan", "__", "/__scan", "{{node}}",
    "a" * 246, "a" * 247, "/" + "a" * 246, "/" + "a" * 247,
]
SCANS = ["scan", "/scan", "~/scan"]


def rules(*texts):
    return ["--ros-args"] + [part for text in texts for part in ("-r", text)]


REMAPS = [
    (SCANS, "laser", "", []),
    (SCANS, "laser", "/robot_b", []),
    (SCANS, "laser", "", rules("scan:=head_scan")),
    (SCANS, "laser", "", rules("/scan:=/head_scan")),
    (SCANS, "laser", "", rules("~/scan:=/head_scan")),
    (SCANS, "laser", "", rules("scan:=~/head_scan")),
    (SCANS, "laser", "", rules("__ns:=/robot_b")),
    (SCANS, "laser", "/robot_a", rules("__ns:=/robot_b")),
    (SCANS, "laser", "", rules("__node:=head_laser")),
    (SCANS, "laser", "", rules("__name:=head_laser")),
    (SCANS, "laser", "", rules("__ns:=/robot_b", "__node:=head_laser", "scan:=head_scan")),
    (SCANS, "laser", "", rules("scan:=head_scan", "__ns:=/robot_b")),
    (SCANS, "laser", "", rules("/scan:=/head_scan", "__ns:=/robot_b")),
    (SCANS, "laser", "", rules("/scan:=scan", "__ns:=/robot_b")),
    (SCANS, "laser", "", rules("/robot_b/scan:=/head_scan", "__ns:=/robot_b")),
    (SCANS, "laser", "", rules("scan:=a", "scan:=b")),
    (SCANS, "laser", "", rules("scan:=a", "a:=b")),
    (SCANS, "laser", "", rules("laser:scan:=head_scan")),
    (SCANS, "laser", "", rules("other:scan:=head_scan")),
    (SCANS, "laser", "", rules("__node:=head_laser", "head_laser:scan:=x", "laser:scan:=y")),
    (SCANS, "laser", "", rules("rostopic://scan:=head_scan")),
    (SCANS, "laser", "", rules("rosservice://scan:=head_scan")),
    (["Scan", "robot_b/scan"], "laser", "", rules("scan:=x")),
    (["foo_bar", "foo__bar"], "laser", "", rules("foo_bar:=x")),
    (["scan"], "laser", "", rules("scan:=foo__bar")),
    (["foo__bar"], "laser", "", rules("foo__bar:=x")),
    (["_scan"], "laser", "", rules("_scan:=scan_")),
    (["scan"], "laser", "", rules("scan:=a/b/c")),
    (["scan"], "laser", "", rules("scan:=/")),
    (["scan"], "laser", "", rules("scan:=a/")),
    (["scan"], "laser", "", rules("scan:=a//b")),
    (["scan"], "laser", "", rules("scan:=2d_scan")),
    (["scan"], "laser", "", rules("scan:=head-scan")),
    (["scan"], "laser", "", rules("scan=head_scan")),
    (["scan"], "laser", "", rules("scan:=")),
    (["scan"], "laser", "", rules(":=scan")),
    (["scan"], "laser", "", rules("scan := head_scan")),
    (["scan"], "laser", "", rules("__ns:=robot_b")),
    (["scan"], "laser", "", rules("__ns:=/robot_b/")),
    (["scan"], "laser", "", rules("__ns:=/2robot")),
    (["scan"], "laser", "", rules("__ns:=/")),
    (["scan"], "laser", "", rules("__node:=2laser")),
    (["scan"], "laser", "", rules("__node:=a/b")),
    (["foo/bar", "scan"], "laser", "", rules("/foo/*:=/fizz")),
    (["foo/bar", "scan"], "laser", "", rules("/foo/**:=/fizz")),
    (["foo/bar", "scan"], "laser", "", rules("/foo/bar:=/fizz/\\1")),
]
ROBOTS = [
    ("cmd_vel", []),
    ("cmd_vel", rules("__node:=driver_b")),
    ("cmd_vel", rules("cmd_vel:=cmd_vel_b")),
    ("cmd_vel", rules("__ns:=/robot_b")),
    ("/cmd_vel", []),
    ("/cmd_vel", rules("__node:=driver_b")),
    ("/cmd_vel", rules("cmd_vel:=cmd_vel_b")),
    ("/cmd_vel", rules("__ns:=/robot_b")),
    ("/cmd_vel", rules("__ns:=/robot_b", "/cmd_vel:=cmd_vel")),
]
PACKAGES = ["wander", "Wander", "wander-bot", "wander_bot", "wander__bot", "wander_", "_wander", "2wander", "w", "wander bot", "방랑"]


def python(code, *args):
    done = subprocess.run([sys.executable, "-c", code, *args], capture_output=True, text=True, timeout=90)
    lines = done.stdout.strip().splitlines()
    return json.loads(lines[-1]) if lines else {"error": done.stderr[-400:]}


def checks():
    from rclpy.expand_topic_name import expand_topic_name
    from rclpy.validate_full_topic_name import validate_full_topic_name
    from rclpy.validate_topic_name import validate_topic_name

    def fault(check, name):
        try:
            check(name)
        except Exception as error:
            text = str(error).splitlines()
            return {"says": text[0].split(": ", 1)[1].rstrip(":"), "at": len(text[-1]) - len(text[-1].lstrip()) - 3}
        return None

    def expanded(name, node, space):
        try:
            return expand_topic_name(name, node, space)
        except Exception as error:
            return {"error": str(error).split(", at ")[0]}

    return {
        "written": [[name, fault(validate_topic_name, name)] for name in NAMES],
        "full": [[name, fault(validate_full_topic_name, name)] for name in NAMES if name],
        "expanded": [
            [name, node, space, expanded(name, node, space)]
            for name in ["ping", "/ping", "~", "~/ping", "foo/ping", "{node}/ping", "{ns}/ping", "{namespace}/ping", "a/{node}/b", "/{ns}", "{robot}/ping"]
            for node, space in (("driver", "/"), ("driver", "/robot_b"), ("laser", "/robot_b/arm"))
        ],
    }


def robots():
    out = []
    for written, args in ROBOTS:
        pair = [subprocess.Popen([sys.executable, "-c", ROBOT, start, written, *extra], stderr=subprocess.DEVNULL) for start, extra in (("0", []), ("5", args))]
        time.sleep(1.5)
        out.append({"written": written, "args": args, **python(WATCH)})
        for robot in pair:
            robot.terminate()
        for robot in pair:
            robot.wait()
        time.sleep(0.5)
    return out


def packages():
    out = []
    for name in PACKAGES:
        for kind in ("ament_python", "ament_cmake"):
            with tempfile.TemporaryDirectory() as home:
                source = pathlib.Path(home, "src")
                source.mkdir()
                run = lambda command, where=home: subprocess.run(["bash", "-c", command, "-", name], cwd=where, capture_output=True, text=True, timeout=180)
                made = run(f'ros2 pkg create --build-type {kind} --node-name hello "$1"', source)
                built = run("colcon build")
                ran = run('source install/setup.bash && ros2 run "$1" hello') if built.returncode == 0 else None
                log = built.stdout + built.stderr
                out.append({
                    "name": name, "kind": kind, "made": made.returncode == 0, "built": built.returncode == 0,
                    "ran": bool(ran and ran.returncode == 0), "says": ran.stdout.strip().splitlines()[-1] if ran and ran.stdout.strip() else "",
                    "warned": "does not follow the naming conventions" in log, "refused": "does not follow naming conventions" in log,
                })
    return out


if __name__ == "__main__":
    record = {
        "ros": os.environ["ROS_DISTRO"],
        **checks(),
        "remapped": [{"asks": asks, "node": node, "namespace": space, "args": args, "got": python(CHILD, json.dumps([asks, node, space, args]))} for asks, node, space, args in REMAPS],
        "created": python(CHILD, json.dumps([[name for name in NAMES if name], "laser", "/robot_b", []]))["topics"],
        "robots": robots(),
        "frames": [{"children": children, **python(FRAMES, json.dumps(children))} for children in (["base_link", "base_link"], ["base_link", "robot_b/base_link"])],
        "packages": packages(),
    }
    json.dump(record, sys.stdout, ensure_ascii=False, separators=(",", ":"))
    print()
