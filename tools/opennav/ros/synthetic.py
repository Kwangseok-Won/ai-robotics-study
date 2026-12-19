"""Replay ideal measurements for a 1.5 m straight segment. No motion commands."""

from math import cos, pi, sin

STEP = pi / 180
PERIOD = 0.1


def motion(seconds):
    """Stand still for 4 s, travel east for 10 s, then stay at x=3."""
    return 1.5 + 0.15 * min(max(seconds - 4, 0), 10), 0.15 if 4 <= seconds < 14 else 0.0


def ray(x, angle):
    """Distance from (x, 4.5) to the warehouse boundary or shelf."""
    dx, dy = cos(angle), sin(angle)
    hits = []
    if abs(dy) > 1e-12:
        hits.append(((7 if dy > 0 else 0) - 4.5) / dy)
    if abs(dx) > 1e-12:
        hits.append(((10 if dx > 0 else 0) - x) / dx)
    # The origin is west of the shelf and inside its y interval. A ray
    # missing the west face must already be outside that interval.
    if dx > 1e-12:
        along = (4 - x) / dx
        if 2 <= 4.5 + along * dy <= 5:
            hits.append(along)
    return min(hits)


def main():
    import rclpy
    from nav_msgs.msg import Odometry
    from sensor_msgs.msg import Imu, LaserScan

    with rclpy.init():
        node = rclpy.create_node("synthetic_warehouse")
        wheel = node.create_publisher(Odometry, "/wheel/odometry", 5)
        gyro = node.create_publisher(Imu, "/imu/data", 5)
        lidar = node.create_publisher(LaserScan, "/scan", 5)
        odom = Odometry()
        odom.header.frame_id = "odom"
        odom.child_frame_id = "base_link"
        odom.pose.pose.orientation.w = 1.0
        odom.twist.covariance[0] = 0.0001
        imu = Imu()
        imu.header.frame_id = "base_link"
        imu.orientation_covariance[0] = -1.0
        imu.linear_acceleration_covariance[0] = -1.0
        imu.angular_velocity_covariance[8] = 0.0001
        scan = LaserScan()
        scan.header.frame_id = "base_link"
        scan.angle_min, scan.angle_max = -pi, pi - STEP
        scan.angle_increment = STEP
        scan.scan_time = PERIOD
        scan.range_min, scan.range_max = 0.05, 12.0
        start = node.get_clock().now()

        def publish():
            now = node.get_clock().now()
            x, speed = motion((now - start).nanoseconds * 1e-9)
            odom.header.stamp = imu.header.stamp = scan.header.stamp = now.to_msg()
            odom.pose.pose.position.x = x - 1.5
            odom.twist.twist.linear.x = speed
            scan.ranges = [ray(x, -pi + i * STEP) for i in range(360)]
            wheel.publish(odom)
            gyro.publish(imu)
            lidar.publish(scan)

        node.create_timer(PERIOD, publish)
        try:
            rclpy.spin(node)
        finally:
            node.destroy_node()


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        pass
