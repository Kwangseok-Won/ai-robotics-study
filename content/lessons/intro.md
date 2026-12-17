---
title: 학습 안내
slug: /
sidebar_position: 1
description: AI 로보틱스 학습 노트의 구성과 읽는 방법을 안내합니다.
---

# AI 로보틱스 학습 노트

이 사이트는 Modern Robotics와 Deep Learning 교재를 따라가는 학습 노트입니다.
수업마다 교재 원문을 끝까지 읽고 정리합니다.
수식은 MathJax로 표시합니다.

링크나 그림에 마우스를 잠시 올리거나 **Tab** 키로 이동하면 미리보기가 열립니다.
수업 링크에서는 제목과 요약을, 교재 그림에서는 확대된 그림과 설명을 볼 수 있습니다.
외부 링크에는 수업에 기록된 출처 정보와 설명이 있는 경우 해당 내용을 표시합니다.
**Esc** 키를 누르면 미리보기가 닫힙니다. 터치 화면에서는 링크를 한 번 누르면 바로 이동합니다.

## 실습 자료

각 수업에는 직접 움직여 볼 수 있는 실습이 있습니다.
실습 화면의 계산은 교재 라이브러리를 GNU Octave로 실행한 값과 자동 테스트로 비교합니다.
같은 계산을 GNU Octave와 Scilab으로도 실행할 수 있습니다.

수업의 **GNU Octave 코드**와 **Scilab 코드**는 처음에 접혀 있습니다.
파일 이름을 누르면 코드를 펼칠 수 있습니다. 실행 결과는 접어 둔 상태에서도 읽을 수 있습니다.
[CodeMirror](https://codemirror.net/)에서 **편집**을 누르면 예제의 숫자나 식을 바꿔 볼 수 있습니다.
**복사**를 누르면 현재 코드가 복사됩니다. 수정한 코드는 새로고침하면 사라집니다.
직접 실행하려면 코드를 복사해 해당 파일로 저장하고 GNU Octave나 Scilab에서 수업 안내대로 실행하십시오.

## 수업 목록

1. [평면 3R 로봇 팔의 정기구학](/lessons/forward-kinematics-3r)
2. [회전과 강체 운동의 행렬 지수](/lessons/matrix-exponential)
3. [로봇 비전과 카메라 기하](/lessons/robot-vision)
4. [YOLO 객체 검출과 로봇 팔의 역기구학](/lessons/yolo-robot-arm)
5. [형상공간의 위상](/lessons/configuration-space-topology)
6. [격자 탐색의 휴리스틱과 거리](/lessons/grid-search-heuristics)
7. [마찰 원뿔과 force closure](/lessons/friction-cone)

## 보충 수업

- [가상 퍼텐셜 필드로 길 찾기](/lessons/virtual-potential-fields)
- [LQR과 MPC는 언제 같은 입력을 고를까?](/lessons/lqr-mpc)

## 용어

용어는 로봇소프트웨어개발기사 수험서, 로봇공학 블로그, 딥러닝 자료에서 실제로 쓰는 표기를 따릅니다.
영어 용어는 처음 나올 때 괄호 안에 함께 적습니다.
전체 목록과 근거는 [용어집](/lessons/glossary)에 있습니다.

## 참고 자료

수업은 교재를 중심으로 쓰고, 영문 위키백과와 대학 강의 자료로 보충합니다.
자료를 고른 이유와 읽은 판은 [참고 자료 명단](/lessons/sources)에 있습니다.
