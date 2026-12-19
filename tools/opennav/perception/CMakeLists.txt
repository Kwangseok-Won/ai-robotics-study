cmake_minimum_required(VERSION 3.20)
project(warehouse_perception)

find_package(ament_cmake REQUIRED)
find_package(PCL REQUIRED COMPONENTS common io)
find_package(pcl_conversions REQUIRED)
find_package(radar_msgs REQUIRED)
find_package(rclcpp REQUIRED)
find_package(sensor_msgs REQUIRED)
find_package(tinyxml2 REQUIRED)
find_package(vision_msgs REQUIRED)

add_executable(warehouse warehouse.cpp)
target_compile_features(warehouse PRIVATE cxx_std_20)
target_link_libraries(warehouse PRIVATE
  pcl_common pcl_io pcl_conversions::pcl_conversions
  radar_msgs::radar_msgs rclcpp::rclcpp sensor_msgs::sensor_msgs
  tinyxml2::tinyxml2 vision_msgs::vision_msgs)

option(WITH_OPEN3D "Cross-check the PCL points with Perception Open3D" OFF)
if(WITH_OPEN3D)
  find_package(open3d_conversions REQUIRED)
  target_link_libraries(warehouse PRIVATE open3d_conversions::open3d_conversions)
  target_compile_definitions(warehouse PRIVATE WITH_OPEN3D)
endif()

install(TARGETS warehouse DESTINATION lib/${PROJECT_NAME})
ament_package()
