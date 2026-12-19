---
title: 학습 안내
slug: /
sidebar_position: 1
description: AI 로보틱스 학습 노트의 구성과 읽는 방법을 안내합니다.
---

# AI 로보틱스 학습 노트

이 사이트는 Modern Robotics와 Deep Learning 교재를 따라가는 학습 노트입니다.
수업마다 교재 원문을 끝까지 읽고 정리합니다.

링크나 그림에 마우스를 잠시 올리거나 **Tab** 키로 이동하면 미리보기가 열립니다.
수업 링크에서는 제목과 요약을, 교재 그림에서는 확대된 그림과 설명을 볼 수 있습니다.
외부 링크에는 수업에 기록된 출처 정보와 설명이 있는 경우 해당 내용을 표시합니다.
**Esc** 키를 누르면 미리보기가 닫힙니다. 터치 화면에서는 링크를 짧게 누르면 바로 이동합니다.
미리 보려면 링크나 링크가 걸린 그림을 약 0.4초간 길게 누르세요. 링크가 없는 그림은 한 번 누릅니다.
**링크 열기**로 이동하거나 **닫기** 또는 카드 바깥을 눌러 미리보기를 닫을 수 있습니다.

## 수식 읽기와 복사

각 수업의 목차에서 **수식과 기호 읽기**를 고르면 대표 식에 수를 넣어 계산하는 과정과 기호표를 볼 수 있습니다.
같은 문자도 수업에 따라 뜻이 달라집니다. 예를 들어 $K$는 [카메라](/lessons/robot-vision#math-guide)에서는 초점 거리 등 카메라의 내부 설정을 담은 행렬(intrinsic matrix)을, [칼만 필터](/lessons/kalman-filter#math-guide)에서는 관측을 얼마나 반영할지 정하는 Kalman gain을 나타냅니다.

[수업 1](/lessons/forward-kinematics-3r)의 평면 로봇 팔에는 회전하는 joint가 세 개 있습니다.
그림 4.1에서 링크를 따라가며 각도의 기준을 확인해 보십시오.

![평면 로봇 팔의 세 링크 길이 L₁, L₂, L₃와 세 joint 각도 θ₁, θ₂, θ₃에 따라 End-effector의 위치 (x, y)와 방향 φ가 정해집니다.](../../packages/widgets/src/modern-robotics/figure-4-1.webp "figure:4.1")

첫 번째 각도 $\theta_1$은 베이스 좌표계에서 재고 나머지 두 각도는 바로 앞 링크를 기준으로 잽니다.
[교재 137쪽 식 (4.3)](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=155)처럼 세 각도를 더하면 팔 끝의 방향 $\phi$를 구할 수 있습니다.

$$
\phi = \theta_1+\theta_2+\theta_3 \tag{4.3}
$$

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

모든 수업에 **MuJoCo 불러오기** 버튼이 있습니다. 처음 누르면 WebAssembly 엔진과 실행 파일을 받습니다. 압축 전 약 6.3 MB입니다. 계산은 휴대폰이나 PC의 브라우저에서 진행합니다.

**MuJoCo 불러오기**를 누른 뒤 **표와 그래프로 살펴보기**를 여세요. LQR과 MPC, Riccati 방정식 수업에서는 **표와 그래프로 차이 비교**를 누릅니다.
그래프나 표에서 값을 선택하면 실습이 해당 시각이나 입력값으로 이동합니다. 전체 표에서 첫 열을 검색해도 그래프에는 모든 값이 남습니다.

- [YOLO 수업](/lessons/yolo-robot-arm#mobile-rrrp-arm)에서 apple을 고르고 RRRP 팔의 세 회전 각도와 그리퍼 높이를 바꿔 보세요.
- [격자 탐색 수업](/lessons/grid-search-heuristics)에서는 양 끝이 안전해도 중간에 팔이 장애물에 닿는 경로를 확인할 수 있습니다.
- [칼만 필터 수업](/lessons/kalman-filter)에서는 로봇의 실제 위치와 센서값으로 추정한 위치를 나란히 확인합니다.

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

- [행렬식과 그레이디언트로 로봇 팔의 움직임 읽기](/lessons/determinant-gradient)
- [노름과 그리스 문자, 소프트맥스와 시그모이드](/lessons/norm-softmax)
- [Riccati 방정식으로 joint의 속도 정하기](/lessons/riccati)
- [브라우저에서 MuJoCo로 3R 로봇 팔 움직이기](/lessons/mujoco-wasm)
- [극좌표로 로봇이 본 표지의 위치 구하기](/lessons/polar-coordinates)
- [원통좌표로 로봇 팔의 위치와 속력 구하기](/lessons/cylindrical-coordinates)
- [구면좌표로 로봇 팔의 방향과 속력 구하기](/lessons/spherical-coordinates)
- [마할라노비스 거리로 로봇의 관측 확인하기](/lessons/mahalanobis)
- [비유클리드 기하와 로봇의 최단 경로](/lessons/non-euclidean)
- [SLAM으로 로봇 위치와 지도 함께 추정하기](/lessons/slam)
- [칼만 필터로 로봇 위치 보정하기](/lessons/kalman-filter)
- [파티클 필터로 로봇 위치 추정하기](/lessons/particle-filter)
- [가상 퍼텐셜 필드로 길 찾기](/lessons/virtual-potential-fields)
- [LQR과 MPC는 언제 같은 입력을 고를까?](/lessons/lqr-mpc)

## 용어

용어는 로봇소프트웨어개발기사 수험서, 로봇공학 블로그, 딥러닝 자료에서 실제로 쓰는 표기를 따릅니다.
영어 용어는 처음 나올 때 괄호 안에 함께 적습니다.
전체 목록과 근거는 [용어집](/lessons/glossary)에 있습니다.

## 참고 자료

수업은 교재를 중심으로 쓰고, 영문 위키백과와 대학 강의 자료로 보충합니다.
자료를 고른 이유와 읽은 판은 [참고 자료 명단](/lessons/sources)에 있습니다.
