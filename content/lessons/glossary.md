---
title: 용어집
sidebar_position: 99
description: 수업에서 쓰는 한국어 용어와 그 표기를 고른 근거를 정리합니다.
---

# 용어집

수업에서 쓰는 용어를 정리합니다.
Scene, joint, End-effector, Point Cloud, C-Space(Configuration Space), Kalman gain은 학습자가 지정한 영어 표기를 씁니다. 월드 좌표계도 학습자가 정한 표기입니다. 그 밖의 용어는 아래 자료에서 실제 쓰임을 조사해 정했습니다.
한국어로 쓰는 용어는 처음 나올 때 영어 용어를 괄호 안에 함께 적습니다.

## 조사한 자료

표 아래에서 **표와 그래프로 살펴보기**를 누르고 Py와 CV의 막대를 비교해 보세요.
자료마다 조사한 글 수가 다르므로 용어가 등장한 횟수만으로는 어느 자료가 그 용어를 더 자주 쓰는지 알기 어렵습니다.

| 약칭  | 자료                                                                                                                                     | 조사한 글 수 |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------- | -----------: |
| 기사  | [피지컬 AI 시대의 로봇소프트웨어개발기사 필기](https://wikidocs.net/book/22010) (WikiDocs)                                               |           50 |
| TF    | [Techrraforming 학습 트랙](https://www.techrraforming.com/tracks)                                                                        |           69 |
| ttlab | [ttlab 블로그 robotics 태그](https://ttlab.hopto.org/blog/tag/robotics)                                                                  |           25 |
| CV    | [한땀한땀 딥러닝 컴퓨터 비전 백과사전](https://wikidocs.net/book/6651) (WikiDocs)                                                        |          101 |
| DLB   | [DL Bible 11. Representation Learning 한글](https://wikidocs.net/book/9091) (WikiDocs)                                                   |          111 |
| Py    | [함께해요 파이썬 생태계](https://wikidocs.net/book/14021) (WikiDocs)                                                                     |          524 |
| pasus | [Deep Campus 블로그의 최적제어 글](https://pasus.tistory.com/m/35)                                                                       |            1 |
| PPN   | [Robotics with Python Raspberry Pi and GoPiGo](https://pythonprogramming.net/robotics-raspberry-pi-tutorial-gopigo-introduction/) (영어) |            7 |
| JJ    | [Jinyong Jeong 블로그](https://jinyongjeong.github.io/about/)의 SLAM, Math, Paper Review 태그                                            |           24 |

조사일은 2026년 12월 4일입니다.
표의 숫자는 각 자료 본문에서 그 표기가 나온 횟수입니다.
한 개념의 후보 표기는 긴 것부터 맞춰서 셌습니다.
그래서 "자코비안" 안의 "자코비"는 따로 세지 않습니다.

같은 날 학습자가 용어를 확인할 사이트 네 곳을 더 정했습니다.
그중 pasus, PPN, JJ의 세 곳을 클라우드 세션에서 세어 표에 더했습니다.
클라우드 세션에는 앞의 여섯 자료의 원문이 없어서, 여섯 자료의 횟수는 이전 집계의 값을 그대로 이어받았습니다(`count_terms.py --carry-over`).
WikiDocs 책 5942는 클라우드 세션에서 열리지 않아서 학습자 PC에서 다시 셀 때 더합니다.
PPN은 영어 자료라서 한국어 표기가 나오지 않습니다.
JJ는 용어를 대부분 영어 그대로 씁니다. 예를 들어 Kalman은 69회 쓰고 칼만은 쓰지 않습니다.
그래서 세 곳을 더해도 고른 표기는 바뀌지 않았습니다.
전체 목록은 [참고 자료 명단](/lessons/sources)의 "용어 규칙 사이트" 절에 있습니다.

2026년 12월 15일에 학습자 PC에서 수업 7(마찰 원뿔)의 용어 31개를 같은 아홉 자료로 셌습니다(`tools/terms/terms_counts.json`).
아래 표에서 마찰, 접촉, 파지, 렌치에 관한 행이 그 결과입니다.
파지 품질(grasp quality)과 positive span의 횟수는 같은 날 PC에서 문맥 검색으로 따로 셌습니다.
2026년 12월 18일에는 같은 방법으로 연속시간 LQR 실습의 용어 10개, LQG 실습의 용어 4개, Brown 대학교 Riccati 예제의 용어 2개를 셌습니다.
2026년 12월 23일에는 MPPI 수업의 용어 16개와 ROS 2 이름 수업의 용어 11개를 셌습니다.
같은 날 역학, 그래프, 유체의 흐름, 경로 최적화, 물체 조작에 관한 용어 120개와 삼각법, 센서, 진동, 편미분 방정식에 관한 용어 85개도 셌습니다.
이 205개는 횟수만 보지 않고 문맥도 읽었습니다. 다른 낱말 안에 든 글자와 뜻이 다른 용례는 횟수에서 뺐고, 뺀 것을 표에 적었습니다. `terms_counts.json`에는 빼기 전의 횟수가 있습니다.
이어서 그때까지 세지 못했던 용어 53개를 PC에서 셌습니다. 센서의 바이어스, 최소제곱, 음속, 조향, 전방주시거리, 부족감쇠, 시정수, 시야선 같은 말입니다. 그중 19개는 아홉 자료에 한 번도 나오지 않아서 마지막 표에 두었습니다.
WikiDocs 책 5942는 아직 더하지 않았습니다.

## 표기를 고르는 규칙

1. 띄어쓰기만 다른 표기는 같은 표기로 봅니다. 띄어쓰기는 더 자주 나오는 쪽을 따릅니다.
2. 가장 자주 나오는 표기를 고릅니다.
3. 한 자료에서만 쓰는 표기는 고르지 않습니다. 두 자료 이상에서 쓰는 다른 표기가 있을 때만 해당합니다.
4. 뜻이 다르면 나눠서 적습니다. 예를 들어 회전 센서는 엔코더, 신경망 구조는 인코더라고 씁니다.

수업 본문과 실습 화면에서는 아래 세 용어의 대소문자와 붙임표를 지킵니다. 자료의 원제, 직접 인용문, 용례 집계에는 원문 표기를 보존합니다.

- **Scene**은 카메라나 시뮬레이터가 다루는 대상과 그 주변 환경을 뜻합니다.
- **joint**는 로봇의 두 링크를 연결하고 그 사이에 허용되는 상대운동을 정합니다. 예를 들어 회전 joint는 한 축을 중심으로 회전할 수 있습니다.
- **End-effector**는 로봇 팔 끝에 붙어서 작업을 수행하는 부분입니다. 예를 들어 물체를 잡는 그리퍼가 여기에 해당합니다.

2026년 12월 15일에 학습자가 두 표기를 더 정했습니다. 이 두 표기는 아래 표의 집계보다 앞섭니다. 원문 표기를 보존하는 경우는 위와 같습니다.

- **Point Cloud**는 3차원 공간에 있는 점들의 집합입니다. 한 물체의 표면이나 방 전체와 같은 Scene을 나타낼 수 있습니다. 대소문자를 지켜 Point Cloud로 쓰고, 포인트 클라우드, 점군, 점구름으로 옮기지 않습니다.
- **월드 좌표계**(world frame)는 Scene 전체가 함께 쓰는 고정 좌표계입니다. 이 좌표계로 나타낸 좌표는 월드 좌표(world coordinates)라고 씁니다. 세계 좌표계, 세계 좌표라고 쓰지 않습니다. 현실 세계처럼 일상의 뜻으로 쓰는 세계는 그대로 둡니다.

2026년 12월 18일에 학습자가 정한 다음 표기도 용례 집계보다 우선합니다.

- **Configuration Space**는 로봇이 취할 수 있는 모든 형상(configuration)을 모은 공간입니다. 줄여서 **C-Space**라고 씁니다. 기존의 구성 공간, 형성 공간, 형상공간은 띄어쓰기와 관계없이 C-Space 또는 Configuration Space로 표기합니다.
- [2R 로봇 팔 실습](/lessons/configuration-space-topology)에서 두 joint 각도로 정한 한 가지 형상은 C-Space의 한 점입니다. 로봇이 장애물과 충돌하는 형상에 해당하는 점들을 모은 영역은 **C-Space 장애물**(C-obstacle)입니다.

2026년 12월 19일에 학습자가 지정한 **Kalman gain** 표기도 용례 집계보다 우선합니다. 측정값에서 예상값을 뺀 차이에 Kalman gain을 곱하면 추정값을 얼마나 고칠지 알 수 있습니다.
[칼만 필터 수업](/lessons/kalman-filter#kalman-gain)에서는 Kalman gain을 $K$로 씁니다. [LQG 실습](/lessons/lqr-mpc#lqg-sensor-feedback)에서는 Kalman gain을 $L$로, 제어 이득을 $K$로 씁니다.

## 로봇공학

| 영어                                   | 이 저장소의 표기                                         | 다른 표기             | 근거(횟수)                                                                                                                                                              |
| -------------------------------------- | -------------------------------------------------------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| forward kinematics                     | 정기구학                                                 | 순기구학              | 정기구학: 기사 20, TF 15. 순기구학: ttlab 37. 규칙 3을 적용했습니다.                                                                                                    |
| inverse kinematics                     | 역기구학                                                 |                       | 기사 29, ttlab 37, TF 16                                                                                                                                                |
| kinematics                             | 기구학                                                   | 운동학                | 기구학 201(정기구학 같은 합성어 포함), 운동학 10                                                                                                                        |
| dynamics                               | 동역학                                                   | 다이내믹스            | 동역학 114, 다이내믹스 1(ttlab)                                                                                                                                         |
| end-effector                           | End-effector                                             | 말단장치              | 말단장치: 기사 3, TF 3. 엔드이펙터: ttlab 16.                                                                                                                           |
| robot arm                              | 로봇 팔                                                  | 로봇팔                | 로봇 팔 63, 로봇팔 6                                                                                                                                                    |
| serial robot (open chain)              | 직렬 로봇                                                |                       | 기사 6, TF 1. "개방 사슬" 같은 직역은 아홉 자료에 없습니다.                                                                                                             |
| joint                                  | joint                                                    | 관절                  | 관절 464, 조인트 27                                                                                                                                                     |
| revolute joint                         | 회전 joint                                               | 회전 관절             | 회전 관절 15(붙여 쓴 4 포함), 회전 조인트 7(ttlab)                                                                                                                      |
| prismatic joint                        | 직동 joint                                               | 직동 관절             | 직동 관절 5(기사, ttlab, TF), 직선 관절 4(기사)                                                                                                                         |
| joint angle                            | joint 각도                                               | 관절 각도             | 관절 각도 30, 관절각 18                                                                                                                                                 |
| joint variable                         | joint 변수                                               | 관절 변수             | 관절 변수 12(기사, ttlab, TF)                                                                                                                                           |
| link                                   | 링크                                                     |                       | 190(JJ의 3회는 웹 링크)                                                                                                                                                 |
| degrees of freedom                     | 자유도                                                   |                       | 94                                                                                                                                                                      |
| home position (zero position)          | 홈 자세                                                  |                       | ttlab 2. "초기 자세"(7)는 시작 자세를 뜻해서 고르지 않았습니다.                                                                                                         |
| task space                             | 작업공간                                                 | 작업 공간             | 작업공간 47, 작업 공간 10                                                                                                                                               |
| coordinate frame                       | 좌표계                                                   | 좌표 프레임           | 좌표계 105, 좌표 프레임 1                                                                                                                                               |
| fixed (base) frame                     | 베이스 좌표계                                            | 월드 좌표계           | 베이스 좌표계 6(기사, ttlab), 월드 좌표계 2(ttlab)                                                                                                                      |
| rigid body                             | 강체                                                     |                       | 43                                                                                                                                                                      |
| rotation matrix                        | 회전행렬                                                 | 회전 행렬             | 회전행렬 41, 회전 행렬 3                                                                                                                                                |
| homogeneous transformation             | 동차변환                                                 | 동차 변환             | 동차변환 25, 동차 변환 5                                                                                                                                                |
| homogeneous transformation matrix      | 동차변환행렬                                             | 동차 변환 행렬        | 동차변환행렬 13, 동차 변환 행렬 4                                                                                                                                       |
| transformation matrix                  | 변환행렬                                                 | 변환 행렬             | 변환행렬 19, 변환 행렬 14                                                                                                                                               |
| screw axis                             | 스크류 축                                                | 스크루 축             | 스크류 4(ttlab: 스크류 이론 3, 볼스크류 1). 스크루는 아홉 자료에 없습니다.                                                                                              |
| Jacobian                               | 자코비안                                                 | 야코비안              | 자코비안 82, 야코비안 21                                                                                                                                                |
| singularity                            | 특이점                                                   |                       | 88                                                                                                                                                                      |
| Denavit-Hartenberg parameters          | DH 파라미터                                              | D-H 파라미터          | DH 파라미터 12, D-H 파라미터 7(기사)                                                                                                                                    |
| trajectory                             | 궤적                                                     | 궤도                  | 궤적 198, 궤도 9                                                                                                                                                        |
| path planning                          | 경로계획                                                 | 경로 계획             | 경로계획 89, 경로 계획 25                                                                                                                                               |
| motion planning                        | 모션 플래닝                                              | 모션 계획             | 모션 플래닝 17, 모션 계획 8                                                                                                                                             |
| localization                           | 위치 추정                                                | 위치추정              | 위치 추정 37, 위치추정 21                                                                                                                                               |
| odometry                               | 오도메트리                                               |                       | 32                                                                                                                                                                      |
| Kalman filter                          | 칼만 필터                                                | 칼만필터              | 칼만 필터 63, 칼만필터 3                                                                                                                                                |
| particle filter                        | 파티클 필터                                              |                       | 22                                                                                                                                                                      |
| actuator                               | 액추에이터                                               | 구동기                | 액추에이터 194, 구동기 22                                                                                                                                               |
| encoder (sensor)                       | 엔코더                                                   |                       | 엔코더 79(기사 59, ttlab 15, TF 4, CV 1)                                                                                                                                |
| servo motor                            | 서보모터                                                 | 서보 모터             | 서보모터 9, 서보 모터 1                                                                                                                                                 |
| pose                                   | 자세                                                     | 포즈                  | 자세 351, 포즈 27. 자세의 횟수에는 자세히, 자세한도 섞여 있습니다(JJ의 14회는 모두 이 경우).                                                                            |
| orientation                            | 방향                                                     | 방위                  | 방향 440(일반적인 뜻 포함), 방위 8(TF)                                                                                                                                  |
| point cloud                            | Point Cloud                                              | 포인트 클라우드, 점군 | 포인트 클라우드 8, 점군 4. 학습자가 2026년 12월 15일에 정한 표기입니다.                                                                                                 |
| angular velocity                       | 각속도                                                   |                       | 28(기사 13, TF 11, ttlab 3, JJ 1)                                                                                                                                       |
| linear velocity                        | 선속도                                                   |                       | 10(기사 4, TF 5, JJ 1)                                                                                                                                                  |
| rotation axis                          | 회전축                                                   | 회전 축               | 회전축 8, 회전 축 1                                                                                                                                                     |
| translation                            | 평행이동                                                 | 병진                  | 평행이동 18(기사 6, ttlab 10, TF 2), 병진 8(TF 6, ttlab 1, DLB 1)                                                                                                       |
| body frame                             | 물체 좌표계                                              |                       | ttlab 1                                                                                                                                                                 |
| axis-angle representation              | 축-각 표현                                               |                       | 축-각 2(ttlab)                                                                                                                                                          |
| Configuration Space                    | C-Space                                                  | 형상공간, 형상 공간   | 형상공간 15, 형상 공간 2, C-space 2(모두 기사), 구성 공간 1(ttlab). 학습자가 지정한 표기는 C-Space 또는 Configuration Space입니다.                                      |
| C-obstacle                             | C-Space 장애물                                           | 형상공간 장애물       | 형상공간 장애물 8, C-obstacle 1(모두 기사)                                                                                                                              |
| free space                             | 자유공간                                                 |                       | ttlab 1                                                                                                                                                                 |
| heuristic                              | 휴리스틱                                                 |                       | 20(기사 9, TF 10, DLB 1)                                                                                                                                                |
| admissible heuristic                   | 허용적 휴리스틱                                          | 허용 가능한 휴리스틱  | 허용적 9(기사 3, TF 6), 허용 가능 1(DLB)                                                                                                                                |
| graph search                           | 그래프 탐색                                              |                       | 3(기사 2, TF 1)                                                                                                                                                         |
| A* search                              | A* 알고리즘                                              | A* 탐색               | A* 알고리즘 10(TF 8, 기사 1, Py 1), A* 탐색 1(기사)                                                                                                                     |
| Dijkstra's algorithm                   | 다익스트라 알고리즘                                      |                       | 다익스트라 1(TF)                                                                                                                                                        |
| breadth-first search                   | BFS                                                      |                       | BFS 1(TF). 너비 우선 탐색 같은 한국어 표기는 아홉 자료에 없습니다.                                                                                                      |
| grid                                   | 격자                                                     | 그리드                | 격자 71, 그리드 20                                                                                                                                                      |
| node (graph)                           | 노드                                                     | 정점                  | 노드 297, 정점 25                                                                                                                                                       |
| edge (graph)                           | 엣지                                                     | 간선, 에지            | 엣지 49, 간선 26, 에지 18                                                                                                                                               |
| neighbor                               | 이웃                                                     | 인접                  | 이웃 15, 인접 14                                                                                                                                                        |
| 4-/8-connected                         | 4방향, 8방향                                             |                       | 8방향 7(기사 3, TF 4), 4방향 4(TF 3, DLB 1)                                                                                                                             |
| cost-to-go                             | 남은 비용                                                |                       | 기사 2                                                                                                                                                                  |
| resolution complete                    | 해상도 완전                                              |                       | 기사 3                                                                                                                                                                  |
| friction                               | 마찰                                                     |                       | 123(기사 30, Py 5, ttlab 48, TF 40)                                                                                                                                     |
| friction cone                          | 마찰 원뿔                                                | 마찰뿔                | 마찰 원뿔 7(ttlab 1, TF 6), 마찰뿔 5(TF). 규칙 2, 3을 적용했습니다.                                                                                                     |
| friction coefficient                   | 마찰 계수                                                | 마찰계수              | 마찰 계수 5(기사 1, ttlab 4), 마찰계수 3(TF). 규칙 1을 적용했습니다.                                                                                                    |
| static friction                        | 정지 마찰                                                |                       | 정지 마찰 4(기사 1, ttlab 3), 정지마찰 1(TF)                                                                                                                            |
| kinetic friction                       | 운동 마찰                                                |                       | ttlab 1                                                                                                                                                                 |
| Coulomb friction                       | 쿨롱 마찰                                                |                       | 7(기사 5, ttlab 1, TF 1)                                                                                                                                                |
| friction force                         | 마찰력                                                   |                       | Py 3                                                                                                                                                                    |
| normal force                           | 법선력                                                   | 법선 방향 힘          | 법선력 3(TF), 법선 방향 힘 1(TF). 수직항력은 아홉 자료에 없습니다.                                                                                                      |
| tangential force                       | 접선력                                                   | 접선 방향 힘          | 접선력 2(TF), 접선 방향 힘 1(TF)                                                                                                                                        |
| contact force                          | 접촉 힘                                                  | 접촉력                | 접촉 힘 11(기사 3, ttlab 8), 접촉력 8(ttlab 5, TF 3)                                                                                                                    |
| contact point                          | 접촉점                                                   | 접촉 지점             | 접촉점 15(ttlab 1, TF 14), 접촉 지점 1(ttlab)                                                                                                                           |
| slip                                   | 미끄러짐                                                 | 슬립, 미끄럼          | 미끄러짐 29(기사 1, ttlab 24, TF 4), 슬립 2(ttlab 1, TF 1), 미끄럼 2(TF)                                                                                                |
| stick                                  | 고착(stick)                                              | 스틱                  | 마찰의 뜻은 고착 1(TF)과 스틱슬립, 스틱-슬립 2(ttlab 1, TF 1)뿐이라서 영어를 함께 적습니다. 스틱 52회의 대부분은 로지스틱, 휴리스틱 같은 다른 낱말입니다.               |
| grasp                                  | 파지                                                     | 그래스프              | 파지 108(기사 14, ttlab 17, TF 77), 그래스프 5(TF, 모두 프리그래스프)                                                                                                   |
| gripper                                | 그리퍼                                                   |                       | 61(기사 15, ttlab 30, TF 16)                                                                                                                                            |
| torque                                 | 토크                                                     |                       | 323(기사 179, Py 7, ttlab 112, TF 25)                                                                                                                                   |
| moment (of a force)                    | 모멘트                                                   |                       | 18(Py 1, ttlab 2, TF 15). 관성모멘트 같은 합성어를 포함한 횟수입니다.                                                                                                   |
| wrench                                 | 렌치                                                     |                       | TF 1                                                                                                                                                                    |
| grasp quality                          | 파지 품질                                                |                       | TF 1                                                                                                                                                                    |
| force closure                          | force closure                                            | 포스 클로저           | 포스 클로저 2(TF), force closure 1(TF). 한 자료의 두 번뿐이라서 영어로 씁니다. 수업 7은 포스 클로저를 한 번 함께 적습니다.                                              |
| form closure                           | form closure                                             | 폼 클로저             | 폼 클로저 1(TF). force closure와 맞춰 영어로 씁니다.                                                                                                                    |
| quadruped robot                        | 사족보행 로봇                                            | 네발 로봇             | 사족 4(ttlab 2, TF 2), 사족보행 1(ttlab). 네발은 나오지 않습니다.                                                                                                       |
| quadrotor                              | 드론                                                     | 쿼드로터              | 드론 13(Py 3, DLB 1, ttlab 2, TF 7). 쿼드로터와 쿼드콥터는 나오지 않습니다.                                                                                             |
| thrust                                 | 추력                                                     |                       | 29(TF)                                                                                                                                                                  |
| thread                                 | 스레드                                                   | 쓰레드                | 스레드 83(기사 37, Py 36, ttlab 9, TF 1)                                                                                                                                |
| topic (ROS)                            | 토픽                                                     |                       | 101(기사 58, Py 5, ttlab 19, TF 19)                                                                                                                                     |
| node (ROS)                             | 노드                                                     |                       | 노드 297에는 그래프와 신경망의 노드도 들어 있습니다.                                                                                                                    |
| message (ROS)                          | 메시지                                                   | 메세지                | 메시지 263(기사 95, Py 120, DLB 34, ttlab 10, TF 4), 메세지 1(CV)                                                                                                       |
| package (ROS)                          | 패키지                                                   |                       | 378(기사 35, Py 325, DLB 8, ttlab 9, TF 1). Python의 패키지도 들어 있습니다.                                                                                            |
| namespace                              | 네임스페이스                                             |                       | 네임스페이스 7(Py 5, ttlab 2), namespace 2(Py)                                                                                                                          |
| remapping (ROS)                        | 이름 바꾸기(remapping)                                   | 재매핑                | remapping 2(TF), 재매핑 1(TF). 뜻을 풀어 쓰고 영어를 함께 적습니다.                                                                                                     |
| absolute, relative, private name (ROS) | 절대 이름, 상대 이름, 비공개 이름                        |                       | 0. 파일의 절대 경로 3(Py)과 상대 경로 2(Py)를 따라 쓰고 영어를 함께 적습니다.                                                                                           |
| slash (/)                              | 슬래시                                                   | 빗금                  | 슬래시 3(Py), 빗금 1(기사)                                                                                                                                              |
| multicast, unicast                     | 한 번에 모두에게 보내기(multicast), 따로 보내기(unicast) | 멀티캐스트            | 멀티캐스트 3(기사 2, ttlab 1), 유니캐스트 0. 뜻을 풀어 쓰고 영어를 함께 적습니다.                                                                                       |
| landmark                               | 랜드마크                                                 | landmark              | 랜드마크 35(기사 15, ttlab 3, TF 17), landmark 133(JJ 132, TF 1). 얼굴의 특징점을 뜻하는 4회(DLB)는 뺐습니다.                                                           |
| heading (of a robot)                   | 진행 방향                                                | 방위, 헤딩            | 진행 방향 6(기사 3, JJ 3), 방위 6(TF), 헤딩 1(JJ). 규칙 3을 적용했습니다. JJ는 진행방향으로 붙여 씁니다. 문서의 제목을 뜻하는 헤딩 2회(Py)와 뜻이 다른 방위는 뺐습니다. |
| noise (sensor, process)                | 잡음                                                     | 노이즈                | 잡음 90(기사 33, Py 1, DLB 3, ttlab 14, TF 39), 같은 뜻의 노이즈 37(DLB 4, ttlab 14, JJ 8, TF 11). 규칙 4에 따라 그림과 생성 모델의 noise는 딥러닝 표에 적습니다.       |
| initial guess                          | 초기값                                                   | 초기 추정             | 초기값 37(기사 2, ttlab 7, pasus 2, TF 26. 초깃값 1 포함), 초기 추정 5(Py 1, ttlab 1, TF 3). 미분방정식이 출발하는 값도 함께 센 횟수입니다.                             |
| kinetic energy                         | 운동에너지                                               |                       | TF 5                                                                                                                                                                    |
| potential energy                       | 위치에너지                                               | 위치 에너지           | 위치에너지 2, 위치 에너지 1(모두 TF)                                                                                                                                    |
| momentum                               | 운동량                                                   | 모멘텀                | 운동량 2(기사 1, TF 1). 모멘텀 7회(CV 4, Py 2, DLB 1)는 모두 학습 알고리즘이나 금융의 용어입니다.                                                                       |
| angular momentum                       | 각운동량                                                 |                       | TF 1                                                                                                                                                                    |
| equation of motion                     | 운동방정식                                               | 운동 방정식           | 운동방정식 13(ttlab 1, TF 12), 운동 방정식 2(pasus 1, TF 1)                                                                                                             |
| mass matrix                            | 관성행렬                                                 |                       | 8(ttlab 2, TF 6). 질량 행렬은 아홉 자료에 없습니다.                                                                                                                     |
| moment of inertia                      | 관성모멘트                                               | 관성 모멘트           | 관성모멘트 3(TF), 관성 모멘트 1(Py)                                                                                                                                     |
| center of mass                         | 무게중심                                                 | 질량중심              | 무게중심 27(ttlab 22, TF 5), 질량중심 5(Py 1, TF 4). 여러 번 잰 위치의 평균점을 뜻하는 9회(기사)는 뺐습니다.                                                            |
| Lagrangian                             | Lagrangian                                               | 라그랑지안            | Lagrangian 8, 라그랑지안 3(모두 TF)                                                                                                                                     |
| Euler-Lagrange equation                | 오일러-라그랑주 방정식                                   |                       | TF 3                                                                                                                                                                    |
| Newton-Euler method                    | 뉴턴-오일러 방법                                         |                       | 뉴턴-오일러 18(TF)                                                                                                                                                      |
| generalized force                      | 일반화 힘                                                |                       | TF 2                                                                                                                                                                    |
| Coriolis term                          | 코리올리 항                                              |                       | 코리올리 6(기사 1, ttlab 1, TF 4)                                                                                                                                       |
| manipulation                           | 조작                                                     | 매니퓰레이션          | 조작 327(일반적인 뜻 포함), 매니퓰레이션 26(ttlab 15, TF 11)                                                                                                            |
| quasistatic                            | 준정적                                                   |                       | TF 6                                                                                                                                                                    |
| physics engine                         | 물리 엔진                                                | 물리엔진              | 물리 엔진 20(Py 16, ttlab 4), 물리엔진 11(ttlab 10, TF 1)                                                                                                               |
| time step                              | 시간 간격                                                | 타임 스텝             | 시간 간격 10(Py 2, TF 8), 타임 스텝 10(CV 7, DLB 1, ttlab 1, TF 1). 횟수가 같아서 로봇 자료인 TF가 더 자주 쓰는 표기를 골랐습니다.                                      |
| trajectory optimization                | 궤적 최적화                                              |                       | 6(기사 1, ttlab 5)                                                                                                                                                      |
| planner                                | 플래너                                                   | 계획기                | 플래너 14(기사 7, ttlab 6, TF 1), 계획기 12(기사 4, TF 8)                                                                                                               |
| smoothness (of a motion)               | 부드러움                                                 | 매끄러움              | 부드러움 10(기사 1, ttlab 8, TF 1), 매끄러움 2(ttlab)                                                                                                                   |
| collision checking                     | 충돌 검사                                                | 충돌 감지             | 충돌 검사 10(기사 5, ttlab 3, TF 2), 충돌 감지 7(기사 2, Py 3, ttlab 1, TF 1)                                                                                           |
| potential field                        | 포텐셜 필드                                              |                       | 기사 12. 퍼텐셜은 아홉 자료에 없습니다.                                                                                                                                 |
| local minimum                          | 국소 최소점                                              | 지역 최소             | 국소 최소점 3(기사), 지역 최소 2(TF), 로컬 최소값 2(DLB), 극소값 2(JJ). 자료마다 표기가 달라서 가장 잦은 표기를 골랐습니다.                                             |
| drone                                  | 드론                                                     | UAV                   | 드론 13(Py 3, DLB 1, ttlab 2, TF 7), UAV 4(TF)                                                                                                                          |
| triangulation                          | 삼각측량                                                 |                       | 5(기사 3, TF 2)                                                                                                                                                         |
| baseline (between two viewpoints)      | 기준선                                                   | 베이스라인            | 기준선 2(ttlab), 이 뜻의 베이스라인 2(TF). 비교의 기준으로 삼는 모델이나 상태를 뜻하는 베이스라인(11)과 나눠 적습니다(규칙 4).                                          |
| line of sight                          | 시야선                                                   |                       | 시야선 2, line of sight 1(모두 TF). 두 점 사이를 가리는 것이 없는지 볼 때 씁니다. 시선 11회(기사 3, Py 1, ttlab 6, TF 1)는 바라보는 방향이나 눈길을 뜻합니다.           |
| time of flight                         | 왕복 시간                                                | 비행 시간, ToF        | 왕복 시간 6(기사 3, ttlab 3), ToF 5(기사 2, ttlab 3. 코드 안의 1회는 뺐습니다), 비행 시간 8(기사). 규칙 3에 따라 한 자료만 쓰는 비행 시간은 고르지 않았습니다.          |
| gyroscope (sensor)                     | 자이로                                                   | 자이로스코프          | 자이로 23(기사 11, TF 12), 자이로스코프 3(기사 1, ttlab 1, TF 1). 회전체의 자이로 모멘트를 뜻하는 4회(TF)는 뺐습니다.                                                   |
| bias (of a sensor)                     | 바이어스                                                 |                       | 8(기사 3, CV 1, TF 4). TF는 자이로 바이어스라고 씁니다.                                                                                                                 |
| drift                                  | 드리프트                                                 |                       | 29(기사 6, ttlab 5, TF 18)                                                                                                                                              |
| four-bar linkage                       | 4절 링크                                                 |                       | 2(기사)                                                                                                                                                                 |
| quaternion                             | 쿼터니언                                                 | 사원수                | 쿼터니언 18(기사 1, ttlab 12, TF 5), 사원수 2(ttlab)                                                                                                                    |
| accelerometer                          | 가속도계                                                 | 가속도 센서           | 가속도계 19(기사 4, ttlab 1, TF 14), 가속도 센서 1(기사)                                                                                                                |
| ultrasonic sensor                      | 초음파 센서                                              |                       | 11(기사 9, Py 1, DLB 1)                                                                                                                                                 |
| speed of sound                         | 음속                                                     |                       | 기사 10                                                                                                                                                                 |
| pan, tilt                              | 팬, 틸트                                                 |                       | ttlab 1(팬틸트)                                                                                                                                                         |
| steering                               | 조향                                                     |                       | 17(기사 6, Py 1, ttlab 1, TF 9). 조향각의 6회도 들어 있습니다.                                                                                                          |
| steering angle                         | 조향각                                                   |                       | 6(기사 4, TF 2)                                                                                                                                                         |
| bicycle model                          | 자전거 모델                                              |                       | TF 1                                                                                                                                                                    |
| pure pursuit                           | Pure Pursuit                                             |                       | 28(기사 14, ttlab 2, TF 12). 세 자료가 모두 이 꼴로 쓰므로 대소문자도 따릅니다.                                                                                         |
| look-ahead distance                    | 전방주시거리                                             | 전방 주시 거리        | 전방주시거리 4, 전방주시 3(모두 TF), 전방 주시 거리 3(기사). 규칙 1을 적용했습니다.                                                                                     |
| lane line                              | 차선                                                     |                       | 2(Py 1, ttlab 1). 차가 달리는 띠는 차로라고 씁니다. 이 뜻의 차로는 아홉 자료에 없습니다.                                                                                |

## 제어

| 영어                       | 이 저장소의 표기     | 다른 표기           | 근거(횟수)                                                                                                                                                      |
| -------------------------- | -------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| inverted pendulum          | 도립진자             |                     | ttlab에서 도립진자 2, inverted pendulum 1, Inverted Pendulum 1                                                                                                  |
| state feedback             | 상태 피드백          |                     | 3(ttlab 1, TF 2)                                                                                                                                                |
| closed loop                | 폐루프               |                     | 36(기사 6, ttlab 5, TF 25). TF의 닫힌 고리 2건은 SLAM에 쓰였습니다.                                                                                             |
| linearization              | 선형화               | 선형 근사           | 선형화 57(기사 1, ttlab 5, JJ 33, TF 18), 선형 근사 2(JJ 1, TF 1), linearization 1(JJ)                                                                          |
| eigenvalue                 | 고유값               | 고윳값              | 고유값 34(TF), 고윳값 1(ttlab)                                                                                                                                  |
| eigenvector                | 고유벡터             |                     | 22(ttlab 1, TF 21)                                                                                                                                              |
| costate                    | 코스테이트           |                     | pasus에서 코스테이트 3, costate 1                                                                                                                               |
| Riccati equation           | Riccati 방정식       |                     | 0. 기존 수업처럼 이름은 원어로 씁니다.                                                                                                                          |
| Lyapunov equation          | Lyapunov 방정식      |                     | 0. 이름은 원어로 씁니다.                                                                                                                                        |
| Hamiltonian                | Hamiltonian          |                     | 0. 원어로 씁니다.                                                                                                                                               |
| Kalman gain                | Kalman gain          | 칼만 이득           | 칼만 이득 18(기사 7, ttlab 2, TF 9), Kalman gain 15(JJ), Kalman Gain 1(ttlab)                                                                                   |
| separation principle       | separation principle |                     | 제어 용례 0. 표현 학습의 1건은 low-density separation principle입니다.                                                                                          |
| linear quadratic Gaussian  | LQG                  |                     | 0. 원어와 약어를 함께 씁니다.                                                                                                                                   |
| robust control             | 강인 제어            | 강건제어            | 강인 제어 3(TF), 강건제어 2(ttlab)                                                                                                                              |
| rollout                    | 롤아웃               |                     | 롤아웃 14(ttlab 12, DLB 2). DLB의 2회는 제품을 배포한다는 뜻입니다.                                                                                             |
| control period             | 제어 주기            |                     | 44(기사 22, ttlab 15, TF 7)                                                                                                                                     |
| latency                    | 지연                 | 지연 시간, 레이턴시 | 지연 211(기사 88, Py 24, ttlab 58, TF 41), 지연 시간 15(기사 6, Py 7, DLB 1, ttlab 1), 레이턴시 1(ttlab)                                                        |
| hard constraint            | 하드 제약            |                     | 하드 제약 1(TF), hard constraint 1(DLB)                                                                                                                         |
| soft constraint            | 소프트 제약          |                     | 3(TF)                                                                                                                                                           |
| episode                    | 에피소드             |                     | 13(기사 2, ttlab 11)                                                                                                                                            |
| reward                     | 보상                 |                     | 147(기사 26, DLB 12, ttlab 102, TF 7). 모자란 만큼 채운다는 뜻의 보상(compensation)도 섞여 있습니다.                                                            |
| vibration, oscillation     | 진동                 |                     | 67(기사 12, Py 4, ttlab 9, TF 42). 진동수 안의 9회는 뺐습니다.                                                                                                  |
| damping                    | 감쇠                 |                     | 63(기사 10, ttlab 7, TF 46). 감쇠 최소자승의 17회와 신호가 줄어든다는 뜻의 9회는 뺐습니다.                                                                      |
| damping ratio              | 감쇠비               |                     | 28(기사 5, ttlab 3, TF 20)                                                                                                                                      |
| underdamped                | 부족감쇠             | 과소감쇠            | 부족감쇠 4(기사 1, TF 3), 과소감쇠 1(ttlab)                                                                                                                     |
| critically damped          | 임계감쇠             |                     | 6(ttlab 1, TF 5)                                                                                                                                                |
| overdamped                 | 과감쇠               |                     | 5(ttlab 1, TF 4). 띄어 쓴 1회를 포함했습니다.                                                                                                                   |
| time constant              | 시정수               |                     | 33(기사 23, TF 10)                                                                                                                                              |
| frequency                  | 주파수               | 진동수              | 주파수 145(기사 37, Py 10, DLB 1, ttlab 31, TF 66). 진동수 9회는 고유진동수 8과 감쇠 진동수 1뿐입니다.                                                          |
| equilibrium point          | 평형점               |                     | TF 11                                                                                                                                                           |
| feasible                   | 실행 가능            | 실현 가능           | 실행 가능 8(TF), 실현 가능 3(기사 1, DLB 1, TF 1). 프로그램을 실행한다는 뜻의 9회(Py)는 뺐습니다. 이 저장소는 최적화 문제의 조건을 모두 지킨다는 뜻으로 씁니다. |
| objective function         | 목적함수             | 목적 함수           | 목적함수 14(CV 1, pasus 10, TF 3), 목적 함수 8(Py 3, DLB 5)                                                                                                     |
| Lagrange multiplier        | 라그랑주 곱수        | 라그랑지 곱수       | 라그랑지 곱수 8(pasus). 이름은 TF의 오일러-라그랑주 방정식과 같은 표기로 씁니다. 라그랑주 승수는 아홉 자료에 없습니다.                                          |
| overshoot                  | 오버슈트             |                     | 51(기사 23, ttlab 14, TF 14)                                                                                                                                    |
| settling time              | 정착시간             | 정착 시간           | 정착시간 16(기사 12, TF 4), 정착 시간 1(TF)                                                                                                                     |
| natural frequency          | 고유진동수           | 고유 진동수         | 고유진동수 5(ttlab 1, TF 4), 고유 진동수 3(기사), 고유각주파수 3(TF), 고유 주파수 1(Py)                                                                         |
| vibration mode             | 진동 모드            |                     | TF 3                                                                                                                                                            |
| phase (of an oscillation)  | 위상                 |                     | 42(기사 6, ttlab 6, TF 30). topology를 뜻하는 위상과 위상 정렬의 22회는 뺐습니다.                                                                               |
| period (of an oscillation) | 주기                 |                     | 10(기사 6, Py 1, TF 3). 전체 353회의 나머지는 제어 주기처럼 되풀이하는 간격을 뜻합니다.                                                                         |
| sine wave                  | 정현파               | 사인파              | 정현파 6(기사 2, TF 4), 사인파 3(Py 2, ttlab 1)                                                                                                                 |
| low-pass filter            | 저역통과 필터        | 저역 통과 필터      | 저역통과 필터 13(기사 11, Py 1, ttlab 1), 저역 통과 필터 3(DLB 1, TF 2)                                                                                         |

## 딥러닝

| 영어                            | 이 저장소의 표기 | 다른 표기   | 근거(횟수)                                                      |
| ------------------------------- | ---------------- | ----------- | --------------------------------------------------------------- |
| convolution                     | 컨볼루션         | 합성곱      | 컨볼루션 57, 합성곱 6                                           |
| encoder (neural network)        | 인코더           |             | 인코더 290(DLB 263, ttlab 17, CV 9, Py 1)                       |
| representation learning         | 표현 학습        | 표현학습    | 표현 학습 37, 표현학습 3                                        |
| backpropagation                 | 역전파           |             | 22                                                              |
| gradient descent                | 경사하강법       | 경사 하강법 | 경사하강법 6, 경사 하강법 2                                     |
| loss function                   | 손실 함수        | 손실함수    | 손실 함수 78, 손실함수 8                                        |
| overfitting                     | 과적합           | 과대적합    | 과적합 24, 과대적합 3(CV)                                       |
| activation function             | 활성화 함수      | 활성 함수   | 활성화 함수 30, 활성 함수 2                                     |
| object detection                | 객체 검출        | 객체 탐지   | 객체 검출 17, 객체 탐지 11                                      |
| feature map                     | 피처 맵          | 특징 맵     | 피처 맵 3, 특징 맵 1                                            |
| reinforcement learning          | 강화학습         | 강화 학습   | 강화학습 134, 강화 학습 26                                      |
| imitation learning              | 모방학습         | 모방 학습   | 모방학습 42, 모방 학습 3                                        |
| simulation                      | 시뮬레이션       |             | 327                                                             |
| noise (image, generative model) | 노이즈           | 잡음        | 노이즈 96. 전체 133회에서 센서의 잡음을 뜻하는 37회를 뺐습니다. |

## 수학

| 영어                          | 이 저장소의 표기  | 다른 표기   | 근거(횟수)                                                                                                                                                             |
| ----------------------------- | ----------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| identity matrix               | 단위행렬          |             | TF 2                                                                                                                                                                   |
| unit vector                   | 단위 벡터         | 단위벡터    | 단위 벡터 2, 단위벡터 1(모두 기사)                                                                                                                                     |
| component (of a vector)       | 성분              |             | 51(일반적인 뜻 포함)                                                                                                                                                   |
| differential equation         | 미분방정식        | 미분 방정식 | 미분방정식 17, 미분 방정식 6                                                                                                                                           |
| skew-symmetric matrix         | 반대칭 행렬       |             | TF 2. "반대칭" 4회 중 2회는 이항관계의 성질이라서 행렬 뜻만 셌습니다.                                                                                                  |
| cross product                 | 외적              |             | TF 6                                                                                                                                                                   |
| determinant                   | 행렬식            |             | 10(TF 5, ttlab 4, 기사 1)                                                                                                                                              |
| transpose                     | 전치              |             | 15(기사 1, CV 3, Py 1, DLB 4, ttlab 3, TF 3)                                                                                                                           |
| metric (distance function)    | 메트릭            | 거리 함수   | 메트릭 8(기사 1, Py 2, DLB 3, ttlab 2), 거리 함수 10(DLB). 규칙 3을 적용했습니다.                                                                                      |
| triangle inequality           | 삼각 부등식       |             | TF 1                                                                                                                                                                   |
| Euclidean distance            | 유클리드 거리     |             | 6(기사 4, TF 2)                                                                                                                                                        |
| Manhattan distance            | 맨해튼 거리       |             | 맨해튼 거리 1(TF), 맨해튼 4(기사 1, TF 3)                                                                                                                              |
| Chebyshev distance            | 체비쇼프 거리     |             | 기사 1                                                                                                                                                                 |
| octile distance               | 옥타일 거리       |             | 기사 5                                                                                                                                                                 |
| Cartesian product             | 곱집합            |             | TF 2                                                                                                                                                                   |
| sphere (surface)              | 구면              |             | Py 1                                                                                                                                                                   |
| manifold                      | 다양체            | 매니폴드    | 다양체 6(DLB 5, ttlab 1), 매니폴드 2(DLB)                                                                                                                              |
| explicit parametrization      | 명시적 매개변수화 |             | 매개변수화 11(DLB 10, TF 1). "명시적"을 붙인 용례는 없습니다.                                                                                                          |
| cone                          | 원뿔              | 원추        | 원뿔 9(ttlab 1, TF 8). 원추 3회는 모두 "복원추출" 안의 글자입니다.                                                                                                     |
| convex                        | 볼록              |             | 16(ttlab 6, JJ 1, TF 9)                                                                                                                                                |
| linear programming            | 선형 계획법       |             | Py 1                                                                                                                                                                   |
| least squares                 | 최소제곱          | 최소자승    | 최소제곱 34(기사 4, DLB 8, TF 22), 최소자승 23(ttlab 16, JJ 1, TF 6)                                                                                                   |
| residual                      | 잔차              |             | 52(Py 1, CV 4, TF 47). CV의 4회는 신경망의 잔차 연결입니다.                                                                                                            |
| zero of a function            | 영점              |             | 함수의 영점 1(ttlab). 영점 41(보정·투영점 포함), 함수의 근 2(모두 근사치)                                                                                              |
| Bessel function               | 베셀 함수         |             | Py 1                                                                                                                                                                   |
| trigonometric function        | 삼각함수          | 삼각 함수   | 삼각함수 9(Py 2, ttlab 4, TF 3), 삼각 함수 1(Py)                                                                                                                       |
| arctangent, arccosine         | arctan, arccos    |             | arctan 19(기사 5, ttlab 2, JJ 6, TF 6), arccos 5(기사 1, ttlab 2, TF 2). NumPy 함수 arctan2의 9회는 뺐습니다.                                                          |
| atan2                         | atan2             |             | 27(기사 7, ttlab 16, TF 4)                                                                                                                                             |
| radian                        | 라디안            |             | 18(기사 7, Py 2, ttlab 9). 유클라디안 안의 1회(CV)는 뺐습니다.                                                                                                         |
| law of cosines                | 코사인 법칙       |             | 10(기사 3, ttlab 7)                                                                                                                                                    |
| latitude, longitude           | 위도, 경도        |             | 위도 5, 경도 4(모두 Py). 단위도, 환경도, 배경도 안의 3회는 뺐습니다.                                                                                                   |
| Mercator projection           | 메르카토르        |             | Py 2                                                                                                                                                                   |
| rounding error                | 반올림 오차       |             | 2(Py 1, ttlab 1)                                                                                                                                                       |
| partial derivative            | 편미분            |             | 18(기사 1, Py 2, ttlab 10, JJ 5). 편미분 방정식 안의 3회(Py)는 뺐습니다.                                                                                               |
| derivative                    | 도함수, 미분값    |             | 도함수 15(CV 7, TF 8), 미분값 11(CV 4, JJ 7). 확률밀도함수와 우도함수 안의 5회는 뺐습니다. 함수를 가리키면 도함수, 한 점에서 구한 숫자를 가리키면 미분값이라고 씁니다. |
| boundary condition            | 경계 조건         | 경계조건    | 경계 조건 4(Py 2, ttlab 1, TF 1), 경계조건 3(기사 1, pasus 2)                                                                                                          |
| velocity field                | 속도장            |             | ttlab 3                                                                                                                                                                |
| graph theory                  | 그래프 이론       |             | TF 8                                                                                                                                                                   |
| degree (of a node)            | 차수              |             | 11(기사 2, TF 9). 다항식과 모델의 차수도 포함한 횟수입니다.                                                                                                            |
| Eulerian path                 | 오일러 경로       |             | TF 4                                                                                                                                                                   |
| Eulerian circuit              | 오일러 회로       |             | TF 1                                                                                                                                                                   |
| Hamiltonian path              | 해밀턴 경로       |             | TF 3                                                                                                                                                                   |
| floating point                | 부동소수점        | 부동 소수점 | 부동소수점 14(기사 4, Py 3, ttlab 5, TF 2), 부동 소수점 1(Py)                                                                                                          |
| partial differential equation | 편미분 방정식     |             | 3(Py)                                                                                                                                                                  |
| initial condition             | 초기 조건         |             | 6(ttlab 5, TF 1). 시간에 따라 변하는 식의 출발값을 뜻하는 것은 TF의 1회입니다.                                                                                         |
| finite difference             | 유한차분          |             | 1(Py)                                                                                                                                                                  |
| heat equation                 | 열 방정식         |             | 1(DLB)                                                                                                                                                                 |
| numerical stability           | 수치 안정성       |             | TF 3                                                                                                                                                                   |

## 용례가 부족해서 이 저장소가 정한 표기

아홉 자료에 용례가 없거나 너무 적은 용어입니다.
교재의 영어 용어를 괄호 안에 꼭 함께 적습니다.

| 영어                                                  | 이 저장소의 표기                         | 이유                                                                                                                                                                                  |
| ----------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| product of exponentials (PoE) formula                 | 지수 곱 공식                             | 아홉 자료에 용례가 없습니다. 교재 약어 PoE를 함께 씁니다.                                                                                                                             |
| matrix exponential                                    | 행렬 지수                                | 용례가 없습니다. ttlab은 관련 개념인 exponential map을 지수사상이라고 씁니다.                                                                                                         |
| space form (of the PoE formula)                       | 공간 형식                                | 용례가 없습니다.                                                                                                                                                                      |
| pitch (of a screw)                                    | 피치                                     | 피치 4회는 모두 롤, 피치, 요 각도의 피치입니다. 스크류의 피치는 수업에서 뜻을 함께 적습니다.                                                                                          |
| exponential coordinates                               | 지수 좌표                                | 용례가 없습니다.                                                                                                                                                                      |
| Rodrigues' formula                                    | 로드리게스 공식                          | 용례가 없습니다.                                                                                                                                                                      |
| partial sum                                           | 부분합                                   | 용례가 없습니다. DLB의 "부분 합" 1회는 "부분 합성"의 일부입니다.                                                                                                                      |
| screw motion                                          | 스크류 운동                              | 용례가 없습니다. 스크류 축과 같은 표기를 씁니다.                                                                                                                                      |
| matrix logarithm                                      | 행렬 로그                                | 용례가 없습니다. ttlab은 관련 개념인 logarithm map을 로그사상이라고 씁니다.                                                                                                           |
| position vector                                       | 위치 벡터                                | 용례가 없습니다. 위치와 벡터를 그대로 이은 표기입니다.                                                                                                                                |
| kinematic chain                                       | kinematic chain                          | "기구학적 연쇄", "키네마틱 체인" 같은 표기가 아홉 자료에 없어서 영어로 씁니다.                                                                                                        |
| topology (of a space)                                 | 위상                                     | 아홉 자료의 위상 지도 3회와 토폴로지 1회는 지도의 연결 관계를 뜻합니다. 공간의 모양이라는 뜻의 용례가 없어서 수학의 표기를 씁니다.                                                    |
| topologically equivalent                              | 위상이 같다                              | 용례가 없습니다. 교재의 정의(자르거나 붙이지 않고 연속으로 바꿀 수 있음)를 함께 적습니다.                                                                                             |
| torus                                                 | 토러스                                   | 용례가 없습니다.                                                                                                                                                                      |
| connected component                                   | 연결 성분                                | 용례가 없습니다.                                                                                                                                                                      |
| implicit representation                               | 암시적 표현                              | 용례가 없습니다. 명시적 매개변수화와 짝이 되게 씁니다.                                                                                                                                |
| consistent heuristic                                  | 일관적 휴리스틱                          | 이 이름의 용례가 없습니다. 허용적 휴리스틱과 같은 꼴로 씁니다.                                                                                                                        |
| metric space                                          | 거리 공간                                | 용례가 없습니다. 메트릭이 정해진 집합이라는 뜻을 수업에서 함께 적습니다.                                                                                                              |
| distance transform                                    | 거리 변환                                | 용례가 없습니다.                                                                                                                                                                      |
| wavefront                                             | wavefront                                | "웨이브프론트", "파면" 같은 표기가 아홉 자료에 없어서 교재의 이름(wavefront planner)을 영어로 씁니다.                                                                                 |
| friction angle                                        | 마찰각                                   | "마찰각", "friction angle" 모두 아홉 자료에 없습니다. 교재의 friction angle을 함께 적습니다.                                                                                          |
| half-angle (of a cone)                                | 반각                                     | 용례가 없습니다. 원뿔의 축과 옆면이 이루는 각입니다.                                                                                                                                  |
| inscribed / circumscribed pyramid                     | 내접 피라미드, 외접 피라미드             | 피라미드 7회(DLB 3, ttlab 4)는 모두 다른 뜻입니다. 원에 내접하거나 외접하는 다각형으로 만든 원뿔이라는 뜻을 수업에서 함께 적습니다.                                                   |
| center of rotation                                    | 회전 중심                                | 용례가 없습니다. 교재의 CoR을 함께 적습니다.                                                                                                                                          |
| polyhedral convex cone                                | 다면체 볼록 원뿔                         | 다면체 1(TF), 볼록 16, 원뿔 9를 이어 씁니다.                                                                                                                                          |
| wrench cone                                           | 렌치 원뿔                                | 용례가 없습니다. 렌치는 TF에 한 번 나오고, 그 한 번은 "렌치(force+torque) 공간"입니다. 렌치와 원뿔을 이어 씁니다.                                                                     |
| composite wrench cone                                 | 합성 렌치 원뿔                           | 용례가 없습니다.                                                                                                                                                                      |
| wrench space                                          | 렌치 공간                                | "wrench space"와 "렌치 공간" 모두 아홉 자료에 없습니다.                                                                                                                               |
| positive span                                         | positive span                            | "양의 스팬", "positive span" 모두 아홉 자료에 없어서 교재의 이름을 영어로 씁니다.                                                                                                     |
| convex hull                                           | convex hull                              | "볼록 껍질", "convex hull" 모두 없습니다. TF의 수식에 ConvexHull이 한 번 나옵니다.                                                                                                    |
| internal force                                        | internal force                           | 용례가 없어서 영어로 쓰고, 수업 7은 "두 손가락이 서로 누르는 힘"으로 풀어 씁니다.                                                                                                     |
| characteristic length                                 | characteristic length                    | 용례가 없어서 영어로 쓰고, 수업 7은 "물체의 크기를 나타내는 길이"로 풀어 씁니다.                                                                                                      |
| temperature (softmax)                                 | 온도                                     | 온도 50회와 temperature 18회 가운데 소프트맥스나 확률과 함께 쓴 용례가 없습니다. 수업에서 뜻을 함께 적습니다.                                                                         |
| grasp wrench space                                    | grasp wrench space                       | TF에 약어 GWS가 3회 나오고 우리말 이름은 없습니다. CS237B 노트의 이름을 영어로 쓰고, 뜻은 수업 7의 실습 6에 적습니다.                                                                 |
| grasp wrench hull                                     | grasp wrench hull                        | 용례가 없습니다. convex hull처럼 영어로 쓰고, 뜻은 수업 7의 실습 6에 적습니다.                                                                                                        |
| Lagrangian mechanics                                  | 라그랑주 역학                            | 용례가 없습니다. TF는 로봇의 운동방정식을 다루면서 라그랑주 동역학(12)이라고 씁니다.                                                                                                  |
| generalized coordinates, generalized momentum         | 일반화 좌표, 일반화 운동량               | 용례가 없습니다. 일반화 힘과 같은 꼴로 씁니다.                                                                                                                                        |
| centripetal force                                     | 구심력                                   | 용례가 없습니다. "구심" 1회(DLB)는 의구심 안의 글자입니다.                                                                                                                            |
| action (of a path)                                    | 작용                                     | "작용량", "작용 적분" 모두 아홉 자료에 없습니다. 길 하나에 숫자 하나가 정해진다는 뜻을 수업에서 함께 적습니다.                                                                        |
| stationary value                                      | 정류값                                   | 용례가 없습니다. pasus는 stationary condition을 정정조건(1)이라고 씁니다. 접선이 평평한 곳의 값이라는 뜻을 수업에서 함께 적습니다.                                                    |
| Hamiltonian mechanics, Hamilton's equations           | 해밀턴 역학, 해밀턴 방정식               | 용례가 없습니다. TF의 해밀턴 경로와 같은 표기를 씁니다.                                                                                                                               |
| phase space                                           | 위상 공간                                | 용례가 없습니다. 후보로 센 "상공간" 15회는 모두 형상공간 안의 글자입니다.                                                                                                             |
| Legendre transform                                    | 르장드르 변환                            | 용례가 없습니다.                                                                                                                                                                      |
| Liouville's theorem                                   | 리우빌 정리                              | 용례가 없습니다.                                                                                                                                                                      |
| explicit Euler method, semi-implicit Euler method     | 명시적 오일러 방법, 반암시적 오일러 방법 | 용례가 없습니다. TF는 앞의 방법을 오일러 근사(8), 전진 오일러(4)라고 씁니다. 두 방법의 짝이 이름에 드러나도록 MuJoCo 문서의 explicit, semi-implicit을 옮겨 씁니다.                    |
| Runge-Kutta method                                    | 룽게-쿠타 방법                           | 용례가 없습니다. 수업에서는 주로 RK4라고 씁니다.                                                                                                                                      |
| symplectic integrator                                 | symplectic 적분법                        | "심플렉틱", "symplectic" 모두 아홉 자료에 없어서 영어로 씁니다.                                                                                                                       |
| separatrix                                            | separatrix                               | 용례가 없습니다. 서로 다른 운동을 가르는 선이라는 뜻을 수업에서 함께 적습니다.                                                                                                        |
| covariant gradient                                    | 공변 기울기                              | 용례가 없습니다. "공변" 1회(Py)는 공변량 안의 글자입니다.                                                                                                                             |
| streamline, pathline, streakline                      | 유선, 유적선, 유맥선                     | 세 낱말 모두 용례가 없습니다. 세 선의 뜻을 수업에서 비교합니다.                                                                                                                       |
| material derivative                                   | 물질 도함수                              | 용례가 없습니다.                                                                                                                                                                      |
| optical flow                                          | optical flow                             | JJ에 영어로 1회 나옵니다. 우리말 용례가 없어서 영어로 씁니다.                                                                                                                         |
| spanning tree                                         | 신장 트리                                | 용례가 없습니다.                                                                                                                                                                      |
| traveling salesman problem, Chinese postman problem   | 외판원 문제, 중국인 우체부 문제          | 용례가 없습니다.                                                                                                                                                                      |
| dynamic grasp                                         | 동적 파지                                | 용례가 없습니다. 파지와 같은 꼴로 씁니다.                                                                                                                                             |
| collider                                              | 콜라이더                                 | 한국어 용례가 없습니다. Rapier 문서의 collider를 소리 나는 대로 적습니다.                                                                                                             |
| tray                                                  | 쟁반                                     | 용례가 없습니다. "트레이" 112회 가운데 낱말을 확인한 104회는 트레이닝, 트레이딩 같은 다른 낱말입니다.                                                                                 |
| great circle                                          | 대원                                     | 용례가 없습니다.                                                                                                                                                                      |
| rhumb line                                            | 방위각이 일정한 길                       | 용례가 없습니다. 이름 대신 뜻을 풀어 쓰고 영어를 함께 적습니다.                                                                                                                       |
| geodesic                                              | 측지선                                   | 우리말 용례가 없습니다. DLB에 영어로 1회 나옵니다.                                                                                                                                    |
| hyperbolic plane                                      | 쌍곡평면                                 | 용례가 없습니다.                                                                                                                                                                      |
| Poincaré disk, Klein disk                             | 푸앵카레 원판, 클라인 원판               | 용례가 없습니다.                                                                                                                                                                      |
| saddle point                                          | 안장점                                   | 용례가 없습니다.                                                                                                                                                                      |
| law of sines, law of tangents, law of cotangents      | 사인 법칙, 탄젠트 법칙, 코탄젠트 법칙    | 용례가 없습니다. "사인 법칙" 10회는 모두 코사인 법칙 안의 글자입니다. 코사인 법칙과 같은 꼴로 씁니다.                                                                                 |
| trilateration                                         | 삼변측량                                 | 용례가 없습니다. 삼각측량과 같은 꼴로 씁니다.                                                                                                                                         |
| unit circle                                           | 단위원                                   | 용례가 없습니다.                                                                                                                                                                      |
| trigonometric identity                                | 삼각함수 항등식                          | 용례가 없습니다. 삼각함수와 항등식을 이어 씁니다.                                                                                                                                     |
| angle sum identity                                    | 덧셈정리                                 | 용례가 없습니다.                                                                                                                                                                      |
| double-angle formula, half-angle formula              | 배각 공식, 반각 공식                     | 용례가 없습니다. 원뿔의 반각과는 다른 뜻입니다.                                                                                                                                       |
| tangent half-angle substitution                       | 탄젠트 반각 치환                         | 용례가 없습니다. 반각 공식과 같은 표기를 씁니다.                                                                                                                                      |
| small-angle approximation                             | 작은 각 근사                             | 용례가 없습니다.                                                                                                                                                                      |
| ordinary differential equation                        | 상미분방정식                             | 우리말 용례가 없습니다. ttlab(5)과 Py(1)는 ODE라고 씁니다. 미분방정식과 같은 꼴로 씁니다.                                                                                             |
| Laplace's equation, harmonic function                 | 라플라스 방정식, 조화함수                | 용례가 없습니다. 사람 이름은 라플라스 변환(20)과 같은 표기로 씁니다.                                                                                                                  |
| elliptic (partial differential equation)              | 타원형                                   | 이 뜻의 용례가 없습니다.                                                                                                                                                              |
| relaxation (of a grid)                                | 완화법                                   | 이 뜻의 용례가 없습니다. 완화 23회(Py 2, DLB 3, ttlab 7, TF 11)는 문제나 조건을 누그러뜨린다는 뜻입니다. 칸마다 이웃의 평균으로 바꾸는 일을 되풀이한다는 뜻을 수업에서 함께 적습니다. |
| random walk                                           | 랜덤 워크                                | 우리말 용례가 없습니다. DLB에 영어로 1회 나옵니다.                                                                                                                                    |
| navigation function                                   | 내비게이션 함수                          | 용례가 없습니다.                                                                                                                                                                      |
| eikonal equation                                      | 아이코날 방정식                          | 용례가 없습니다.                                                                                                                                                                      |
| single precision, double precision                    | 단정밀도, 배정밀도                       | 우리말 용례가 없습니다. 아홉 자료는 자료형 이름인 float32(22), float64(2), FP32(5)를 씁니다.                                                                                          |
| Noether's theorem                                     | 뇌터 정리                                | 용례가 없습니다.                                                                                                                                                                      |
| bearing (compass direction)                           | 방위각                                   | 북쪽에서 시계 방향으로 잰 각입니다. 방위각은 한 번(TF) 나오고 그때는 yaw를 뜻합니다. 로봇에서 본 방향을 JJ는 bearing(7), TF는 방위(1)라고 씁니다.                                     |
| central angle                                         | 중심각                                   | 용례가 없습니다. 원이나 구의 중심에서 호의 양 끝을 본 각입니다.                                                                                                                       |
| meridian                                              | 자오선                                   | 용례가 없습니다.                                                                                                                                                                      |
| inverse trigonometric function                        | 역삼각함수                               | 용례가 없습니다. 삼각함수와 같은 꼴로 씁니다. 함수의 이름은 arcsin, arccos, arctan으로 적습니다.                                                                                      |
| circular mean                                         | 화살표 평균                              | 용례가 없습니다. 방향마다 길이 1인 화살표를 그려 더한 평균이라는 뜻을 수업에서 함께 적습니다.                                                                                         |
| wave equation                                         | 파동 방정식                              | 용례가 없습니다. 열 방정식과 같은 꼴로 씁니다.                                                                                                                                        |
| diffusion (of heat)                                   | 확산                                     | 이 뜻의 용례가 없습니다. 27회는 모두 생성 모델의 확산이나 널리 퍼진다는 뜻입니다.                                                                                                     |
| thermal diffusivity                                   | 열이 퍼지는 빠르기                       | 용례가 없습니다. 뜻을 풀어 쓰고 영어를 함께 적습니다.                                                                                                                                 |
| insulated end                                         | 막힌 끝                                  | 용례가 없습니다. 열이 빠져나가지 못하는 끝이라는 뜻을 수업에서 함께 적습니다.                                                                                                         |
| tension (in a string)                                 | 당기는 힘                                | 장력도 용례가 없습니다. 뜻을 풀어 쓰고 영어를 함께 적습니다.                                                                                                                          |
| Courant number                                        | 걸음 크기                                | 용례가 없습니다. 파동이 한 걸음에 가는 칸 수라는 뜻을 수업에서 함께 적습니다.                                                                                                         |
| parabolic, hyperbolic (partial differential equation) | 포물형, 쌍곡형                           | 이 뜻의 용례가 없습니다. 타원형과 같은 꼴로 씁니다.                                                                                                                                   |
| haversine                                             | haversine                                | 용례가 없습니다. 영어로 두고 haversine 공식이라고 씁니다.                                                                                                                             |
| spherical triangle                                    | 구면 삼각형                              | 용례가 없습니다. 구면과 삼각형을 이어 씁니다.                                                                                                                                         |
| input shaping                                         | input shaping                            | 용례가 없습니다. 명령을 나누어 떨림을 지우는 방법이라는 뜻을 수업에서 함께 적습니다.                                                                                                  |
| residual vibration                                    | 남은 떨림                                | 용례가 없습니다. ttlab은 잔진동(2)이라고 씁니다.                                                                                                                                      |
| Gibbs phenomenon                                      | Gibbs 현상                               | 용례가 없습니다. 사람 이름은 원어로 씁니다.                                                                                                                                           |
| sine integral                                         | sine integral                            | 용례가 없어서 영어로 씁니다.                                                                                                                                                          |

## 수식 표기

수식은 MathJax로 표시합니다. 로봇 팔의 기호는 Modern Robotics를 따릅니다.

식에서 작은 글자가 어디에 붙었는지 먼저 보세요.

| 표기                      | 읽는 법과 뜻                                                                                                          |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| $x_k$, $x_{k+1}$          | $k$번째 값과 바로 다음 값입니다. 아래첨자가 무엇을 세는지 먼저 확인합니다.                                            |
| $\dot{x}$, $\ddot{x}$     | 시간에 대해 한 번, 두 번 미분합니다. $x$가 위치(m)이면 각각 속도(m/s)와 가속도(m/s²)입니다.                           |
| $\hat{x}$, $x-\hat{x}$    | 추정 문제에서 모자를 쓴 값은 추정값입니다. 실제 값에서 추정값을 빼면 추정 오차입니다.                                 |
| $A^{\mathsf T}$, $A^{-1}$ | 전치는 행과 열을 맞바꿉니다. 역행렬은 앞의 변환을 되돌립니다. 역행렬이 존재하면 $A^{-1}A=I$이고 $I$는 단위행렬입니다. |
| $\sum_{i=1}^{3} a_i$      | 아래의 $i=1$에서 위의 $3$까지 한 칸씩 옮기며 더합니다. 펼쳐 쓰면 $a_1+a_2+a_3$입니다.                                 |
| $\partial f/\partial x$   | 다른 변수를 고정하고 $x$를 조금 바꿀 때 함수 $f$가 얼마나 빠르게 변하는지 나타냅니다.                                 |
| $\lVert v\rVert_2$        | 벡터 $v$의 각 성분을 제곱해 더하고 제곱근을 취한 길이입니다. 아래의 2는 길이를 재는 방식을 나타냅니다.                |

로봇 팔의 좌표축에서는 모자 기호가 길이 1인 벡터를 뜻하기도 합니다.
그림 4.12에서 팔의 밑동에 붙인 좌표계가 $\{0\}$이고 End-effector에 붙인 좌표계가 $\{b\}$입니다.
예를 들어 $\hat{x}_0$은 밑동의 $x$축 방향을 가리키는 단위 벡터입니다.

![연습문제 4.2의 홈 자세. 수평 링크 ℓ₁과 ℓ₂는 y₀ 방향으로 펴져 있고, 끝의 좌표계 {b}는 기준 좌표계 {0}보다 ℓ₀만큼 높습니다. 직동 joint 4의 양의 방향은 위쪽입니다.](../../packages/widgets/src/modern-robotics/figure-4-12.webp "figure:4.12")

| 대상                          | 표시                                      | MathJax 원문                         |
| ----------------------------- | ----------------------------------------- | ------------------------------------ |
| 좌표계                        | $\{0\}$, $\{s\}$, $\{b\}$                 | `\{0\}`                              |
| 좌표축의 단위 벡터            | $\hat{x}_0$                               | `\hat{x}_0`                          |
| 동차변환행렬                  | $T_{04}$                                  | `T_{04}`                             |
| 홈 자세의 End-effector 좌표계 | $M$                                       | `M`                                  |
| 스크류 축                     | $\mathcal{S}_i = (\omega_i, v_i)$         | `\mathcal{S}_i = (\omega_i, v_i)`    |
| 스크류 축의 행렬 표현         | $[\mathcal{S}_i]$                         | `[\mathcal{S}_i]`                    |
| 행렬 지수                     | $e^{[\mathcal{S}_i]\theta_i}$             | `e^{[\mathcal{S}_i]\theta_i}`        |
| 동차변환행렬 전체의 집합      | $SE(3)$                                   | `SE(3)`                              |
| 식 번호                       | 교재 번호 (4.10)                          | `\tag{4.10}`                         |
| 벡터의 반대칭 행렬            | $[\hat{\omega}]$                          | `[\hat{\omega}]`                     |
| 축 둘레의 회전                | $\mathrm{Rot}(\hat{\omega}, \theta)$      | `\mathrm{Rot}(\hat{\omega}, \theta)` |
| 전치                          | $R^{\mathsf T}$                           | `R^{\mathsf T}`                      |
| 회전행렬 전체의 집합          | $SO(3)$                                   | `SO(3)`                              |
| 반대칭 행렬 전체의 집합       | $so(3)$                                   | `so(3)`                              |
| 스크류 축 행렬 전체의 집합    | $se(3)$                                   | `se(3)`                              |
| 지수 좌표                     | $\hat{\omega}\theta$, $\mathcal{S}\theta$ | `\hat{\omega}\theta`                 |
