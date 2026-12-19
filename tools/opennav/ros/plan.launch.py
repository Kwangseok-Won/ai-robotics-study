"""Map and global planning only. No controller or navigation behavior tree."""

from pathlib import Path

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, OpaqueFunction
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node

HERE = Path(__file__).resolve().parent


def planning_nodes(context):
    layer = LaunchConfiguration("layer").perform(context)
    configs = [str(HERE / "planner.yaml")]
    if layer != "static":
        configs.append(str(HERE / f"{layer}.yaml"))
    return [
        Node(
            package="tf2_ros",
            executable="static_transform_publisher",
            arguments=[
                "--frame-id", "map", "--child-frame-id", "base_link",
                "--x", "1.5", "--y", "4.5", "--z", "0",
            ],
        ),
        Node(
            package="nav2_map_server",
            executable="map_server",
            name="map_server",
            parameters=[{"yaml_filename": str(HERE.parent / "data" / "warehouse.yaml")}],
            output="screen",
        ),
        Node(
            package="nav2_planner",
            executable="planner_server",
            name="planner_server",
            parameters=configs,
            output="screen",
        ),
        Node(
            package="nav2_lifecycle_manager",
            executable="lifecycle_manager",
            name="planning_manager",
            parameters=[{"autostart": True, "node_names": ["map_server", "planner_server"]}],
            output="screen",
        ),
    ]


def generate_launch_description():
    return LaunchDescription([
        DeclareLaunchArgument(
            "layer", default_value="static", choices=["static", "npvl", "stvl"]
        ),
        OpaqueFunction(function=planning_nodes),
    ])
