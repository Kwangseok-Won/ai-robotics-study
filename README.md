# AI 로보틱스 학습 저장소

로봇공학은 [Modern Robotics](https://modernrobotics.northwestern.edu/), 딥러닝은 [Dive into Deep Learning(D2L)](https://d2l.ai/)을 주교재로 공부하는 입문자용 학습 노트입니다. Goodfellow, Bengio, Courville의 [Deep Learning](https://www.deeplearningbook.org/)은 보충 참고서입니다.

수업에서 로봇 모형을 움직이고 브라우저에서 Python과 NumPy로 직접 계산할 수 있습니다. 같은 주제의 GNU Octave와 Scilab 예제도 제공합니다.

- GitHub: https://github.com/Kwangseok-Won/ai-robotics-study
- 휴대폰에서 보기: https://kwangseok-won.github.io/ai-robotics-study/ (1.1절)
- 진행 상황과 다음 할 일: [HANDOFF.md](HANDOFF.md)
- [D2L 자습서 제작 계획](tools/lessons/d2l.md)
- 에이전트가 따르는 작업 규칙: [AGENTS.md](AGENTS.md)

두 사이트의 수업 목록은 [분야와 부제](content/lesson-topics.json)를 공유합니다. 새 수업을 만들 때 해당 분야에 파일 이름에서 확장자를 뺀 값과 본문에서 다루는 핵심 주제를 적습니다. [기초 개념](content/lessons/intro.md#기초-개념부터-시작하기)에서 수학, 선형대수, 미적분, 미분방정식, 확률, 물리, 기계, 제어, 머신러닝과 딥러닝을 따로 공부할 수 있습니다. 수업 본문의 용어를 누르면 그 개념을 설명하는 문단으로 이동합니다. [수업별 연결 점검표](tools/lessons/concepts/README.md)에서 연결한 용어를 찾을 수 있습니다.

## 구성

| 경로                           | 내용                                                                                          |
| ------------------------------ | --------------------------------------------------------------------------------------------- |
| `content/lessons/`             | 수업 원본(MDX)입니다. 두 사이트가 같은 파일을 보여 줍니다.                                    |
| `content/lessons/code/`        | 수업의 Python(`.py`), GNU Octave(`.m`), Scilab(`.sce`) 예제입니다.                            |
| `apps/web/`                    | Next.js + shadcn/ui 사이트입니다.                                                             |
| `apps/docs/`                   | Docusaurus 3 사이트입니다.                                                                    |
| `apps/yolo-arm/`               | 수업 4의 Python 예제(uv 프로젝트)입니다. MuJoCo Scene, Ultralytics YOLO, 역기구학을 잇습니다. |
| `packages/kinematics/`         | 기구학 계산(TypeScript)과 테스트입니다. 테스트는 Octave로 만든 기준값(fixture)과 비교합니다.  |
| `packages/widgets/`            | 수업에 들어가는 인터랙티브 위젯입니다.                                                        |
| `packages/ui/`                 | 두 사이트가 함께 쓰는 shadcn/ui 컴포넌트입니다.                                               |
| `packages/display/`            | 두 사이트가 함께 쓰는 테마와 밝기 설정, 그리고 명암비 테스트입니다.                           |
| `tools/terms/`                 | 한국어 용어 표기를 정할 때 쓴 수집, 집계 스크립트입니다.                                      |
| `tools/sources/`               | 수업에 실린 링크가 참고 자료 명단에 있는지 검사하는 스크립트입니다.                           |
| `third_party/modern-robotics/` | Modern Robotics 공식 MATLAB 코드입니다. 기준값을 만들 때 씁니다.                              |
| `third_party/pyodide/`         | 브라우저용 NumPy 배포 파일과 Pyodide 및 NumPy의 라이선스 고지문입니다.                        |
| `scripts/`                     | 클라우드 환경 설정 스크립트와 허용 도메인 목록입니다.                                         |
| `.github/workflows/pages.yml`  | 두 사이트를 정적 HTML로 빌드해 GitHub Pages에 올리는 워크플로입니다.                          |

지금 있는 수업은 다음과 같습니다.

- 소개: `content/lessons/intro.md`
- 평면 3R 로봇 팔의 정기구학(forward kinematics): `content/lessons/forward-kinematics-3r.mdx`
- 회전과 강체 운동의 행렬 지수(matrix exponential): `content/lessons/matrix-exponential.mdx`
- 손끝에서 읽은 회전축과 지수 곱 공식(body form of PoE): `content/lessons/body-poe.mdx`
- URDF 입문, 팔꿈치를 돌리면 카메라도 움직일까요? `content/lessons/urdf.mdx`
- 손끝이 움직이는데 공간 트위스트의 선속도는 왜 0일까요? `content/lessons/twist-jacobians.mdx`
- 펜으로 물체를 밀 때 모터가 버텨야 하는 토크 `content/lessons/arm-statics.mdx`
- 특이점과 조작성, 펜으로 그릴 수 있는 속도의 타원 `content/lessons/manipulability.mdx`
- 로봇 비전(robot vision)과 카메라 기하: `content/lessons/robot-vision.mdx`
- YOLO 객체 검출(object detection)과 로봇 팔의 역기구학(inverse kinematics): `content/lessons/yolo-robot-arm.mdx`
- [행렬식과 그레이디언트](content/lessons/determinant-gradient.mdx)에서는 같은 점에서의 예측과 실제 변화, 2R 팔이 만들 수 있는 속도를 비교합니다.
- [노름과 확률](content/lessons/norm-softmax.mdx)에서는 거리의 세 기준과 분류 점수의 해석을 살피고 센서 관측을 지도에 반영합니다.
- [좌표 변환 응용과 동역학 전수 조사](tools/lessons/concepts/applied-frames.md)에서 78페이지의 문단별 링크를 확인합니다. [기계공학과 동역학 입문](content/lessons/engineering-dynamics.mdx)에서 탁자의 들림과 미끄럼을 비교합니다. [회전 레일](content/lessons/rotating-frames.mdx)에서 코리올리 가속도를, [뉴턴-오일러 방법](content/lessons/newton-euler.mdx)에서 모터 토크를 구합니다.
- [동차변환행렬 전수 조사](tools/lessons/concepts/homogeneous-transforms.md)에서 각 수업의 연결 위치를 확인합니다. [DH 파라미터](content/lessons/denavit-hartenberg.mdx), [손과 카메라의 보정](content/lessons/hand-eye-calibration.mdx), [TF 트리](content/lessons/tf-frames.mdx), [트위스트와 렌치](content/lessons/adjoint.mdx), [호모그래피](content/lessons/projective-transforms.mdx)를 따로 실습합니다.
- [동차변환행렬 입문](content/lessons/homogeneous-transforms.mdx)에서는 회전과 이동을 따로 계산한 다음, 행렬 한 개로 손목과 도구의 위치를 구합니다. 점과 변위, 왼쪽 곱과 오른쪽 곱을 그림에서 비교합니다.
- [Modern Robotics 실습](content/lessons/modern-robotics-course.mdx)은 Madi Babaiasl 교수의 강의 위키와 함께 보는 PincherX-100 실습입니다. 영 자세에서 출발해 손끝 속도와 카메라 기준의 목표 위치를 계산합니다.
- [삼각함수 입문](content/lessons/trigonometry.mdx)에서 팔의 각도와 시차를 읽고 [선형대수학 입문](content/lessons/linear-algebra.mdx)에서 이동 명령을 조합합니다. [미분방정식 입문](content/lessons/differential-equations.mdx)에서 시간에 따른 변화를 계산합니다.
- [수업별 MuJoCo 실습 목록](tools/lessons/mujoco.md)에서 각 모델의 운동과 측정 항목을 확인합니다. 수업 제목 아래의 **MuJoCo 실습으로 이동**을 누르면 설명과 조작 방법으로 바로 이동합니다. 75개 수업의 본문에서 **MuJoCo 불러오기**를 누르면 WebAssembly 엔진이 실행됩니다. [3R 실습](content/lessons/mujoco-wasm.mdx)에서는 세 joint의 목표 각도를 바꿉니다. [YOLO 수업](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/yolo-robot-arm/#mobile-rrrp-arm)에서는 저장한 검출 결과로 RRRP 팔을 움직입니다. 나머지 실습에서는 회전, 센서 관측, 충돌, 마찰과 제어를 수업의 계산과 비교합니다.
- [Riccati 방정식 실습](content/lessons/riccati.mdx)은 접선의 기울기에서 출발합니다. Brown 대학교의 예제에서 분모가 처음 0이 될 때 해가 어떻게 변하는지 확인합니다. 종료까지 남은 시간에 따라 제어 이득이 달라지는 이유를 살펴보고, MuJoCo로 회전 joint의 움직임을 확인합니다.
- [극좌표 실습](content/lessons/polar-coordinates.mdx)에서는 센서가 읽은 거리와 방향을 월드 좌표로 바꾸고, 로봇의 광선이 벽에 닿는 범위를 찾습니다.
- [원통좌표 실습](content/lessons/cylindrical-coordinates.mdx)에서는 반지름, 각도, 높이를 하나씩 고정해 좌표면을 살펴보고 MuJoCo로 RPP 로봇 팔의 속력을 측정합니다.
- [구면좌표 실습](content/lessons/spherical-coordinates.mdx)에서는 미적분학과 전자기학의 각도 기호를 비교하고 RRP 로봇 팔의 기울기에 따라 속력이 어떻게 바뀌는지 살펴봅니다.
- [점검 로봇의 디지털 트윈 실습](content/lessons/robot-digital-twin.mdx)에서는 원을 따라 움직이는 로봇의 위치와 진행 방향을 평면도와 두 가지 3D 보기에서 비교합니다.
- [Gazebo에서 잰 벽이 RViz에서 어긋나는 이유](content/lessons/rviz-gazebo.mdx)에서는 센서 장착 위치를 25 cm 잘못 입력했을 때 RViz에 표시되는 벽의 위치가 어떻게 달라지는지 확인합니다. [PC 실습 안내](tools/rviz-gazebo/README.md)에 따라 ROS 2 Lyrical과 Gazebo Jetty로 같은 실험을 해 볼 수 있습니다.
- [카트가 보이지 않으면 지나가도 될까요?](content/lessons/opennav.mdx)에서는 CVAT 주석과 CloudCompare의 Point Cloud를 Nav2 지도와 대조합니다. [PC 실습 자료](tools/opennav/README.md)로 같은 창고에서 경로를 계획할 수 있습니다.
- [자율주행차는 앞바퀴를 얼마나 돌릴까요?](content/lessons/autoware.mdx)에서는 Autoware의 센서 데이터가 앞바퀴 각도가 되기까지를 따라갑니다. 보는 거리와 조향 지연, 바닥의 마찰을 바꾸며 모퉁이를 돕니다. [기록 프로그램](tools/autoware/README.md)으로 실제 Autoware의 주행도 직접 기록할 수 있습니다.
- [라그랑주 역학으로 로봇 팔의 토크 구하기](content/lessons/lagrangian-mechanics.mdx)에서는 첫째 joint만 돌리는데 둘째 모터에 토크가 필요한 이유를 찾습니다. 에너지로 구한 토크를 MuJoCo의 팔에 넣어 팔꿈치가 그대로 있는지 확인합니다.
- [해밀턴 역학으로 시뮬레이션의 에너지 확인하기](content/lessons/hamiltonian-mechanics.mdx)에서는 모터를 끈 팔이 시뮬레이션에서 저절로 더 높이 올라가는 이유를 찾습니다. 계산 방법과 시간 간격을 바꾸며 에너지를 비교합니다.
- [오일러 경로와 해밀턴 경로로 순찰 길 정하기](content/lessons/eulerian-path.mdx)에서는 모든 복도를 지나 출발점으로 돌아오는 가장 짧은 길과 바닥의 모든 칸을 한 번씩 지나는 청소 길을 그립니다.
- [오일러 관점과 라그랑주 관점으로 흐름 읽기](content/lessons/flow-descriptions.mdx)에서는 고정된 센서와 함께 움직이는 센서가 같은 흐름을 왜 다르게 읽는지 비교합니다.
- [CHOMP로 장애물에 부딪히는 경로 고치기](content/lessons/chomp.mdx)에서는 처음 경로를 장애물 밖으로 밀어내고, 멈춘 경로를 빼내는 방법을 찾습니다. MoveIt 2의 실제 기록과도 비교합니다.
- [계획을 많이 비교할수록 막대가 덜 쓰러질까요?](content/lessons/mppi-rollout.mdx)에서는 Gymnasium의 막대를 직접 세워 보고 MPPI가 후보 계획을 섞는 과정을 따라갑니다. 계산이 늦으면 막대가 쓰러지는 까닭과 늦는 만큼 예측하는 방법을 확인합니다. [속도 측정 프로그램](tools/rollout/speed.py)으로 내 PC의 롤아웃 시간을 잴 수 있습니다.
- [똑같은 로봇을 한 대 더 켜면 왜 둘 다 움직일까요?](content/lessons/ros2-names.mdx)에서는 ROS 2가 토픽의 이름을 완성하는 순서를 따라가며 로봇 두 대를 나눕니다. 좌표계와 패키지의 이름, 로봇이 많아질 때의 통신도 다룹니다. [예제 노드](tools/ros/two_robots.py)를 Docker에서 두 번 켜서 같은 결과를 확인할 수 있습니다.
- [로봇은 물건을 쥐지 않고도 옮길 수 있을까요?](content/lessons/manipulation.mdx)에서는 손가락에 얹은 막대와 쟁반에 쌓은 돌이 언제 떨어지는지 계산합니다. react-three-rapier로 만든 물리 엔진 실험과 비교합니다.
- [삼각형으로 로봇 팔의 joint 각도 구하기](content/lessons/arm-triangles.mdx)에서는 컵까지의 거리로 팔꿈치의 각도를 구하고, 손이 같은 컵에 닿는 두 자세를 찾습니다. arcsin으로 구한 각도 때문에 손이 17.5 cm 벗어나는 팔도 고칩니다.
- [각도 두 개나 거리 세 개로 로봇의 위치 구하기](content/lessons/triangulation.mdx)에서는 두 곳에서 본 방향으로 기둥까지의 거리를 구합니다. 기둥이 멀어질 때 오차가 얼마나 커지는지, 거리 두 개만 알 때 왜 답이 둘인지 확인합니다.
- [센서 값이 1 % 틀리면 각도는 몇 도 틀릴까요?](content/lessons/sensor-angles.mdx)에서는 가속도계의 같은 오차가 로봇의 자세에 따라 0.57°도 되고 8.11°도 되는 것을 확인합니다. 두 위치로 구한 진행 방향이 흩어지는 정도를 보고, 179°와 −179°의 평균을 바르게 구합니다.
- [작은 걸음으로 돌린 벡터는 왜 점점 길어질까요?](content/lessons/small-rotations.mdx)에서는 자이로의 값을 조금씩 더해 화살표를 돌릴 때 생기는 오차를 찾아 고칩니다. 두 바퀴 로봇의 오도메트리에서도 같은 오차를 확인합니다.
- [드론은 서울에서 부산까지 어느 방향으로 출발해야 할까요?](content/lessons/great-circle.mdx)에서는 지구본에서 가장 짧은 길의 거리와 방위각을 구합니다. 가까운 거리에서 0 m라고 답하는 식을 고치고, 같은 삼각형으로 두 번의 회전을 한 번으로 합칩니다.
- [팔이 멈춘 뒤에도 왜 끝이 떨릴까요?](content/lessons/vibration.mdx)에서는 명령을 둘로 나누어 로봇 팔의 떨림을 지웁니다. 떨리는 곳이 둘인 팔은 행렬의 고유벡터로 나누어 봅니다.
- [국소 최소점이 없는 지도로 길 찾기](content/lessons/harmonic-potential.mdx)에서는 빈칸마다 이웃의 평균을 넣어 로봇이 갇히지 않는 지도를 만듭니다. 이 지도에서도 긴 통로의 로봇이 멈추는 까닭을 컴퓨터가 숫자를 저장하는 방식에서 찾습니다.
- [열은 왜 번지고 파동은 왜 모양을 지킬까요?](content/lessons/heat-and-waves.mdx)에서는 같은 봉우리에 열 규칙과 파동 규칙을 적용합니다. 열 패드의 두께와 줄을 당기는 힘을 바꾸고, 걸음이 클 때 계산이 터지는 까닭을 찾습니다.
- [로봇의 눈에는 왜 지평선이 휘어 보일까요?](content/lessons/fisheye-lens.mdx)에서는 화성 탐사 로봇의 사진 속 지평선으로 어안렌즈의 식을 찾고, 그 식으로 로봇의 손이 컵을 찾아가게 합니다. [지평선을 찾는 프로그램](tools/fisheye/find_horizon.py)은 PC에서 실행할 수 있습니다.
- [최고 점수를 받은 보트는 왜 결승선에 가지 않았을까요?](content/lessons/reward-design.mdx)에서는 보트 경주의 점수를 직접 정하고, 목적지에 가까워질 때 주는 점수가 로봇을 맴돌게 하는 까닭을 찾습니다. 1999년 논문의 학습 실험을 브라우저에서 다시 하고, 사진의 점수에 속아 허공을 쥐는 로봇 손을 MuJoCo로 고칩니다.
- [OSQP는 두 번째 명령을 왜 바꿀까요?](content/lessons/osqp.mdx)에서는 두 입력의 비용 곡면과 논문의 성능 그래프를 살펴봅니다. [공식 패키지 검산](tools/osqp/verify.py)과 [그림 수치 추출](tools/osqp/figures.py)도 따라 할 수 있습니다.
- [마할라노비스 거리 실습](content/lessons/mahalanobis.mdx)에서는 같은 거리에서 발견한 랜드마크 두 개 중 어느 쪽을 지도와 연결할지 오차 타원과 3D 확률밀도로 비교합니다.
- [비유클리드 기하 실습](content/lessons/non-euclidean.mdx)에서는 회전 joint가 지날 수 있는 경로를 고르고, 구면·평면·쌍곡평면에서 만든 삼각형의 내각 합을 비교합니다.
- [자코비안과 역기구학](content/lessons/jacobian-lab.mdx)에서는 손끝 속도와 두 모터의 각속도를 비교합니다. Gimbal lock과 역동역학도 실험합니다.
- [가우시안 블러와 영상 미분](content/lessons/gaussian-vision.mdx)에서는 촘촘한 줄무늬를 줄이고 밝기의 기울기와 2차 미분을 구합니다.
- [벡터장과 텐서](content/lessons/vector-fields.mdx)에서는 네 로봇의 속도장과 센서의 위치 오차를 실험합니다.
- [벡터와 방향 미분](content/lessons/directional-derivative.mdx)에서는 방향과 속력을 바꾸며 바닥 온도의 거리당 변화율과 시간당 변화율을 비교합니다.
- [정책 경사와 PPO](content/lessons/policy-gradient.mdx)에서는 배송 로봇의 시간차 학습과 확률 갱신을 D3.js로 비교합니다. MuJoCo로 하역장까지 도달했는지 확인합니다.
- [ORB-SLAM과 Nav2](content/lessons/orb-slam.mdx)에서는 선반 표식을 구별하고 두 시선으로 깊이를 재서 지도 위에 놓습니다. OpenCV로 만든 표식의 기술자는 `uv run tools/orb-slam/describe.py`로 다시 계산할 수 있습니다.
- [SLAM 실습](content/lessons/slam.mdx)에서는 로봇이 랜드마크 A를 다시 봤을 때 지금 보이지 않는 랜드마크 B의 위치까지 함께 보정하는 과정을 살펴봅니다.
- [칼만 필터 실습](content/lessons/kalman-filter.mdx)에서는 바퀴와 거리 센서의 오차를 바꿔 가며 KF, EKF, UKF가 로봇의 위치를 어떻게 보정하는지 비교합니다.
- [파티클 필터 실습](content/lessons/particle-filter.mdx)에서는 복도에서 랜드마크까지의 거리가 같은 두 위치를 왼쪽 벽까지의 거리로 구별합니다.
- [가상 포텐셜 필드 실습](content/lessons/virtual-potential-fields.mdx)은 수업 6의 격자 탐색과 Modern Robotics 10.6절의 경사하강법을 비교합니다.
- [Riccati 방정식의 두 해 비교](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/lqr-mpc/#riccati-solutions)에서는 목표를 4° 지나친 joint가 어느 방향으로 움직일지 예상합니다. 속도와 오차에 매긴 비용을 비교하고 이득을 한 번씩 개선합니다.
- [LQR과 MPC 비교 실습](content/lessons/lqr-mpc.mdx)은 Modern Robotics 11장의 속도 제어에서 출발합니다. 두 입력의 합이 같아도 중간 오차가 달라지는 이유와 외란이 생겼을 때 피드백이 평균 비용을 얼마나 줄이는지 확인합니다. [실습 5](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/lqr-mpc/#cart-pole-motion)에서는 도립진자(inverted pendulum)의 기울기와 각속도를 바꿔 수레가 막대를 받치고 원점으로 돌아오는 과정을 봅니다. [센서값과 추정값 비교 실습](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/lqr-mpc/#lqg-sensor-feedback)에서는 칼만 필터가 추정한 각도로 LQR의 명령을 정합니다.
- 참고 자료 명단: `content/lessons/sources.md`
- 용어집: `content/lessons/glossary.md`

## 1. 수업 보기

그림을 설명하는 문단에 원문 도판과 수업용으로 다시 그린 그림이 있습니다. [수업별 대조 기록](tools/lessons/figures/README.md)에서 어떤 자료를 사용했는지, 원본 대신 새 예시를 쓴 곳에서 무엇을 바꿨는지 확인할 수 있습니다.

### 1.1 휴대폰이나 다른 기기에서 보기

`main`에 push할 때마다 GitHub Actions가 테스트를 돌리고, 두 사이트를 정적 HTML로 미리 빌드해 GitHub Pages에 올립니다(`.github/workflows/pages.yml`). 휴대폰 브라우저로 바로 열 수 있고, 이 PC가 꺼져 있어도 됩니다.

- Next.js 판: https://kwangseok-won.github.io/ai-robotics-study/lessons/
- Docusaurus 판: https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/

좁은 화면에서는 Next.js 판의 위쪽 **수업 목록**과 **이 페이지의 목차**를 눌러 펼칩니다. Docusaurus 판은 왼쪽 위 메뉴 버튼을 씁니다. 머리글의 **Docusaurus 판**, **Next.js 판** 링크로 두 사이트를 오갑니다.

머리글의 돋보기 **수업 검색**을 누르거나 **Ctrl+K**(Mac에서는 **⌘K**)를 누릅니다. 수업 본문, 예제 코드, 용어집과 참고 자료에서 찾은 문장을 보여 줍니다. 예를 들어 `RRRP`를 입력하고 **Enter**를 누르면 YOLO 수업의 **RRRP 로봇 팔** 절로 이동합니다. **↑**와 **↓**로 결과를 고르고 **Esc**로 닫습니다. `칼만필터`처럼 띄어쓰기를 생략해도 찾을 수 있습니다.

GitHub Pages에서는 기기 안에서 검색하므로 검색어가 서버로 전송되지 않습니다. 직접 서버를 운영할 때는 [OpenSearch 연결과 보안 설정](tools/search/README.md)을 참고하세요.

교재와 논문에서 인용한 그림은 해당 설명 옆에서 바로 볼 수 있습니다. 그림 아래에 출처와 쪽수 또는 그림 번호를 적었습니다. 재배포 허락을 확인하기 어려운 그림은 개념을 설명하는 SVG로 새로 그렸습니다. C-Space, 카메라 투영, 포텐셜 함수는 **3D로 살펴보기**를 누르면 React Three Fiber로 그린 모형을 돌려 볼 수 있습니다. WebGL 2를 지원하지 않는 기기에서도 SVG와 설명을 읽을 수 있습니다. [RRRP 로봇 팔](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/yolo-robot-arm/#rrrp-arm)의 두 그림을 비교해 보십시오.

두 사이트에서 링크나 그림에 마우스를 잠시 올리거나 **Tab** 키로 초점을 옮기면 미리보기가 열립니다. 휴대폰에서는 링크를 길게 누르거나 링크가 없는 그림을 한 번 누릅니다. 링크를 짧게 누르면 바로 이동합니다. **닫기**나 **Esc** 키로 닫을 수 있습니다. [Floating UI](https://floating-ui.com/docs/react)가 화면 안에서 미리보기 위치를 조절합니다. 수업 요약과 외부 자료 설명은 빌드할 때 수업 원문과 `content/lessons/sources.md`에서 가져옵니다. 미리보기를 위해 외부 웹 페이지를 요청하지 않습니다.

한 줄을 따로 차지하는 수식 바로 아래의 **식 읽기**에서 기호의 역할이나 계산 순서를 확인합니다. 수식을 확대해도 같은 설명이 보입니다. 본문에서 점선이 그어진 기호에 마우스를 올리거나 휴대폰에서 가볍게 누르면 이 수업에서 쓰는 뜻이 나옵니다.

좁은 화면에서는 긴 수식이 등호나 연산자 앞, 쉼표 뒤에서 다음 줄로 이어집니다. 수식을 누르면 확대창의 폭에 맞춰 다시 줄을 나눕니다. 한 덩어리로 읽어야 하는 큰 행렬은 필요할 때 좌우로 밀어 볼 수 있습니다. **TeX 원문**의 복사 버튼은 처음 입력한 수식을 복사합니다.

수업 목차에서 [수식과 기호 읽기](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/norm-softmax/#math-guide)를 고르면 대표 식에 숫자를 대입하는 과정과 기호표가 나옵니다. 별도 줄에 표시된 식을 누르거나 **Tab** 키로 이동한 뒤 **Enter** 키를 누르면 수식이 확대됩니다. **이 수업의 기호**를 펼치면 읽던 위치에서 기호표를 다시 볼 수 있습니다. **복사**를 누르면 TeX 원문을 가져올 수 있습니다. [학습 안내](content/lessons/intro.md)의 식 (4.3)으로 연습할 수 있습니다.

수식은 [MathJax](https://www.mathjax.org/)로 빌드할 때 SVG로 변환합니다. 목차 미리보기에서도 본문의 수식을 읽을 수 있습니다. 새 수업에서도 기호표의 두 열에 **기호**와 **이 수업에서의 뜻**이라는 머리글을 붙이면 확대 창에서 같은 표를 사용합니다.

push한 뒤 사이트에 반영되기까지 몇 분 걸립니다. 진행 상황은 저장소의 Actions 탭이나 다음 명령으로 봅니다.

```bash
gh run list --workflow pages.yml --limit 3
```

### 1.2 이 PC에서 띄우기

준비물은 Node.js와 pnpm 12.26.0입니다. [프로젝트의 Node.js 버전 범위](package.json)는 `^22.23.5 || ^24.22.3 || >=26.13.1`입니다. 코드 생성기와 Commitizen을 함께 쓸 수 있는 버전입니다. 이 PC에는 Node 26과 pnpm 12가 설치되어 있습니다. pnpm이 없으면 `npm install -g pnpm@12.26.0`으로 설치합니다.

```bash
cd C:/opt/hermes/study
pnpm install
```

두 사이트는 같은 수업을 보여 줍니다. 둘 중 하나만 띄워도 됩니다.

```bash
# Next.js site: http://localhost:3000/lessons
pnpm --filter web dev

# Docusaurus site: http://localhost:3001/lessons/
pnpm --filter docs exec docusaurus start --port 3001
```

서버는 터미널에서 Ctrl+C를 눌러 끕니다.

### 1.3 테마와 밝기

두 사이트 모두 머리글 오른쪽의 **화면 설정 및 밝기** 버튼을 누릅니다. Docusaurus에서는 휴대폰에서도 검색 버튼 옆에 해 모양 버튼이 보입니다.

**시스템**은 기기의 라이트·다크 설정을 따릅니다. **다크**는 짙은 회색, **블랙**은 검은색 바탕입니다. **카푸친**은 Catppuccin Mocha의 남색 바탕과 보라색 강조를 씁니다. **라이트**는 흰색 바탕입니다. Next.js 판에서 입력창 밖에서 `d` 키를 누르면 라이트와 다크가 바뀝니다.

밝기는 라이트에서 70%부터 100%까지, 다크·블랙·카푸친에서 60%부터 140%까지 바꿉니다. 테마마다 밝기를 따로 저장합니다. 시스템은 현재 기기에 적용된 테마의 밝기를 씁니다. **기본값**을 누르면 100%로 돌아갑니다. 슬라이더를 선택한 뒤 화살표 키를 누르면 1%씩, Page Up과 Page Down 키를 누르면 10%씩 움직입니다.

설정은 브라우저 저장소(localStorage)에 남습니다. 두 사이트는 같은 주소(kwangseok-won.github.io)를 쓰므로 한쪽에서 바꾼 설정이 다른 쪽에도 적용됩니다. 열려 있는 다른 탭도 바로 바뀝니다. 페이지를 처음 그릴 때부터 저장된 설정을 쓰므로 화면이 깜박이지 않습니다.

어느 밝기에서도 본문 글자는 배경과 4.5:1 이상, 위젯의 선과 점은 3:1 이상의 명암비(contrast ratio)를 유지합니다. `pnpm test`가 실행하는 `packages/display/test/contrast.test.ts`가 두 사이트의 색을 1% 간격으로 모두 계산해 확인합니다.

### 1.4 styled-jsx와 편집기의 구문 강조

두 판(`apps/web`, `apps/docs`)과 공유 위젯(`packages/widgets`)의 컴포넌트에는 styled-jsx(https://github.com/vercel/styled-jsx)로 CSS를 직접 쓸 수 있습니다. styled-jsx는 Next.js에 들어 있는 CSS-in-JS 라이브러리입니다. Docusaurus 판과 위젯 패키지에는 Next.js 16.4.6에 들어 있는 것과 같은 5.1.6을 의존성으로 넣었습니다. `<style jsx>` 안의 규칙은 그 컴포넌트가 그린 요소에만 적용됩니다. 빌드할 때 styled-jsx가 그 요소와 선택자에 `jsx-`로 시작하는 클래스를 붙이기 때문입니다. Next.js의 안내서는 https://nextjs.org/docs/app/guides/css-in-js#styled-jsx 입니다. 실제로 쓰는 곳은 수업 4의 교재 그림을 그리는 `packages/widgets/src/textbook-figure.tsx`입니다. 그림 칸의 격자 배치를 `<style jsx>`로 정합니다.

```tsx
"use client"

import css from "styled-jsx/css"

// Rules kept outside the component. The editor extensions highlight them too.
const frame = css`
  .card {
    border: 1px solid var(--border);
    border-radius: 0.5rem;
  }
`

export function Card({ title }: { title: string }) {
  return (
    <div className="card">
      <p>{title}</p>
      <style jsx>{frame}</style>
      <style jsx>{`
        p {
          margin: 0;
          color: var(--muted-foreground);
        }
      `}</style>
    </div>
  )
}
```

쓸 때 지킬 점은 다음과 같습니다.

- `apps/web`과 공유 위젯의 파일은 첫 줄에 `"use client"`를 씁니다. Next.js 판에서 styled-jsx는 클라이언트 컴포넌트(Client Component)에서만 동작합니다. 서버 컴포넌트(Server Component)에서 쓰면 `pnpm build`가 `'styled-jsx' cannot be imported from a Server Component module` 오류를 내고 멈춥니다. 공유 위젯도 Next.js 판에서 그려지므로 같은 줄이 필요합니다. 수업 본문을 그리는 `components/lesson-view.tsx`는 서버 컴포넌트입니다. 그래서 수업 본문의 CSS는 지금처럼 `app/lessons/lesson.css`에 둡니다. Docusaurus 판에는 서버 컴포넌트가 없어서, `apps/docs`의 파일에서는 이 줄이 아무 일도 하지 않습니다.
- `jsx-` 클래스는 그 컴포넌트의 JSX에 직접 쓴 요소에만 붙습니다. 자식 컴포넌트가 그린 요소에는 붙지 않으므로, 그 요소를 꾸미려면 `:global()`로 감싸거나 자식 컴포넌트에 스타일을 둡니다.
- `<style jsx global>`의 규칙은 페이지 전체에 적용됩니다. 선택자 하나만 전역으로 쓰려면 `.card :global(.btn)`처럼 `:global()`로 감쌉니다.
- 위젯은 CSS Modules(`*.module.css`)를 그대로 써도 됩니다. 이미 있는 CSS Modules를 옮길 필요는 없습니다.
- 위젯 패키지의 `src/styled-jsx.d.ts`가 `<style>`에 `jsx`, `global` 속성의 타입을 더합니다. 그래서 `pnpm typecheck`가 위젯의 `<style jsx>`를 받아들입니다.
- 위젯 패키지에서는 `css` 상수 대신 `<style jsx>` 안에 템플릿 문자열을 직접 쓰고, 그 안에 `${...}`로 값을 넣지 않습니다. 값이 들어가면 styled-jsx가 붙이는 클래스 이름이 서버와 브라우저에서 달라질 수 있습니다. `pnpm test`의 위젯 테스트는 styled-jsx 변환 없이 돌아가므로 `css` 태그가 실행되면 오류가 나고, 값이 들어간 블록이 있으면 그 파일과 줄 번호를 알리며 실패합니다(HANDOFF.md 다음 단계 39).

정적 HTML에 CSS를 넣는 방법은 두 판이 다릅니다. 이 단계가 있어서 정적 HTML이 열리자마자, JavaScript가 꺼져 있어도 스타일이 적용됩니다.

- Next.js 판: `app/layout.tsx`의 `StyledJsxRegistry`(`components/styled-jsx-registry.tsx`)가 빌드 중에 모은 CSS를 HTML의 `<head>`에 넣습니다. 이것을 빼면 HTML에는 클래스 이름만 남고 CSS는 JavaScript 파일에만 들어갑니다.
- Docusaurus 판: JavaScript를 Babel로 변환합니다. `apps/docs/babel.config.js`에 styled-jsx의 Babel 플러그인을 넣었습니다. Docusaurus의 `future.v4`가 켜는 SWC 변환에는 styled-jsx 변환이 없어서, `docusaurus.config.ts`에서 `future.faster.swcJsLoader`만 껐습니다. Rspack 같은 다른 Docusaurus Faster 설정은 그대로입니다.
- Docusaurus 판: `src/theme/Root.tsx`가 서버 렌더링 중에 모은 CSS를 페이지 내용 뒤에 `<style id="__jsx-...">`로 씁니다. JavaScript가 켜지면 `src/styled-jsx-client.ts`가 하이드레이션(hydration) 전에 이 요소를 `<head>`로 옮깁니다. styled-jsx는 id로 이 요소를 찾고, 같은 CSS를 다시 넣지 않습니다.
- Docusaurus 판: pnpm은 `apps/docs`와 `packages/widgets`에 styled-jsx를 한 벌씩 따로 설치합니다. 서버 렌더링에서 CSS를 모으려면 모든 컴포넌트가 같은 벌을 써야 합니다. 그래서 `docusaurus.config.ts`의 `styled-jsx` 플러그인이 번들(bundle) 안의 모든 `styled-jsx` import를 `apps/docs`의 것으로 보냅니다.
- Docusaurus 판: styled-jsx 5.1.6의 Babel 플러그인은 CSS를 stylis 3으로 변환합니다. stylis 3은 컨테이너 쿼리(container query)보다 먼저 나와서 `@container` 블록을 선택자로 읽습니다. 그러면 블록의 첫 규칙은 브라우저가 버리는 잘못된 규칙이 되고, 나머지 규칙은 너비와 관계없이 늘 적용됩니다. 2026-12-15에 수업 7의 위젯을 만들다가 이 문제를 찾았습니다. 그때까지 Docusaurus 판에서는 수업 5, 6 위젯의 두 열 배치가 적용되지 않았고, 슬라이더 칸의 좁은 화면용 규칙 일부가 늘 적용되었습니다. 지금은 `apps/docs/styled-jsx-container-queries.js`가 변환 전에 `@container`의 조건을 `@media` 규칙 안에 숨기고, 변환 뒤에 되돌립니다. CSS 주석 안의 `@container`는 건드리지 않습니다. `pnpm test`가 돌리는 `apps/docs/test/styled-jsx-container-queries.test.mjs`는 이 사이트의 Babel 설정으로 위젯을 변환해 `@container` 규칙이 온전한지 확인합니다. Next.js 판은 styled-jsx를 SWC로 변환하고, SWC는 컨테이너 쿼리를 그대로 둡니다.

편집기마다 템플릿 문자열 안의 CSS에 색을 입히는 방법이 있습니다. styled-jsx README의 Syntax Highlighting 절이 그 목록입니다. 이 저장소는 그중 VS Code 확장(extension) 두 개를 권장 확장(recommended extensions)으로 `.vscode/extensions.json`에 적어 두었습니다. 이 저장소를 VS Code로 처음 열면 설치를 권하는 알림이 뜹니다. 알림을 닫았다면 명령 팔레트(Ctrl+Shift+P)에서 **Extensions: Show Recommended Extensions**를 실행합니다(https://code.visualstudio.com/docs/configure/extensions/extension-marketplace#_workspace-recommended-extensions). 터미널에서 설치해도 됩니다.

```bash
code --install-extension Divlo.vscode-styled-jsx-syntax
code --install-extension Divlo.vscode-styled-jsx-languageserver
```

| 확장                                     | 하는 일                                                                                                                                                       |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Divlo.vscode-styled-jsx-syntax`         | 구문 강조(syntax highlighting). `<style jsx>`, `<style jsx global>`, `<style global jsx>`와 `css`, `css.global`, `css.resolve` 태그 안의 CSS에 색을 입힙니다. |
| `Divlo.vscode-styled-jsx-languageserver` | 같은 자리에서 CSS 자동 완성, 마우스를 올리면 나오는 설명, 색 선택기, 빠른 수정을 제공합니다.                                                                  |

- 구문 강조는 위의 세 가지 `<style>` 태그를 그 모양 그대로 쓸 때 적용됩니다. 속성을 더 붙이면 강조되지 않습니다.
- styled-jsx에는 `/* css */` 주석을 붙이는 방법이 없습니다. 이 확장도 그런 템플릿 문자열은 강조하지 않습니다. 컴포넌트 밖에 CSS를 둘 때는 `styled-jsx/css`의 `css` 태그를 씁니다.
- Prettier(`pnpm format`)는 `<style jsx>`와 `css` 태그 안의 CSS도 들여쓰기와 줄바꿈을 정리합니다. `/* css */` 주석을 붙인 템플릿 문자열은 정리하지 않습니다.
- WebStorm 같은 JetBrains IDE에서는 `<style jsx>` 바로 위 줄에 `{/*language=CSS*/}` 주석을 씁니다. 그러면 그 블록에 CSS 강조와 자동 완성이 계속 적용됩니다.
- 두 확장의 마지막 판은 2022-02-19에 나온 1.3.1입니다. 라이선스는 MIT이고 VS Code 1.50 이상에 설치됩니다. VSCodium처럼 Open VSX(https://open-vsx.org/)를 쓰는 편집기에서도 같은 이름으로 설치됩니다.

## 2. 검사하기

```bash
pnpm test           # kinematics, widgets, display, Docusaurus and ESLint rules
pnpm test:api       # FastAPI and the OpenSearch client, no cluster required
pnpm lint:api       # Spectral checks on the generated OpenAPI document
pnpm typecheck      # type check every package
pnpm format:check   # Prettier check (pnpm format fixes it)
pnpm build          # build both sites
python tools/sources/check_sources.py   # every cited host is in content/lessons/sources.md
uv --directory apps/yolo-arm run pytest  # 8 tests of the lesson 4 Python example (camera, back-projection, IK)
```

`pnpm test`, `pnpm typecheck`, `pnpm build`는 Turborepo(`turbo`, https://turborepo.dev/)로 실행합니다. 입력 파일과 환경 변수가 지난번과 같으면 turbo는 작업을 다시 돌리지 않고, 결과와 로그를 캐시(`.turbo/cache`)에서 되살립니다. 이때 마지막 줄에 `FULL TURBO`가 나옵니다. 수업 MDX를 고치면 두 사이트의 build만 다시 돌고, README.md나 HANDOFF.md만 고쳤다면 다시 도는 작업이 없습니다. turbo 판이 바뀐 커밋을 받은 뒤에는 `pnpm install`을 먼저 실행합니다.

turbo와 Next.js는 기본으로 익명 사용 통계(telemetry)를 보냅니다(https://turborepo.dev/docs/telemetry, https://nextjs.org/telemetry). 이 저장소에서는 둘 다 끕니다. GitHub Pages workflow와 이 저장소에서 여는 Claude Code 세션에는 환경 변수 `TURBO_TELEMETRY_DISABLED=1`, `NEXT_TELEMETRY_DISABLED=1`이 들어 있습니다. 클라우드 세션에서는 `scripts/install-deps.sh`가 turbo의 끄기 명령도 실행합니다. 새 PC에서는 아래의 끄기 명령 두 개를 한 번 직접 실행합니다. 설정은 그 PC의 사용자 설정 폴더에 저장됩니다.

```bash
pnpm exec turbo telemetry disable              # Turborepo
pnpm --filter web exec next telemetry disable  # Next.js (apps/web)
pnpm exec turbo telemetry status               # Status: Disabled
pnpm --filter web exec next telemetry status   # Status: Disabled
```

### 2.1 의존성 업데이트 후보 확인

저장소 루트에서 [npm-check-updates](https://www.npmjs.com/package/npm-check-updates#config-file)를 실행합니다. [공통 설정](.ncurc.json)에 따라 루트와 pnpm 워크스페이스(workspace)의 각 `package.json`을 읽습니다. 다음 명령은 npm 레지스트리에 접속해 후보만 보여 줍니다. 파일을 고치거나 패키지를 설치하지 않습니다.

```bash
pnpm deps:check                         # Within the declared version ranges
pnpm deps:latest                        # Include pinned versions and major upgrades
pnpm deps:latest --filter next          # Check just Next.js
```

예를 들어 `next`를 `16.4.6`으로 고정했다면 `deps:check`는 새 버전을 제안하지 않습니다. `deps:latest`에서는 더 높은 버전도 볼 수 있습니다. 왼쪽 값은 `package.json`에 적힌 범위입니다. 실제 설치 버전은 `pnpm --filter web list next`로 확인합니다. 내부 패키지(`@workspace/*`), 피어 의존성(peer dependency), pnpm 자체는 두 명령에서 제외합니다.

현재 npm-check-updates 20을 사용합니다. 업데이트를 적용할 때는 도구가 안내하는 일괄 변경 옵션(`-u`)의 범위를 먼저 확인합니다. 특히 `turbo`, `eslint-plugin-turbo`, `@turbo/gen`과 `turbo.json`의 스키마 버전은 함께 맞춥니다.

### 2.2 브라우저 빌드 대상 확인

[Browserslist](https://www.npmjs.com/package/browserslist)는 각 사이트의 쿼리(query)를 브라우저와 버전 목록으로 바꿉니다.

```bash
pnpm browsers:web                       # Next.js
pnpm browsers:docs                      # Docusaurus
pnpm browsers:docs --env=development    # Docusaurus development targets
pnpm browsers:web --coverage=KR         # Estimated usage share in South Korea
```

[Next.js 설정](apps/web/package.json)은 Chrome·Edge·Firefox 111 이상과 Safari 16.4 이상을 기준으로 합니다. 모바일용 Chrome과 iOS Safari도 포함합니다. [Docusaurus 설정](apps/docs/package.json)은 배포용으로 세계 사용률이 0.5%를 넘는 버전 중 지원이 끝난 브라우저와 Opera Mini를 제외합니다. 개발용으로는 Chrome·Firefox의 최근 3개 버전과 Safari의 최근 5개 버전을 씁니다.

목록과 사용률은 브라우저 데이터의 갱신 시점에 따라 달라집니다. Next.js에 내장된 데이터와 명령줄 도구의 데이터도 다를 수 있습니다. 실제 기기에서 MuJoCo나 3D 실습이 작동하는지는 WebAssembly와 WebGL 지원 여부까지 확인합니다.

### 2.3 커밋과 PR 검사

1.2절의 Node.js와 pnpm에 더해 uv를 준비합니다. 검색 API와 계약 테스트에는 Python 3.12 이상이 필요합니다.

저장소 루트에서 다음 명령을 실행합니다. 처음 설치하면 [Husky](https://typicode.github.io/husky/)가 커밋할 때 실행되는 두 Git 훅을 연결합니다. `uvx`는 uv에 포함되어 있습니다. 둘째 명령은 첫 커밋에 필요한 검사 도구를 미리 내려받습니다.

```bash
pnpm install --frozen-lockfile
uvx pre-commit@4.7.0 install-hooks
git config --get core.hooksPath
```

마지막 명령의 결과가 `.husky/_`이면 설치가 끝났습니다. [파일 검사](.husky/pre-commit)와 [메시지 검사](.husky/commit-msg)는 [같은 설정](.pre-commit-config.yaml)을 사용합니다.

- 이전 안내대로 `pre-commit install`로 등록한 두 기본 훅은 파일로 남습니다. Git은 Husky 쪽만 실행합니다. `pre-commit install`을 다시 실행할 필요가 없습니다.
- 아무 경로도 출력되지 않으면 `pnpm run prepare`로 다시 연결할 수 있습니다. pnpm은 이미 설치가 끝난 경우 설치 스크립트를 생략할 수 있습니다.
- `git worktree`로 작업 폴더를 나눴다면 각 폴더에서 의존성을 설치하고 `pnpm run prepare`를 실행합니다. Git은 기본적으로 훅 경로를 공유합니다. `extensions.worktreeConfig`가 켜져 있으면 현재 폴더에만 경로를 설정합니다.
- 다른 훅 경로나 별도 훅이 있으면 자동 전환을 보류합니다. `git config --show-origin --get core.hooksPath`와 `git rev-parse --git-path hooks`로 기존 설정을 확인하세요. CI, 프로덕션 환경과 `HUSKY=0` 설정에서도 설치를 건너뜁니다.
- Windows에서는 Git for Windows와 함께 사용하는 터미널에서 `pnpm --version`과 `uvx --version`을 확인합니다. GUI에서만 명령을 찾지 못하면 [Husky 시작 파일](https://typicode.github.io/husky/how-to.html#startup-files)에서 경로를 설정할 수 있습니다.

1. `git add`로 커밋할 파일을 고릅니다. 한 파일의 일부만 고르려면 `git add -p`를 씁니다. `pnpm lint:staged`로 선택한 내용을 미리 검사할 수 있습니다.
2. `git commit` 또는 `pnpm commit`을 실행하면 pre-commit이 충돌 표시와 JSON, TOML, YAML 파일을 검사합니다. [lint-staged](https://github.com/lint-staged/lint-staged#installation-and-setup)는 Prettier가 지원하는 파일의 서식을 검사합니다. [제외 목록](.prettierignore)을 따르며 파일을 자동으로 고치지 않습니다. `apps/web`과 `packages/ui`의 JavaScript, TypeScript, TSX 파일은 ESLint 경고가 있어도 커밋을 멈춥니다.
3. 지적된 부분을 수정한 뒤 다시 스테이징합니다. `git diff --cached`로 커밋할 내용을 확인합니다. `commit-msg` 훅은 commitlint로 커밋 메시지를 검사합니다. [Commitizen 사용법과 릴리스 미리 보기](tools/release/README.md)를 참고하세요.

[GitHub Actions](.github/workflows/quality.yml)는 PR에서 변경한 파일에 같은 검사를 적용하고 전체 서식, 린트, 타입, 테스트, 검색 계약과 정적 빌드도 확인합니다. [MegaLinter](https://megalinter.io/latest/)는 셸 스크립트와 주요 JSON 파일을 검사합니다. 별도 GitHub 앱인 [pre-commit.ci](https://pre-commit.ci/#pricing)는 오픈 소스 저장소에 무료이며, 이 앱에서는 pnpm이 필요한 lint-staged를 건너뜁니다.

### 2.4 검색 API를 변경할 때

[FastAPI 코드](tools/search/api.py)에서 요청과 응답을 정의합니다. `pnpm generate:api`를 실행하면 [OpenAPI 문서](tools/search/openapi.json)와 [두 사이트의 공통 타입과 Zod 검증 코드](packages/widgets/src/generated/search)가 갱신됩니다. 생성 파일도 함께 커밋합니다. PR에서 다시 생성했을 때 차이가 있으면 검사가 실패합니다.

- `pnpm lint:api`는 [Spectral](https://stoplight.io/open-source/spectral)로 문서를 검사합니다. [oasdiff](https://github.com/oasdiff/oasdiff)는 PR 기준 브랜치의 이전 계약과 비교해 호환성이 깨진 변경을 찾습니다. 첫 계약에는 비교할 이전 파일이 없습니다.
- `pnpm test:api`는 Schemathesis로 실제 FastAPI 응답을 검사합니다. OpenSearch 연결은 모의 객체를 사용합니다. [검색 서버 실행과 오류 응답](tools/search/README.md)을 참고하세요.
- `uv run --locked --directory tools/search fastapi dev --port 8787`을 실행하면 코드를 고칠 때마다 서버가 다시 시작됩니다. 필요한 환경 변수는 [FastAPI 명령으로 실행하기](tools/search/README.md#32-fastapi-명령으로-실행하기)에 있습니다.
- [@hey-api/openapi-ts](https://www.npmjs.com/package/@hey-api/openapi-ts)가 생성한 타입과 [Zod](https://zod.dev/) 검증기를 사용합니다. [Ky](https://www.npmjs.com/package/ky)로 같은 출처에서만 결과를 받습니다. GitHub Pages에서는 정적 색인만 내려받습니다.
- [TanStack Query](https://tanstack.com/query/latest)는 서버에서 바뀌는 데이터를 받아 보관하고, 오래되면 다시 받는 라이브러리입니다. 지금 두 사이트가 받는 데이터는 배포할 때 만든 검색 색인 하나입니다. [검색 코드](packages/widgets/src/search.ts)가 처음 검색할 때 한 번 받아 계속 쓰므로 설치하지 않았습니다. 로봇의 상태나 학습 기록처럼 서버에서 바뀌는 값을 여러 화면에 함께 보여 줄 때 도입합니다.

### 2.5 의존성 목록과 출처 확인

**Actions → Dependency inventory → Run workflow**에서 `main`을 선택하면 잠금 파일을 바탕으로 CycloneDX와 SPDX 목록을 만들고 OSV-Scanner, Trivy, Grype로 공개 보안 공지와 대조합니다. 서명과 증명 게시는 별도로 선택합니다. [결과 읽기, Socket CLI, Cosign 검증](tools/supply-chain/README.md)에 실행 범위를 정리했습니다.

현재 검색에는 OpenSearch를 사용합니다. Drizzle을 사용하는 데이터베이스 코드를 추가할 때는 [전용 ESLint 설정](packages/eslint-config/README.md)을 선택할 수 있습니다. Python 서비스에 SQL 데이터베이스를 추가하면 [Alembic](https://alembic.sqlalchemy.org/en/latest/)으로 테이블 구조의 변경 이력을 관리합니다. 지금은 SQL 데이터베이스가 없어서 설치하지 않았습니다.

### 2.6 배포본과 GitHub 릴리스

`main`에서 GitHub Pages 배포가 성공하면 두 사이트의 다음 버전을 계산합니다. 릴리스 대상 변경이 있으면 **Actions → Deploy lessons to GitHub Pages → 해당 실행 → Artifacts**에 `release-preview`가 7일간 남습니다. 미리보기에는 실제 배포 파일과 변경 내역, 커밋 번호, SHA-256 체크섬이 들어 있습니다.

미리보기와 같은 커밋에 같은 버전의 `vX.Y.Z` 태그를 새로 올리면 GitHub 릴리스가 공개됩니다. [버전 결정과 공개 순서](tools/release/README.md#gitops)를 먼저 확인하세요.

### 2.7 브라우저에서 Python 예제 실행

[구면좌표 실습](https://kwangseok-won.github.io/ai-robotics-study/lessons/spherical-coordinates/#python)에서 **Python 코드 → 실행**을 누릅니다. **편집**으로 `phi_deg`를 30에서 90으로 바꾼 뒤 다시 실행하면 팔 끝의 속력이 1.0472 m/s에서 2.0944 m/s로 바뀝니다. 수정 내용은 페이지를 새로고침하면 사라집니다.

75개 수업의 Python 예제는 모두 `import numpy as np`로 [NumPy](https://numfocus.org/project/numpy)를 불러옵니다. 여기서 `np`는 NumPy의 짧은 이름입니다. 예를 들어 `print(np.linalg.norm([3, 4]))`를 추가하면 길이 `5.0`이 출력됩니다.

처음 실행할 때 같은 사이트에서 [Pyodide](https://pyodide.org/en/stable/) 314.0.8과 실행용 모듈 약 13.5 MB를 받습니다. NumPy를 가져오는 코드에는 NumPy 2.4.6 약 3 MB가 추가됩니다. 합계는 HTTP 압축 전 약 16.5 MB입니다. 3초 넘게 걸리면 지금까지 불러온 양을 보여 줍니다. 망이 느려도 받는 동안에는 기다립니다. 연결이 끊기거나 90초 동안 아무것도 오지 않으면 멈춥니다. 각 실행은 브라우저의 새 Web Worker에서 시작합니다. **중지**를 누르거나 코드를 접으면 실행이 끝납니다. 실행 시간은 10초, 출력 한도는 32 KiB입니다. 대화형 입력과 추가 패키지 설치는 제공하지 않습니다. 신뢰하는 코드만 실행하세요. JavaScript가 꺼져 있으면 코드 원문만 읽을 수 있습니다.

수업을 추가할 때는 `content/lessons/code/`에 수업과 이름이 같은 `.py` 파일을 두고, 본문의 `python` 코드 블록에 `title="content/lessons/code/example.py"`처럼 경로를 지정합니다. 두 사이트의 개발 서버와 빌드는 [복사 스크립트](packages/widgets/scripts/copy-pyodide.mjs)로 Pyodide의 핵심 파일 5개, 실행용 모듈, [NumPy 휠](third_party/pyodide/README.md)과 [라이선스 고지문](third_party/pyodide/pyodide-notices.txt)을 각 사이트의 `pyodide/`에 둡니다. 복사할 때와 테스트할 때 휠의 SHA-256을 `pyodide-lock.json`의 값과 대조합니다.

### 2.8 GeoLite 파일 조회

[학습 안내의 GeoLite 실습](https://kwangseok-won.github.io/ai-robotics-study/lessons/#geolite)에서 **조회**를 누르면 MaxMind의 가상 예제로 시작합니다. **내 파일**을 선택하면 GeoLite2 Country, City, ASN의 `.mmdb`와 `.mmdb.gz`를 브라우저에서 읽습니다. 압축 전후 각각 96 MiB까지 지원합니다. MaxMind에서 받은 `.tar.gz`는 풀어서 `.mmdb`를 고르세요. [데이터 사용 조건](https://www.maxmind.com/en/geolite/eula)을 확인하고 최신 파일을 사용하세요.

두 사이트는 빌드할 때 [공식 테스트 파일](third_party/maxmind-test)과 판독기를 하나의 [Web Worker](packages/widgets/scripts/build-geolite.mjs)로 묶습니다. 조회마다 실행하고 15초가 지나면 중지합니다. 방문자 IP 수집, 외부 조회 API, 위치 권한, 라이선스 키가 필요 없습니다. 실제 DB와 접속 기록은 저장소에 넣지 마세요.

### 2.9 작업장과 지구에서 3D로 살펴보기

지구본을 쓰는 두 수업을 제외한 각 수업에서는 **평면도**, **Babylon.js**, **Rapier**로 같은 위치를 볼 수 있습니다. 처음에는 평면도만 엽니다. 오른쪽이 동쪽(E), 화면 위가 북쪽(N)입니다. 3D에서 옆으로 돌리면 높이(U)도 보입니다. 보기를 바꿔도 슬라이더 값은 유지됩니다.

**확대**와 **축소**로 크기를 맞춥니다. **회전 중심 이동**의 화살표로 살펴볼 부분을 화면 가운데에 놓고 그림을 드래그해 그 주위를 돌려 보세요. Rapier에서 **표시점 중심**을 누르면 현재 주황색 점을 중심으로 돌릴 수 있습니다. **시점 복원**을 누르면 수업의 설정값을 유지한 채 처음 시점으로 돌아갑니다.

1. [회전하는 센서](https://kwangseok-won.github.io/ai-robotics-study/lessons/vector-fields/#spatial)에서 **Rapier**를 선택합니다. `90°`에서 **기준점 찍기**를 누르면 주황색 점을 중심으로 그물 모양의 구가 생깁니다. 반지름은 격자 한 칸인 0.37 m입니다.
2. `180°`로 바꿉니다. 센서가 북쪽 1 m에서 서쪽 1 m로 옮겨 갑니다. 시작점과 끝점의 직선거리는 한 변이 1 m인 정사각형의 대각선 길이인 약 1.4142 m입니다. 구 밖에 있는지 확인하세요. **기준점 지우기**를 누르면 다른 위치에서 시작할 수 있습니다.
3. [3R 팔](https://kwangseok-won.github.io/ai-robotics-study/lessons/forward-kinematics-3r/#spatial)에서는 둘째 joint를 45°로 맞춥니다. End-effector가 동쪽 1.4595 m, 북쪽 1.3763 m에 있습니다. **Babylon.js**와 **Rapier**에서 같은 점을 찾아보세요.

[React Three Rapier](https://pmndrs.github.io/react-three-rapier/)에서는 수업 식으로 위치가 정해지는 물체를 운동학적 강체(kinematic rigid body)로 표시합니다. Rapier는 그 중심이 구 안에 있는지 검사합니다. 구는 움직임을 막지 않습니다. 다른 보기로 전환하면 기준점은 지워집니다.

**CesiumJS**는 지구 위의 위치를 확인하는 두 수업에서 열 수 있습니다.

- [대원 경로](https://kwangseok-won.github.io/ai-robotics-study/lessons/great-circle/#spatial)에서 **지구 전체**를 눌러 인천에서 출발한 두 경로가 얼마나 벌어지는지 봅니다.
- [점검 로봇](https://kwangseok-won.github.io/ai-robotics-study/lessons/robot-digital-twin/#views)에서는 **10초**를 눌러 작업장 기준 좌표(ENU)와 지구 중심 좌표(ECEF)를 비교합니다. **지구 전체**는 가상 작업장의 원점인 동경 127°, 북위 37°를 보여 줍니다.

두 사이트는 [빌드 스크립트](packages/widgets/scripts/build-twin.mjs)로 `twin/`에 엔진과 라이선스 고지문을 준비합니다. 첫 화면은 SVG입니다. Rapier를 선택하면 [@react-three/rapier](https://github.com/pmndrs/react-three-rapier)와 물리 엔진을 불러옵니다. 다른 3D 보기도 선택할 때 [Babylon.js](https://github.com/BabylonJS/Babylon.js) 모듈 또는 [CesiumJS](https://www.npmjs.com/package/cesium) 모듈을 따로 불러옵니다. 지구 보기에는 CesiumJS에 포함된 Natural Earth II 지도를 사용합니다. [주행 계산](packages/kinematics/src/robot-digital-twin.ts)의 기준값은 GNU Octave에서 [Modern Robotics 예제 생성기](packages/kinematics/fixtures/make_robot_digital_twin_fixtures.m)로 다시 만들 수 있습니다.

## 3. Octave와 Scilab 예제 실행

두 사이트 모두 예제 코드를 처음에 접어 둡니다. 파일 이름을 누르면 [CodeMirror 6](https://codemirror.net/)로 코드를 읽고 복사할 수 있습니다. **편집**을 눌러 수정한 코드는 이 페이지에서만 유지됩니다. 접었다 펼치면 수정한 상태가 유지되고, **원본 복원**을 누르면 원래 코드로 돌아갑니다. 수업에 표시된 결과는 원본을 실행한 값입니다.

새 예제에는 코드 블록의 제목으로 `title="content/lessons/code/example.m"` 또는 `title="content/lessons/code/example.sce"`를 붙입니다. 제목 없이 언어를 `octave`나 `scilab`으로 지정한 블록도 자동으로 접힙니다. 실행 결과는 `text` 블록에 `output="octave"`, `output="scilab"`, `output="both"` 가운데 하나를 붙입니다. 두 프로그램의 출력이 같을 때만 `both`를 씁니다. 일반 텍스트와 의사 코드는 그대로 둡니다.

실행 결과는 코드가 접혀 있어도 읽기 전용 CodeMirror에서 보고 복사할 수 있습니다. 행렬은 줄을 바꾸지 않고 가로로 스크롤합니다. 코드나 결과 오른쪽 아래의 **크기 조절**을 끌거나 초점을 맞추고 방향키를 누르면 너비와 높이가 바뀝니다. **기본 크기** 또는 **Home** 키로 크기를 되돌립니다. JavaScript를 꺼도 예제와 실행 결과는 원문 그대로 표시됩니다.

수업 예제는 이 PC에서 실행합니다. 클라우드 세션에는 Octave와 Scilab이 기본으로 없습니다. 세션마다 설치해서 실행할 수는 있습니다(4.4).

```bash
cd C:/opt/hermes/study
OCTAVE="C:/Users/user/AppData/Local/Programs/GNU Octave/Octave-11.3.0/mingw64/bin/octave-cli.exe"
SCILAB="C:/Program Files/scilab-2026.1.0/bin/WScilex-cli.exe"

"$OCTAVE" --no-gui --quiet content/lessons/code/fk_planar_3r.m
"$SCILAB" -nb -quit -f content/lessons/code/fk_planar_3r.sce
"$OCTAVE" --no-gui --quiet content/lessons/code/matrix_exp.m
"$SCILAB" -nb -quit -f content/lessons/code/matrix_exp.sce
"$OCTAVE" --no-gui --quiet content/lessons/code/robot_vision.m
"$SCILAB" -nb -quit -f content/lessons/code/robot_vision.sce
"$OCTAVE" --no-gui --quiet content/lessons/code/yolo_arm.m
"$SCILAB" -nb -quit -f content/lessons/code/yolo_arm.sce
```

`fk_planar_3r`은 두 프로그램 모두 x = 1.4595, y = 1.3763, φ = 15°를 출력합니다. `matrix_exp`는 예제 3.12의 회전행렬과 예제 3.26의 $T_{sc}$를 출력하고, 범용 함수 `expm`과의 차이가 $10^{-15}$보다 작습니다. 두 결과 모두 수업 본문에 실린 값과 같습니다. `yolo_arm`은 YOLO가 찾은 apple의 box에서 탁자 위의 점 (0.312067, 0.172932, 0.040000)과 역기구학의 두 해를 구하고, 실제 점과의 거리 8.4579 mm를 출력합니다. 2026-12-23에 Octave 11.3.0과 Scilab 2026.1.0의 리눅스판으로 예제를 모두 다시 실행해 수업에 실린 출력과 같은 것을 확인했습니다(4.4). `matrix_exp`에서 `expm`과 비교한 줄과 `yolo_arm`의 `fk_error` 두 줄은 반올림 오차라서 컴퓨터에 따라 조금 다릅니다.

그림을 PNG로 저장하는 스크립트는 `octave-cli.exe` 대신 같은 폴더의 `octave.exe`로 실행하고 `--no-gui`를 붙입니다. 2026-12-04 점검에서 `octave-cli.exe`로는 보이지 않는 figure를 저장하지 못했습니다(4.4).

테스트의 기준값을 다시 만들 때는 저장소 루트에서 다음을 실행합니다. `packages/kinematics/fixtures`의 `fk_planar_3r.json`, `matrix_exp.json`, `camera.json`, `yolo_arm.json`, `cspace.json`, `friction.json`, `wrench-hull.json`이 새로 써집니다. 이 PC에서 `make_cspace_fixtures.m`은 2분쯤, `make_friction_fixtures.m`은 30초쯤 걸립니다. 이 스크립트들은 Octave 11.3.0으로 실행합니다. 클라우드에서 apt로 설치하는 Octave 8.4.0은 일부 값을 잘못 기록하므로, 클라우드에서는 4.4절의 방법으로 같은 버전을 씁니다.

```bash
"$OCTAVE" --no-gui --quiet packages/kinematics/fixtures/make_fixtures.m
"$OCTAVE" --no-gui --quiet packages/kinematics/fixtures/make_exp_fixtures.m
"$OCTAVE" --no-gui --quiet packages/kinematics/fixtures/make_camera_fixtures.m
"$OCTAVE" --no-gui --quiet packages/kinematics/fixtures/make_yolo_arm_fixtures.m
"$OCTAVE" --no-gui --quiet packages/kinematics/fixtures/make_cspace_fixtures.m
"$OCTAVE" --no-gui --quiet packages/kinematics/fixtures/make_friction_fixtures.m
"$OCTAVE" --no-gui --quiet packages/kinematics/fixtures/make_wrench_hull_fixtures.m
"$OCTAVE" --no-gui --quiet packages/kinematics/fixtures/make_cart_lqr_fixtures.m
"$OCTAVE" --no-gui --quiet packages/kinematics/fixtures/make_lqg_fixtures.m
pnpm test
```

`make_wrench_hull_fixtures.m`은 수업 7 실습 6의 파지 160가지에서 convex hull의 부피와 외란을 버티는 힘을 `convhulln`과 `glpk`로 구합니다. 숫자를 `%.17g`로 직접 쓰므로 `jsonencode`의 문제를 받지 않습니다. 결과는 `packages/kinematics/fixtures/wrench-hull.json`에 기록합니다. 지금 파일은 클라우드의 Octave 8.4.0으로 만들었습니다. 2026-12-23에 Octave 11.3.0으로 다시 만들었더니 차이가 10억분의 1보다 작았습니다(4.4).

`make_cart_lqr_fixtures.m`은 Octave의 `control` 패키지로 두 이득을 구합니다. Modern Robotics의 `MatrixExp3`로 막대 끝의 방향도 확인합니다. 결과는 `packages/kinematics/fixtures/cart-lqr.json`에 기록합니다.

`make_lqg_fixtures.m`은 측정값, 센서 표준편차, 입력 가중치를 바꾼 30가지 경우를 최소제곱법으로 풉니다. Modern Robotics의 `EulerStep`으로 다음 각도 오차를 구합니다. 결과는 `packages/kinematics/fixtures/lqg.json`에 기록합니다.

원문의 그림을 계산해서 다시 그린 실습, 자율주행 자동차 수업, 라그랑주 역학부터 CHOMP까지 다섯 수업, 물건을 쥐지 않고 옮기는 수업, 삼각법과 미분방정식을 다루는 여덟 수업의 기준값은 다음 명령으로 만듭니다. 결과는 같은 폴더의 JSON 파일에 기록합니다. 예를 들어 `make_newton_ik_fixtures.m`은 `newton-ik.json`을 씁니다. 숫자를 `%.17g`로 직접 쓰므로 `jsonencode`의 문제를 받지 않습니다. 지금 파일은 클라우드의 Octave 8.4.0으로 만들었습니다. 2026-12-23에 Octave 11.3.0으로 모두 다시 만들어 비교했고, 저장소의 파일은 그대로 두었습니다(4.4).

```bash
for name in arm_triangles orb_slam policy_gradient directional_derivative jacobian_lab bearing chomp door_corridor flow glued_patches graph_routes graph_search great_circle hamiltonian harmonic_potential heat_and_waves hyperbolic_disks iou_shift lagrangian lqr_figures manipulation newton_ik pole_crossing potential_traps pure_pursuit range_distribution sensor_angles slam_graph small_rotations stereo_triangles triangulation vanishing_point vibration; do
  "$OCTAVE" --no-gui --quiet "packages/kinematics/fixtures/make_${name}_fixtures.m"
done
```

MPPI 수업의 기준값은 두 명령으로 만듭니다. 첫 명령은 Octave로 비용, 가중치, 드론의 기울기를 계산합니다. 둘째 명령은 Gymnasium의 막대를 실제로 움직여 기록합니다. 두 파일은 이 PC의 Octave 11.3.0과 MuJoCo 3.17.0으로 만들었습니다.

```bash
"$OCTAVE" --no-gui --quiet packages/kinematics/fixtures/make_cart_pole_mppi_fixtures.m
uv run tools/rollout/record_env.py > packages/kinematics/fixtures/inverted-pendulum.json
```

ROS 2 이름 수업의 기준값도 두 명령으로 만듭니다. 첫 명령은 Octave로 메시지를 보내는 시간과 장애물이 나타나는 두 자리를 계산합니다.

```bash
"$OCTAVE" --no-gui --quiet packages/kinematics/fixtures/make_ros2_names_fixtures.m
```

둘째 명령은 Docker의 ROS 2 Lyrical에서 이름을 검사하고, 노드 두 개를 켜고, 패키지를 빌드해 기록합니다. WSL 터미널을 열고 저장소 폴더에서 실행합니다. 2분쯤 걸립니다.

```bash
docker run --rm --network none -v "${PWD}:/src:ro" -w /src ros:lyrical python3 tools/ros/record_names.py > packages/kinematics/fixtures/ros2-names.json
```

어안렌즈 수업의 기준값은 화성 사진에서 찾은 지평선과 Octave로 그린 다섯 렌즈의 그림입니다. 사진은 NASA에서 받습니다. 둘째 명령은 30초쯤 걸립니다.

```bash
curl -O https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia24/pia24430/PIA24430.jpg
uv run --no-project --with numpy --with pillow python tools/fisheye/find_horizon.py PIA24430.jpg > packages/kinematics/src/mars-horizon.json
"$OCTAVE" --no-gui --quiet packages/kinematics/fixtures/make_fisheye_fixtures.m
```

보상 수업의 기준값은 보트 경주의 점수, 원을 도는 로봇의 거리, 격자 바닥의 가장 좋은 길, 로봇이 12번 연습한 결과입니다. 2분쯤 걸립니다.

```bash
"$OCTAVE" --no-gui --quiet packages/kinematics/fixtures/make_reward_design_fixtures.m
```

기준값과 수업에 실린 출력을 한꺼번에 다시 확인할 때는 다음 두 명령을 씁니다. 첫 명령은 기준값 스크립트 69개를 다시 실행해 저장소의 JSON과 비교하고, 원래 파일을 되돌려 놓습니다. 둘째 명령은 `content/lessons/code`의 예제를 모두 실행해 수업에 실린 출력과 비교합니다. `same`은 같다는 뜻이고, `close`는 차이가 10억분의 1보다 작다는 뜻입니다. 선형계획을 여러 번 풀어 찾는 마찰 계수의 문턱값(`requiredMuLp`)은 여섯 자리쯤까지만 정해지므로 10만분의 1까지 `close`로 봅니다. 다른 판정이 하나라도 나오면 종료 코드가 1입니다. `DIFFERENT`는 값이 다르다는 뜻이고, `FAILED`는 스크립트가 오류로 끝났다는 뜻이고, `NOT WRITTEN`은 스크립트가 파일을 쓰지 않았다는 뜻입니다. `--keep <폴더>`를 붙이면 달라진 JSON을 그 폴더에 남깁니다.

```bash
python tools/octave/recheck.py fixtures --octave "$OCTAVE"
python tools/octave/recheck.py examples --octave "$OCTAVE" --scilab "$SCILAB"
```

### 3.1 수업 4의 Python 예제(`apps/yolo-arm`)

MuJoCo로 탁자, 로봇 팔, 물체, 고정 카메라를 그리고, 카메라 image에 COCO로 학습한 Ultralytics YOLO26s를 적용합니다. 찾은 box의 중심을 탁자 위의 점으로 되돌리고, 역기구학으로 joint 값을 구해 팔을 그 점에 보냅니다. 준비물은 uv(https://docs.astral.sh/uv/)입니다. uv가 Python 3.13과 패키지를 프로젝트 폴더의 `.venv`에 설치합니다.

```bash
uv --directory apps/yolo-arm run yolo-arm --reuse-detections
```

`--reuse-detections`는 저장소에 있는 YOLO의 결과를 다시 쓰므로 PyTorch가 필요 없습니다. YOLO도 직접 실행하려면 `detect` 묶음을 함께 설치합니다. CPU용 PyTorch(수백 MB)와 `ultralytics` 8.4.228을 받습니다.

```bash
uv --directory apps/yolo-arm run --group detect yolo-arm
```

- 결과는 `apps/yolo-arm/out`에 저장됩니다. `scene.png`는 카메라 image, `overview*.webp`는 팔이 물체에 닿은 모습, `yolo-arm.json`은 box, 탁자 위의 점, 오차, joint 값입니다. `--publish`를 붙이면 위젯이 쓰는 `packages/widgets/src/yolo-arm`에도 복사합니다.
- 처음 실행할 때 YOLO26s의 가중치(`yolo26s.pt`, 20,422,725바이트)를 GitHub의 Ultralytics release에서 `apps/yolo-arm/weights`로 받고 SHA-256을 확인합니다. 가중치는 AGPL-3.0이고 저장소에 올리지 않습니다(`.gitignore`).
- 예제는 `YOLO_OFFLINE=1`로 Ultralytics의 네트워크 확인과 익명 사용 통계를 끕니다. 다른 프로그램에서도 끄려면 `yolo settings sync=False`를 한 번 실행합니다. 이 명령은 이 PC의 Ultralytics 설정 파일을 바꿉니다.
- 그림은 Linux에서 화면이 없으면 EGL로 그립니다. Windows에서는 MuJoCo의 기본값인 GLFW가 보이지 않는 창을 만들어 그 안에 그립니다. Windows에서는 아직 실행해 보지 않았습니다. 그래픽 드라이버가 다르면 pixel 값이 조금 달라질 수 있고, 그러면 YOLO의 confidence와 box도 조금 달라집니다. 실행할 때마다 카메라 모델의 투영 검사(표시 구 6개, 허용 오차 0.25 pixel)를 먼저 하고, 맞지 않으면 멈춥니다.
- WSL의 ROS 2 컨테이너는 네트워크가 끊겨 있으므로 가중치와 패키지를 미리 받아 두어야 합니다.

## 4. AI 에이전트로 작업하기

모든 수업의 MuJoCo 실습에 **표와 그래프로 살펴보기** 또는 **표와 그래프로 차이 비교**가 있습니다. 그래프나 표에서 값을 고르면 실습의 입력값 또는 재생 위치가 바뀝니다. 학습 안내, 용어집, 참고 자료 명단은 원문 표에서 수치를 읽어 같은 기능을 제공합니다.

[LQR과 MPC](content/lessons/lqr-mpc.mdx)와 [Riccati 방정식](content/lessons/riccati.mdx)에서 **MuJoCo 불러오기 → 표와 그래프로 차이 비교**를 누르세요. TanStack Table은 주요 시점, TanStack Charts는 전체 시간에 걸친 차이를 보여 줍니다. **전체 101행 보기** 또는 **전체 201행 보기**를 누르면 AG Grid Community로 0.01초 간격의 값을 검색하고 정렬할 수 있습니다.

이 실습이나 검색 API를 수정할 때 Codex는 [프로젝트 스킬](.agents/skills), Claude Code는 [같은 지침](.claude/skills)을 사용할 수 있습니다. 필요한 스킬 이름을 요청에 넣어도 됩니다.

- `tanstack-table-charts`는 `pnpm install`로 설치한 Table과 Charts 버전의 개발 문서를 찾습니다. pnpm이 두 패키지의 스킬을 연결할지 묻는 경우에도 프로젝트 스킬은 그대로 쓸 수 있습니다. 설치 폴더에 있는 문서를 직접 참조합니다.
- `ag-dev`는 Community 기능 구현과 검증을 안내합니다. `ag-update`는 버전 변경에 앞서 영향 범위를 조사합니다. [원본과 프로젝트용 수정 범위](third_party/ag-grid-skills/NOTICE.md)를 참고하세요.
- `fastapi`는 잠금 파일에 적힌 버전의 FastAPI가 함께 배포하는 [공식 지침](https://fastapi.tiangolo.com/ai-development/)을 찾습니다. 기존 코드를 새 버전에 맞출 때 읽는 업그레이드 안내도 그 안에 있습니다. "fastapi 스킬의 업그레이드 안내로 검색 API를 검토해 줘"처럼 요청합니다.

어떤 에이전트를 쓰든 규칙은 AGENTS.md 하나를 따릅니다. Claude Code는 CLAUDE.md를 거쳐 AGENTS.md를 읽고, Codex는 AGENTS.md를 직접 읽습니다. 새 대화를 시작하면 먼저 "HANDOFF.md를 읽고 이어서 진행해 줘"라고 하면 됩니다.

| 방법                                  | 실행되는 곳        | Octave, Scilab     | 시작하는 곳                      |
| ------------------------------------- | ------------------ | ------------------ | -------------------------------- |
| Hermes 데스크톱 앱                    | 이 PC              | 사용 가능          | Hermes 앱                        |
| Claude Code (터미널, VS Code)         | 이 PC              | 사용 가능          | 저장소 폴더에서 `claude`         |
| Claude Code 원격 제어(Remote Control) | 이 PC              | 사용 가능          | 휴대폰 Claude 앱, claude.ai/code |
| Claude Code 클라우드 세션             | Anthropic 클라우드 | 세션마다 설치(4.4) | claude.ai/code                   |
| Codex (CLI, 앱)                       | 이 PC              | 사용 가능          | 저장소 폴더에서 `codex`          |
| Codex Cloud                           | OpenAI 클라우드    | 없음               | chatgpt.com/codex                |

클라우드 작업은 GitHub에 있는 저장소를 받아서 실행합니다. 이 PC에서 고친 내용은 commit과 push를 해야 클라우드에 보입니다.

### 4.1 Hermes 데스크톱 앱

- Windows의 Hermes Agent에 [Codex Cloud SSH](CONNECT.md)를 한 번 등록하면 앱을 열 때 터널이 연결되고 인증 티켓은 자동으로 발급됩니다.

- Hermes의 기본 작업 폴더는 `C:\opt\hermes`입니다. 이 폴더에는 AGENTS.md가 없으므로 첫 메시지에서 저장소 경로를 알려 줍니다. 예: "C:\opt\hermes\study\HANDOFF.md를 읽고 이어서 진행해 줘"
- 위험한 작업이 아니면 승인을 묻지 않고 실행합니다. 기준은 Claude Code의 auto mode입니다.
- 대화가 길어져 앱이 느려지면 `/new`로 새 대화를 시작합니다. 진행 상황은 HANDOFF.md에 남아 있습니다.

### 4.2 이 PC에서 Claude Code와 Codex 쓰기

```bash
cd C:/opt/hermes/study
claude   # Claude Code
codex    # Codex CLI
```

VS Code의 Claude Code 확장이나 Codex 앱에서 이 폴더를 열어도 됩니다.

이 PC의 Claude Code는 자동 모드(auto mode)로 시작합니다. 2026-12-22에 사용자 설정 `C:\Users\user\.claude\settings.json`의 `permissions.defaultMode`를 `auto`로 정했습니다. 위험한 작업은 막히고 나머지는 묻지 않고 실행됩니다. VS Code 확장은 마지막으로 고른 모드를 먼저 씁니다. 다른 모드로 시작하면 입력창 아래의 모드 표시에서 Auto를 한 번 고릅니다([공식 문서](https://code.claude.com/docs/en/permission-modes#switch-permission-modes)).

### 4.3 휴대폰에서 이 PC에 맡기기(Claude Code 원격 제어)

Octave, Scilab 실행이나 기준값 생성처럼 이 PC에서만 되는 일을 휴대폰에서 맡길 때 씁니다.

1. 원격 제어는 Windows에 로그인하면 자동으로 켜집니다(7절). 자동 시작을 끈 상태라면 이 PC에서 다음을 실행합니다.

   ```bash
   cd C:/opt/hermes/study
   claude remote-control --name ai-robotics-study --permission-mode auto
   ```

   이 폴더에서 처음 실행하면 세션을 만드는 방식을 묻습니다. `1`(same-dir)을 고르면 세션이 이 폴더에서 바로 작업합니다. `2`(worktree)를 고르면 세션마다 별도의 작업 트리(git worktree)를 만듭니다.

2. 휴대폰의 Claude 앱이나 https://claude.ai/code 에서 환경 `ai-robotics-study`를 고르고 새 세션을 시작합니다. 직접 켠 원격 제어는 터미널에서 스페이스 키를 누르면 접속용 QR 코드가 나옵니다. 자동으로 켠 원격 제어는 창이 없으므로 접속 주소를 `C:\opt\hermes\autostart\logs\remote-control.log`에서 봅니다.
3. 예를 들어 "content/lessons/code/fk_planar_3r.m을 Octave로 실행하고 결과를 알려 줘"라고 맡깁니다.

주의할 점입니다.

- PC가 켜져 있고 원격 제어가 실행 중이어야 합니다. PC가 절전 모드에 들어가면 작업이 멈춥니다.
- 자동으로 켠 원격 제어는 Hermes 앱과 상관없이 돕니다. PC를 다시 시작하면 로그인 뒤에 다시 켜지고, 같은 환경 `ai-robotics-study`로 보입니다. 직접 켠 원격 제어는 그 터미널을 닫으면 꺼집니다. 꺼진 지 약 4시간 안이면 `-c`를 붙여 마지막 세션에 다시 연결할 수 있습니다.
- `--permission-mode auto`로 시작한 세션은 자동 모드(auto mode)로 동작합니다. 위험한 작업은 막히고 나머지는 묻지 않고 실행됩니다.
- 끄려면 `ai-study-services.ps1 stop remote-control`을 실행합니다(7절). 직접 켰다면 그 터미널에서 Ctrl+C를 누릅니다.

### 4.4 Claude Code 클라우드 세션

- https://claude.ai/code 에서 저장소 `Kwangseok-Won/ai-robotics-study`를 고르고 세션을 시작합니다.
- 시작할 때 권한 모드를 Auto로 고릅니다. claude.ai/code에서는 입력창의 + 버튼에서 Permission mode를, 휴대폰 앱에서는 + 버튼에서 Permission을 누릅니다. Auto에서는 위험한 작업이 막히고 나머지는 묻지 않고 실행됩니다. 저장소의 설정 파일에 적은 `auto`는 적용되지 않으므로 앱에서 고릅니다([공식 문서](https://code.claude.com/docs/en/permission-modes#switch-permission-modes)).
- 세션이 시작되면 `.claude/settings.json`의 SessionStart 훅(hook)이 `scripts/install-deps.sh`로 의존성을 설치합니다.
- 클라우드 환경을 새로 만들거나 고칠 때는 다음처럼 설정합니다.
  - Setup script: `scripts/cloud-setup.sh`의 내용
  - 네트워크: Limited를 고르고 Allow package managers를 켭니다.
  - Allowed domains: `scripts/cloud-allowed-domains.txt`의 목록
- Octave와 Scilab은 기본으로 설치되어 있지 않습니다. 테스트는 커밋된 기준값을 읽으므로 클라우드에서도 통과합니다.

#### Octave, Scilab, MuJoCo 설치와 실행

2026-12-04에 클라우드 세션(Ubuntu 24.04)에서 세 프로그램을 설치하고 수업 예제를 실행했습니다. 설치한 프로그램은 세션이 끝나면 사라지므로 세션마다 다시 설치합니다. 처음 설치할 때 297 MB를 내려받았고 약 1분이 걸렸습니다.

```bash
apt-get update
apt-get install -y --no-install-recommends octave gnuplot-nox scilab ghostscript fonts-freefont-otf libegl1 libegl-mesa0 libgl1-mesa-dri libglx-mesa0
```

저장소 루트에서 다음처럼 실행합니다. MuJoCo는 실행할 때 PyPI에서 받아 옵니다.

```bash
octave-cli --no-gui --quiet content/lessons/code/fk_planar_3r.m
scilab-cli -nb -quit -f content/lessons/code/fk_planar_3r.sce
MUJOCO_GL=egl uv run --no-project --python 3.12 --with mujoco==3.17.0 python <스크립트.py>
```

| 프로그램   | 버전            | 확인한 결과                                                                                                                                                                                                                                                         |
| ---------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GNU Octave | 8.4.0           | 수업 예제가 이 PC와 같은 x = 1.4595, y = 1.3763, φ = 15°를 출력합니다. 그림은 `figure("visible", "off")`로 그리고 `print`로 PNG를 저장합니다.                                                                                                                       |
| Scilab     | 2024.0.0        | 수업 예제가 같은 값을 출력합니다. Xcos 모델은 scicos API로 만들고 `scicos_simulate(scs_m, list(), "nw")`로 편집기 없이 시뮬레이션합니다. 전달함수(transfer function) 1/(s+1)에 단위 계단(unit step) 입력을 넣으면 1초에서 0.6320이 나옵니다. 이론값은 0.6321입니다. |
| MuJoCo     | 3.17.0 (Python) | GPU 없이 EGL로 오프스크린 렌더링(offscreen rendering)을 합니다. joint 각도를 수업 값으로 두면 끝점이 x = 1.4595, y = 1.3763입니다. 렌더링한 프레임은 ffmpeg로 MP4 영상을 만들 수 있습니다.                                                                          |

주의할 점입니다.

- apt의 Octave 8.4.0으로 기준값을 다시 만들지 않습니다. 이 버전의 `jsonencode`는 -0.9999999999999999를 0으로 씁니다. 기준값 120건을 다시 만들었더니 2건이 틀어졌습니다. 클라우드에서 기준값을 만들 때는 아래의 Octave 11.3.0을 씁니다.
- 프로그램 창(GUI)은 가상 화면(Xvfb)에서 열리고 화면 캡처까지 됩니다. 클라우드 컨테이너에는 휴대폰이 접속할 주소가 없습니다. 그래서 창을 휴대폰에서 직접 조작할 수 없습니다.
- [휴대폰 브라우저에서 3R 팔 실행하기](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/mujoco-wasm/)를 열고 **MuJoCo 불러오기**를 누릅니다. 이 실습은 기기에서 직접 계산하므로 원격 연결이 필요 없습니다. 두 사이트의 개발 서버와 정적 빌드는 `packages/widgets/scripts/copy-mujoco.mjs`로 `@mujoco/mujoco` 4.2.0의 단일 스레드용 JS, WASM과 라이선스 고지를 사이트별 `mujoco/` 디렉터리에 복사합니다. 엔진 파일 두 개는 압축 전 약 6.3 MB입니다.
- 창을 휴대폰에서 직접 조작하는 후보는 이 PC에서 실행하는 MuJoCo 4.1의 웹 뷰어입니다. 이 PC에서는 아직 확인하지 않았습니다. 자세한 내용은 HANDOFF.md에 있습니다.

#### 클라우드에서 이 PC와 같은 버전 쓰기

apt로 설치하는 Octave 8.4.0과 Scilab 2024.0.0은 이 PC의 버전과 다릅니다. PC가 꺼져 있거나 바쁠 때는 공식 배포본으로 같은 버전을 씁니다. Octave 11.3.0은 Docker 이미지이고 1.5 GB를 내려받아 5.7 GB로 풀립니다. Scilab 2026.1.0은 0.6 GB를 내려받아 3.0 GB로 풀립니다.

Docker가 꺼져 있으면 먼저 켭니다.

```bash
dockerd > /tmp/dockerd.log 2>&1 &
```

저장소의 맨 위 폴더에서 Octave 컨테이너를 띄우고, 그 안의 Octave를 부르는 짧은 스크립트를 만듭니다.

```bash
mkdir -p ~/pc-versions/scilab
docker run -d --name octave11 --network none -v "$PWD:$PWD" -v /tmp:/tmp gnuoctave/octave:11.3.0 sleep infinity
cat > ~/pc-versions/octave-cli <<'EOF'
#!/bin/bash
# docker exec passes no signal on: stop the Octave in the container when this script is stopped.
pidfile="/tmp/octave-cli-$$.pid"
trap 'docker exec octave11 sh -c "kill \$(cat $pidfile); rm -f $pidfile"; exit 130' INT TERM
docker exec -w "$PWD" octave11 sh -c 'echo $$ > "$0"; exec octave-cli "$@"' "$pidfile" "$@" &
wait $!
code=$?
docker exec octave11 rm -f "$pidfile"
exit $code
EOF
chmod +x ~/pc-versions/octave-cli
```

`make_cart_lqr_fixtures.m`은 `control` 패키지를 씁니다. 이미지에는 이 패키지가 없으므로 Debian이 보관하는 원본으로 설치합니다. 3분쯤 걸립니다. Debian이 판을 올리면 주소의 `4.3.0`도 바뀝니다.

```bash
curl -fsSL -o /tmp/octave-control.tar.gz https://deb.debian.org/debian/pool/main/o/octave-control/octave-control_4.3.0.orig.tar.gz
~/pc-versions/octave-cli --eval "pkg install /tmp/octave-control.tar.gz"
```

Scilab은 압축을 풀면 바로 실행됩니다. 리눅스의 Scilab은 `-quit`를 받고도 짧은 스크립트가 끝난 뒤 계속 기다릴 때가 있습니다. 그럴 때는 `-f <파일>` 대신 `-e "exec('<파일>', -1); exit(0);"`로 실행합니다. `recheck.py`는 이 방법을 쓰고, 예제에 오류가 나도 바로 끝나게 합니다.

```bash
curl -fsSL https://www.scilab.org/download/2026.1.0/scilab-2026.1.0.bin.x86_64-linux-gnu.tar.xz | tar -xJ --strip-components=1 -C ~/pc-versions/scilab
```

두 프로그램의 경로를 `recheck.py`에 넘깁니다(3절).

```bash
python3 tools/octave/recheck.py fixtures --octave ~/pc-versions/octave-cli
python3 tools/octave/recheck.py examples --octave ~/pc-versions/octave-cli --scilab ~/pc-versions/scilab/bin/scilab-cli
```

스크립트 하나가 900초를 넘으면 멈춥니다. 느린 컴퓨터에서는 `--timeout 3600`처럼 늘립니다. 실행을 도중에 멈춰도 `recheck.py`가 원래 파일을 되돌려 놓습니다. 강제로 종료했을 때는 `git status packages/kinematics/fixtures`로 확인하고, 달라진 파일이 있으면 `git restore packages/kinematics/fixtures`로 되돌립니다.

2026-12-23에 이 방법으로 기준값 스크립트 67개와 예제 112개를 실행했습니다. 기준값은 모두 `same`이나 `close`입니다. 예제는 `matrix_exp.sce`의 반올림 오차 한 줄이 다르고, 나머지 출력은 수업과 글자까지 같습니다. 같은 날 이 PC의 Windows판으로 기준값 스크립트 68개와 예제 114개도 실행했습니다. 기준값은 모두 `same`이나 `close`입니다. 예제는 `yolo_arm.m`과 `yolo_arm.sce`의 반올림 오차(6e-17 이하)만 다릅니다.

#### 클라우드 세션에서 이 PC에 작업 맡기기

방법은 두 가지입니다. 폴더를 직접 연결하면 클라우드 세션이 이 PC에서 명령을 실행하고, 세션을 만들어 맡기면 PC의 Claude Code가 실행합니다. 둘 다 PC가 켜져 있어야 합니다.

**폴더를 직접 연결하기**

2026-12-23에 이 PC의 `C:\opt` 폴더를 처음 연결했습니다.

1. PC에서 Claude 데스크톱 앱을 열어 둡니다.
2. 클라우드 세션에 PC에서 할 일을 말합니다.
3. 앱에 뜨는 카드 두 장을 승인합니다. 첫 카드는 세션에 붙은 저장소와 파일을 신뢰하는지 묻고, 둘째 카드는 `opt` 폴더를 연결할지 묻습니다. 세션에 저장소를 더 붙이면 첫 카드를 다시 묻습니다.

연결한 뒤에 지킬 점입니다.

- 작업 폴더는 `C:\opt\hermes\work` 아래에 둡니다. `C:\opt` 안의 경로만 쓰는 Bash 명령은 자동 모드(auto mode)가 카드 없이 승인합니다. `C:\Users`처럼 바깥 경로를 쓰는 명령에는 실행할 때마다 승인 카드가 떴습니다. PowerShell 명령과 컨테이너를 지우는 명령에도 카드가 떴습니다.
- 명령 하나는 10분까지 실행됩니다. 출력은 30,000바이트에서 잘립니다. 백그라운드 명령은 쓸 수 없습니다.
- PC가 절전 모드로 들어가면 연결이 끊깁니다. PC가 깨어나면 다시 이어집니다.
- 클라우드의 저장소와 이 PC의 저장소는 따로 있습니다. 한쪽에서 바꾼 파일은 다른 쪽에 나타나지 않으므로 git으로 주고받습니다.

**PC에 세션을 만들어 맡기기**

클라우드 세션의 에이전트가 이 PC의 원격 제어 환경에 새 세션을 만들어 작업을 맡깁니다. 원격 제어가 실행 중이어야 합니다(4.3).

- 클라우드 세션이 처음 요청하면 신뢰하는 기기의 Claude 앱에 허용 카드가 뜹니다. 학습자가 직접 승인합니다.
- 승인한 클라우드 세션은 이후 신뢰하는 기기에서만 열립니다. 이 제한은 되돌릴 수 없습니다.

2026-12-04에 이 방법으로 이 PC에 점검 세션을 만들어 세 프로그램을 창 없이 실행했습니다. 6분 26초 걸렸습니다.

2026-12-07에는 이 PC의 원격 제어 환경이 `C:\opt` 폴더였습니다. 이 환경은 Claude 데스크톱 앱 18.35363.2.0이 제공합니다. 이 앱은 Microsoft Store를 거치지 않고 설치 파일로 설치한 MSIX 패키지(Windows 앱 설치 형식)입니다. 클라우드 세션이 이 환경에 점검 세션을 만들었고, 그 세션은 데스크톱 앱에 들어 있는 Claude Code 2.1.335로 실행되어 2분 남짓 만에 끝났습니다.

| 프로그램          | 확인한 결과                                                                                                                                                                                                                                     |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GNU Octave 11.3.0 | 수업 예제 출력이 같습니다. 그림은 `octave.exe --no-gui`와 qt 그래픽 툴킷(graphics toolkit)으로 PNG를 저장했습니다. `octave-cli.exe`의 기본 툴킷 fltk는 보이지 않는 figure를 저장하지 못했고, gnuplot을 지정해도 figure는 fltk로 만들어졌습니다. |
| Scilab 2026.1.0   | 수업 예제 출력이 같습니다. `WScilex-cli.exe`에서 Xcos 모델을 scicos API로 만들어 시뮬레이션했고, 1초의 값은 0.632041입니다(이론값 0.632121). Scilab에 들어 있는 예제 다이어그램도 불러와 `xcos_simulate`로 실행했습니다.                        |
| MuJoCo 3.17.0     | `testspeed.exe --nstep=2000`이 humanoid 모델을 초당 48,581스텝으로 계산했습니다. 스텝 수를 위치 인수로 주면 파일 이름으로 읽습니다. WSL 컨테이너의 Python mujoco는 EGL과 OSMesa로 오프스크린 렌더링을 했습니다.                                 |

창을 여는 `simulate.exe`, `basic.exe`, `mujoco_studio.exe`, Xcos 편집기, Octave GUI는 실행하지 않았습니다. 이 창들은 PC 모니터에 열립니다.

### 4.5 Codex Cloud

- https://chatgpt.com/codex 에서 게시된 환경 `ai-robotics-study`를 골라 작업을 맡깁니다.
- 환경의 Install script가 `scripts/cloud-setup.sh`를 실행하고, package.json에 적힌 pnpm 12.26.0과 의존성을 설치합니다.
- 네트워크는 패키지 관리자 도메인만 허용합니다. 자료 사이트를 조회해야 하면 환경 설정의 Additional allowed domains에 필요한 도메인을 추가합니다.
- Google Fonts도 막혀 있어서 Next.js 사이트는 Geist 글꼴을 `geist` 패키지에서 읽습니다.

### 4.6 Hermes와 Claude Code의 대화 기록 공유

Hermes와 이 PC의 Claude Code는 서로의 대화 기록을 읽을 수 있습니다. 공유는 이 PC 안에서만 합니다. 이 저장소는 공개 저장소이므로 대화 기록을 저장소에 올리지 않습니다. 예외는 `ai-robotics-study` 클라우드 세션 하나이고, 학습자가 승인한 비공개 저장소를 거칩니다. 이 절의 끝에 설명이 있습니다.

| 방향                 | 방법                                                                                                                                                                                                                                                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Claude Code → Hermes | Hermes 스킬 `session-sharing`이 Claude Code의 대화 기록(`~/.claude/projects`)을 바로 읽고 검색합니다. Hermes 예약 작업(cron) `claude-code-session-import`가 한 시간마다 돌면서, 6시간 동안 바뀌지 않은 대화를 Hermes 세션 목록으로 가져옵니다. 대상 폴더는 `C:\opt\hermes\study`, `C:\opt\hermes`, `C:\opt`입니다. |
| Hermes → Claude Code | Claude Code 사용자 스킬 `hermes-history`(`~/.claude/skills/hermes-history`)가 Hermes 대화를 Markdown으로 내보내 읽고 검색합니다. 내보낼 때 API 키와 토큰 같은 비밀 값을 가립니다(`--redact`).                                                                                                                      |

쓰는 방법입니다.

- Hermes에게 "Claude Code 원격 제어 세션에서 Octave를 점검한 결과를 찾아 줘"처럼 말하면 됩니다. 가져온 대화는 Hermes 앱의 세션 목록에 "Imported from Claude Code"로 보이고, 그 세션에서 이어서 대화할 수 있습니다.
- Claude Code(터미널, VS Code, 데스크톱 앱, 원격 제어)에게 "Hermes에서 PR #9를 배포한 기록을 확인해 줘"처럼 말하면 됩니다.
- 직접 가져오려면 `hermes sessions import --from claude`를 실행합니다. 목록에서 대화를 고르면 Hermes 세션이 하나 생깁니다.

주의할 점입니다.

- 클라우드 세션(claude.ai/code)의 대화는 이 PC의 `~/.claude/projects`에 저장되지 않습니다. 이 PC에 작업을 맡기도록 승인하지 않은 클라우드 세션은 Hermes 스킬 `session-sharing`의 `cloud_pull.py`로 가져올 수 있습니다. 승인한 세션(4.4)은 신뢰하는 기기에서만 열리므로 이 방법으로 가져올 수 없습니다. 이 저장소의 `ai-robotics-study` 클라우드 세션이 그런 세션이라서 아래의 자동 동기화를 따로 만들었습니다.
- 클라우드 세션에서 Hermes 기록이 필요하면, 이 PC의 원격 제어 세션에 맡기는 방법(4.4)으로 물어봅니다. 원격 제어 세션도 `hermes-history` 스킬을 씁니다. 클라우드 세션의 결과는 지금처럼 HANDOFF.md와 git 기록으로 넘깁니다.
- 가져온 Claude Code 대화는 가져온 때까지의 내용만 담습니다. 그 뒤의 내용은 Hermes가 원본 기록에서 읽습니다.
- 예약 작업은 `hermes cron list`로 보고, `hermes cron pause 5347e27e1cc6`으로 멈추고, `hermes cron remove 5347e27e1cc6`으로 지웁니다.

#### `ai-robotics-study` 클라우드 세션의 자동 동기화

2026-12-22에 학습자가 정한 방법입니다. 이 세션의 대화 글을 비공개 저장소 [hermes-session-sync](https://github.com/Kwangseok-Won/hermes-session-sync)에 올리고, PC의 Hermes가 매시간 가져갑니다. 2027-01-04 09:00 KST(2027-01-03 오후 4시 PT)까지의 글만 옮깁니다.

1. 클라우드 세션의 훅(hook)이 Claude의 답이 끝날 때마다 새 글을 비공개 저장소에 올립니다. 긴 작업 중에는 20분에 한 번 올립니다.
2. Hermes 예약 작업 `ai-robotics-session-sync`가 매시간 15분에 그 파일을 받아 사본을 새로 고칩니다. AI 모델은 쓰지 않습니다.
3. Hermes의 세션 목록에서 제목이 `[Claude 날짜] ai-robotics-study 클라우드 세션`인 대화를 엽니다. 대화가 늘면 이 사본이 새 사본으로 바뀝니다. 이어서 쓰거나 고정한 사본은 그대로 두고 새 사본을 옆에 만듭니다.

- 사용자와 Claude가 쓴 글과 시각만 들어갑니다. 도구 출력과 추론은 빠지고, 이메일 주소와 키는 가립니다.
- 사본은 신뢰하는 기기의 보호를 받지 않습니다. GitHub 계정이나 PC의 Hermes를 볼 수 있는 사람은 이 대화를 읽을 수 있습니다. Hermes에서 사본을 이어서 쓰면 그 글이 Hermes에 연결된 모델 회사로 전달됩니다.
- 끝나는 시각이 지난 첫 실행에서 작업이 스스로 멈춥니다. 그 뒤에는 비공개 저장소를 지워도 되고, Hermes의 사본은 남습니다.
- 더 일찍 멈추려면 PC에서 `hermes cron pause ai-robotics-session-sync`를 실행하고, 클라우드 세션의 Claude에게 훅을 지우라고 말합니다.
- 클라우드 컨테이너가 새로 만들어지면 훅이 없어집니다. 다시 설치하는 방법은 비공개 저장소의 README.md에 있습니다.

## 5. 문제 해결

| 증상                                                                       | 원인과 해결                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Codex Cloud 환경 준비가 "Environment setup encountered a problem"으로 끝남 | 저장소가 SHA-256 형식이면 Codex Cloud가 준비하지 못합니다. `git rev-parse --show-object-format`의 결과가 `sha1`인지 확인합니다. 이 저장소는 2026-12-04에 SHA-1로 옮겼고, 원래 저장소는 `ai-robotics-study-sha256`으로 보관했습니다.                                                                                                                                                                                                                                                                                                                                |
| 클라우드 세션이 원격 제어 목록의 `opt` 폴더를 쓰지 못함(not_available)     | PC에서 Claude 데스크톱 앱을 열어 둔 뒤 클라우드 세션에 다시 요청합니다. 2026-12-23에 이렇게 해서 연결됐습니다(4.4). 그 전에 연결되지 않은 원인은 확인하지 못했습니다. 다시 이 상태가 되면 앱의 Settings, Claude Code, Remote Control 화면에 `opt` 폴더가 있는지 봅니다. 그동안에는 이 PC에 세션을 만들어 맡깁니다.                                                                                                                                                                                                                                                 |
| 클라우드 세션이 이 PC에서 명령을 실행할 때마다 승인 카드가 뜸              | 연결된 폴더 `C:\opt` 바깥의 경로를 쓰는 명령입니다. 작업 폴더를 `C:\opt\hermes\work` 아래로 옮기면 자동 모드가 카드 없이 승인합니다(4.4).                                                                                                                                                                                                                                                                                                                                                                                                                          |
| WSL에서 Docker 이미지를 받는 동안 이 PC의 메모리가 바닥남                  | WSL은 기본 설정에서 PC 메모리의 절반까지 씁니다([WSL 설정 문서](https://learn.microsoft.com/en-us/windows/wsl/wsl-config)). 이 PC에서는 7.6 GB입니다. 쓰지 않는 프로그램을 닫고 다시 받습니다. 그래도 모자라면 시작 메뉴의 WSL Settings에서 메모리 한도를 4 GB로 낮추고 `wsl --shutdown`으로 WSL을 다시 시작합니다. 이 명령은 실행 중인 컨테이너를 모두 멈춥니다. `--rm`으로 띄운 컨테이너는 지워집니다.                                                                                                                                                           |
| 휴대폰에서 이 PC 환경이 오프라인으로 보임                                  | 원격 제어가 꺼져 있습니다. 7절의 `status`로 확인하고 `start`로 다시 켭니다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Hermes 예약 작업의 git이 비공개 저장소에서 멈춤                            | Hermes는 자기 안에 든 git을 먼저 씁니다. 이 git은 어떤 자격 증명 도구를 쓸지 묻는 창(`git-credential-helper-selector`)을 띄우고 답을 기다립니다. 스크립트에서 PC에 설치된 `C:/Program Files/Git/cmd/git.exe`를 직접 부르고 `-c credential.helper= -c credential.helper=manager`를 붙입니다.                                                                                                                                                                                                                                                                        |
| 휴대폰 사이트에 새 수업이 보이지 않음                                      | 배포가 아직 끝나지 않았거나 실패했습니다. `gh run list --workflow pages.yml`로 상태를 보고, 실패했으면 `gh run view <id> --log-failed`로 원인을 봅니다.                                                                                                                                                                                                                                                                                                                                                                                                            |
| Next.js 빌드가 글꼴을 내려받지 못함                                        | `next/font/google` 대신 `geist` 패키지의 로컬 글꼴을 씁니다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 도구가 `/tmp`를 `C:\tmp`로 읽음                                            | `C:/Users/user/AppData/Local/...`처럼 Windows 경로를 넘깁니다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Scilab에서 `-nwni` 옵션 오류                                               | 지원이 끝난 옵션입니다. `-nb -quit -f`를 씁니다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 개발 모드 콘솔에 "some attributes ... didn't match" 경고가 남              | 위젯이 SVG 속성에 쓴 숫자가 서버(Node.js)와 브라우저에서 마지막 자리만 다를 때 납니다. React는 개발 빌드에서만 속성을 비교합니다. 위젯은 SVG 속성의 숫자를 `packages/widgets/src/svg-number.ts`의 `svgNum`으로 소수 넷째 자리까지 씁니다. 새 위젯도 이 함수를 씁니다. 새 위젯을 두 사이트의 MDX 컴포넌트 목록에 등록하면 `packages/widgets/test/server-render.test.tsx`에도 넣습니다. SVG를 그리는 위젯은 `WIDGETS`에, 그리지 않는 위젯은 `DRAWS_NO_SVG`에 넣고 `pnpm --filter @workspace/widgets test`로 확인합니다. 어느 목록에도 없으면 이 테스트가 실패합니다. |
| `pnpm install`이 빌드 스크립트를 건너뛰었다고 경고함                       | `pnpm-workspace.yaml`의 `allowBuilds`에 패키지별 허용 여부를 적습니다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |

## 6. 이 PC에 있는 다른 도구

이후 수업(MuJoCo, ROS 2)과 자료 조회에서 쓰는 도구입니다.

- MuJoCo 3.17.0: `C:/opt/usr/mujoco/bin/simulate.exe <모델.xml>`로 시뮬레이터 화면을 엽니다. 예제 모델은 `C:/opt/usr/mujoco/model`에 있습니다. Windows의 Python에는 `mujoco` 모듈이 없으므로 Python에서 쓸 때는 아래 ROS 2 컨테이너를 씁니다.
- ROS 2 Lyrical(WSL의 Docker): WSL에서 프로젝트 폴더로 이동한 뒤 다음을 실행합니다. 컨테이너에는 Python 3.14와 `mujoco` 3.17.0이 있고, 네트워크는 끊겨 있습니다. robo-cleaner 폴더를 여는 컨테이너 `ros2-robo-cleaner`는 Windows에 로그인하면 자동으로 켜집니다(7절).

  ```bash
  docker run -it --rm --network none -v "${PWD}:/src" -w /src python-book-ros:lyrical-sys
  ```

- FlareSolverr 3.5.2: Cloudflare나 DDoS-GUARD의 확인 화면("Just a moment...") 때문에 curl로 받지 못하는 공개 페이지를 대신 열어서 HTML을 받아 옵니다(AGENTS.md의 Retrieval fallback 2번). WSL의 Docker 컨테이너 `flaresolverr`이고, 이 PC 안(`127.0.0.1:8191`)에서만 접속할 수 있습니다. 평소에는 꺼 두고 쓸 때만 켭니다. 로그인이 필요한 페이지는 열지 못하고, CAPTCHA도 풀지 못합니다. 아래 첫 줄로 켜고, 둘째 줄이 "FlareSolverr is ready!"를 돌려주면 쓸 수 있습니다. 다 쓰면 셋째 줄로 끕니다.

  ```bash
  wsl -e docker start flaresolverr
  curl -s http://localhost:8191/
  wsl -e docker stop flaresolverr
  ```

- OpenManus와 Browser Use CLI: 자료 조회가 막혔을 때 쓰는 마지막 방법입니다(AGENTS.md의 Retrieval fallback 7번). Windows에 로그인하면 자동으로 켜집니다(7절). 직접 켤 때는 다음을 실행합니다.

  ```bash
  cd /c/opt/OpenManus && . .venv/Scripts/activate && uvx browser-use --cli-mcp
  ```

## 7. Windows에 로그인하면 자동으로 켜지는 작업

PC를 다시 시작해도 아래 다섯 작업이 다시 켜집니다. Windows 작업 스케줄러(Task Scheduler)의 작업 `AI-Robotics-Study-Services`가 로그인 45초 뒤에 `C:\opt\hermes\autostart\ai-study-services.ps1 start`를 실행합니다. Hermes 앱을 켜지 않아도 돌고, Hermes 앱을 꺼도 계속 돕니다. 창은 보이지 않습니다.

| 이름              | 하는 일                                                                                  |
| ----------------- | ---------------------------------------------------------------------------------------- |
| `next-dev`        | Next.js 개발 서버, http://localhost:3000/lessons/                                        |
| `docs-dev`        | Docusaurus 개발 서버, http://localhost:3001/lessons/                                     |
| `remote-control`  | Claude Code 원격 제어(4.3절), 환경 이름 `ai-robotics-study`                              |
| `browser-use-mcp` | OpenManus의 Browser Use CLI(6절)                                                         |
| `ros2-container`  | WSL의 ROS 2 컨테이너 `ros2-robo-cleaner`. `C:\opt\sesac\robo-cleaner`를 `/src`로 엽니다. |

상태를 보거나 켜고 끌 때는 아래 명령을 씁니다. 첫 줄은 상태를 보여 주고, 둘째 줄은 Docusaurus 개발 서버를 다시 켜고, 셋째 줄은 원격 제어를 끕니다. 이름을 빼면 다섯 작업 모두에 적용합니다. `start`는 이미 돌고 있는 작업을 하나 더 켜지 않습니다.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\opt\hermes\autostart\ai-study-services.ps1 status
powershell -NoProfile -ExecutionPolicy Bypass -File C:\opt\hermes\autostart\ai-study-services.ps1 restart docs-dev
powershell -NoProfile -ExecutionPolicy Bypass -File C:\opt\hermes\autostart\ai-study-services.ps1 stop remote-control
```

- 작업마다 기록(log)이 `C:\opt\hermes\autostart\logs`에 남습니다. 원격 제어의 접속 주소도 `remote-control.log`에 있습니다.
- ROS 2 컨테이너의 셸은 `wsl -e docker exec -it ros2-robo-cleaner bash`로 엽니다. 이 컨테이너가 도는 동안 WSL도 꺼지지 않습니다.
- 자동 시작을 멈추려면 `schtasks /Change /TN AI-Robotics-Study-Services /DISABLE`을 실행합니다. 다시 쓰려면 `/ENABLE`로 바꿔 실행합니다.
