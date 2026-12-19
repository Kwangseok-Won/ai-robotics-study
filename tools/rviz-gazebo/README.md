# Gazebo에서 벽까지의 거리를 재고 RViz2에서 확인하기

정면과 좌우 15°, 30°에서 벽까지의 거리를 잽니다. Gazebo는 [wall.sdf](wall.sdf)의 로봇과 벽을 그려 센서값을 계산합니다. RViz2는 [scan.rviz](scan.rviz) 설정으로 좌표계 세 개와 벽에 닿은 점 다섯 개를 표시합니다. 벽과 로봇의 상자 모형은 Gazebo에서 볼 수 있습니다.

## WSL에서 준비하기

[ROS 2 Lyrical과 Gazebo Jetty](https://gazebosim.org/docs/jetty/ros_installation/)를 함께 쓰는 예제입니다. 같은 리눅스 환경에 `ros_gz_bridge`, `tf2_ros`, `rviz2`가 필요합니다. WSL에서는 GUI 창과 3D 렌더링이 가능한 환경을 사용하세요. 별도 컨테이너에 있는 ROS 2 패키지는 WSL 호스트 셸에서 바로 보이지 않습니다.

같은 환경에 Bash 터미널 다섯 개를 엽니다. **각 터미널에서** 다음 두 줄을 먼저 실행합니다. 저장소를 다른 곳에 받았다면 두 번째 줄의 경로를 맞춰 주세요.

```bash
source /opt/ros/lyrical/setup.bash
cd /mnt/c/opt/hermes/study/tools/rviz-gazebo
```

첫 터미널에서 아래 명령으로 준비 상태를 확인합니다. Gazebo 도움말과 세 패키지의 경로가 나와야 합니다. 명령이나 패키지를 찾을 수 없다면 [Gazebo와 ROS 설치 안내](https://gazebosim.org/docs/jetty/ros_installation/)에서 환경을 확인하세요.

```bash
gz sim --help
ros2 pkg prefix ros_gz_bridge
ros2 pkg prefix tf2_ros
ros2 pkg prefix rviz2
```

## 터미널별 실행 순서

**1. Gazebo**에서 [레이저 센서](https://gazebosim.org/docs/jetty/sensors/#lidar-sensor)가 있는 월드를 엽니다. [`-r` 옵션](https://github.com/gazebosim/gz-sim/blob/gz-sim10/src/cmd/sim_main.cc#L387-L388)으로 시뮬레이션을 즉시 시작합니다. 창이 열린 뒤 다음 단계로 넘어갑니다.

```bash
gz sim -r wall.sdf
```

**2. [브리지](https://gazebosim.org/docs/jetty/ros2_integration/#launching-the-bridge-manually)**에서 `[` 기호는 Gazebo에서 ROS 2로 보내는 방향을 뜻합니다. [`/clock`](https://docs.ros.org/en/lyrical/p/ros_gz_bridge/)으로 시뮬레이션 시각도 함께 보냅니다. 두 인수의 작은따옴표를 그대로 복사하세요.

```bash
ros2 run ros_gz_bridge parameter_bridge \
  '/scan@sensor_msgs/msg/LaserScan[gz.msgs.LaserScan' \
  '/clock@rosgraph_msgs/msg/Clock[gz.msgs.Clock'
```

**3. 월드에서 로봇까지**의 변환을 보냅니다. 로봇은 월드 좌표 (1, 1, 0) m에서 +X 방향을 보고 정지해 있습니다. 그래서 두 좌표계의 관계를 [고정 변환](https://docs.ros.org/en/lyrical/p/tf2_ros/doc/cli_tools.html#static-transform-publisher)으로 나타낼 수 있습니다.

```bash
ros2 run tf2_ros static_transform_publisher \
  --x 1 --y 1 --z 0 --frame-id world --child-frame-id base_link
```

**4. 로봇에서 센서까지**의 변환을 보냅니다. 센서는 로봇 기준점에서 앞쪽으로 0.25 m, 위쪽으로 0.40 m 떨어져 있습니다. 두 명령 모두 회전은 0입니다. 좌표계 옵션은 [Lyrical 실행 코드](https://github.com/ros2/geometry2/blob/lyrical/tf2_ros/src/static_transform_broadcaster_program.cpp#L267-L269)에 따라 하이픈을 씁니다.

```bash
ros2 run tf2_ros static_transform_publisher \
  --x 0.25 --y 0 --z 0.40 --frame-id base_link --child-frame-id laser
```

**5. [RViz2](https://docs.ros.org/en/lyrical/Developer-Tools/Visualization/RViz/RViz-User-Guide/RViz-User-Guide.html)**에서 [설정 파일](https://github.com/ros2/rviz/blob/lyrical/rviz_common/src/rviz_common/visualizer_app.cpp#L99-L104)을 열고 시뮬레이션 시각을 사용합니다.

```bash
ros2 run rviz2 rviz2 -d "$PWD/scan.rviz" --ros-args -p use_sim_time:=true
```

왼쪽 **Displays → Global Options**에서 **Fixed Frame**이 `world`인지 확인하세요. **TF**는 `world → base_link → laser`를 잇습니다. **LaserScan**은 `/scan`을 구독합니다. [QoS](https://docs.ros.org/en/lyrical/ROS-Framework/interfaces/topics/About-Quality-of-Service-Settings.html)는 메시지를 전달하는 방식을 정합니다. 여기서는 **Reliability Policy**가 **Best Effort**입니다. 이 구독 설정은 **Best Effort**와 **Reliable** 두 방식으로 발행한 측정값을 모두 받을 수 있습니다. 종료할 때는 각 터미널에서 **Ctrl+C**를 누릅니다.

## 주황색 점 다섯 개 확인하기

벽 중심의 x좌표는 4.05 m이고 두께는 0.10 m입니다. 센서를 향한 앞면은 x = 4.00 m입니다. 센서의 월드 좌표는 (1.25, 1, 0.40) m이므로 정면까지의 거리는 4.00 − 1.25 = 2.75 m입니다. [LaserScan](https://docs.ros.org/en/lyrical/p/sensor_msgs/msg/LaserScan.html)에서 0°는 센서의 +X 방향입니다. 위에서 보면 반시계 방향이 양수입니다.

광선이 정면에서 각도 θ만큼 돌아가면 측정 거리의 x성분은 여전히 2.75 m입니다. 따라서 거리는 `2.75 / cos(θ)`입니다. RViz2에서 주황색 점들은 모두 x = 4 m 근처에 일렬로 보입니다.

| 각도         | −30°  | −15°  | 0°    | 15°   | 30°   |
| ------------ | ----- | ----- | ----- | ----- | ----- |
| 예상 거리(m) | 3.175 | 2.847 | 2.750 | 2.847 | 3.175 |

이 값은 기하학으로 구한 예상값입니다. [GPU 센서](https://github.com/gazebosim/gz-sim/blob/gz-sim10/examples/worlds/gpu_lidar_sensor.sdf)는 렌더링 결과를 사용하므로 잡음을 추가하지 않아도 예상값과 약간 다를 수 있습니다.

## 센서 장착 위치만 바꿔서 비교하기

1. 터미널 1, 2, 3은 그대로 둡니다. 5번에서 RViz2를 종료하고 4번에서 **Ctrl+C**로 기존 센서 변환을 보내는 프로그램을 끝냅니다. 같은 센서에 두 변환을 동시에 보내지 마세요.
2. 4번 명령에서 `--x 0.25`를 `--x 0`으로 바꿔 실행하고 5번에서 RViz2를 다시 엽니다. 이렇게 하면 이전에 수신한 정적 변환이 남지 않습니다.
3. 아래의 `ros2 topic echo`와 `tf2_echo` 명령을 실행합니다. 정면 거리는 여전히 약 2.75 m입니다. 센서의 월드 x 좌표가 1.00 m로 표시되어 점은 x = 3.75 m 근처에 찍힙니다.
4. 5번과 4번을 종료하고 원래 명령으로 4번과 5번을 다시 시작하면 점이 x = 4 m 근처로 돌아옵니다.

## 점이 보이지 않을 때

여섯 번째 터미널에서 같은 준비 명령을 실행하고 아래 순서대로 확인하세요. 계속 출력되는 명령은 **Ctrl+C**로 끝냅니다.

1. `gz topic -e -t /scan`으로 Gazebo 측정값을 확인합니다. 출력이 없으면 시뮬레이션이 재생 중인지, 렌더링 오류가 있는지 살핍니다.
2. `ros2 topic echo /clock --once`로 시각을 확인합니다. 다른 월드가 이미 시각을 보내면 Gazebo에서 `/world/wall_demo/clock`만 생길 수 있습니다. `gz topic -l`로 확인하고 이 실습만 실행하는 환경에서 1단계부터 다시 시작하세요.
3. `ros2 topic echo /scan --once --qos-reliability best_effort`에서 `header.frame_id`가 `laser`인지, `ranges`에 값 다섯 개가 있는지 확인합니다. Jetty에서는 [SDFormat 1.12](https://sdformat.org/spec/1.12/sensor/)의 `<frame_id>`를 사용합니다. [이전의 `<gz_frame_id>`는 폐지 예정입니다.](https://github.com/gazebosim/gz-sensors/blob/gz-sensors10/src/Sensor.cc#L181-L192)
4. `ros2 run tf2_ros tf2_echo world laser`의 이동량이 (1.25, 1, 0.40) m인지 확인합니다. 다르면 3번과 4번 터미널의 좌표계 이름과 수치를 확인하세요.

센서는 1초에 10번(10 Hz) 측정하도록 설정했습니다. [Lyrical 브리지 변환 코드](https://github.com/gazebosim/ros_gz/blob/lyrical/ros_gz_bridge/src/convert/sensor_msgs.cpp#L484-L507)는 `scan_time`과 `time_increment`에 0을 씁니다. 주기를 확인하려면 `ros2 topic echo /scan --qos-reliability best_effort`에서 연속된 두 메시지의 `header.stamp`를 비교하세요. 메시지를 놓치지 않으면 시뮬레이션 시각으로 약 0.1초 차이가 납니다.

## 설정 파일 검사

Python 3과 PyYAML이 있는 환경에서 이 폴더의 `python3 test_demo.py`를 실행합니다. Gazebo와 RViz2를 열지 않고 파일 구조, 좌표, 예상 거리와 토픽 설정을 검사합니다.
