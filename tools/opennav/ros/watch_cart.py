"""Compare the sensor frame size with lethal cells in the cart's footprint."""

import math


def cart_cells(costmap):
    """Raw Nav2 cost 254 marks obstacles. Ignore inflation and unknown cells."""
    meta = costmap.metadata
    origin = meta.origin.position
    if (
        costmap.header.frame_id != "map"
        or (meta.size_x, meta.size_y) != (100, 70)
        or not math.isclose(meta.resolution, 0.1, abs_tol=1e-6)
        or (origin.x, origin.y) != (0.0, 0.0)
        or abs(meta.origin.orientation.w) != 1.0
    ):
        raise ValueError("Expected the axis-aligned warehouse map.")
    # x in [4, 5), y in [5, 6). ROS grid row zero is at the bottom.
    return sum(
        costmap.data[y * meta.size_x + x] == 254
        for y in range(50, 60)
        for x in range(40, 50)
    )


def main():
    import rclpy
    from nav2_msgs.msg import Costmap
    from sensor_msgs.msg import PointCloud2

    with rclpy.init():
        node = rclpy.create_node("watch_cart")

        def report(msg):
            stamp = msg.header.stamp
            if isinstance(msg, PointCloud2):
                detail = f"observed points = {msg.width * msg.height}"
            else:
                detail = f"lethal cells in cart area = {cart_cells(msg)}"
            print(f"{stamp.sec}.{stamp.nanosec // 1000000:03d}  {detail}", flush=True)

        node.create_subscription(PointCloud2, "/warehouse/obstacles", report, 5)
        node.create_subscription(Costmap, "/global_costmap/costmap_raw", report, 5)
        try:
            rclpy.spin(node)
        finally:
            node.destroy_node()


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        pass
