# Open Navigation으로 창고의 카트 피하기

[웹 수업](https://kwangseok-won.github.io/ai-robotics-study/lessons/opennav/)과 같은 가상 창고입니다. 처음에는 실제 로봇과 연결하지 않은 리눅스 환경에서 실습하세요. 경로만 요청하고 로봇을 움직이는 명령은 보내지 않습니다.

## 파일과 좌표

창고는 가로 10 m, 세로 7 m입니다. 지도 원점은 왼쪽 아래입니다. x는 오른쪽, y는 위쪽으로 커집니다. 화면의 한 칸은 1 m이고 Nav2 지도에서는 한 픽셀이 0.1 m입니다.

| 파일                                                                         | 용도                                                                               |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [warehouse.ply](data/warehouse.ply)                                          | CloudCompare가 읽는 ASCII Point Cloud입니다. 바닥 63점, 카트 4점, 선반 24점입니다. |
| [warehouse.png](data/warehouse.png), [annotations.xml](data/annotations.xml) | CVAT용 정사영 영상과 직사각형 주석 두 개입니다.                                    |
| [warehouse.pcd](data/warehouse.pcd)                                          | PCL이 읽는 XYZ 점 91개입니다. PLY와 좌표가 같습니다.                               |
| [warehouse.yaml](data/warehouse.yaml), [warehouse.pgm](data/warehouse.pgm)   | Nav2의 정적 지도입니다. 두 파일을 같은 폴더에 둡니다. 선반만 고정 장애물입니다.    |

- [CloudCompare](https://github.com/CloudCompare/CloudCompare)에서 PLY를 엽니다. **Edit → Scalar fields → Export coordinate(s) to SF(s)** 로 Z를 고르고 **Filter by value**로 0.2 m부터 1.5 m까지 남깁니다. 새 Point Cloud만 선택해 ASCII PLY로 저장하면 수업의 파일 검사에서 28점을 대조합니다.
- [CVAT](https://cvat.ai/)의 **새 빈 작업**에 `shelf`, `cart` 라벨을 만들고 PNG를 넣습니다. **Upload annotations → CVAT 1.1**로 XML을 불러옵니다. 기존 작업에 주석을 불러오면 이전 주석을 덮어쓸 수 있습니다. **CVAT for images 1.1**로 내보내고 압축을 풀면 `annotations.xml`이 나옵니다. 웹 수업에서 받는 별도 `annotations.zip`에는 원본 영상과 주석이 들어 있습니다.
- 영상은 왼쪽 위가 원점입니다. 픽셀 (450, 150)은 지도에서 (4.5, 5.5) m입니다. 웹 검사는 한 영상의 회전 없는 상자 두 개를 1 px 오차까지 허용합니다. PC 예제는 제공한 원본만 사용합니다.

## ROS 2 Lyrical

1. [경로 계획과 센서 실습](ros/README.md)을 따라 정적 지도에서 경로를 한 번 요청합니다. 카트 관측, SLAM Toolbox와 robot_localization, OpenNav Coverage는 각각 따로 실행합니다.
2. [C++ 노드](perception/warehouse.cpp)는 PCD와 XML을 읽습니다. [설정](perception/CMakeLists.txt)에 따라 PCL만 사용하거나 Perception Open3D로도 대조합니다. 아래는 이 README가 있는 폴더에서 시작하는 명령입니다.

```bash
source /opt/ros/lyrical/setup.bash
export ROS_DOMAIN_ID=73 ROS_AUTOMATIC_DISCOVERY_RANGE=LOCALHOST
source_dir=$PWD
ws=$(mktemp -d)
cd "$ws"
colcon build --base-paths "$source_dir/perception" --packages-select warehouse_perception
source install/setup.bash
ros2 run warehouse_perception warehouse --ros-args -p data:="$source_dir/data"
```

ROS 2 외에 colcon, PCL과 TinyXML2 개발 파일, `pcl_conversions`, `vision_msgs`, `radar_msgs`가 필요합니다. `open3d_conversions`를 준비한 경우에만 빌드 명령 끝에 `--cmake-args -DWITH_OPEN3D=ON`을 붙입니다. 다른 터미널에서 같은 ROS 환경을 준비하고 다음을 확인합니다.

```bash
ros2 topic echo /warehouse/obstacles --once --field width
ros2 topic echo /warehouse/detections --once
ros2 topic echo /warehouse/radar --once
```

처음에는 28점과 상자 두 개, 모의 레이더 반사 하나가 있습니다. 카트의 모의 거리는 약 3.162 m입니다. `ros2 param set /warehouse_perception shelf_only true`를 실행하면 선반 24점과 상자 하나만 남습니다. `false`로 되돌릴 수 있습니다. 각 터미널에서 **Ctrl+C**로 종료합니다.

## 자료를 다시 만들 때

이 실습은 합성 자료만 사용합니다. Python 3과 Pillow가 있는 환경에서 `python3 generate.py`를 실행하면 `data`의 PNG, XML, PLY, PCD, PGM을 덮어씁니다. 편집한 자료는 미리 다른 폴더에 보관하세요. YAML은 고정 설정입니다. 웹 빌드가 이 폴더의 배포 대상 파일만 골라 ZIP을 만듭니다.
