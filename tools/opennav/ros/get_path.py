"""Request one Nav2 path in map coordinates, without executing it."""

from math import dist


def pose(x, y, stamp):
    from geometry_msgs.msg import PoseStamped

    result = PoseStamped()
    result.header.frame_id = "map"
    result.header.stamp = stamp
    result.pose.position.x = x
    result.pose.position.y = y
    result.pose.orientation.w = 1.0
    return result


def request_path(nav):
    # The default wait would require AMCL and the behavior tree navigator.
    nav.waitUntilNav2Active(navigator="planner_server", localizer="map_server")
    stamp = nav.get_clock().now().to_msg()
    start = pose(1.5, 4.5, stamp)
    goal = pose(8.5, 4.5, stamp)
    path = nav.getPath(start, goal, planner_id="GridBased", use_start=True)
    if path is None:
        raise RuntimeError(f"Planning failed: {nav.getTaskError()}")
    if path.header.frame_id != "map" or len(path.poses) < 2:
        raise RuntimeError("Expected at least two poses in the map frame.")
    return [(p.pose.position.x, p.pose.position.y) for p in path.poses]


def main():
    import rclpy
    from nav2_simple_commander.robot_navigator import BasicNavigator

    with rclpy.init():
        nav = BasicNavigator()
        try:
            points = request_path(nav)
        finally:
            nav.destroy_node()

    length = sum(dist(a, b) for a, b in zip(points, points[1:]))
    print(f"map: {len(points)} poses, path length = {length:.3f} m")
    print(f"First: {points[0]}, last: {points[-1]}")
    print(f"Y range: {min(y for _, y in points):.3f} to {max(y for _, y in points):.3f} m")


if __name__ == "__main__":
    main()
