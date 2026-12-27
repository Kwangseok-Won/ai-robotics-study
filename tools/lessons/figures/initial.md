# 수업별 참고 그림 조사

2026년 12월 27일, 변경 전 [8c6106b](https://github.com/Kwangseok-Won/ai-robotics-study/tree/8c6106b/content/lessons)의 수업 51개를 기준으로 삼았습니다. 수업에 쓰인 식, 예제와 실험의 출처를 따라가며 독자가 보아야 할 그림이 해당 문단에 있는지 살폈습니다. 본문에서 그림 번호를 생략하고 쪽수나 절만 가리키는 경우도 포함했습니다.

## 수업에서 달라진 점

- 총 160곳에 그림을 보완했습니다. 97곳은 출처를 표시한 그림·사진, 63곳은 수업용 SVG입니다. 같은 그림을 다른 수업에서도 보여 주면 각각 한 번으로 셉니다. 묶어서 보여 주는 도판은 번호마다 하나로 셉니다. 새로 저장한 이미지 파일은 79개입니다.
- 안내 문서의 3R 팔 그림, 용어집의 RRRP 팔 그림은 이미 해당 문단에 있습니다. 출처 목록에도 사용 조건을 덧붙였습니다. 이 세 문서는 51개 수업과 따로 셌습니다.
- 원문의 그림을 쓸 수 있을 때는 서지 정보와 이용 조건을 확인해 발췌했습니다. 재사용 조건이나 원자료가 불분명하면 개념을 설명하는 수업 예시를 새로 계산했습니다. 재구성한 그림에는 출처와 바꾼 조건을 표시했습니다. 원문에 딸린 모든 사진, 성능 평가, 부록, 웹 화면, 영상 프레임을 옮긴 자료는 아닙니다.

아래 수업 이름을 누르면 본문 소스가 열립니다. 대조 기록에는 확인한 원문 위치와 수업에서 바꾼 부분이 있습니다. 여러 단원에서 함께 쓰는 그림은 [로봇·카메라 기록 끝](robot.md)도 참고하세요.

## 조사한 링크

[주소별 조회표](links.tsv)에서 수업 이름을 검색하면 외부 자료와 링크에 명시된 PDF 쪽수를 확인할 수 있습니다. 괄호 안은 파일 쪽수입니다. 교재에 인쇄된 쪽수와 다를 수 있습니다.

- 수업 본문에 적힌 외부 Markdown 링크는 1,464회 등장하며, `#` 뒤의 위치를 묶으면 629개 주소입니다. 이 중 HTML 425개, PDF 146개에서 본문을 추출했습니다. 나머지 58개는 짧은 응답이나 빈 본문, 영상·보호 자료, 다른 파일 형식, 접속 오류 등을 구분해 기록했습니다.
- 안내·용어집·출처까지 포함하면 919개 주소입니다. HTML 650개와 PDF 164개에서 검색 가능한 본문을 얻었습니다. HTML 17개는 리다이렉트 안내이거나 본문이 너무 짧았습니다. 별도 확인 대상 36개에는 영상, 아카이브, 접근 제한 자료, 소프트웨어 파일 등이 있습니다. 나머지 52개는 다른 파일 형식, 서버 오류 또는 응답 실패입니다. arXiv의 초록은 해당 PDF를 조회했습니다. 대체 주소라고 표시한 Stanford 자료는 `web.stanford.edu`를 사용했습니다.
- HTML에서는 본문 `figure`와 그 밖의 이미지가 후보입니다. 작은 아이콘과 수식 등은 일부 제외했습니다. PDF에서는 `pdftotext -layout` 결과에서 Fig. 또는 Figure와 숫자가 함께 나온 페이지 수를 셌습니다. 그림을 언급한 쪽과 그림이 놓인 쪽이 다를 수 있고, 스캔이나 번호 없는 강의 그림은 이 수치에 잡히지 않을 수 있습니다. 0도 그림이 없다는 판정은 아닙니다.
- 조회표는 변경 전의 Markdown 링크를 기준으로 만든 기록입니다. 위젯 안의 출처와 첨부 파일은 분야별 대조 기록에서 다룹니다. 표의 조회 결과는 응답을 받은 시점의 상태입니다. 로그인 뒤의 본문, 유료 장 전체, 외부 사이트가 스크립트로 불러오는 그림까지 전부 확인했다는 뜻은 아닙니다.

## 수업별 추가 위치 수

| 수업                                                                                                 | 추가 위치 | 대조 기록                     |
| ---------------------------------------------------------------------------------------------------- | --------: | ----------------------------- |
| [원통좌표로 로봇 팔의 위치와 속력 구하기](../../../content/lessons/cylindrical-coordinates.mdx)      |         3 | [수학·좌표](math.md)          |
| [행렬식과 그레이디언트로 로봇 팔의 움직임 읽기](../../../content/lessons/determinant-gradient.mdx)   |         3 | [수학·좌표](math.md)          |
| [로봇이 어느 쪽으로 가면 가장 빨리 더워질까요?](../../../content/lessons/directional-derivative.mdx) |         1 | [수학·좌표](math.md)          |
| [줄무늬를 줄이면 왜 회색이 될까요?](../../../content/lessons/gaussian-vision.mdx)                    |         3 | [수학·좌표](math.md)          |
| [드론은 서울에서 부산까지 어느 방향으로 출발해야 할까요?](../../../content/lessons/great-circle.mdx) |         4 | [수학·좌표](math.md)          |
| [팔을 펴면 왜 손끝을 오른쪽으로 움직일 수 없을까요?](../../../content/lessons/jacobian-lab.mdx)      |         4 | [수학·좌표](math.md)          |
| [마할라노비스 거리로 로봇의 관측 확인하기](../../../content/lessons/mahalanobis.mdx)                 |         1 | [수학·좌표](math.md)          |
| [비유클리드 기하와 로봇의 최단 경로](../../../content/lessons/non-euclidean.mdx)                     |         2 | [수학·좌표](math.md)          |
| [노름과 그리스 문자, 소프트맥스와 시그모이드](../../../content/lessons/norm-softmax.mdx)             |         2 | [수학·좌표](math.md)          |
| [극좌표로 로봇이 본 랜드마크의 위치 구하기](../../../content/lessons/polar-coordinates.mdx)          |         1 | [수학·좌표](math.md)          |
| [구면좌표로 로봇 팔의 방향과 속력 구하기](../../../content/lessons/spherical-coordinates.mdx)        |         3 | [수학·좌표](math.md)          |
| [네 로봇이 돌면서 서로 멀어질 수 있을까요?](../../../content/lessons/vector-fields.mdx)              |         5 | [수학·좌표](math.md)          |
| [자율주행차는 앞바퀴를 얼마나 돌릴까요?](../../../content/lessons/autoware.mdx)                      |         4 | [경로 계획·위치 추정](nav.md) |
| [CHOMP로 장애물에 부딪히는 경로 고치기](../../../content/lessons/chomp.mdx)                          |         1 | [경로 계획·위치 추정](nav.md) |
| [오일러 경로와 해밀턴 경로로 순찰 길 정하기](../../../content/lessons/eulerian-path.mdx)             |         5 | [경로 계획·위치 추정](nav.md) |
| [격자 탐색의 휴리스틱과 거리](../../../content/lessons/grid-search-heuristics.mdx)                   |         2 | [경로 계획·위치 추정](nav.md) |
| [국소 최소점이 없는 지도로 길 찾기](../../../content/lessons/harmonic-potential.mdx)                 |         2 | [경로 계획·위치 추정](nav.md) |
| [칼만 필터로 로봇 위치 보정하기](../../../content/lessons/kalman-filter.mdx)                         |         2 | [경로 계획·위치 추정](nav.md) |
| [카트가 보이지 않으면 지나가도 될까요?](../../../content/lessons/opennav.mdx)                        |         2 | [경로 계획·위치 추정](nav.md) |
| [ORB-SLAM으로 돌아온 복도를 어떻게 알아볼까요?](../../../content/lessons/orb-slam.mdx)               |         4 | [경로 계획·위치 추정](nav.md) |
| [파티클 필터로 로봇 위치 추정하기](../../../content/lessons/particle-filter.mdx)                     |         1 | [경로 계획·위치 추정](nav.md) |
| [똑같은 로봇을 한 대 더 켜면 왜 둘 다 움직일까요?](../../../content/lessons/ros2-names.mdx)          |         2 | [경로 계획·위치 추정](nav.md) |
| [Gazebo에서 잰 벽이 RViz에서 어긋나는 이유](../../../content/lessons/rviz-gazebo.mdx)                |         1 | [경로 계획·위치 추정](nav.md) |
| [SLAM으로 로봇 위치와 지도 함께 추정하기](../../../content/lessons/slam.mdx)                         |         1 | [경로 계획·위치 추정](nav.md) |
| [가상 포텐셜 필드로 길 찾기](../../../content/lessons/virtual-potential-fields.mdx)                  |         2 | [경로 계획·위치 추정](nav.md) |
| [오일러 관점과 라그랑주 관점으로 흐름 읽기](../../../content/lessons/flow-descriptions.mdx)          |         8 | [제어·강화학습](control.md)   |
| [해밀턴 역학으로 시뮬레이션의 에너지 확인하기](../../../content/lessons/hamiltonian-mechanics.mdx)   |         2 | [제어·강화학습](control.md)   |
| [열은 왜 번지고 파동은 왜 모양을 지킬까요?](../../../content/lessons/heat-and-waves.mdx)             |         3 | [제어·강화학습](control.md)   |
| [라그랑주 역학으로 로봇 팔의 토크 구하기](../../../content/lessons/lagrangian-mechanics.mdx)         |         5 | [제어·강화학습](control.md)   |
| [LQR과 MPC는 언제 같은 입력을 고를까?](../../../content/lessons/lqr-mpc.mdx)                         |         6 | [제어·강화학습](control.md)   |
| [계획을 많이 비교할수록 막대가 덜 쓰러질까요?](../../../content/lessons/mppi-rollout.mdx)            |         3 | [제어·강화학습](control.md)   |
| [MuJoCo MPC는 왜 목표에서 더 먼 계획을 고를까요?](../../../content/lessons/mujoco-mpc.mdx)           |         1 | [제어·강화학습](control.md)   |
| [OSQP는 두 번째 명령을 왜 바꿀까요?](../../../content/lessons/osqp.mdx)                              |         2 | [제어·강화학습](control.md)   |
| [0점을 받은 로봇도 더 좋은 길을 배울까요?](../../../content/lessons/policy-gradient.mdx)             |         3 | [제어·강화학습](control.md)   |
| [최고 점수를 받은 보트는 왜 결승선에 가지 않았을까요?](../../../content/lessons/reward-design.mdx)   |         1 | [제어·강화학습](control.md)   |
| [Riccati 방정식으로 joint의 속도 정하기](../../../content/lessons/riccati.mdx)                       |         1 | [제어·강화학습](control.md)   |
| [팔이 멈춘 뒤에도 왜 끝이 떨릴까요?](../../../content/lessons/vibration.mdx)                         |         5 | [제어·강화학습](control.md)   |
| [삼각형으로 로봇 팔의 joint 각도 구하기](../../../content/lessons/arm-triangles.mdx)                 |         9 | [로봇·카메라](robot.md)       |
| [C-Space의 위상](../../../content/lessons/configuration-space-topology.mdx)                          |         3 | [로봇·카메라](robot.md)       |
| [로봇의 눈에는 왜 지평선이 휘어 보일까요?](../../../content/lessons/fisheye-lens.mdx)                |         5 | [로봇·카메라](robot.md)       |
| [평면 3R 로봇 팔의 정기구학](../../../content/lessons/forward-kinematics-3r.mdx)                     |         2 | [로봇·카메라](robot.md)       |
| [마찰 원뿔과 force closure](../../../content/lessons/friction-cone.mdx)                              |         5 | [로봇·카메라](robot.md)       |
| [로봇은 물건을 쥐지 않고도 옮길 수 있을까요?](../../../content/lessons/manipulation.mdx)             |         1 | [로봇·카메라](robot.md)       |
| [회전과 강체 운동의 행렬 지수](../../../content/lessons/matrix-exponential.mdx)                      |         2 | [로봇·카메라](robot.md)       |
| [브라우저에서 MuJoCo로 3R 로봇 팔 움직이기](../../../content/lessons/mujoco-wasm.mdx)                |         2 | [로봇·카메라](robot.md)       |
| [디지털 트윈으로 점검 로봇의 위치 읽기](../../../content/lessons/robot-digital-twin.mdx)             |         1 | [로봇·카메라](robot.md)       |
| [로봇 비전과 카메라 기하](../../../content/lessons/robot-vision.mdx)                                 |        14 | [로봇·카메라](robot.md)       |
| [센서 값이 1 % 틀리면 각도는 몇 도 틀릴까요?](../../../content/lessons/sensor-angles.mdx)            |         3 | [로봇·카메라](robot.md)       |
| [작은 걸음으로 돌린 벡터는 왜 점점 길어질까요?](../../../content/lessons/small-rotations.mdx)        |         5 | [로봇·카메라](robot.md)       |
| [각도 두 개나 거리 세 개로 로봇의 위치 구하기](../../../content/lessons/triangulation.mdx)           |         2 | [로봇·카메라](robot.md)       |
| [YOLO 객체 검출과 로봇 팔의 역기구학](../../../content/lessons/yolo-robot-arm.mdx)                   |         5 | [로봇·카메라](robot.md)       |
