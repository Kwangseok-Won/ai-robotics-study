# A robot on a line. It obeys cmd_vel and tells its position on odom.
import rclpy
from geometry_msgs.msg import Twist
from nav_msgs.msg import Odometry
from rclpy.executors import ExternalShutdownException
from rclpy.node import Node


class Driver(Node):
    def __init__(self):
        super().__init__("driver")
        self.x = self.declare_parameter("start_x", 0.0).value
        # Relative names: ROS 2 puts the namespace in front of them.
        commands = self.create_subscription(Twist, "cmd_vel", self.drive, 10)
        self.odom = self.create_publisher(Odometry, "odom", 10)
        self.create_timer(0.5, self.tell)
        self.get_logger().info(
            f"hears {commands.topic_name}, tells {self.odom.topic_name}"
        )

    def drive(self, command):
        self.x += command.linear.x  # One command moves the robot for 1 s.
        self.get_logger().info(f"now at {self.x} m")

    def tell(self):
        message = Odometry()
        message.pose.pose.position.x = self.x
        self.odom.publish(message)


rclpy.init()
try:
    rclpy.spin(Driver())
except (KeyboardInterrupt, ExternalShutdownException):
    pass
