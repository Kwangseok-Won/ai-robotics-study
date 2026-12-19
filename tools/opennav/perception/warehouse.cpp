#include <chrono>
#include <cmath>
#include <memory>
#include <stdexcept>
#include <string>

#include <pcl/io/pcd_io.h>
#include <pcl_conversions/pcl_conversions.h>
#include <radar_msgs/msg/radar_scan.hpp>
#include <rclcpp/rclcpp.hpp>
#include <sensor_msgs/msg/point_cloud2.hpp>
#include <tinyxml2.h>
#include <vision_msgs/msg/detection2_d_array.hpp>
#ifdef WITH_OPEN3D
#include <open3d_conversions/open3d_conversions.hpp>
#endif

using Cloud = sensor_msgs::msg::PointCloud2;
using Boxes = vision_msgs::msg::Detection2DArray;
using Scan = radar_msgs::msg::RadarScan;

// Replay the supplied CVAT image annotations, not a trained classifier.
Boxes annotations(const std::string &path) {
  tinyxml2::XMLDocument doc;
  doc.LoadFile(path.c_str());
  auto *image = tinyxml2::XMLHandle(&doc).FirstChildElement("annotations")
                    .FirstChildElement("image").ToElement();
  if (!image || image->IntAttribute("width") != 1000 || image->IntAttribute("height") != 700)
    throw std::runtime_error("Expected the 1000 x 700 warehouse annotations");

  Boxes boxes;
  boxes.header.frame_id = "ceiling_optical";
  for (auto *box = image->FirstChildElement("box"); box; box = box->NextSiblingElement("box")) {
    double x0, y0, x1, y1;
    if (!box->Attribute("label") || box->QueryDoubleAttribute("xtl", &x0) ||
        box->QueryDoubleAttribute("ytl", &y0) || box->QueryDoubleAttribute("xbr", &x1) ||
        box->QueryDoubleAttribute("ybr", &y1) ||
        !(0 <= x0 && x0 < x1 && x1 <= 1000 && 0 <= y0 && y0 < y1 && y1 <= 700))
      throw std::runtime_error("Invalid CVAT box");
    auto &d = boxes.detections.emplace_back();
    auto &result = d.results.emplace_back();
    result.hypothesis.class_id = box->Attribute("label");
    result.hypothesis.score = 1.0;  // Manual label, no estimated 3D pose.
    d.bbox.center.position.x = (x0 + x1) / 2;
    d.bbox.center.position.y = (y0 + y1) / 2;
    d.bbox.size_x = x1 - x0;
    d.bbox.size_y = y1 - y0;
  }
  return boxes;
}

void replay(const rclcpp::Node::SharedPtr &node) {
  const auto dir = node->declare_parameter<std::string>("data", ".");
  node->declare_parameter<bool>("shelf_only", false);
  pcl::PointCloud<pcl::PointXYZ> points, raised, high;
  if (pcl::io::loadPCDFile(dir + "/warehouse.pcd", points) < 0)
    throw std::runtime_error("Cannot read warehouse.pcd");
  for (const auto &p : points) {
    if (p.z > 0.2f) raised.push_back(p);
    if (p.z > 1.0f) high.push_back(p);
  }
  if (points.size() != 91 || raised.size() != 28 || high.size() != 24)
    throw std::runtime_error("Unexpected warehouse point counts");
  Cloud obstacles, shelf;
  pcl::toROSMsg(raised, obstacles);
  pcl::toROSMsg(high, shelf);
  shelf.header.frame_id = obstacles.header.frame_id = "map";
#ifdef WITH_OPEN3D
  open3d::geometry::PointCloud converted;
  open3d_conversions::rosToOpen3d(std::make_shared<Cloud>(obstacles), converted, true);
  RCLCPP_INFO(node->get_logger(), "Open3D: %zu points, max z = %.2f m",
              converted.points_.size(), converted.GetMaxBound().z());
#endif

  auto boxes = annotations(dir + "/annotations.xml");
  auto shelf_boxes = boxes;
  shelf_boxes.detections.clear();
  Scan radar, empty;
  empty.header.frame_id = radar.header.frame_id = "base_link";
  for (const auto &d : boxes.detections) {
    const auto &label = d.results.front().hypothesis.class_id;
    if (label == "shelf") shelf_boxes.detections.push_back(d);
    if (label != "cart") continue;
    // Synthetic horizontal return at the cart center. Robot faces +x.
    const auto &pixel = d.bbox.center.position;
    const double dx = pixel.x / 100 - 1.5;
    const double dy = (700 - pixel.y) / 100 - 4.5;
    auto &echo = radar.returns.emplace_back();
    echo.range = std::hypot(dx, dy);
    echo.azimuth = std::atan2(dy, dx);
    echo.elevation = echo.doppler_velocity = echo.amplitude = 0;
  }
  if (shelf_boxes.detections.size() != 1 || radar.returns.size() != 1)
    throw std::runtime_error("Expected one shelf and one cart");

  auto cloud_pub = node->create_publisher<Cloud>("/warehouse/obstacles", 1);
  auto box_pub = node->create_publisher<Boxes>("/warehouse/detections", 1);
  auto scan_pub = node->create_publisher<Scan>("/warehouse/radar", 1);
  auto timer = node->create_wall_timer(std::chrono::seconds(1), [&] {
    const bool only = node->get_parameter("shelf_only").as_bool();
    auto &cloud = only ? shelf : obstacles;
    auto &image = only ? shelf_boxes : boxes;
    auto &scan = only ? empty : radar;
    cloud.header.stamp = image.header.stamp = scan.header.stamp = node->now();
    for (auto &d : image.detections) d.header = image.header;
    cloud_pub->publish(cloud);
    box_pub->publish(image);
    scan_pub->publish(scan);
  });
  rclcpp::spin(node);
}

int main(int argc, char **argv) {
  rclcpp::init(argc, argv);
  try {
    replay(std::make_shared<rclcpp::Node>("warehouse_perception"));
  } catch (const std::exception &error) {
    RCLCPP_ERROR(rclcpp::get_logger("warehouse_perception"), "%s", error.what());
    rclcpp::shutdown();
    return 1;
  }
  rclcpp::shutdown();
  return 0;
}
