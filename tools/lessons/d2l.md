# Dive into Deep Learning 자습서 제작 계획

로봇공학은 [Modern Robotics](https://modernrobotics.northwestern.edu/) 6장 역기구학부터 이어갑니다. 딥러닝은 [Dive into Deep Learning(D2L)](https://d2l.ai/) 영문 2판을 따라 별도 자습서로 만듭니다. 두 과정은 병행합니다. 아래 번호는 2026년 12월 29일에 확인한 온라인 목차 기준입니다.

[현재 수업에서 바로 읽을 수 있는 D2L 연계 실습](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/sources/#dive-into-deep-learning)은 선수 지식과 응용 예제로 활용합니다. 아래 항목은 제작 예정이며 두 사이트에서 검증한 뒤에만 완료 표시와 수업 링크를 추가합니다.

## 첫 단원은 거리 센서 기록으로 시작합니다

[확률 기초의 원자료](../../content/lessons/probability-basics.mdx)를 여러 수업에서 다시 씁니다. 벽까지 거리는 100 cm입니다. 각 행은 같은 시각에 두 센서가 잰 값입니다.

| 측정 순서 | X (cm) | Y (cm) |
| --------: | -----: | -----: |
|         1 |     98 |     98 |
|         2 |    100 |     98 |
|         3 |    100 |    102 |
|         4 |    102 |    102 |

- [ ] **1편. 행과 열을 바꾸면 무엇이 달라질까요?** [1.1절 데이터 조작](https://d2l.ai/chapter_preliminaries/ndarray.html)을 따릅니다. 셀을 누르면 0부터 시작하는 인덱스와 실제 측정 순서를 함께 보여 줍니다. 4×2 텐서에서 센서별 평균은 100, 100 cm이고 회차별 평균은 98, 99, 101, 102 cm입니다. 전치한 뒤 같은 물리량을 구하려면 어느 축을 골라야 하는지 확인합니다.
- [ ] **2편. 측정하지 않은 거리를 0으로 넣어도 될까요?** [1.2절 전처리](https://d2l.ai/chapter_preliminaries/pandas.html)를 따릅니다. 첫 번째 X를 가린 사본에서 0으로 채우면 평균이 75.5 cm로 바뀝니다. 관측한 값 세 개만 쓰면 약 100.67 cm입니다. 원자료를 복원해 차이를 확인합니다. 훈련과 검증을 나눈 경우에는 채울 값을 훈련 자료에서만 구합니다.
- [ ] **3편. 센서 두 개를 한 값으로 합치기.** [1.3절 선형대수](https://d2l.ai/chapter_preliminaries/linear-algebra.html)에서 4×2 측정표와 2×1 가중치 열벡터를 곱합니다. 가중치를 0.75와 0.25로 설정하면 둘째 행은 99.5 cm입니다. [행렬 곱](../../content/lessons/linear-algebra.mdx)에서 계산 순서를 복습합니다.
- [ ] **4편. 오차가 어느 방향으로 줄어들까요?** [1.4절 미적분](https://d2l.ai/chapter_preliminaries/calculus.html)과 [1.5절 자동 미분](https://d2l.ai/chapter_preliminaries/autograd.html)을 잇습니다. 둘째 행에서 X의 가중치를 바꾸고 Y에는 나머지를 줍니다. 예측값과 100 cm의 차이를 제곱한 손실을 손계산, 중앙차분, 자동 미분으로 대조합니다. X의 가중치가 0.75일 때 손실은 0.25 cm², 미분값은 −2 cm²입니다.
- [ ] **5편. 평균이 같은 센서는 똑같이 정확할까요?** [1.6절 확률과 통계](https://d2l.ai/chapter_preliminaries/probability.html)를 따릅니다. 네 행을 같은 확률로 고를 때 X와 Y의 분산은 각각 2 cm²와 4 cm²입니다. 행을 한 번씩 더 뽑으며 표본평균이 어떻게 달라지는지 관찰합니다.

## 이어서 제작할 단원

| D2L 순서                                                                                                                                                       | 실습 과제                                                                                                   | 연결할 기존 수업                                           |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| [2장 선형 회귀](https://d2l.ai/chapter_linear-regression/index.html)                                                                                           | 한쪽 복도에서 맞춘 직선을 반대쪽에서 시험하고 학습률과 손실의 관계를 확인합니다.                            | [복귀 거리](../../content/lessons/ml-basics.mdx)           |
| [3장 선형 분류](https://d2l.ai/chapter_linear-classification/index.html)                                                                                       | 집을 물체 세 개의 점수를 바꿔 정답에 부여한 확률과 교차 엔트로피를 비교합니다.                              | [소프트맥스](../../content/lessons/norm-softmax.mdx)       |
| [4장 다층 퍼셉트론](https://d2l.ai/chapter_multilayer-perceptrons/index.html), [5장 모델 구현](https://d2l.ai/chapter_builders-guide/index.html)               | 두 ReLU로 양쪽 복귀 거리를 학습하고 저장한 가중치를 다시 읽어 예측을 재현합니다.                            | [역전파 실습](../../content/lessons/ml-basics.mdx)         |
| [6장 컨볼루션 신경망](https://d2l.ai/chapter_convolutional-neural-networks/index.html)                                                                         | 필터의 위치와 방향을 바꿔 경계를 찾고 출력 크기를 검산합니다.                                               | [가우시안 필터](../../content/lessons/gaussian-vision.mdx) |
| [7장](https://d2l.ai/chapter_convolutional-modern/index.html)부터 [13장](https://d2l.ai/chapter_computational-performance/index.html)                          | 영상 특징과 시간 순서가 있는 센서 기록을 각각 다룹니다. 같은 입력 길이에서 오차와 계산량을 함께 기록합니다. | [로봇 비전](../../content/lessons/robot-vision.mdx)        |
| [14장 강화학습](https://d2l.ai/chapter_reinforcement-learning/index.html), [15장 심층 강화학습](https://d2l.ai/chapter_deep-reinforcement-learning/index.html) | 복도에서 행동에 따른 보상을 계산하고 정책을 한 번 갱신합니다.                                               | [정책 경사](../../content/lessons/policy-gradient.mdx)     |
| [16장](https://d2l.ai/chapter_generative-adversarial-networks/index.html)부터 [20장 컴퓨터 비전](https://d2l.ai/chapter_computer-vision/index.html)            | 생성 모델과 자연어 처리의 기초를 거쳐 물체 검출 상자의 중심을 로봇 팔의 목표점에 연결합니다.                | [YOLO와 RRRP](../../content/lessons/yolo-robot-arm.mdx)    |

21장 이후의 수학과 도구는 해당 개념을 처음 쓰는 수업에서 연결합니다. 제작 시점에 개정 중인 절은 판본과 예제의 실행 환경을 다시 확인합니다.

## 각 편의 완료 기준

- [ ] D2L 해당 절을 읽고 본문에 필요한 그림과 예제를 출처와 함께 싣습니다. 직접 쓰기 어려운 그림은 센서 기록을 이용해 다시 그립니다. 식 바로 아래에 기호와 단위를 풀이합니다.
- [ ] 조작 전 예측, 값 변경, 관찰, 손계산 검산, 해답을 접어 둔 확인 문제 순으로 구성합니다. [학습 자료 지침](../../AGENTS.md)에 따라 실습과 코드, 기준값 테스트를 만듭니다.
- [ ] 두 사이트의 학습 안내와 검색에 등록합니다. 기존 수업에서 새로 설명한 개념이 등장하는 문단을 찾아 해당 절로 연결합니다.
- [ ] 두 사이트에서 390px 화면과 데스크톱 화면을 점검합니다. 배포한 주소와 검산 결과를 [인계 기록](../../HANDOFF.md)에 남깁니다.
