# MuJoCo WebAssembly 실습 찾아보기

수업 제목을 누르면 Docusaurus의 해당 실습이 열립니다. **MuJoCo 불러오기**를 누르면 브라우저에서 물리 엔진이 실행됩니다. [Next.js 학습 안내](https://kwangseok-won.github.io/ai-robotics-study/lessons/)에서도 같은 수업과 실습을 볼 수 있습니다.

수업 75편 모두 MuJoCo가 처음 상태에서 다음 상태를 차례로 계산하는 실험을 제공합니다. 수업 제목 아래의 **MuJoCo 실습으로 이동**을 누르세요. 물리 엔진은 **MuJoCo 불러오기**를 누른 뒤에만 받습니다.

- **시간 진행**은 `mj_step` 또는 `mj_step1`과 `mj_step2`로 운동을 계산합니다. 각도별 측정도 함께 할 수 있습니다.
- **추가 실험**으로 표시한 23편은 먼저 자세마다 독립적으로 측정합니다. 그 아래의 **시간에 따른 운동 보기**를 누르면 같은 주제를 움직이는 모델로 실험합니다. 접으면 추가 실험이 멈춥니다.

예를 들어 원통좌표 실습의 첫 그래프는 반지름을 0.1 m씩 바꾼 **서로 다른 조건**입니다. 바로 아래에서 직동 joint의 잠금을 풀면 두 번째 그래프는 **한 번의 운동**을 0.02초마다 기록합니다. 그래프의 한 칸이 무엇을 뜻하는지 비교해 보세요.

## 좌표와 각도

| 실습 문단                                                                                                                           | 방식      | MuJoCo가 구하는 값                                 | 수업에서 확인할 내용                                                     |
| ----------------------------------------------------------------------------------------------------------------------------------- | --------- | -------------------------------------------------- | ------------------------------------------------------------------------ |
| [수학 기초](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/math-basics/#mujoco-point)                         | 추가 실험 | 저항이 있는 회전축과 두 표식의 좌표                | 센서가 같은 시간에 목표 방향까지 도는지 확인합니다.                      |
| [선형대수 기초](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/linear-basics/#mujoco-axes)                    | 추가 실험 | 저항에 따라 움직이는 두 측정축                     | 축이 직교하는 시각과 투영 오차의 관계를 봅니다.                          |
| [선형대수학 입문](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/linear-algebra/#mujoco-sensor)               | 추가 실험 | 반대 방향으로 회전하는 두 센서                     | 측정축이 평행해질 때 두 축이 만드는 넓이가 0이 됩니다.                   |
| [행렬식과 그레이디언트](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/determinant-gradient/#mujoco-jacobian) | 추가 실험 | 팔을 펴는 동안 변하는 두 joint의 각도와 속도       | 특이점을 지날 때 자코비안의 행렬식 부호를 확인합니다.                    |
| [삼각함수](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/trigonometry/#mujoco-elbow)                         | 시간 진행 | 위치 서보로 컵을 향해 움직이는 두 링크             | 삼각형의 안쪽 각을 팔꿈치 joint의 목표 각도로 바꿉니다.                  |
| [로봇 팔과 삼각형](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/arm-triangles/#mujoco-two-postures)         | 시간 진행 | 두 자세로 컵에 접근할 때 기둥과의 접촉             | 컵이 같은 곳에 있어도 어느 자세로 접근하는지가 왜 중요한지 확인합니다.   |
| [극좌표](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/polar-coordinates/#mujoco-occlusion)                  | 추가 실험 | 회전하는 레이저가 읽은 상자와 벽까지의 거리        | 가려진 물체와 관측 각도의 관계를 봅니다.                                 |
| [원통좌표](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/cylindrical-coordinates/#mujoco-rpp)                | 시간 진행 | 수평 레일 끝의 순간 속도와 잠금을 푼 뒤의 궤적     | 길이를 고정할 때와 달리 반지름이 늘면서 회전이 느려집니다.               |
| [구면좌표](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/spherical-coordinates/#mujoco-rrp)                  | 시간 진행 | 극각에 따른 순간 속도와 기울어진 레일 위 공의 운동 | 수평 반지름과 높이가 동시에 변합니다. 레일에서 이동한 거리와 비교합니다. |
| [행렬 지수](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/matrix-exponential/#mujoco-rotation-column)        | 시간 진행 | 기울어진 축 둘레를 도는 점의 좌표                  | 회전행렬의 첫째 열과 측정한 좌표를 비교합니다.                           |
| [비유클리드 기하](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/non-euclidean/#mujoco-endpoints)             | 시간 진행 | 회전 방향이 다른 두 경로의 끝점                    | 누적 회전각이 달라도 도착 자세가 같을 수 있습니다.                       |
| [대원과 회전](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/great-circle/#two-turns-mujoco)                  | 추가 실험 | 두 그리퍼를 서로 다른 방식으로 돌린 자세           | 순차 회전과 한 번에 도는 경로의 각도 차이를 비교합니다.                  |
| [작은 회전](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/small-rotations/#mujoco-gyro)                      | 시간 진행 | 회전하는 원판의 자이로 측정값                      | 편향을 더하고 각속도 적분으로 얻은 방향을 원판의 실제 방향과 비교합니다. |
| [벡터장](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/vector-fields/#mujoco-velocity)                       | 추가 실험 | 저항이 있는 막대 끝의 위치와 속도                  | 등속 회전장의 화살표와 실제 속도를 비교합니다.                           |
| [방향도함수](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/directional-derivative/#sensor-speed)             | 시간 진행 | 직선을 따라 등속으로 움직이는 온도계의 위치        | 그 위치의 온도를 계산해 이동 속력과 온도 변화율의 관계를 봅니다.         |
| [유동을 보는 두 관점](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/flow-descriptions/#mujoco-ball-in-wind)  | 시간 진행 | 바람 속에 놓인 공의 운동                           | 공이 공기와 똑같이 움직인다고 가정한 경로와 비교합니다.                  |

## 미분방정식과 물리

| 실습 문단                                                                                                                         | 방식      | MuJoCo가 구하는 값                                             | 수업에서 확인할 내용                                                              |
| --------------------------------------------------------------------------------------------------------------------------------- | --------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| [미적분 기초](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/calculus-basics/#mujoco-euler)                 | 시간 진행 | 일정한 힘을 받는 물체의 위치와 속도                            | 위치를 갱신할 때 어느 시점의 속도를 썼는지 오일러 방법 두 가지와 대조합니다.      |
| [미분방정식 입문](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/differential-equations/#mujoco-cart)       | 시간 진행 | 일정한 추진력과 점성 저항을 받는 수레의 속도                   | 시간에 따른 속도를 미분방정식의 해와 비교합니다.                                  |
| [일차 미분방정식](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/first-order-ode/#mujoco-cart)              | 시간 진행 | 추진력과 저항이 있는 수레의 운동                               | 속력과 온도가 각각 한계값에 다가가는 두 식을 비교합니다. 열전달은 따로 풉니다.    |
| [연립 미분방정식](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/ode-systems/#mujoco-spring)                | 시간 진행 | 스프링과 모터에 연결된 물체의 운동                             | 위치와 속도가 주어졌을 때 스프링 힘을 검산합니다.                                 |
| [경계값 문제](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/boundary-values/#cable)                        | 시간 진행 | 줄을 이룬 구슬들의 운동                                        | 한쪽 끝을 흔들고 반대편 고정점에서 반사되는 파동을 봅니다.                        |
| [열과 파동](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/heat-and-waves/#mujoco-bead-chain)               | 시간 진행 | 당겨진 구슬 줄을 타고 가는 파동                                | 줄의 장력과 단위 길이당 질량으로 예측한 속도와 비교합니다. 열 확산은 따로 풉니다. |
| [물리 기초](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/physics-basics/#mujoco-delay)                    | 시간 진행 | 제동 시점이 다른 두 카트의 운동                                | 같은 제동력을 써도 멈춘 위치가 다른 이유를 확인합니다.                            |
| [기계 기초](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/machine-basics/#mujoco-lift)                     | 시간 진행 | 드럼의 토크 한도를 힘으로 환산해 수직으로 움직이는 상자의 운동 | 감속비를 바꿀 때 상자가 언제 멈추고 내려가는지 확인합니다.                        |
| [기계공학과 동역학](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/engineering-dynamics/#truck-check)       | 시간 진행 | 트럭 위 탁자에 필요한 힘과 모멘트, 접촉 중인 탁자의 운동       | 받침별 하중으로 예측한 한계와 미끄럼 및 들림이 실제로 시작되는 순간을 비교합니다. |
| [회전 좌표계](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/rotating-frames/#rail-sensors)                 | 시간 진행 | 회전하는 레일 위 슬라이더의 속도와 가속도, 이후의 운동         | 레일 방향 속력을 유지할 때와 레일 방향 힘을 없앨 때의 차이를 봅니다.              |
| [진동](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/vibration/#mujoco-two-modes)                          | 시간 진행 | 스프링으로 연결된 팔과 공구가 모터 입력에 따라 흔들리는 운동   | 명령 시각을 바꿔 어느 진동 모드가 줄어드는지 확인합니다.                          |
| [해밀턴 역학](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/hamiltonian-mechanics/#mujoco-energy)          | 시간 진행 | 진자의 운동과 운동에너지, 위치에너지                           | 수치 적분 방법에 따라 두 에너지의 합이 어떻게 달라지는지 비교합니다.              |
| [라그랑주 역학](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/lagrangian-mechanics/#mujoco-missing-torque) | 시간 진행 | 팔꿈치를 유지하는 토크와 두 링크의 운동                        | 토크 식에서 항을 하나씩 뺐을 때 팔꿈치가 얼마나 움직이는지 봅니다.                |
| [마찰 원뿔](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/friction-cone/#mujoco-block-pull)                | 시간 진행 | 당기는 힘을 받는 블록과 바닥의 접촉                            | 마찰 원뿔로 예측한 미끄럼 한계와 실제 변위를 비교합니다.                          |
| [물체 조작](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/manipulation/#mujoco-carried-block)              | 시간 진행 | 가속하는 손과 물체 사이의 접촉력 및 상대 운동                  | 힘의 균형으로 구한 조건에 따라 물체가 손을 따라가는지 확인합니다.                 |

## 로봇 팔과 좌표 변환

| 실습 문단                                                                                                                      | 방식      | MuJoCo가 구하는 값                                     | 수업에서 확인할 내용                                                              |
| ------------------------------------------------------------------------------------------------------------------------------ | --------- | ------------------------------------------------------ | --------------------------------------------------------------------------------- |
| [MuJoCo WebAssembly](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/mujoco-wasm/#target-overshoot)       | 시간 진행 | 세 회전 joint의 모터 응답과 손끝 궤적                  | 목표를 지나쳤다가 돌아오는 순간을 찾습니다.                                       |
| [3R 순기구학](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/forward-kinematics-3r/#mujoco-joint-angles) | 시간 진행 | 모터로 목표 자세에 접근하는 로봇 팔                    | 목표 각도로 구한 끝점과 실제 각도에서의 끝점을 비교합니다.                        |
| [PX100 팔](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/modern-robotics-course/#mujoco-px)             | 추가 실험 | PX100의 몸통 회전과 손끝의 운동                        | 단순화한 관성으로 제동에 따른 회전각의 차이를 확인합니다.                         |
| [DH 파라미터](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/denavit-hartenberg/#dh-sensors)             | 추가 실험 | 기울인 축에서 도는 표식 M의 위치                       | 중력을 보상하고 회전 저항이 높이에 미치는 영향을 봅니다.                          |
| [동차변환행렬](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/homogeneous-transforms/#wrist-sensors)     | 추가 실험 | 손목의 회전과 두 표식의 월드 좌표                      | P와 Q가 움직일 때도 두 점 사이의 거리가 유지됩니다.                               |
| [트위스트와 렌치](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/adjoint/#velocity-sensors)              | 추가 실험 | 회전 중인 강체에 고정한 두 표식의 속도                 | 회전축에서의 거리에 따라 두 점의 속도가 달라집니다.                               |
| [손과 카메라의 보정](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/hand-eye-calibration/#mount-sensors) | 추가 실험 | 중력으로 흔들리며 이동하는 손목과 카메라의 자세        | 움직이는 손에서 본 카메라의 장착 위치를 확인합니다.                               |
| [ROS 2 TF](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/tf-frames/#tf-range)                           | 추가 실험 | 이동하는 거리 센서와 벽의 간격                         | 측정 시각이 지난 자세를 쓸 때 지도의 벽이 밀리는 이유를 찾습니다.                 |
| [자코비안과 역동역학](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/jacobian-lab/#mujoco-inverse)       | 시간 진행 | 한 막대의 각가속도에 필요한 토크와 그 토크에 따른 운동 | 한 자세에서 구한 결과와 움직이는 동안의 결과를 구분합니다.                        |
| [뉴턴과 오일러의 운동 방정식](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/newton-euler/#torque-check) | 시간 진행 | 두 모터의 토크, 두 링크의 가속도와 이후의 운동         | 손끝에서 어깨로 되짚은 토크가 팔의 운동으로 이어지는 과정을 봅니다.               |
| [YOLO와 RRRP 팔](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/yolo-robot-arm/#mobile-rrrp-arm)         | 시간 진행 | 저장된 검출 결과를 향해 다가가는 네 joint의 응답       | 역기구학으로 목표를 정하고 접근 오차를 구합니다. 실시간 검출과 집기는 생략합니다. |

## 센서와 추정

| 실습 문단                                                                                                                     | 방식      | MuJoCo가 구하는 값                                    | 수업에서 확인할 내용                                              |
| ----------------------------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------- | ----------------------------------------------------------------- |
| [로봇 비전](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/robot-vision/#mujoco-depth)                  | 추가 실험 | 중력으로 떨어지는 공의 영상 좌표                      | 움직이는 공의 높이와 픽셀 위치를 비교합니다.                      |
| [사영변환](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/projective-transforms/#depth-sensor)          | 추가 실험 | 판을 기울이는 모터와 먼 변 양 끝의 위치               | 실제 자세를 사진에 투영해 목표 폭과 비교합니다.                   |
| [어안 렌즈](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/fisheye-lens/#hand-camera)                   | 시간 진행 | 손의 움직임, 핀홀 영상 좌표와 카메라 기준 컵의 위치   | 어안 영상 좌표는 등거리 투영식으로 구합니다.                      |
| [가우스 영상 처리](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/gaussian-vision/#mujoco-light)        | 추가 실험 | 감속하는 막대 끝의 위치와 속도                        | 가우스 함수로 밝기를 구하고 정점에 도달한 시각을 비교합니다.      |
| [센서로 구하는 각도](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/sensor-angles/#mujoco-tilt-on-cart) | 시간 진행 | 수레 위 기울어진 가속도계의 측정값                    | 수레가 가속할 때 기울기 추정값이 얼마나 달라지는지 봅니다.        |
| [삼각측량](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/triangulation/#mujoco-between-pillars)        | 시간 진행 | 로봇의 주행과 두 기둥까지의 거리                      | 거리 관측에 오차를 더해 위치를 복원합니다.                        |
| [확률 기초](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/probability-basics/#mujoco-sensor)           | 시간 진행 | 움직이는 로봇의 벽까지 거리                           | 오차를 더하고 평균이 현재 거리와 다른 이유를 찾습니다.            |
| [노름과 확률](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/norm-softmax/#mujoco-occupancy)            | 추가 실험 | 지나가는 상자에 따라 달라지는 거리                    | 각 시점의 관측에서 점유 확률을 따로 구합니다.                     |
| [입자 필터](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/particle-filter/#mujoco-opposite-side)       | 시간 진행 | 수레가 전진한 뒤 랜드마크의 상대 위치와 벽까지의 거리 | 거리로 입자 가중치를 갱신하고 벽 측정이 모호함을 줄이는지 봅니다. |
| [칼만 필터](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/kalman-filter/#mujoco-position-estimate)     | 시간 진행 | 수레가 전진한 뒤의 실제 위치와 벽까지의 거리          | 가정한 측정 오차에 따라 Kalman gain과 보정 위치가 달라집니다.     |
| [마할라노비스 거리](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/mahalanobis/#mujoco-zero-nis)        | 시간 진행 | 수레의 위치와 벽까지의 거리                           | 측정값에 편향을 더하고 관측 오차와 추정 오차를 각각 평가합니다.   |
| [SLAM](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/slam/#mujoco-reverse-motion)                      | 시간 진행 | 수레가 후진한 뒤 본 표지의 상대 위치                  | 공분산을 이용해 수레와 표지의 위치를 함께 보정합니다.             |
| [ORB-SLAM](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/orb-slam/#mujoco-baseline)                    | 추가 실험 | 움직이는 한 카메라가 본 표적의 위치                   | 두 시점의 시차를 구합니다. 특징점 추출과 지도 작성은 생략합니다.  |

## 경로 계획과 이동

| 실습 문단                                                                                                                                     | 방식      | MuJoCo가 구하는 값                                   | 수업에서 확인할 내용                                             |
| --------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------------- | ---------------------------------------------------------------- |
| [C-Space의 위상](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/configuration-space-topology/#mujoco-link-clearance)    | 추가 실험 | 두 링크 팔의 실제 회전과 원판 접촉                   | 각도의 경계를 넘은 경로와 멀리 돌아가는 경로를 비교합니다.       |
| [격자 탐색](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/grid-search-heuristics/#mujoco-grid-collisions)              | 추가 실험 | 격자 경로를 따라가는 팔과 장애물의 접촉              | 대각선 경로와 한 번 꺾는 경로에서 팔이 멈추는 지점을 비교합니다. |
| [CHOMP](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/chomp/#mujoco-tracking)                                          | 시간 진행 | 모터로 경로를 따라가는 두 링크와 기둥 사이의 간격    | 최적화한 경로와 팔이 실제로 따라간 경로를 비교합니다.            |
| [조화 퍼텐셜](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/harmonic-potential/#harmonic-mujoco-ball)                  | 시간 진행 | 위치별 힘과 저항을 받으며 구르는 공                  | 수업에서 구한 퍼텐셜의 기울기를 힘으로 바꿉니다.                 |
| [가상 퍼텐셜 필드](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/virtual-potential-fields/#mujoco-inertia-and-damping) | 시간 진행 | 통로 중심선에서 힘과 감쇠를 받는 물체의 운동         | 퍼텐셜에서 구한 힘을 적용해 관성과 감쇠의 영향을 봅니다.         |
| [오일러 경로](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/eulerian-path/#mujoco-turns)                               | 시간 진행 | 직진과 회전을 반복하는 두 바퀴 로봇의 주행           | 같은 거리에서도 회전 횟수가 도착 시각을 바꿉니다.                |
| [자율주행](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/autoware/#mujoco-corner)                                      | 시간 진행 | 모퉁이를 도는 차와 바닥의 마찰                       | 미끄럼을 생략한 자전거 모델의 예측과 대조합니다.                 |
| [Open Navigation](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/opennav/#mujoco-contact)                               | 추가 실험 | 창고에서 경로를 따르는 로봇의 간격과 제동            | 기존 길과 우회 경로를 비교합니다. 바퀴 조향은 생략합니다.        |
| [점검 로봇의 디지털 트윈](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/robot-digital-twin/#mujoco-speed)              | 추가 실험 | 원형 순찰로를 나타내는 막대 끝의 위치와 속도         | 회전 저항을 켜고 40초 뒤에 어디까지 도달하는지 확인합니다.       |
| [RViz와 Gazebo](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/rviz-gazebo/#mujoco-rangefinder)                         | 추가 실험 | 전진하는 로봇의 다섯 광선이 처음 닿는 거리           | 벽을 나타내는 점을 월드 좌표로 옮깁니다.                         |
| [ROS 2 이름](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/ros2-names/#mujoco-prefix)                                  | 시간 진행 | 모델을 합칠 때의 이름 충돌과 명령을 받은 로봇의 운동 | 접두어로 두 로봇을 구별합니다. ROS 2 통신은 따로 설명합니다.     |

## 제어와 학습

| 실습 문단                                                                                                           | 방식      | MuJoCo가 구하는 값                                  | 수업에서 확인할 내용                                                     |
| ------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------- | ------------------------------------------------------------------------ |
| [제어 기초](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/control-basics/#mujoco-hold)       | 시간 진행 | 외력이 있는 수레의 위치와 속도, 모터 힘             | PD와 PID가 위치를 유지할 때 어떤 차이가 나타나는지 봅니다.               |
| [LQR과 MPC](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/lqr-mpc/#mujoco-velocity-tracking) | 시간 진행 | 속도 명령을 받은 회전 joint의 응답                  | 최적 제어에서 얻은 첫 입력과 실제 추종 결과를 대조합니다.                |
| [Riccati 방정식](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/riccati/#mujoco-braking)      | 시간 진행 | 관성이 있는 회전 joint의 감속                       | 계산한 속도 명령을 바꾼 뒤 바로 멈추는지 확인합니다.                     |
| [OSQP](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/osqp/#mujoco-servo)                     | 시간 진행 | 두 구간의 명령을 차례로 받은 회전 joint의 각도      | 최적화한 계획과 서보 응답의 차이를 봅니다.                               |
| [MuJoCo MPC](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/mujoco-mpc/#push)                 | 시간 진행 | 물체를 미는 입력 후보별 위치와 속도                 | 비용을 비교해 실행할 후보를 고릅니다.                                    |
| [MPPI](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/mppi-rollout/#mujoco-rollouts)          | 시간 진행 | 네 발 로봇의 모터 명령 후보에 따른 보행             | 같은 자세에서 출발한 후보들의 몸통 이동 거리를 비교합니다.               |
| [기계학습 기초](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/ml-basics/#mujoco-distance)    | 시간 진행 | 수레 위치와 두 충전대 기준 상대 위치                | 충전대 위치가 바뀌면 신경망이 예측한 복귀 거리가 얼마나 틀리는지 봅니다. |
| [정책 경사](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/policy-gradient/#delivery-time)    | 시간 진행 | 경로를 따라가는 운반대의 운동                       | 제한 시간 안에 하역장에 도착했는지 판정해 보상을 정합니다.               |
| [보상 설계](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/reward-design/#fooled-camera)      | 시간 진행 | 손가락이 물체를 쥐고 드는 과정과 카메라의 투영 좌표 | 사진을 보고 준 점수와 물체가 실제로 들렸는지 비교합니다.                 |
