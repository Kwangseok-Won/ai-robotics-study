---
title: 학습 안내
slug: /
sidebar_position: 1
description: AI 로보틱스 학습 노트의 구성과 읽는 방법을 안내합니다.
---

# AI 로보틱스 학습 노트

로봇공학의 주교재는 [Modern Robotics](https://modernrobotics.northwestern.edu/), 딥러닝의 주교재는 [Dive into Deep Learning(D2L)](https://d2l.ai/)입니다.

[D2L과 연결된 수업](/lessons/sources#dive-into-deep-learning)을 처음 공부한다면 [센서 경보와 확률](/lessons/probability-basics#conditional)부터 시작하세요. 다음에는 [복귀 거리를 예측하는 직선](/lessons/ml-basics#fit-line)을 학습시킨 뒤 [신경망과 예측 오차](/lessons/ml-basics#compare-loss)를 비교합니다.

링크나 그림에 마우스를 잠시 올리거나 **Tab** 키로 이동하면 미리보기가 열립니다.
수업 링크에서는 제목과 요약을, 교재 그림에서는 확대된 그림과 설명을 볼 수 있습니다.
외부 링크에는 수업에 기록된 출처 정보와 설명이 있는 경우 해당 내용을 표시합니다.
**Esc** 키를 누르면 미리보기가 닫힙니다. 터치 화면에서는 링크를 짧게 누르면 바로 이동합니다.
미리 보려면 링크나 링크가 걸린 그림을 약 0.4초간 길게 누르세요. 링크가 없는 그림은 한 번 누릅니다.
**링크 열기**로 이동하거나 **닫기** 또는 카드 바깥을 눌러 미리보기를 닫을 수 있습니다.

## 기초 개념부터 시작하기

왼쪽 수업 목록에서 분야를 펼치면 제목 아래에 핵심 주제가 보입니다. 휴대폰에서는 Docusaurus의 왼쪽 위 메뉴 또는 Next.js의 **수업 목록**을 여세요. 수학부터 차례로 읽거나, 지금 막힌 질문에서 바로 시작할 수 있습니다.

- [수학 기초](/lessons/math-basics)에서 **센서가 본 앞과 왼쪽을 지도에 어떻게 옮길까요?** 두 화살표를 더하고 내적과 행렬 곱으로 같은 답을 확인합니다.
- [삼각함수 입문](/lessons/trigonometry#right-triangle)에서 팔 끝의 좌표를 읽고 사인, 코사인, 탄젠트 법칙으로 삼각형을 풉니다. 같은 길이와 각도에서 답이 두 개 나오는 경우도 확인합니다.
- [동차변환행렬 입문](/lessons/homogeneous-transforms#why-homogeneous)에서 [점과 변위에 각각 1과 0을 붙이는 이유](/lessons/homogeneous-transforms#point-vector)를 확인합니다. [팔, 카메라, TF, 힘의 문제](/lessons/homogeneous-transforms#frame-problems)에서 상황에 맞는 실습을 고를 수 있습니다.
- [Modern Robotics 강의와 실습 순서](/lessons/modern-robotics-course#course-map)를 따라가며 PincherX-100의 네 joint를 조작합니다. 손끝의 위치, 방향과 속도를 구한 뒤 반대로 물체를 향해 얼마나 돌아야 하는지 계산합니다.
- [선형대수학 입문](/lessons/linear-algebra#linear-combination)에서 두 방향으로 얼마씩 움직일지 바꾸고, 세 번째 명령을 추가하면 갈 수 있는 곳이 늘어나는지 확인합니다.
- [선형대수 기초](/lessons/linear-basics#linear-system)에서 **센서가 두 개인데도 왜 위치를 모를까요?** 축을 돌려 두 측정값에서 어느 좌표를 복원할 수 있는지 확인합니다.
- [미적분 기초](/lessons/calculus-basics#derivative)에서 **방향을 바꾸는 순간의 속도는 얼마일까요?** 위치의 변화율을 구하고 속도 그래프에서 변위를 되찾습니다.
- [미분방정식 입문](/lessons/differential-equations#cart)에서 **모터가 계속 미는데 왜 속도가 일정해질까요?** 처음 속도만 바꿔 가며 방향장 위에서 해를 고르고 오일러 방법으로 계산합니다.
- [변수분리와 적분인자](/lessons/first-order-ode#separation)에서 실내 온도가 일정할 때와 계속 오를 때 센서가 읽는 온도를 구합니다.
- [연립 미분방정식](/lessons/ode-systems#system)에서 위치와 속도를 한 쌍으로 기록해 스프링의 움직임을 복원합니다.
- [경계값 문제](/lessons/boundary-values#endpoints)에서 같은 두 높이를 지정해도 해가 하나로 정해지지 않는 이유를 확인합니다.
- [확률 기초](/lessons/probability-basics#conditional)에서 **경보가 울리면 장애물이 있을 확률은 얼마일까요?** 어떤 경우를 분모로 삼을지 세어 봅니다.
- [물리 기초](/lessons/physics-basics)에서 **속력이 두 배면 왜 제동 거리는 네 배가 될까요?** 힘을 고정하고 속도 그래프의 넓이와 운동에너지를 비교합니다.
- [기계 기초](/lessons/machine-basics)에서 **짐을 들어도 제시간에 도착하지 못하는 기어가 있을까요?** 감속비에 따른 토크와 속력을 함께 계산합니다.
- [제어 기초](/lessons/control-basics#feedback)에서 **왜 로봇이 목표를 지나칠까요?** 오차를 명령으로 바꾸는 비율을 바꿔 봅니다.
- [머신러닝과 딥러닝 기초](/lessons/ml-basics)에서 **위치만 보고 복귀 거리를 배울 수 있을까요?** 직선과 신경망의 예측을 훈련에 쓰지 않은 위치에서 비교합니다.

### 좌표를 바꾸고 힘을 계산하는 순서

- **팔을 움직이려면** [DH 표의 네 값](/lessons/denavit-hartenberg#dh-parameters)으로 자세를 정한 뒤 [상대 속도](/lessons/rotating-frames#relative-motion)를 읽고 [어깨와 팔꿈치의 토크](/lessons/newton-euler#inward)를 구합니다.
- **카메라로 본 위치가 어긋나면** [평면의 원근 효과](/lessons/projective-transforms#perspective-lab), [손목의 장착 위치](/lessons/hand-eye-calibration#mount-offset), [TF의 측정 시각](/lessons/tf-frames#tf-time)을 차례로 확인합니다.
- **짐이 움직인 까닭을 찾으려면** [자유물체도](/lessons/engineering-dynamics#free-body)에서 출발해 [렌치의 기준점](/lessons/adjoint#wrench)을 고르고 [미끄럼과 들림 한계](/lessons/engineering-dynamics#truck-lab)를 비교합니다.

## 수식 읽기와 복사

한 줄을 따로 차지하는 수식 바로 아래의 **식 읽기**에서 기호의 역할이나 계산 순서를 확인합니다. 수식을 확대해도 같은 설명이 보입니다. 본문에서 점선이 그어진 기호에 마우스를 올리거나 휴대폰에서 가볍게 누르면 이 수업에서 쓰는 뜻이 나옵니다.

각 수업의 목차에서 **수식과 기호 읽기**를 고르면 대표 식에 수를 넣어 계산하는 과정과 기호표를 볼 수 있습니다.
같은 문자도 수업에 따라 뜻이 달라집니다. 예를 들어 $K$는 [카메라](/lessons/robot-vision#math-guide)에서는 초점거리 등 카메라의 내부 설정을 담은 행렬(intrinsic matrix)을, [칼만 필터](/lessons/kalman-filter#math-guide)에서는 관측을 얼마나 반영할지 정하는 Kalman gain을 나타냅니다.

[수업 1](/lessons/forward-kinematics-3r)의 평면 로봇 팔에는 회전하는 joint가 세 개 있습니다.
그림 4.1에서 링크를 따라가며 각도의 기준을 확인해 보십시오.

![평면 로봇 팔의 세 링크 길이 L₁, L₂, L₃와 세 joint 각도 θ₁, θ₂, θ₃에 따라 End-effector의 위치 (x, y)와 방향 φ가 정해집니다.](../../packages/widgets/src/modern-robotics/figure-4-1.webp "figure:4.1")

첫 번째 각도 $\theta_1$은 베이스 좌표계에서 재고 나머지 두 각도는 바로 앞 링크를 기준으로 잽니다.
[교재 137쪽 식 (4.3)](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=155)처럼 세 각도를 더하면 팔 끝의 방향 $\phi$를 구할 수 있습니다.

$$
\phi = \theta_1+\theta_2+\theta_3 \tag{4.3}
$$

**식 읽기** 앞의 두 joint가 각각 30°씩 반시계로 돌고 마지막 joint가 10° 시계로 돌면 방향각은 30° + 30° − 10° = 50°입니다.

| 기호                         | 이 수업에서의 뜻                                                                 |
| ---------------------------- | -------------------------------------------------------------------------------- |
| $\theta_1,\theta_2,\theta_3$ | 세 joint가 각각 돌아간 각도입니다. 아래 숫자는 밑동부터 센 joint 번호입니다.     |
| $\phi$                       | 베이스의 $+x$축에서 잰 End-effector의 방향각입니다. 반시계 방향을 양수로 셉니다. |
| $^\circ$                     | 각도의 단위인 도입니다. 한 바퀴가 $360^\circ$입니다.                             |

위처럼 한 줄을 따로 차지하는 수식을 눌러 보십시오. 키보드로는 **Tab** 키로 수식에 초점을 맞추고 **Enter** 키를 누릅니다.
**이 수업의 기호**를 펼치면 읽던 위치에서 기호의 뜻을 다시 확인할 수 있습니다.
확대한 식 아래에서 **복사**를 누르면 TeX 원문이 복사됩니다.
원문의 `\theta_1`은 $\theta_1$을, `\tag{4.3}`은 오른쪽 식 번호를 표시합니다.
두 사이트는 [MathJax](https://www.mathjax.org/)로 수식을 미리 그려 둡니다.
다른 기호는 [용어집의 수식 표기](/lessons/glossary#math-notation)에서 확인할 수 있습니다.

### 첫 번째 joint만 돌려 보기

식 (4.3)에서 두 번째와 세 번째 각도를 $75^\circ$와 $-90^\circ$로 고정하면 $\phi = \theta_1 - 15^\circ$입니다.

1. 표 아래의 **표와 그래프로 살펴보기**를 누릅니다.
2. 첫 번째 joint가 $0^\circ$일 때와 $45^\circ$일 때를 차례로 고릅니다. 두 경우에 팔 끝의 방향이 얼마나 달라지는지 확인해 보세요.

| joint 1 (°) | joint 2 (°) | joint 3 (°) | 방향 (°) |
| ----------: | ----------: | ----------: | -------: |
|        −150 |          75 |         −90 |     −165 |
|         −60 |          75 |         −90 |      −75 |
|           0 |          75 |         −90 |      −15 |
|          45 |          75 |         −90 |       30 |
|         135 |          75 |         −90 |      120 |

## 실습 자료

각 수업에는 직접 움직여 볼 수 있는 실습이 있습니다.
실습 화면의 계산은 교재 라이브러리를 GNU Octave로 실행한 값과 자동 테스트로 비교합니다.
같은 계산을 GNU Octave와 Scilab으로도 실행할 수 있습니다.

수업 제목 아래의 **MuJoCo 실습으로 이동**을 누르면 해당 수업의 실습 방법이 보입니다. 모든 수업에 **MuJoCo 불러오기** 버튼이 있습니다. 처음 누르면 WebAssembly 엔진과 실행 파일을 받습니다. 압축 전 약 6.3 MB입니다. 계산은 휴대폰이나 PC의 브라우저에서 진행합니다.

**MuJoCo 불러오기**를 누른 뒤 **표와 그래프로 살펴보기**를 여세요. LQR과 MPC, Riccati 방정식 수업에서는 **표와 그래프로 차이 비교**를 누릅니다.
그래프나 표에서 값을 선택하면 실습이 해당 시각이나 입력값으로 이동합니다. 전체 표에서 첫 열을 검색해도 그래프에는 모든 값이 남습니다.

- [트럭에 실은 탁자](/lessons/engineering-dynamics#truck-check)에서 **탁자가 넘어지는 과정 보기**를 열고 가속도를 바꿉니다. 탁자가 미끄러질 때와 한쪽 발이 들릴 때를 비교합니다.
- [두 모터의 토크](/lessons/newton-euler#torque-check)에서 실제로 팔을 움직입니다. 토크를 계속 조절하는 팔과 처음 값으로 유지하는 팔의 궤적을 비교합니다.
- [회전하는 레일](/lessons/rotating-frames#rail-sensors)에서 레일을 따라 미는 힘을 껐을 때 슬라이더가 어느 쪽으로 움직이는지 확인합니다.
- [YOLO 수업](/lessons/yolo-robot-arm#mobile-rrrp-arm)에서 apple을 고르고 RRRP 팔의 세 회전 각도와 그리퍼 높이를 바꿔 보세요.
- [격자 탐색 수업](/lessons/grid-search-heuristics)에서는 양 끝이 안전해도 중간에 팔이 장애물에 닿는 경로를 확인할 수 있습니다.
- [칼만 필터 수업](/lessons/kalman-filter)에서는 로봇의 실제 위치와 센서값으로 추정한 위치를 나란히 확인합니다.

### 작업장과 지구에서 3D로 살펴보기

지구본을 쓰는 두 수업을 제외한 각 수업에서는 **평면도**, **Babylon.js**, **Rapier**로 같은 위치를 볼 수 있습니다. 처음에는 평면도만 엽니다. 오른쪽이 동쪽(E), 화면 위가 북쪽(N)입니다. 3D에서 옆으로 돌리면 높이(U)도 보입니다. 보기를 바꿔도 슬라이더 값은 유지됩니다.

**확대**와 **축소**로 크기를 맞춥니다. **회전 중심 이동**의 화살표로 살펴볼 부분을 화면 가운데에 놓고 그림을 드래그해 그 주위를 돌려 보세요. Rapier에서 **표시점 중심**을 누르면 현재 주황색 점을 중심으로 돌릴 수 있습니다. **시점 복원**을 누르면 수업의 설정값을 유지한 채 처음 시점으로 돌아갑니다.

1. [회전하는 센서](/lessons/vector-fields#spatial)에서 **Rapier**를 선택합니다. `90°`에서 **기준점 찍기**를 누르면 주황색 점을 중심으로 그물 모양의 구가 생깁니다. 반지름은 격자 한 칸인 0.37 m입니다.
2. `180°`로 바꿉니다. 센서가 북쪽 1 m에서 서쪽 1 m로 옮겨 갑니다. 시작점과 끝점의 직선거리는 한 변이 1 m인 정사각형의 대각선 길이인 약 1.4142 m입니다. 구 밖에 있는지 확인하세요. **기준점 지우기**를 누르면 다른 위치에서 시작할 수 있습니다.
3. [3R 팔](/lessons/forward-kinematics-3r#spatial)에서는 둘째 joint를 45°로 맞춥니다. End-effector가 동쪽 1.4595 m, 북쪽 1.3763 m에 있습니다. **Babylon.js**와 **Rapier**에서 같은 점을 찾아보세요.

[React Three Rapier](https://pmndrs.github.io/react-three-rapier/)에서는 수업 식으로 위치가 정해지는 물체를 운동학적 강체(kinematic rigid body)로 표시합니다. Rapier는 그 중심이 구 안에 있는지 검사합니다. 구는 움직임을 막지 않습니다. 다른 보기로 전환하면 기준점은 지워집니다.

**CesiumJS**는 지구 위의 위치를 확인하는 두 수업에서 열 수 있습니다.

- [대원 경로](/lessons/great-circle#spatial)에서 **지구 전체**를 눌러 인천에서 출발한 두 경로가 얼마나 벌어지는지 봅니다.
- [점검 로봇](/lessons/robot-digital-twin#views)에서는 **10초**를 눌러 작업장 기준 좌표(ENU)와 지구 중심 좌표(ECEF)를 비교합니다. **지구 전체**는 가상 작업장의 원점인 동경 127°, 북위 37°를 보여 줍니다.

### Python과 NumPy

휴대폰에서도 **Python 코드**를 펼치고 **실행**을 누르면 바로 계산할 수 있습니다. [구면좌표 수업](/lessons/spherical-coordinates#python)에서 먼저 팔 끝의 속력을 확인하세요. **편집**을 누르고 `phi_deg`를 30에서 90으로 바꾼 뒤 다시 실행하면 속력이 두 배가 됩니다. **원본 복원**으로 처음 값으로 돌아갈 수 있습니다.

72개 수업의 Python 예제는 모두 `import numpy as np`로 [NumPy](https://numfocus.org/project/numpy)를 불러옵니다. `np`는 NumPy를 짧게 부르는 이름입니다. 구면좌표 예제의 `np.deg2rad([theta_deg, phi_deg])`는 두 각도를 도 단위에서 라디안 단위로 한 번에 바꿉니다.

예제를 처음 실행할 때 같은 사이트에서 [Pyodide](https://pyodide.org/en/stable/)와 실행용 모듈 약 13.5 MB, NumPy 약 3 MB를 받습니다. 합계는 압축 전 약 16.5 MB입니다. 계산은 브라우저에서 하며 매번 새로 시작합니다. 값을 코드에 직접 적고 `print()`로 출력하세요. `input()`과 추가 패키지 설치는 지원하지 않습니다. 실행 시간이 10초를 넘거나 출력이 32 KiB를 넘으면 중지합니다. 신뢰하는 코드만 실행하세요.

### GNU Octave와 Scilab

수업의 **GNU Octave 코드**와 **Scilab 코드**는 처음에 접혀 있습니다.
파일 이름을 누르면 코드를 펼칠 수 있습니다. 실행 결과는 접어 둔 상태에서도 읽을 수 있습니다.
[CodeMirror](https://codemirror.net/)에서 **편집**을 누르면 예제의 숫자나 식을 바꿔 볼 수 있습니다.
실행 결과는 읽기 전용입니다. 코드를 바꿔도 원래 실행한 결과가 남습니다.
코드나 결과에서 **복사**를 누르면 해당 내용이 복사됩니다. 수정한 코드는 새로고침하면 사라집니다.

오른쪽 아래의 **크기 조절**을 끌어 너비와 높이를 바꿉니다. 한 번 누르면 높이가 늘어납니다.
키보드에서는 **Tab** 키로 **크기 조절**에 초점을 맞추고 방향키를 누릅니다.
**기본 크기**를 누르거나 **Home** 키를 누르면 처음 크기로 돌아갑니다. 수정한 코드는 그대로 남습니다.
행렬의 오른쪽 열이 보이지 않으면 결과 안에서 가로로 스크롤합니다.

직접 실행하려면 코드를 복사해 해당 파일로 저장하고 GNU Octave나 Scilab에서 수업 안내대로 실행하십시오.

## 수업 목록

1. [평면 3R 로봇 팔의 정기구학](/lessons/forward-kinematics-3r)
2. [회전과 강체 운동의 행렬 지수](/lessons/matrix-exponential)
3. [로봇 비전과 카메라 기하](/lessons/robot-vision)
4. [YOLO 객체 검출과 로봇 팔의 역기구학](/lessons/yolo-robot-arm)
5. [C-Space의 위상](/lessons/configuration-space-topology)
6. [격자 탐색의 휴리스틱과 거리](/lessons/grid-search-heuristics)
7. [마찰 원뿔과 force closure](/lessons/friction-cone)

## 보충 수업

- [손끝에서 읽은 회전축과 지수 곱 공식](/lessons/body-poe)에서 수업 1의 로봇 팔에 수업 2의 행렬 지수를 적용합니다.
- [URDF 입문, 팔꿈치를 돌리면 카메라도 움직일까요?](/lessons/urdf)에서 파일에 적힌 길이와 회전축으로 손끝과 카메라의 좌표를 구합니다.
- [손끝이 움직이는데 공간 트위스트의 선속도는 왜 0일까요?](/lessons/twist-jacobians)에서 펜을 위로 움직이는 두 모터 명령을 구합니다.
- [펜으로 물체를 밀 때 모터가 버텨야 하는 토크](/lessons/arm-statics)에서 같은 힘이 두 축을 서로 반대로 돌리는 이유를 알아봅니다.
- [특이점과 조작성, 펜으로 그릴 수 있는 속도의 타원](/lessons/manipulability)에서 빠르게 그리는 방향과 고르게 그리는 자세를 비교합니다.

- [행렬식과 그레이디언트로 로봇 팔의 움직임 읽기](/lessons/determinant-gradient)
- [노름과 그리스 문자, 소프트맥스와 시그모이드](/lessons/norm-softmax)
- [Riccati 방정식으로 joint의 속도 정하기](/lessons/riccati)
- [브라우저에서 MuJoCo로 3R 로봇 팔 움직이기](/lessons/mujoco-wasm)
- [극좌표로 로봇이 본 랜드마크의 위치 구하기](/lessons/polar-coordinates)
- [원통좌표로 로봇 팔의 위치와 속력 구하기](/lessons/cylindrical-coordinates)
- [디지털 트윈으로 점검 로봇의 위치 읽기](/lessons/robot-digital-twin)
- [Gazebo에서 잰 벽이 RViz에서 어긋나는 이유](/lessons/rviz-gazebo)
- [카트가 보이지 않으면 지나가도 될까요?](/lessons/opennav) · Open Navigation, CloudCompare, CVAT
- [OSQP는 두 번째 명령을 왜 바꿀까요?](/lessons/osqp) · 이차계획법, ADMM, 이동 한도와 끝 조건
- [MuJoCo MPC는 왜 목표에서 더 먼 계획을 고를까요?](/lessons/mujoco-mpc) · Predictive Sampling, 보간, 물체가 밀린 뒤의 재계획
- [자율주행차는 앞바퀴를 얼마나 돌릴까요?](/lessons/autoware) · Autoware, Pure Pursuit, 조향 지연, 마찰
- [라그랑주 역학으로 로봇 팔의 토크 구하기](/lessons/lagrangian-mechanics) · 운동에너지와 위치에너지, 코리올리 항, 작용
- [해밀턴 역학으로 시뮬레이션의 에너지 확인하기](/lessons/hamiltonian-mechanics) · 에너지, 운동량, 오일러 방법, RK4
- [오일러 경로와 해밀턴 경로로 순찰 길 정하기](/lessons/eulerian-path) · 중국인 우체부 문제, 신장 트리, 그레이 코드, 엔코더
- [오일러 관점과 라그랑주 관점으로 흐름 읽기](/lessons/flow-descriptions) · 떠내려가는 로봇, 물질 도함수, 유선과 유맥선, optical flow
- [CHOMP로 장애물에 부딪히는 경로 고치기](/lessons/chomp) · 궤적 최적화, 부호 있는 거리, 국소 최소점, MoveIt 2
- [계획을 많이 비교할수록 막대가 덜 쓰러질까요?](/lessons/mppi-rollout) · MPPI, Gymnasium, 롤아웃, 계산 지연
- [똑같은 로봇을 한 대 더 켜면 왜 둘 다 움직일까요?](/lessons/ros2-names) · ROS 2의 토픽, 네임스페이스, 좌표계와 패키지의 이름
- [로봇은 물건을 쥐지 않고도 옮길 수 있을까요?](/lessons/manipulation) · 동적 파지, 관성력, 선형 계획법, react-three-rapier
- [삼각형으로 로봇 팔의 joint 각도 구하기](/lessons/arm-triangles) · 코사인 법칙, 두 자세, arcsin의 함정, 탄젠트 반각 치환
- [각도 두 개나 거리 세 개로 로봇의 위치 구하기](/lessons/triangulation) · 삼각측량, 삼변측량, 사인 법칙, 기준선, 단정밀도의 반올림 오차
- [센서 값이 1 % 틀리면 각도는 몇 도 틀릴까요?](/lessons/sensor-angles) · 가속도계, arcsin과 atan2, 진행 방향, 각도의 평균
- [작은 걸음으로 돌린 벡터는 왜 점점 길어질까요?](/lessons/small-rotations) · 작은 각 근사, 덧셈정리, 반각 공식, 자이로, 오도메트리
- [드론은 서울에서 부산까지 어느 방향으로 출발해야 할까요?](/lessons/great-circle) · 대원, 방위각, 구면 코사인 법칙, haversine 공식, 두 회전의 합성
- [팔이 멈춘 뒤에도 왜 끝이 떨릴까요?](/lessons/vibration) · 감쇠비, 고유진동수, input shaping, 진동 모드, 행렬의 코사인
- [국소 최소점이 없는 지도로 길 찾기](/lessons/harmonic-potential) · 조화함수, 라플라스 방정식, 편미분 방정식, 거리 지도
- [열은 왜 번지고 파동은 왜 모양을 지킬까요?](/lessons/heat-and-waves) · 열 방정식, 파동 방정식, 확산, 수치 안정성, 초음파 센서
- [로봇의 눈에는 왜 지평선이 휘어 보일까요?](/lessons/fisheye-lens) · 어안렌즈, 화각, 화성 탐사 로봇의 사진, 손에 단 카메라
- [최고 점수를 받은 보트는 왜 결승선에 가지 않았을까요?](/lessons/reward-design) · 강화학습의 보상, 보상 해킹, 포텐셜로 만든 도움 점수, 사진에 속은 로봇 손
- [팔을 펴면 왜 손끝을 오른쪽으로 움직일 수 없을까요?](/lessons/jacobian-lab) · 자코비안, 역함수 정리, Gimbal lock, 역동역학
- [줄무늬를 줄이면 왜 회색이 될까요?](/lessons/gaussian-vision) · 정규 분포, 가우시안 블러, 편미분, 헤시안
- [네 로봇이 돌면서 서로 멀어질 수 있을까요?](/lessons/vector-fields) · 발산, 회전, 벡터 공간, 공분산, 텐서
- [로봇이 어느 쪽으로 가면 가장 빨리 더워질까요?](/lessons/directional-derivative) · 변위와 단위벡터, 방향 미분, 거리와 시간에 따른 온도 변화율
- [0점을 받은 로봇도 더 좋은 길을 배울까요?](/lessons/policy-gradient) · 모델 프리 강화학습, 시간차 학습, 정책 경사와 PPO, D3.js 그래프
- [구면좌표로 로봇 팔의 방향과 속력 구하기](/lessons/spherical-coordinates)
- [마할라노비스 거리로 로봇의 관측 확인하기](/lessons/mahalanobis)
- [비유클리드 기하와 로봇의 최단 경로](/lessons/non-euclidean)
- [SLAM으로 로봇 위치와 지도 함께 추정하기](/lessons/slam)
- [ORB-SLAM으로 돌아온 복도를 어떻게 알아볼까요?](/lessons/orb-slam) · 특징점 대응, 시차와 깊이, 재투영, 루프 보정, Nav2 좌표 변환
- [칼만 필터로 로봇 위치 보정하기](/lessons/kalman-filter)
- [파티클 필터로 로봇 위치 추정하기](/lessons/particle-filter)
- [가상 포텐셜 필드로 길 찾기](/lessons/virtual-potential-fields)
- [LQR과 MPC는 언제 같은 입력을 고를까?](/lessons/lqr-mpc)

## GeoLite로 IP 주소 조회하기

원격 로봇이 접속한 네트워크를 IP 주소로 조회하면 어느 정도까지 위치를 알 수 있을까요? GeoLite는 IP 주소 대역과 연결된 국가나 도시를 추정합니다. VPN을 거치면 VPN 서버의 위치가 나올 수 있습니다. 로봇의 실제 위치와 자세는 [SLAM 수업](/lessons/slam)에서 센서 관측으로 추정합니다.

1. 기본값 `81.2.69.160`으로 **조회**를 누르세요. 연습용 Country 파일에서는 추정 국가가 영국(GB), 인터넷 사업자 등록국은 미국(US)입니다. 같은 IP 주소에서도 두 나라가 다를 수 있습니다.
2. **예시 · City**로 바꾸고 다시 조회하세요. London과 정확도 반경 100 km가 나옵니다. 반경은 추정 범위를 나타냅니다. IP 정보로 개인이나 집 주소를 찾을 수 없습니다.
3. **예시 · ASN**을 고르고 `89.160.20.128`을 입력하세요. 자율 시스템 번호(ASN) AS29518과 네트워크 운영 조직이 나옵니다.

<GeoLiteLookup />

**내 파일**에서는 [WP Statistics의 Country](https://github.com/wp-statistics/GeoLite2-Country) 형식인 `.mmdb.gz`와 [P3TERX의 Country, City, ASN](https://github.com/P3TERX/GeoLite.mmdb) 형식인 `.mmdb`를 읽습니다. [MaxMind의 GeoLite 안내](https://dev.maxmind.com/geoip/geolite2-free-geolocation-data/)에서 이용 조건을 확인하고 사용 권한이 있는 최신 파일을 선택하세요. `.tar.gz`를 받았다면 먼저 압축을 풀고 그 안의 `.mmdb`를 고르세요.

조회는 브라우저에서 끝납니다. 이 도구는 방문자의 IP를 자동으로 조회하지 않으며 입력한 주소와 선택한 파일을 서버에 보내지 않습니다. **초기화**를 누르면 입력값과 파일 선택이 지워지고 연습용 기본값으로 돌아갑니다.

## 용어

용어는 로봇소프트웨어개발기사 수험서, 로봇공학 블로그, 딥러닝 자료에서 실제로 쓰는 표기를 따릅니다.
영어 용어는 처음 나올 때 괄호 안에 함께 적습니다.
전체 목록과 근거는 [용어집](/lessons/glossary)에 있습니다.

## 참고 자료

Goodfellow, Bengio, Courville의 [《Deep Learning》](https://www.deeplearningbook.org/) 웹판과 2017년 PDF 인쇄본은 보충 자료입니다. 이 책에서 가져온 식과 그림에는 해당 판의 번호를 표시합니다. 영문 위키백과와 대학 강의 자료도 함께 참고합니다.
자료를 고른 이유와 읽은 판은 [참고 자료 명단](/lessons/sources)에 있습니다.
