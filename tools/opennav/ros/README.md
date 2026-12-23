# ROS 2 Lyrical로 창고에서 경로 계산하기

[정적 지도](../data/warehouse.yaml)에서 출발점 (1.5, 4.5) m와 목표점 (8.5, 4.5) m 사이에는 선반이 있습니다. [get_path.py](get_path.py)는 Nav2에 경로만 한 번 요청하고 길이를 출력합니다. 이 실습은 속도 명령을 발행하지 않습니다. 실제 로봇과 연결되지 않은 별도 리눅스 환경에서 진행하세요.

## 공통 준비

WSL의 **각 Bash 터미널에서** 다음 세 줄을 실행합니다. 다른 경로에 저장소를 받았다면 마지막 줄만 맞춰 주세요. 73은 이 실습 전용으로 고른 ROS 도메인 번호입니다. 이미 사용 중이면 모든 터미널에서 동일한 빈 번호를 선택합니다. 같은 PC의 노드는 여전히 서로 통신할 수 있습니다.

```bash
source /opt/ros/lyrical/setup.bash
export ROS_DOMAIN_ID=73 ROS_AUTOMATIC_DISCOVERY_RANGE=LOCALHOST
cd /mnt/c/opt/hermes/study/tools/opennav/ros
```

지도 실습에 필요한 패키지가 같은 환경에 있는지 확인합니다. WSL 호스트와 Docker 컨테이너의 패키지는 별개입니다. 각 실습을 마치면 해당 터미널에서 **Ctrl+C**로 종료합니다.

```bash
for pkg in tf2_ros nav2_map_server nav2_planner nav2_costmap_2d nav2_navfn_planner nav2_lifecycle_manager nav2_simple_commander
do
  ros2 pkg prefix "$pkg"
done
```

## 선반을 돌아가는 경로

**터미널 1**에서 [plan.launch.py](plan.launch.py)를 실행합니다. [지도 서버](https://docs.nav2.org/lyrical/configuration_and_development/configuration_guide/core_servers/map_server/configuring_map_server/)가 [warehouse.pgm](../data/warehouse.pgm)을 불러와 `/map`에 발행합니다. [수명 주기 관리자](https://docs.nav2.org/lyrical/configuration_and_development/configuration_guide/core_servers/configuring_lifecycle_manager/)가 지도 서버와 경로계획 서버를 순서대로 활성화합니다. 정지한 로봇의 고정 변환 `map → base_link`는 이동량 (1.5, 4.5, 0) m, 회전 0입니다. 컴퓨터 시계를 사용하므로 Gazebo와 `/clock`이 필요 없습니다.

```bash
ros2 launch "$PWD/plan.launch.py"
```

**터미널 2**에서 두 노드의 상태가 `active`인지 확인하고 한 번 요청합니다.

```bash
ros2 lifecycle get /map_server
ros2 lifecycle get /planner_server
timeout 30s python3 get_path.py
```

[Simple Commander](https://docs.nav2.org/lyrical/configuration_and_development/simple_commander_api/simple_commander_api/)에서 기다릴 노드는 `map_server`와 `planner_server`입니다. 기본값인 AMCL과 BT Navigator는 실행하지 않습니다. [`use_start=True`](https://github.com/ros-navigation/navigation2/blob/lyrical/nav2_planner/src/planner_server.cpp#L293-L304)로 요청에 담은 출발점을 씁니다. 이때도 [비용 지도](https://docs.nav2.org/lyrical/configuration_and_development/configuration_guide/core_servers/costmap_2d/)를 활성화하려면 로봇 위치를 알려 주는 TF가 필요합니다. 30초 안에 응답이 없으면 `ros2 run tf2_ros tf2_echo map base_link`로 확인하세요.

- **예상 결과**는 직선거리 7 m보다 긴 경로입니다. `Y range`에서 최댓값이 5 m보다 크면 선반 위쪽을, 최솟값이 2 m보다 작으면 아래쪽을 돌아갑니다.
- [planner.yaml](planner.yaml)은 [NavFn](https://docs.nav2.org/lyrical/configuration_and_development/configuration_guide/planners_plugins/configuring_navfn/)의 A* 알고리즘을 선택합니다. 반지름은 0.25 m입니다. [장애물 주변에 비용을 더하는 범위](https://docs.nav2.org/lyrical/configuration_and_development/configuration_guide/core_servers/costmap_2d/costmap_plugins/inflation/)는 0.6 m입니다. 이 값이 최소 통과 간격을 보장하지는 않습니다. 지도는 0.1 m 격자이므로 웹의 1 m 격자와 길이나 경유점 수가 다를 수 있습니다.
- [정적 레이어](https://docs.nav2.org/lyrical/configuration_and_development/configuration_guide/core_servers/costmap_2d/costmap_plugins/static/)는 선반만 포함합니다. 다음 실습 전 터미널 1을 종료하세요.

## 카트 관측이 끊긴 뒤 두 레이어 비교하기

**터미널 1**에서 [NPVL](https://docs.ros.org/en/lyrical/p/nonpersistent_voxel_layer/)을 추가합니다. [npvl.yaml](npvl.yaml)은 [Lyrical 플러그인 이름](https://github.com/SteveMacenski/nonpersistent_voxel_layer/blob/lyrical/costmap_plugins.xml)을 사용합니다. 이 단계를 마치면 종료하고 `layer:=stvl`로 바꾸어 [STVL](https://docs.nav2.org/lyrical/tutorials/general_tutorials/navigation2_with_stvl/)을 비교합니다. 각 플러그인은 따로 준비해야 합니다.

```bash
ros2 launch "$PWD/plan.launch.py" layer:=npvl
```

**터미널 2**에서 [Point Cloud 발행 예제](../perception/)를 임시 작업 공간에서 빌드해 실행합니다. `/warehouse/obstacles`에는 `map` 좌표계로 선반 24점과 카트 4점이 들어옵니다.

```bash
source_dir=$(realpath ..)
ws=$(mktemp -d)
cd "$ws"
colcon build --base-paths "$source_dir/perception" --packages-select warehouse_perception
source install/setup.bash
ros2 run warehouse_perception warehouse --ros-args -p data:="$source_dir/data"
```

**터미널 3**에서 [watch_cart.py](watch_cart.py)를 실행합니다. 시각과 함께 관측점 개수, 카트 구역의 [장애물 비용 254](https://github.com/ros-navigation/navigation2/blob/lyrical/nav2_costmap_2d/include/nav2_costmap_2d/cost_values.hpp#L71-L72)인 칸 수가 표시됩니다. x는 4 m 이상 5 m 미만, y는 5 m 이상 6 m 미만입니다. 카트 표면에서 네 점만 관측하므로 1 m²가 전부 채워지지는 않습니다.

```bash
python3 watch_cart.py
```

**터미널 4**에서 28점과 장애물 칸이 나타난 뒤 카트를 뺍니다. 다시 넣으려면 `true`를 `false`로 바꿉니다. 이 터미널에서 `python3 get_path.py`로 새 경로도 요청할 수 있습니다.

```bash
ros2 param set /warehouse_perception shelf_only true
```

- **NPVL**은 이전 표시 영역을 초기화하고 수신한 최신 관측으로 다시 채웁니다. 24점짜리 새 메시지가 반영되면 카트 표시가 사라집니다. [관측 버퍼](https://github.com/ros-navigation/navigation2/blob/lyrical/nav2_costmap_2d/src/observation_buffer.cpp#L181-L193)는 지속 시간을 0으로 두어도 최신 메시지 하나를 보관합니다. 발행 노드만 중지하면 이전 카트가 다시 표시될 수 있습니다.
- **STVL**은 [stvl.yaml](stvl.yaml)에서 한 번 읽은 관측을 비우고 [선형 감쇠](https://github.com/SteveMacenski/spatio_temporal_voxel_layer/blob/lyrical/spatio_temporal_voxel_layer/src/spatio_temporal_voxel_grid.cpp#L346-L349)를 선택합니다. 카트를 **마지막으로 표시한 시각**에서 약 3초 뒤에 해당 표시가 사라지는지 확인하세요. 명령을 입력한 시각과는 차이가 있습니다.

## EKF와 SLAM Toolbox로 지도 만들기

앞의 계획 서버와 관측 노드를 종료합니다. **가상 센서**와 **기록 파일** 중 하나를 선택하세요. 두 경우 모두 EKF가 `odom → base_link`를, SLAM Toolbox가 `map → odom`을 보냅니다. [slam.yaml](slam.yaml)에서는 가상 센서의 측정 범위 안에서 0.1 m부터 12 m까지 사용합니다. 다른 센서의 기록을 쓸 때는 `/scan`의 `range_min`과 `range_max` 사이로 맞추세요.

### 가상 센서로 시작하기

기록 파일 없이 실습하려면 아래 공통 절차의 **터미널 1과 2를 먼저** 실행하세요. 두 명령 모두 `use_sim_time:=false`로 컴퓨터 시계를 씁니다. 그런 다음 **터미널 3**에서 다음 명령을 실행합니다.

```bash
python3 synthetic.py
```

[synthetic.py](synthetic.py)는 처음 4초간 정지한 뒤 (1.5, 4.5) m에서 (3.0, 4.5) m까지 10초 동안 직진하고 다시 정지하는 상황을 재현합니다. 10 Hz로 바퀴 속도, IMU 각속도, 360개 방향의 레이저 거리만 보냅니다. 레이저와 IMU의 기준은 `base_link`입니다. `/scan`의 정면 값 `ranges[180]`이 2.5 m에서 1 m로 줄어듭니다.

광선은 고정 선반과 창고 외곽에 닿습니다. 카트와 센서 잡음은 생략했습니다. 정지한 뒤에도 계속 측정합니다. 터미널 4에서 지도 갱신을 확인하고 정지한 뒤 저장합니다. 짧은 직선 구간에서 보이지 않는 선반 뒤쪽은 미탐색으로 남을 수 있습니다. SLAM 지도의 원점도 예제 지도의 원점과 다를 수 있습니다.

### 이동 중 기록한 센서값 사용하기

실제 ROS 2 bag이 있다면 가상 센서 대신 아래 입력을 갖춘 기록을 사용합니다. 기록 속 `/tf`나 별도 노드가 같은 변환을 중복 발행하지 않도록 합니다.

| 입력              | 확인할 내용                                                                                               |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| `/wheel/odometry` | `nav_msgs/msg/Odometry`, `child_frame_id=base_link`, 전진 속도와 유효한 공분산                            |
| `/imu/data`       | `sensor_msgs/msg/Imu`, 차체와 축을 맞춘 센서의 z축 각속도와 유효한 공분산                                 |
| `/scan`           | `sensor_msgs/msg/LaserScan`, 이동하면서 여러 방향을 측정한 기록                                           |
| `/tf_static`      | `base_link`에서 레이저와 IMU까지의 고정 변환. 두 센서가 이미 `base_link` 기준이면 해당 변환은 생략합니다. |

이 경우에는 **터미널 3을 먼저** 실행합니다. [필요한 토픽을 골라 일시정지 상태에서 시작](https://github.com/ros2/rosbag2/blob/lyrical/ros2bag/ros2bag/verb/play.py)합니다.

```bash
read -r -p "ROS 2 bag path: " bag
ros2 bag info "$bag"
ros2 bag play "$bag" --clock 40 --start-paused --topics /scan /tf_static /wheel/odometry /imu/data
```

다른 터미널에서 `ros2 topic echo /clock --once`로 0이 아닌 시각을 확인하세요. [EKF는 활성화할 때 시계가 시작되기를 기다립니다.](https://github.com/cra-ros-pkg/robot_localization/blob/lyrical-devel/src/ros_filter.cpp#L258-L262) 아래 터미널 1과 2의 두 명령에서 `use_sim_time:=false`를 모두 `use_sim_time:=true`로 바꿉니다. 두 노드가 활성화되면 터미널 4에서 먼저 지도를 구독하고 터미널 3에서 **스페이스바**로 재생을 시작합니다.

### 공통 절차

**터미널 1**에서 [robot_localization](https://docs.ros.org/en/lyrical/p/robot_localization/)의 확장 칼만 필터(EKF)를 엽니다. [ekf.yaml](ekf.yaml)은 [15개 상태의 순서](https://github.com/cra-ros-pkg/robot_localization/blob/lyrical-devel/params/ekf.yaml)에 따라 바퀴의 전진 속도와 IMU의 z축 각속도를 선택합니다.

```bash
ros2 run robot_localization ekf_node --ros-args --params-file "$PWD/ekf.yaml" -p use_sim_time:=false
```

**터미널 2**에서 [Lyrical의 EKF 노드](https://github.com/cra-ros-pkg/robot_localization/blob/lyrical-devel/src/ekf_node.cpp#L44-L55)가 `unconfigured`이면 다음 순서로 활성화합니다. 이미 `active`이면 처음 두 줄을 생략합니다. [SLAM Toolbox](https://docs.ros.org/en/lyrical/p/slam_toolbox/)는 [slam.yaml](slam.yaml)의 설정으로 지도를 만듭니다.

```bash
ros2 lifecycle set /ekf_filter_node configure
ros2 lifecycle set /ekf_filter_node activate
ros2 launch slam_toolbox online_async_launch.py slam_params_file:="$PWD/slam.yaml" use_sim_time:=false
```

**터미널 4**에서 [지도 갱신](https://github.com/SteveMacenski/slam_toolbox/blob/lyrical/src/slam_toolbox_common.cpp#L700-L718)을 위해 재생 중 `/map`을 계속 구독합니다. 출력이 없으면 `ros2 run tf2_ros tf2_echo odom base_link`로 변환을 먼저 확인하세요.

```bash
ros2 topic echo /map --field info --qos-durability transient_local
```

가상 로봇이 정지하거나 기록의 재생이 끝나면 마지막 갱신을 확인합니다. 터미널 4의 구독만 **Ctrl+C**로 끝내고 SLAM 노드는 켜 둡니다. 같은 터미널에서 [지도 저장 명령](https://docs.ros.org/en/lyrical/p/nav2_map_server/)으로 새 폴더에 저장합니다.

```bash
out=$(mktemp -d "$HOME/warehouse-map.XXXXXXXX")
ros2 run nav2_map_server map_saver_cli -t /map -f "$out/survey" --fmt pgm --mode trinary --ros-args -p save_map_timeout:=10.0
ls "$out"
```

지도 구독을 시작하고 첫 메시지를 받을 때까지 최대 10초를 기다립니다. `Failed to spin map subscription`이 표시되면 SLAM 노드가 켜져 있고 위 명령으로 `/map`을 받을 수 있는지 확인한 뒤 다시 저장하세요.

`survey.yaml`과 `survey.pgm`은 지도 서버에서 다시 읽을 수 있는 점유 지도입니다. 기존 탐사를 이어 가는 데 쓰는 자세 그래프는 [`/slam_toolbox/serialize_map`](https://docs.ros.org/en/lyrical/p/slam_toolbox/)으로 별도 저장합니다.

## 선반 서쪽의 작업 줄만 구하기

[OpenNav Coverage의 Lyrical 소스](https://github.com/open-navigation/opennav_coverage/tree/lyrical)는 Fields2Cover 2.1.1을 기준으로 합니다. 패키지가 준비된 환경에서만 진행합니다. [coverage_goal.yaml](coverage_goal.yaml)은 선반 서쪽 직사각형을 닫힌 다각형으로 지정합니다. 이 예제는 점유 지도를 자동으로 읽지 않습니다.

### Nav2 1.5.4에서 서버 준비하기

이미 서버가 설치되어 있으면 아래 실행 단계로 넘어가세요. 검증에 사용한 [Lyrical 소스 007a723](https://github.com/open-navigation/opennav_coverage/blob/007a723b2f2d462b87e75064d56055a813ad4b6e/opennav_coverage/src/coverage_server.cpp#L62-L68)에는 `nullptr`이 연달아 두 개 있습니다. [Nav2 1.5.4의 함수](https://github.com/ros-navigation/navigation2/blob/1.5.4/nav2_ros_common/include/nav2_ros_common/lifecycle_node.hpp#L272-L278)는 네 번째 인수로 대기 시간을 받습니다. 이 조합에서 `cannot convert std::nullptr_t to std::chrono::milliseconds` 오류가 나므로 새로 받은 사본에서만 두 번째 `nullptr`을 제거합니다.

ROS 2 Lyrical과 Nav2 1.5.4, Git, colcon, 초기화한 rosdep이 필요합니다. 아래 블록은 별도 작업 폴더에 지정한 버전을 내려받고 의존성을 설치합니다. 작업 폴더의 경로를 기록해 두세요.

```bash
source /opt/ros/lyrical/setup.bash
ws=$(mktemp -d "$HOME/coverage.XXXXXXXX")
echo "$ws"
(
set -e
cd "${ws:?}"
mkdir src
git clone --branch lyrical https://github.com/open-navigation/opennav_coverage.git src/coverage
git -C src/coverage checkout --detach 007a723b2f2d462b87e75064d56055a813ad4b6e
sed -i '66{/^    nullptr,$/d;}' src/coverage/opennav_coverage/src/coverage_server.cpp
git -C src/coverage diff
rosdep install --from-paths src/coverage/opennav_coverage_msgs src/coverage/opennav_coverage --ignore-src
colcon build --base-paths src/coverage --packages-up-to opennav_coverage --cmake-args -DBUILD_TESTING=OFF
)
```

### 작업 폭과 방향 비교하기

두 터미널에서 공통 준비를 다시 하고 위에서 빌드했다면 각각 `source "$ws/install/setup.bash"`를 실행합니다. 새 터미널에서는 먼저 `ws`를 위에서 기록한 경로로 지정하세요. 현재 폴더에 `coverage_goal.yaml`이 있어야 합니다.

**터미널 1**에서 [작업 폭](https://docs.nav2.org/lyrical/configuration_and_development/configuration_guide/others/configuring_coverage_server/)을 0.5 m로 두고 서버를 엽니다.

```bash
ros2 pkg prefix opennav_coverage
ros2 run opennav_coverage opennav_coverage --ros-args \
  -p coordinates_in_cartesian_frame:=true -p robot_width:=0.5 -p operation_width:=0.5
```

**터미널 2**에서 [ComputeCoveragePath](https://github.com/open-navigation/opennav_coverage/blob/lyrical/opennav_coverage_msgs/action/ComputeCoveragePath.action)를 요청합니다. `generate_route`와 `generate_path`를 껐으므로 결과의 `coverage_path.swaths`에서 각 작업 줄의 양 끝을 확인합니다. 방문 순서나 줄 사이의 회전 경로는 계산하지 않습니다.

```bash
ros2 lifecycle set /coverage_server configure
ros2 lifecycle set /coverage_server activate
ros2 action send_goal /compute_coverage_path opennav_coverage_msgs/action/ComputeCoveragePath \
  --timeout 30 --stdin < coverage_goal.yaml
```

작업 줄을 남북 방향으로 고정한 결과입니다. `operation_width`를 바꿀 때마다 서버를 종료한 뒤 터미널 1과 2의 실행 단계를 반복합니다.

| 작업 폭 (m) | 작업 줄 수 | 직선 구간의 합 (m) |
| ----------- | ---------- | ------------------ |
| 0.5         | 6          | 36                 |
| 1.0         | 3          | 18                 |
| 1.5         | 2          | 12                 |

서버가 방향을 고르게 하려면 `coverage_goal.yaml`을 복사한 뒤 사본에서 `swath_mode:`와 그 아래 들여쓴 세 줄을 지웁니다. 터미널 2의 마지막 명령에서 입력 파일명을 사본으로 바꿔 요청하세요. 작업 폭 0.5 m로 실험했을 때 비스듬한 13줄이 나왔습니다. 각 줄의 시작점에서 끝점까지 거리를 더하면 약 35.88 m입니다. 자동 선택 결과는 버전에 따라 달라질 수 있습니다.

## 검사 범위

Python 3과 PyYAML로 `python3 -B test_ros.py`를 실행합니다. 정적 지도의 픽셀과 좌표 방향, 경로 요청 인수와 오류 처리, 가상 센서의 거리와 이동량, 카트 구역의 칸 수, 레이어·EKF·작업 구역 설정을 검사합니다. 경로 요청에는 모의 객체를 사용합니다. 실제 ROS 노드 간 통신, 실행 시간, 지도 저장 결과는 이 검사로 확인할 수 없습니다.
