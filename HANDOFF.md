# HANDOFF

마지막 갱신: 2026-12-29 KST. 작업자: Codex 클라우드 세션.

## 다음 자습서 제작 순서

- Modern Robotics는 6.1절의 PUMA형 팔과 스탠퍼드형 팔의 위치 해를 먼저 다룹니다. 손목 방향까지 맞춘 뒤 6.2절에서 초기 추정값에 따른 수치 해를 비교합니다.
- [D2L 자습서 제작 계획](tools/lessons/d2l.md)을 병행합니다. 첫 작업은 [1.1절](https://d2l.ai/chapter_preliminaries/ndarray.html)의 텐서와 축을 [거리 센서 기록](content/lessons/probability-basics.mdx)으로 조작하는 수업입니다. 첫 다섯 편의 예제와 검산값은 계획에 있습니다. PR #114에서 연결한 기존 실습과 새로 만들 D2L 전용 자습서의 진도를 구분합니다.

## 딥러닝 주교재 변경

딥러닝 수업은 [Dive into Deep Learning(D2L)](https://d2l.ai/) 영문 웹판의 순서를 따릅니다. [참고 자료 명단](content/lessons/sources.md)에 D2L의 절과 기존 로봇 실습을 연결했습니다. Goodfellow 등의 《Deep Learning》 웹판과 2017년 PDF 인쇄본은 보충 자료로 사용합니다. 기존 그림, 식과 예제에는 원래 출처를 유지합니다. 로봇공학 주교재와 6장 진도는 그대로입니다.

## Modern Robotics 5.3절과 5.4절, 특이점과 조작성

- [속도 타원 실습](content/lessons/manipulability.mdx)은 2R 팔에서 출력으로 펜의 평면 속도를 고릅니다. 같은 넓이 배율인 45°와 135°를 비교합니다. 단위원을 쓴 경우와 두 모터에 개별 제한을 둔 경우를 구분합니다.
- 교재 173쪽과 174쪽의 도해를 재구성했습니다. 기준값은 Modern Robotics와 GNU Octave의 특이값 분해로 구한 100개입니다. MuJoCo에서 두 열로 만드는 평행사변형의 넓이를 여섯 자세에서 확인합니다. 5장의 6R 특이 자세별 증명과 전체 연습문제는 다루지 않습니다.
- 다음은 6장 역기구학입니다. [기존 평면 2R 실습](content/lessons/jacobian-lab.mdx)과 [삼각형 풀이](content/lessons/arm-triangles.mdx)를 확인한 뒤 해석적 풀이와 수치적 풀이를 잇습니다.

## Modern Robotics 5.2절, 팔의 정역학

- [펜과 턱의 반작용](content/lessons/arm-statics.mdx)을 이용해 가상 일로 식 (5.26)을 유도합니다. 펜이 환경에 주는 힘을 양의 입력으로 사용합니다. 추가 모멘트 유무와 축 방향 힘을 비교합니다. URDF의 펜 원점에 가한 반작용은 MuJoCo mj_applyFT로 검산합니다. 마찰과 충돌은 이 실습의 범위 밖입니다.
- 5.1절과 5.2절의 기준값은 각각 175개, 144개입니다. 다음은 5.3절 특이점입니다. 기존 [자코비안 실습](content/lessons/jacobian-lab.mdx)의 위치 특이점과 6행 자코비안의 랭크를 구별합니다.

## Modern Robotics 5.1절, 두 원점과 자코비안

- [공간 자코비안과 물체 자코비안](content/lessons/twist-jacobians.mdx)은 4.2절 수업의 URDF를 그대로 사용합니다. 팔꿈치를 90° 굽히고 어깨만 1 rad/s로 돌리면 공간 트위스트의 선속도는 0, 펜의 속도는 (−0.8, 1) m/s입니다. 물체 좌표의 선속도는 (1, 0.8) m/s입니다.
- 교재 172쪽과 186쪽의 그림을 재구성했습니다. 위치만 요구하면 곧게 편 팔에서 랭크가 달라집니다. 검산은 Modern Robotics의 JacobianSpace, JacobianBody와 MuJoCo의 mj_jacBody를 사용합니다. 5.1.5절은 평면 자세의 예를 다루며 3차원 지수 좌표의 미분은 다루지 않습니다. 다음 순서는 5.2절입니다.

## Modern Robotics 4장, 두 가지 지수 곱과 URDF

- [손끝에서 읽은 회전축](content/lessons/body-poe.mdx)은 4.1.2절의 예제 4.1에서 축 위 점으로 $v_3$의 부호를 확인합니다. 예제 4.2의 평면 3R 팔에서는 원점을 바꾸며 4.1.3절 식 (4.16)을 유도합니다. 길이는 1, 0.8, 0.4 m입니다. MuJoCo의 현재 각도로 두 식을 검산합니다.
- [URDF 입문](content/lessons/urdf.mdx)에서는 4.2절 그림 4.10의 두 갈래와 그림 4.11의 UR5 고정 회전을 다시 그렸습니다. 작은 팔은 위팔에 달린 카메라와 아래팔의 펜 끝을 구별하는 별도 예제입니다. MuJoCo가 수업의 URDF를 읽고 19개 자세의 좌표를 계산합니다. 접촉이나 모터 제어는 다루지 않습니다.
- 계산 기준은 Modern Robotics의 FKinSpace, FKinBody로 만든 3R 자세 76개와 분기 팔 175개입니다. UR5의 고정 변환은 별도 표로 확인합니다. 다음 순서는 5.1절입니다. 기존 자코비안 수업에서 다룬 평면 끝점의 속도와 공간 트위스트의 선속도 성분을 비교합니다.

## Rapier를 열지 못할 때

- 수업 75편 가운데 73편과 조작 수업의 막대·아치 실험이 [공통 시작 코드](packages/widgets/src/rapier-session.ts)를 씁니다. 대권과 점검 로봇의 디지털 트윈 수업은 지구본을 그리는 CesiumJS를 사용합니다.
- 이전 ROS 2 수업의 기록에는 오류 화면과 대기 시간만 남아 있습니다. 당시 원인은 확인할 수 없습니다. 두 사이트에서 WebAssembly 초기화를 한 번 실패시키자 같은 페이지의 다른 실험과 재시도까지 계속 실패했습니다. 이제 물리 엔진 초기화에 성공한 뒤에만 Physics를 화면에 넣습니다. 실패한 초기화 결과는 재사용하지 않습니다.
- 시작 중 파일 다운로드나 엔진 초기화, WebGL 생성에 실패하면 한 번 자동으로 다시 시도합니다. 화면을 바꾸면 늦게 도착한 결과를 무시합니다. 20초 동안 준비가 끝나지 않거나 실행 중 WebGL 연결이 끊기면 직접 다시 열 수 있습니다. 막대와 아치의 물리 실험은 처음부터 다시 시작합니다.
- 재발하면 브라우저 콘솔의 `[Rapier]`와 실습의 `data-failure`에서 실패 단계를 확인하세요. 네트워크 탭에는 물리 엔진이 들어 있는 자바스크립트 파일의 요청이 표시됩니다. [회귀 테스트](packages/widgets/test/rapier-session.test.ts)는 동시에 두 실험을 여는 경우와 재시도, 중단, 시간 초과를 검사합니다.

## 3D 실습의 테마와 밝기

- [수업별 검사](packages/widgets/test/lesson-scenes.test.tsx)는 수업 75편에서 여는 Babylon.js와 Rapier 또는 CesiumJS 보기를 확인합니다. Rapier로 살펴보는 73편은 테마를 바꿀 때 각 물체의 색이 바뀌고 위치와 자세가 유지되는지도 검사합니다.
- 배경만 보면 아치 밑의 줄무늬 바닥, 퍼텐셜 곡면, 원통좌표와 구면좌표의 선, 점검 로봇과 차선에 남은 고정색을 놓칠 수 있습니다. 새 모형을 넣으면 같은 시점에서 물체와 조명을 함께 확인하세요. 지구본의 Natural Earth 지도는 원래 색조를 유지하면서 어두운 테마에서 밝기를 낮춥니다.
- 본문에서 추가로 열리는 3D 보기도 확인하세요. YOLO 수업에서는 MuJoCo를 먼저 불러오고, LQR과 MPC 수업에서는 ‘미래까지 합산’을 선택해야 비용 곡면을 열 수 있습니다.

## 수업 시각 자료의 테마와 밝기

- 두 사이트의 수업 75편이 [공통 색상](packages/display/src/study.css)을 사용합니다. 표와 그래프, CodeMirror의 코드와 실행 결과, MuJoCo 실습은 화면 설정을 바꿔도 입력과 진행 상태를 유지합니다.
- SVG는 배경과 축, 글자와 계열별 색을 구분합니다. 별도 파일인 SVG 36개는 원본이 열린 뒤 화면용 색을 적용합니다. 영상 처리의 회색 픽셀은 측정값을 유지합니다. 원본 사진과 교재를 찍은 그림은 색 순서를 보존합니다.
- 3D에서는 [색상 변환](packages/widgets/src/scene-palette.ts)으로 브라우저가 해석한 색을 읽습니다. Scene의 물리 계산과 카메라는 그대로 두고 그리기에 쓰는 색만 바꿉니다. 새 그림과 표에는 같은 색상 변수를 사용하세요.

## MuJoCo의 시간 적분과 모바일 화면 설정

- [MuJoCo 실습 목록](tools/lessons/mujoco.md)에 75편의 실험과 관찰할 값을 적었습니다. 모든 수업에 제목 아래 바로가기와 시간에 따른 운동 실험이 있습니다. 좌표나 접촉을 한 순간만 확인하던 23편은 **시간에 따른 운동 보기**를 눌러 추가 실험을 엽니다. 나머지 수업에서는 기존의 시간 진행이나 자세별 측정과 나란히 둔 운동 실험을 사용합니다.
- Docusaurus 휴대폰 화면에서도 검색 버튼 옆에 화면 설정이 보입니다. 시스템, 다크, 블랙, 카푸친(Catppuccin Mocha), 라이트 중에서 고릅니다. 두 사이트가 설정을 공유합니다. 시스템은 현재 기기의 라이트 또는 다크 밝기를 따릅니다.

## 좌표 변환 응용과 기계 동역학

- [점검표](tools/lessons/concepts/applied-frames.md)에 기존 수업 72편과 새 수업 3편, 안내, 용어집, 참고 자료를 기록했습니다. 기존 수업 67편에 응용 수업 문단 링크 102개와 동역학 수업 문단 링크 75개를 추가했습니다.
- [기계공학과 동역학](content/lessons/engineering-dynamics.mdx)에서 미끄럼 전에 한쪽 받침이 뜨는지 확인합니다. [회전하는 레일](content/lessons/rotating-frames.mdx)은 속도와 가속도를, [뉴턴-오일러 계산](content/lessons/newton-euler.mdx)은 두 막대의 토크를 비교합니다. 세 MuJoCo 실습은 각 조건에서 순간값을 구합니다. 트럭 실습은 엔진이 계산한 합력과 모멘트에서 두 수직항력을 분리합니다.

## 좌표 변환을 사용하는 수업 점검

- [점검표](tools/lessons/concepts/homogeneous-transforms.md)는 본문, 예제와 실습에서 어떤 좌표계를 사용했는지 구분합니다. 기존 수업 67편과 안내, 용어집, 참고 자료에서 출발했습니다. 링크의 방향과 교재의 기호를 확인하며 DH 파라미터, 손과 카메라의 보정, TF, 트위스트와 렌치의 수반 표현, 평면 호모그래피와 닮음 변환을 별도 수업으로 연결합니다.

## 동차변환행렬 입문

- [동차변환행렬](content/lessons/homogeneous-transforms.mdx)에서 손목과 도구 좌표로 합성과 역변환을 비교합니다. Modern Robotics 그림 3.14와 3.15, 강의 위키 Lesson 5와 사용자가 지정한 보충 자료를 대조했습니다. 아이오와주립대의 정사각형 회전과 2R 팔을 SVG로 재구성했습니다. MuJoCo는 5° 간격으로 자세를 지정해 두 점의 위치를 측정합니다. GNU Octave와 Scilab, NumPy에서 검산한 결과가 21줄 모두 같습니다.

## Modern Robotics 강의와 PincherX-100

- [새 수업](content/lessons/modern-robotics-course.mdx)에 Madi Babaiasl 교수의 강의 위키 29개 문서를 여섯 질문에 맞춰 연결했습니다. Lab 5·6과 Lab 9에서 자세를 읽고, 프로젝트 1의 공간 twist를 손끝 속도로 바꾸고, 프로젝트 2의 카메라 좌표에서 허리 각도를 구합니다.
- [출처](content/lessons/sources.md)에 위키와 제조사 판본을 고정했습니다. Modern Robotics로 구한 21개 자세와 MuJoCo 센서 19개 표본을 대조합니다. 계산 예제는 GNU Octave, Scilab과 NumPy를 사용합니다. 브라우저에서 실물 제어 명령을 내리지 않습니다.

## 삼각함수 공식과 증명

- [삼각함수 입문](content/lessons/trigonometry.mdx)에 합차공식, 배각공식, 반각공식의 유도와 예제를 넣었습니다. 단위원 두 개에서 같은 방향으로 끝나는 60°와 420°의 반각을 비교합니다. 같은 삼각형을 두 방향으로 놓아 사인 배각공식도 증명합니다.
- [한 장짜리 공식표](apps/web/public/handouts/trig-formulas.pdf)의 QR과 수업 링크는 두 사이트에서 공유하는 `#trig-cheatsheet` 절의 Docusaurus 주소로 연결됩니다. GNU Octave와 Scilab 예제 출력 18줄이 일치합니다. 실습의 일곱 각은 GNU Octave의 회전행렬 기준값과 비교합니다.

## 삼각함수 용어 정리

- [삼각함수 입문](content/lessons/trigonometry.mdx)의 절 제목과 기존 주소를 유지했습니다. 본문과 실습에서 두 점을 잇는 직선은 secant로, 역삼각함수는 arcsin, arccos, arctan으로 표기합니다. [용어집](content/lessons/glossary.md)과 공통 지침에도 반영했습니다.

## 선형대수학 입문 보강

- [선형대수학 입문](content/lessons/linear-algebra.mdx)의 레이저 점 문제에 행과 열로 연립방정식을 보는 방법, 행렬 곱의 순서, 네 기본 부분 공간과 가장 가까운 점을 연결했습니다. 기존 수업 주소와 절 링크를 유지했습니다.
- [참고자료](content/lessons/sources.md)에 도해의 출처를 기록했습니다. 세 평면의 교선을 보여 주는 원본 그림과 조작할 수 있는 그림 8개가 있습니다. [기초 개념 점검표](tools/lessons/concepts/README.md)에 추가된 링크 10개를 반영했습니다.
- GNU Octave와 Scilab에서 연립방정식, 행렬곱, 명령의 길이와 최단 거리를 계산했습니다. 두 프로그램의 출력이 일치합니다. 기준값 41행으로 세 버튼의 명령과 이동 평면의 정사영을 확인합니다.

## 삼각함수와 수학 기초 보강

- [삼각함수 입문](content/lessons/trigonometry.mdx)에 단위원과 기울기, 덧셈정리와 반각, 삼각형과 원, 팔 끝의 높이와 속도를 잇는 그림 11개를 넣었습니다. 같은 높이에서 올라가는 팔과 내려오는 팔을 구분할 수 있습니다.
- [수학 기초](content/lessons/math-basics.mdx)에서는 세 가지 로그 곡선을 비교하고 창고에서 상자까지 가는 최단 경로 35개를 하나씩 고를 수 있습니다. [기초 개념 점검표](tools/lessons/concepts/README.md)에 두 수업에서 추가된 문단 링크 8개를 반영했습니다.
- [참고자료](content/lessons/sources.md)에 자료 15개의 판과 도해의 근거를 기록했습니다. GNU Octave와 Scilab에서 두 예제의 출력이 일치합니다. 회전과 반각, 삼각형의 해는 GNU Octave로 만든 기준값 60행과 비교합니다.

## 수업 65편의 참고 그림 재점검

- [수업별 점검 기록](tools/lessons/figures/README.md)에 수업 65편의 원문 대조 결과와 확인이 어려웠던 자료를 남겼습니다. 56편의 89곳에 출처를 붙인 원본과 수업용 도해·실습을 넣었습니다. 새 수업에서도 인용하는 대목에 번호 없는 도해가 있는지 살피고, 원문을 직접 싣기 어려울 때는 식과 조건을 확인해 다시 그린 뒤 바꾼 부분을 설명합니다.

## 삼각함수와 선형대수학 입문, 미분방정식 확장

- [삼각함수 입문](content/lessons/trigonometry.mdx)에서는 단위원, 삼각형을 푸는 세 법칙, 강 건너 나무와 별까지의 거리, 로봇 팔의 두 자세를 함께 공부합니다.
- [선형대수학 입문](content/lessons/linear-algebra.mdx)은 이동 명령을 조합해 평면을 만들고, 열공간이 직선으로 줄어드는 순간과 영공간을 보여 줍니다. [센서 수업](content/lessons/linear-basics.mdx)에 가우스 소거와 잔차의 직교성을 추가했습니다.
- [미분방정식 입문](content/lessons/differential-equations.mdx)에서 해곡선, 평형, 수치해를 비교합니다. 변수분리와 적분인자, 연립 미분방정식, 경계값 문제는 각각 별도 수업으로 만들었습니다.
- [미분방정식 점검표](tools/lessons/concepts/differential-equations.md)에 기존 수업 60편과 새 수업 5편의 판정 근거를 적었습니다. 새 수업을 추가하면 이 표에도 해당 문단이나 제외 사유를 적습니다. 본문 문단의 연결과 실제 앵커는 별도 테스트에서 검사합니다.
- [기초 개념 점검표](tools/lessons/concepts/README.md)에는 수업 65편의 본문에서 기초 수업 14편으로 가는 링크를 집계했습니다.

## 미분방정식 입문

- 미적분과 제어 사이에 [미분방정식 입문](content/lessons/differential-equations.mdx)을 추가했습니다. 두 사이트에서 방향장, 초기값, 오일러 방법을 같은 카트의 조건으로 비교합니다.
- 출처는 MIT 18.03과 18.03SC, 위치타주립대 2.4절, LibreTexts와 영문 위키백과입니다. MIT의 수학 예제와 카트에 적용한 수치를 구분합니다.
- 기존 수업 10편에서 필요한 문단으로 바로 연결했습니다. [연결 점검표](tools/lessons/concepts/README.md)에 기초 자습서 9편과 전체 수업 60편의 문단 링크 538개를 기록했습니다.
- GNU Octave와 Scilab, Python에서 같은 출력을 확인했습니다. GNU Octave로 계산한 360행을 기준으로 사용합니다.

## 수업 본문에서 기초 개념으로 이동하기

- 기존 수업 55편을 모두 확인했습니다. 선형대수, 미적분, 확률, 제어 기초를 추가해 기초 자습서는 모두 8편입니다. 두 사이트의 수업 목록과 실습에 등록했습니다.
- 수업 59편에서 개념을 사용하는 문장에 링크 527개를 달았습니다. 목적지는 기초 자습서의 문단 43곳입니다. [수업별 연결 점검표](tools/lessons/concepts/README.md)에 용어와 집계 기준을 정리했습니다.
- 새 수업에서도 선행 개념이 쓰이는 문장에 해당 기초 설명으로 가는 영문 문단 주소를 연결합니다. 기호 표와 참고 자료를 제외한 본문 연결은 `lesson-concepts.test.ts`가 검사합니다.

## 분야별 수업 목록과 기초 개념

- 두 사이트의 왼쪽 메뉴와 휴대폰 메뉴가 [공통 목록](content/lesson-topics.json)을 읽습니다. 분야 안의 순서는 이 파일에서 정합니다. 수업을 추가하면 여기에 슬러그와 핵심 주제도 넣습니다. `lesson-topics.test.mjs`에서 중복과 누락을 검사합니다.
- [학습 안내](content/lessons/intro.md#기초-개념부터-시작하기)에 처음으로 기초 수업 네 편을 모았습니다. 수학은 센서 좌표, 물리는 제동 거리, 기계는 기어와 드럼, ML/DL은 복귀 거리 예측을 다룹니다. 관련 로봇 수업에서도 해당 개념으로 이동할 수 있습니다.

## 수업별 참고 그림 점검

- [수업별 기록과 주소별 조회표](tools/lessons/figures/README.md)는 변경 전 8c6106b를 기준으로 합니다. 수업 51개에 원문 도판·사진 97곳과 수업용 SVG 63곳을 보완했습니다. 교재의 제삼자 그림은 저자 원본과 이용 조건을 따로 확인합니다. SLAM의 관측 시계열 등 원자료를 얻지 못한 곳에는 수업 예시와 그 조건을 표시했습니다.
- 두 앱의 MDX 목록에 MathSourceFigure, NavSourceFigure, ControlSourceFigure, RobotSourceFigure를 연결했습니다. 원본은 그림과 설명을 함께 보관하고 각 SVG의 출처와 가정은 RebuiltFigure에 넣습니다. 새로 연결한 모든 SVG를 서버 렌더링 검사에서 비교합니다.
- 원문을 바꿀 때는 그림 번호가 없는 절과 강의 슬라이드도 확인합니다. 주소별 조회표에서 본문을 얻지 못한 항목은 해당 수업을 손볼 때 다시 확인합니다.

## 방향 미분 그림과 모바일 수식

- [두 축의 기울기](content/lessons/directional-derivative.mdx#partials)에서 LibreTexts 14.6절 그림 1의 바닥과 곡면을 읽고, 단면 실습으로 동쪽, 북쪽, 대각선의 접선을 비교합니다. 같은 절 그림 2는 예제에, 그림 3은 최대 증가 방향 설명에 넣었습니다. 세 원본의 출처와 이용 조건은 [출처](content/lessons/sources.md)에 적었습니다.
- 두 사이트가 `packages/widgets/src/math-lines.ts`를 공유합니다. MathJax가 그린 수식을 본문과 확대창 너비에 맞춰 나눕니다. 수식을 추가할 때는 작은 화면에서 분수와 행렬이 한눈에 들어오는지 확인합니다. 특히 긴 행렬 원소는 앞에서 정의한 기호로 정리합니다.

## 수식 옆 풀이와 3D 시점 조작

- 각 수업의 독립 수식 아래에 **식 읽기**를 적었습니다. 확대창에서도 같은 풀이를 표시합니다. 본문의 점선 기호는 해당 수업의 기호표에서 뜻이 하나로 정해지는 경우에만 미리보기를 제공합니다.
- [방향 미분](content/lessons/directional-derivative.mdx)에서 조지아공대의 원점과 변위, 오리건주립대 그림 1.5.1의 성분과 방향을 짧게 인용하고 SVG 두 개로 재구성했습니다. 출발점과 원점을 구분하고, 속도와 단위벡터를 번갈아 확인합니다.
- 3D 보기에서 확대와 축소, 회전 중심 이동, 시점 복원을 지원합니다. 기준점을 찍어 거리를 재는 기능과 시점을 옮기는 기능을 따로 쓸 수 있습니다.

## 작업장과 지구의 3D 보기

- 49개 작업장 실습에서 평면도와 Babylon.js를 유지하고 React Three Rapier를 사용합니다. 3D 엔진은 보기를 누를 때 불러옵니다. 수업 식으로 구한 위치를 Rapier에 전달합니다. **기준점 찍기**로 만든 구는 점의 중심이 감지 구역 안에 있는지 검사합니다. [센서 실습](content/lessons/vector-fields.mdx)의 직선거리를 GNU Octave에서 Modern Robotics의 `MatrixExp3`로 확인했습니다.
- 지구의 위치가 필요한 [대원 경로](content/lessons/great-circle.mdx)와 [점검 로봇](content/lessons/robot-digital-twin.mdx)에 CesiumJS를 유지합니다.

## 영상과 벡터장의 미분 수업 (2026-12-26)

[카메라 실습](content/lessons/gaussian-vision.mdx)은 줄무늬가 단색으로 바뀌는 예에서 출발해 가우시안 블러와 영상 피라미드, 단면의 편미분과 헤시안을 연결합니다. [속도장 실습](content/lessons/vector-fields.mdx)에서는 네 대의 속도, 발산과 curl을 비교하고, 눈금을 바꿀 때 같은 이동과 센서 오차가 어떻게 표현되는지 계산합니다.

- GNU Octave와 Modern Robotics로 필터 11가지, 밝기 미분 243가지, 속도장 243가지, 기저 3가지, 두 회전축에서의 센서 측정 146가지를 계산했습니다. Python, GNU Octave, Scilab의 기본 출력이 일치합니다.
- 센서 실습에서 MuJoCo가 각 자세의 위치와 속도를 구합니다. 밝기와 변화율은 결과에 수업의 식을 적용합니다. 카메라 실습의 1 m당 1 px는 계산용 축척입니다.
- Gimbal lock 표기를 수업, 용어집과 공통 지침에 반영했습니다. 기존 자코비안 수업의 문단 주소는 그대로입니다.

## 자코비안과 역기구학 수업 (2026-12-26)

[자코비안과 역기구학](content/lessons/jacobian-lab.mdx)은 같은 목표에 두 자세로 도달하는 평면 2R 팔에서 시작합니다. 두 링크의 길이는 각각 1 m입니다. 속도 실습에서는 어깨가 수평인 순간에 두 모터를 모두 돌릴 수 있습니다. 역동역학 실습에서는 어깨를 고정하고 팔꿈치 모터의 토크를 구합니다.

- 두 자세와 작은 넓이, 91개 팔꿈치 각도와 50개 감쇠 계수, 카메라의 Gimbal lock을 실험합니다. ZYX 각속도 행렬과 회전행렬을 구분합니다.
- MuJoCo에서 수평인 3 kg 막대의 중력 보상은 14.7 N·m입니다. 각가속도 2 rad/s²를 주면 16.7 N·m가 필요합니다. 구한 토크를 정동역학에 넣어 가속도를 대조했습니다.
- [GNU Octave 기준값](packages/kinematics/fixtures/make_jacobian_lab_fixtures.m) 497개를 검산했습니다. Python, GNU Octave와 Scilab 예제의 기본 출력이 일치합니다. [출처](content/lessons/sources.md)에 원문의 첨자와 부호를 확인한 결과를 기록했습니다.

## 벡터와 방향 미분 수업 (2026-12-26)

[벡터와 방향 미분 수업](content/lessons/directional-derivative.mdx)은 온도 지도를 지나는 로봇으로 미터당 변화율, 초당 변화율과 한 걸음의 평균을 비교합니다. 변위 (3, 4) m를 1초에 직진하면 출발 순간 4.4 °C/m와 22 °C/s를 얻습니다. 처음 1 m 구간의 평균은 6.04 °C/m입니다.

- 단위벡터와 방향 코사인, 방향을 눌러 확인하는 내적, 거리를 줄여 보는 secant와 접선을 두 사이트에 넣었습니다. 수업의 온도 식으로 3D 단면을 그립니다. [출처](content/lessons/sources.md)에 퍼듀대와 LibreTexts의 오기 및 미분 가능 조건을 적었습니다.
- MuJoCo는 수평면의 마찰 없는 센서 위치를 계산합니다. 온도는 시간에 따라 변하지 않는 이차식에 위치를 대입해서 얻습니다. 중앙 차분이 어느 간격에서나 정확한 이유도 이차식에 있습니다.
- [GNU Octave 기준값](packages/kinematics/fixtures/make_directional_derivative_fixtures.m)에서 193개 수치를 확인했습니다. Python, GNU Octave, Scilab은 기본 변위, 길이 두 배, 등온선 접선, 영벡터에서 같은 결과를 냅니다.

## 정책 경사와 PPO 수업 (2026-12-26)

[정책 경사와 PPO](content/lessons/policy-gradient.mdx)에서 로봇은 갈림길에서 한 번만 선택합니다. 첫 실습은 TD(0)으로 예상 점수를 고칩니다. 두 번째 실습은 0점을 받은 아래 길의 기록으로 위 길의 확률을 50%에서 61.06%로 높입니다. 기준선을 0으로 바꾸면 50%에 머뭅니다.

- D3.js의 `scaleLinear`와 `line`으로 정책 경사와 [PPO 논문](https://arxiv.org/pdf/1707.06347v2#page=3)의 식 (7)을 그립니다. 위 길과 아래 길을 한 번씩 지난 기록을 고정했습니다. 폭 0.2에서 확률 60%와 80%의 PPO 평균은 모두 0.36입니다. 99행 표에서 다른 확률도 고를 수 있습니다.
- [GNU Octave 기준값](packages/kinematics/fixtures/make_policy_gradient_fixtures.m)과 계산을 대조했습니다. Python, GNU Octave, Scilab 예제의 출력이 같습니다.
- MuJoCo는 두 구간의 이동 시간을 바꿔 도착 여부를 확인합니다. Babylon.js와 CesiumJS는 선택한 길을 로봇과 월드 좌표계에서 보여 줍니다. 물리 실습에서 얻은 관측으로 정책을 다시 학습하는 과정은 포함하지 않습니다.

## ORB-SLAM과 Nav2 수업 (2026-12-26)

[ORB-SLAM 수업](content/lessons/orb-slam.mdx)은 창고에서 같은 무늬의 표식을 만난 상황으로 시작합니다. 여섯 실습에서 사진 대응과 시차, 단안 초기화, 재투영 오차, 출입구 루프 검사, Nav2 좌표 변환을 다룹니다. 첫 논문의 워싱턴대학교 PDF와 arXiv판은 쪽수가 다릅니다. 본문의 쪽수는 워싱턴대학교 PDF 기준입니다. 초기화에서 평면 변환을 택하는 비율은 논문 0.45, 초판 코드 0.40, ORB-SLAM3 코드 0.50을 각각 넘어야 합니다.

- `uv run tools/orb-slam/describe.py`로 수업용 표식 네 개의 ORB 기술자를 다시 만듭니다. OpenCV에서 위치와 방향을 고정했습니다. 브라우저에서 다른 비트를 세면 A, B, C 순으로 0개, 23개, 124개입니다. A는 사진의 가로줄이 다릅니다.
- MuJoCo의 `camprojection` 센서 두 개로 12가지 조합을 확인했습니다. GNU Octave의 기준값은 [두 시선의 교점과 좌표 변환](packages/kinematics/fixtures/make_orb_slam_fixtures.m)으로 계산합니다. NumPy와 GNU Octave, Scilab에서 같은 표를 얻었습니다.
- [공식 구현과 논문](content/lessons/sources.md)을 보고 추적, 지역 지도 작성, 루프 닫기의 관계를 다시 그렸습니다. 출입구 실습은 평면에서 축척과 대응점을 확인합니다. ORB-SLAM 전체를 빌드하거나 ROS 2와 실물 로봇을 구동하지 않았습니다. Nav2에서 필요한 좌표 변환과 장애물 관측은 구분해서 설명합니다.

## 보상을 잘못 정한 로봇 수업 (2026-12-23)

96번에서 받은 자료로 보충 수업 [최고 점수를 받은 보트는 왜 결승선에 가지 않았을까요?](content/lessons/reward-design.mdx)를 만들었습니다. 표적에만 점수를 주는 보트 경주에서 보트는 결승선에 가지 않고 맴돕니다. 점수를 직접 고쳐 보고, 목적지에 가까워질 때 주는 점수가 로봇을 맴돌게 하는 까닭을 찾습니다. 사진의 점수에 속아 허공을 쥐는 로봇 손도 고칩니다.

| 실습                                                      | 바꾸는 것                                                   | 볼 것                                                                                           |
| --------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| [보트 경주](packages/widgets/src/boat-race.tsx)           | 제한 시간, 결승선 점수, 1초마다 빼는 점수, 같은 표적의 점수 | 맴도는 보트는 120점, 완주한 보트는 100점입니다. 1초에 2.5점보다 많이 빼면 곧장 갑니다           |
| [원을 도는 로봇](packages/widgets/src/circle-reward.tsx)  | 도움 점수의 규칙, 돈 각도, 원의 반지름                      | 가까워질 때만 더하면 한 바퀴에 2점이 쌓이고, 멀어질 때 빼면 0점입니다                           |
| [언덕](packages/widgets/src/spatial-reward.ts)            | 돈 각도 120°, 180°, 360°                                    | 한 바퀴를 돌면 올라간 높이와 내려온 높이가 1.00 m로 같습니다                                    |
| [길 가르치기](packages/widgets/src/reward-learning.tsx)   | 도움 점수, 학습률                                           | 학습률 0.2에서 가까워질 때만 더하면 마지막 20번이 평균 722걸음이고, 멀어질 때 빼면 26걸음입니다 |
| [사진에 속은 로봇 손](packages/widgets/src/mj-reward.tsx) | 점수를 매기는 카메라의 수                                   | 카메라 한 대로는 40번 가운데 32번 허공을 쥐고, 두 대로는 40번 모두 블록을 들어 올립니다         |

- 계산은 [reward-design.ts](packages/kinematics/src/reward-design.ts)에 있고 Octave 11.3.0의 값과 비교합니다. Octave는 보트를 1초씩 움직이고, 원을 잘게 나눠 걷고, 격자 바닥을 행렬로 풉니다. 학습은 같은 난수로 12번 연습한 결과를 비교합니다.
- 1999년 논문의 그림 1(a)는 같은 설정으로 브라우저에서 다시 학습해 그립니다. 논문의 학습률 0.02에서는 잘못된 도움 점수의 문제가 연습 500번 안에 드러나지 않습니다. 그래서 0.2를 함께 비교합니다.
- 게임의 화면과 논문의 그림은 싣지 않았습니다(87번). 물길의 길이와 표적의 자리는 수업에서 정했습니다.
- Sutton과 Barto의 책은 CMU 서버가 PC에서 연결되지 않아 웹 보관소의 사본을 링크했습니다. 받은 방법과 읽은 쪽은 [참고 자료 명단](content/lessons/sources.md)에 있습니다.

## 어안렌즈와 화성의 지평선 수업 (2026-12-23)

90번에서 받은 자료로 보충 수업 [로봇의 눈에는 왜 지평선이 휘어 보일까요?](content/lessons/fisheye-lens.mdx)를 만들었습니다. 화성 탐사 로봇 Perseverance가 보낸 사진에서 평평한 땅의 지평선이 활처럼 휘어 있습니다. 렌즈가 빛의 방향을 사진 속 자리로 바꾸는 식을 배우고, 사진 속 지평선으로 어떤 식이 쓰였는지 찾습니다. 그 식으로 로봇의 손이 컵을 찾아가게 합니다.

| 실습                                                            | 바꾸는 것                        | 볼 것                                                                           |
| --------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------- |
| [빛 한 줄기](packages/widgets/src/lens-circle.tsx)              | 빛의 방향, 어안렌즈의 식 네 가지 | 80°의 빛은 핀홀 사진에서 5.67 f, 어안 사진에서 1.40 f 떨어진 곳에 찍힙니다      |
| [같은 복도](packages/widgets/src/room-views.tsx)                | 화각                             | 155°에서 4 m 앞 상자의 너비는 핀홀 사진의 2.8%, 어안 사진의 9.2%입니다          |
| [숙인 카메라의 지평선](packages/widgets/src/spatial-fisheye.ts) | 카메라를 숙인 각도 0°, 28°, 45°  | 핀홀 사진의 지평선은 곧고, 어안 사진의 지평선은 많이 숙일수록 더 휩니다         |
| [화성의 지평선](packages/widgets/src/mars-horizon.tsx)          | 렌즈의 식, 숙인 각도, 기운 각도  | $r=f\theta$는 평균 1.0픽셀까지 맞고, 핀홀 식은 13.0픽셀보다 가까워지지 않습니다 |
| [손에 단 카메라](packages/widgets/src/mj-fisheye.tsx)           | 카메라와 식, 손의 자리           | 어안 사진을 핀홀 식으로 읽으면 컵까지 15.5 cm를 남기고 멈춥니다                 |

- 계산은 [fisheye.ts](packages/kinematics/src/fisheye.ts)에 있고 Octave 11.3.0의 값과 비교합니다. 지평선의 점 94개는 [find_horizon.py](tools/fisheye/find_horizon.py)가 NASA의 사진에서 찾았습니다. 카메라 논문에는 렌즈의 식이 없어서, 논문의 화각과 픽셀 간격으로도 $r=f\theta$를 확인했습니다.
- 화성 사진은 NASA의 이미지 사용 안내에 따라 출처를 적고 실었습니다. 논문 세 편의 그림은 다시 실을 수 없어서 식으로 계산해 새로 그렸습니다(87번).
- MuJoCo의 `camprojection` 센서는 4.2.0에서 어안 카메라를 받지 않습니다. 핀홀 사진의 픽셀은 센서로 재고, 어안 사진의 픽셀은 컵의 위치로 계산합니다. 센서가 어안 카메라를 받게 되면 [mj-fisheye.test.ts](packages/widgets/test/mj-fisheye.test.ts)의 시험이 알려 줍니다.

## ROS 2의 이름 수업 (2026-12-23)

88번에서 받은 자료로 보충 수업 [똑같은 로봇을 한 대 더 켜면 왜 둘 다 움직일까요?](content/lessons/ros2-names.mdx)를 만들었습니다. 같은 프로그램을 두 번 켜면 두 로봇이 같은 토픽을 들어 함께 움직입니다. 이름이 완성되는 순서를 따라가며 이유를 찾고, 토픽과 좌표계와 패키지의 이름을 나눕니다.

| 실습                                                  | 바꾸는 것                            | 볼 것                                                                      |
| ----------------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------- |
| [로봇 두 대](packages/widgets/src/two-robots.tsx)     | 로봇 B를 켜는 방법, 코드에 적은 이름 | 네임스페이스를 줘도 코드에 `/cmd_vel`이라고 적으면 두 대가 함께 움직입니다 |
| [이름의 순서](packages/widgets/src/name-steps.tsx)    | 이름, 네임스페이스, 이름 바꾸기 규칙 | 검사, 펼치기, 규칙의 차례와 ROS 2가 내는 오류 문구                         |
| [겹친 좌표계](packages/widgets/src/spatial-names.ts)  | 로봇 B의 방향                        | 측정값 하나가 두 자리에 나타납니다. 90°에서 4.2 m 떨어집니다               |
| [MuJoCo의 prefix](packages/widgets/src/mj-names.tsx)  | 두 번째 로봇의 `prefix`              | 같은 `prefix`는 거절되고, 다르게 주면 로봇 하나만 움직입니다               |
| [메시지의 수](packages/widgets/src/fleet-traffic.tsx) | 로봇 수, 보내는 방법                 | 5대에서 25대로 늘리면 메시지는 20개에서 600개가 됩니다                     |
| [패키지 이름](packages/widgets/src/package-names.tsx) | 이름 아홉 개, Python과 C++           | 폴더는 모두 만들어지지만 빌드나 실행에서 멈추는 이름이 있습니다            |

- 이름의 규칙은 [ros-names.ts](packages/kinematics/src/ros-names.ts)에 있습니다. ROS 2 Lyrical의 C 코드를 옮겼습니다. [record_names.py](tools/ros/record_names.py)가 진짜 ROS 2에서 기록한 이름 검사, 이름 바꾸기 46가지, 로봇 두 대를 켜는 9가지, 패키지 22개와 자동 테스트로 비교합니다. 공식 이미지 `ros:lyrical`에서 다시 기록해도 같은 파일이 나왔습니다.
- 메시지를 보내는 시간과 좌표계의 두 자리는 Octave 11.3.0의 값과 비교합니다. 실험의 측정값은 CC BY 4.0 논문의 표에서 옮겼습니다.
- PC에서 따라 하는 [예제 노드](tools/ros/two_robots.py)는 `ros:lyrical`과 `python-book-ros:lyrical-sys`에서 모두 실행했습니다.

## MPPI와 계산 지연 수업 (2026-12-23)

86번에서 받은 자료로 보충 수업 [계획을 많이 비교할수록 막대가 덜 쓰러질까요?](content/lessons/mppi-rollout.mdx)를 만들었습니다. 수레 위의 막대를 MPPI로 세우면서, 후보를 늘려 계산이 늦어지면 막대가 쓰러지는 까닭을 찾습니다. 늦는 만큼 미리 예측하면 다시 버팁니다.

| 실습                                                        | 바꾸는 것                                | 볼 것                                                                          |
| ----------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------ |
| [막대 세우기](packages/widgets/src/pole-gym.tsx)            | 한 번에 미는 방향, 두 가지 규칙          | Gymnasium의 `step()`이 돌려주는 다섯 값, `terminated`와 `truncated`의 차이     |
| [후보 30개 섞기](packages/widgets/src/plan-mix.tsx)         | 온도 λ, 다른 후보                        | 섞은 계획의 비용이 가장 좋은 후보보다 낮아지는 때와 높아지는 때                |
| [늦은 계획](packages/widgets/src/late-plans.tsx)            | 후보 수, 스레드 수, 계획을 시작하는 상태 | 스레드 5개와 후보 120개는 1.02초에 쓰러지고, 늦는 만큼 예측하면 6초를 버팁니다 |
| [드론의 추락](packages/widgets/src/crash-count.tsx)         | 지연, 질량, 바람, 비트는 힘              | 추락을 5 m로 센 평균과 추락하지 않은 비행의 평균                               |
| [온도의 한도](packages/widgets/src/constraint-types.tsx)    | 예측한 가장 높은 온도                    | 하드 제약, 소프트 제약, 한도를 목표값처럼 쓰는 방법의 판정과 벌점              |
| [드론의 기울기](packages/widgets/src/spatial-rollout.ts)    | 원을 도는 속력                           | 15.7 m/s에서 필요한 추력 37.7 N이 한계 34 N을 넘습니다                         |
| [사족보행 로봇의 후보](packages/widgets/src/mj-rollout.tsx) | 후보 수, 목표 각도를 뽑는 방법           | 기기에서 잰 계산 시간, 네 점을 곡선으로 이을 때와 칸마다 뽑을 때의 이동 거리   |

- 계산은 [cart-pole-mppi.ts](packages/kinematics/src/cart-pole-mppi.ts), [quadrotor-tracking.ts](packages/kinematics/src/quadrotor-tracking.ts), [output-limits.ts](packages/kinematics/src/output-limits.ts)에 있습니다. 막대는 Gymnasium 1.4.0의 기록과, 나머지는 Octave 11.3.0의 값과 비교합니다. 20번씩 시험한 표도 자동 테스트가 다시 셉니다.
- 계산 시간은 [speed.py](tools/rollout/speed.py)로 이 PC에서 쟀습니다. 전원을 연결하고 잰 값입니다. 배터리를 쓰거나 다른 작업이 많으면 더 느립니다.
- 네 가지 계산 간격, 세 가지 제약, 드론의 원 비행은 원문의 그림을 옮기지 않고 본문의 정의와 숫자로 새로 그렸습니다.

## 삼각법과 미분방정식을 로봇에 쓰는 수업 여덟 개 (2026-12-23)

91번에서 받은 삼각법과 미분방정식 자료로 만든 보충 수업입니다. 주소 26개를 모두 한 번 이상 썼습니다. 표의 순서는 학습 안내의 순서와 같습니다.

| 수업                                                                                        | 실습에서 해 보는 것                                                                                                                                         | 계산                                                                   |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| [삼각형으로 로봇 팔의 joint 각도 구하기](content/lessons/arm-triangles.mdx)                 | 컵까지의 거리로 팔꿈치의 각도를 구하고, 손이 같은 컵에 닿는 두 자세를 찾기. arcsin이 틀린 각도를 내는 팔을 고치고, MuJoCo의 팔을 기둥 옆에서 움직이기       | [arm-triangles.ts](packages/kinematics/src/arm-triangles.ts)           |
| [각도 두 개나 거리 세 개로 로봇의 위치 구하기](content/lessons/triangulation.mdx)           | 두 곳에서 본 방향으로 기둥까지의 거리를 구하고, 기둥이 멀어질 때 커지는 오차를 보기. 랜드마크까지의 거리로 위치를 구하고, 단정밀도에서 사라지는 숫자를 찾기 | [triangulation.ts](packages/kinematics/src/triangulation.ts)           |
| [센서 값이 1 % 틀리면 각도는 몇 도 틀릴까요?](content/lessons/sensor-angles.mdx)            | 가속도계의 값으로 로봇이 기울어진 각도를 구하고, 거의 수직일 때 오차가 커지는 까닭을 찾기. 두 위치로 진행 방향을 구하고, 180° 근처의 각도를 평균하기        | [sensor-angles.ts](packages/kinematics/src/sensor-angles.ts)           |
| [작은 걸음으로 돌린 벡터는 왜 점점 길어질까요?](content/lessons/small-rotations.mdx)        | 화살표를 작은 걸음으로 한 바퀴 돌리며 길이와 각도의 오차를 재기. 덧셈정리를 그림에서 읽고, 길이를 지키는 걸음을 오도메트리와 자이로에 쓰기                  | [small-rotations.ts](packages/kinematics/src/small-rotations.ts)       |
| [드론은 서울에서 부산까지 어느 방향으로 출발해야 할까요?](content/lessons/great-circle.mdx) | 지구 위의 가장 짧은 길과 방위각을 보기. 가까운 거리에서 틀리는 식을 찾고, 그리퍼를 두 번 돌린 결과를 한 번의 회전으로 바꾸기                                | [great-circle.ts](packages/kinematics/src/great-circle.ts)             |
| [팔이 멈춘 뒤에도 왜 끝이 떨릴까요?](content/lessons/vibration.mdx)                         | 감쇠비를 바꾸며 멈추는 모습을 비교하고, 명령을 둘로 나누어 떨림을 지우기. 불규칙한 떨림을 두 진동 모드로 나누기                                             | [vibration.ts](packages/kinematics/src/vibration.ts)                   |
| [국소 최소점이 없는 지도로 길 찾기](content/lessons/harmonic-potential.mdx)                 | 빈칸마다 이웃의 평균을 넣어 로봇이 갇히지 않는 지도를 만들고, 긴 통로에서 로봇이 멈추는 까닭을 찾기. 걸음 수 지도, 거리 지도와 비교하기                     | [harmonic-potential.ts](packages/kinematics/src/harmonic-potential.ts) |
| [열은 왜 번지고 파동은 왜 모양을 지킬까요?](content/lessons/heat-and-waves.mdx)             | 이웃 칸의 평균으로 열과 파동을 나란히 계산하기. 방열 패드의 두께와 케이블의 팽팽함을 바꾸고, 시뮬레이션이 터지는 걸음의 크기를 찾기                         | [heat-and-waves.ts](packages/kinematics/src/heat-and-waves.ts)         |

<details>
<summary>삼각형으로 joint 각도를 구하는 수업의 실습과 파일</summary>

| 실습                                                              | 바꾸는 것                                   | 볼 것                                                                           |
| ----------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------- |
| [컵까지의 거리와 팔꿈치](packages/widgets/src/reach-triangle.tsx) | 컵의 방향, 컵까지의 거리                    | 방향을 바꿔도 θ₂는 87.1°입니다. 0.56 m와 0.04 m에서는 삼각형이 없습니다         |
| [팔꿈치의 두 자리](packages/widgets/src/elbow-side.tsx)           | 팔꿈치의 쪽, α를 구하는 식, 팔의 길이, 거리 | 위팔이 짧으면 arcsin이 110.5° 대신 69.5°를 내고 손이 17.5 cm 벗어납니다         |
| [거의 다 편 팔](packages/widgets/src/edge-of-reach.tsx)           | 컵을 1 mm씩 옮기기                          | 1 mm를 옮길 때 0.400 m에서는 0.31°, 0.549 m에서는 6.94°가 돕니다                |
| [같은 높이의 두 각도](packages/widgets/src/same-height.tsx)       | 그리퍼의 높이, 푸는 방법                    | 0.30 m에서 32.6°와 119.3°입니다. −0.10 m에서 탄젠트 반각 치환은 180°를 잃습니다 |
| [3D 보기](packages/widgets/src/spatial-triangles.ts)              | 컵의 방향                                   | 밑동만 돌고 어깨 8.5°와 팔꿈치 86.2°는 그대로입니다                             |
| [MuJoCo의 두 자세](packages/widgets/src/mj-triangles.tsx)         | 팔꿈치의 쪽, 기둥의 쪽                      | 기둥 쪽으로 굽힌 팔은 14.2 cm 모자란 곳에서 멈추고 기둥이 35.9 N으로 밉니다     |

예제의 `line_distance`를 0.40에서 0.54로 바꾸면 팔꿈치의 속도가 초당 7.7°에서 69.8°로 커집니다.

</details>

<details>
<summary>각도나 거리로 위치를 구하는 수업의 실습과 파일</summary>

| 실습                                                                 | 바꾸는 것                                 | 볼 것                                                                                             |
| -------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------- |
| [두 곳에서 본 방향](packages/widgets/src/two-bearings.tsx)           | 기둥까지의 거리, 기준선, 각도의 오차      | 기둥이 있을 수 있는 구간이 1 m에서 7.4 cm, 10 m에서 7.96 m입니다. 오차가 ±1.5°이면 끝이 열립니다  |
| [거리로 그린 원](packages/widgets/src/two-ranges.tsx)                | 랜드마크의 수, 거리의 오차, 로봇의 y 좌표 | 두 원은 (1, 2)와 (1, −2)에서 만납니다. y가 0.2 m이면 거리의 5 cm 오차가 위치에서 14.4 cm가 됩니다 |
| [거리 하나와 각도 하나](packages/widgets/src/range-and-angle.tsx)    | 두 랜드마크 사이의 거리                   | 답이 2.4 m에서 0개, 2.5 m에서 1개, 3 m에서 2개, 5 m에서 1개입니다                                 |
| [사라지는 숫자](packages/widgets/src/lost-digits.tsx)                | 두 측정 사이의 각도, 잰 거리              | 단정밀도의 코사인 법칙은 0.001°에서 거리 0을 냅니다. 반각으로 고쳐 쓴 식은 끝자리까지 맞습니다    |
| [3D 보기](packages/widgets/src/spatial-triangulation.ts)             | 두 번째 카메라의 방향 오차                | 두 시선의 틈이 1.9 cm일 때 위치는 11.2 cm 틀립니다                                                |
| [기둥 사이를 지나는 로봇](packages/widgets/src/mj-triangulation.tsx) | 로봇이 가는 길, 기둥의 수, 거리의 잡음    | 두 기둥을 잇는 선을 넘으면 구한 위치가 거울상이 되어 292.7 cm 틀립니다. 기둥이 셋이면 맞습니다    |

예제의 `distance`를 5.0에서 20.0으로 바꾸면 만 쌍 가운데 218쌍의 시선이 만나지 않습니다.

</details>

<details>
<summary>센서 값의 오차와 각도 수업의 실습과 파일</summary>

| 실습                                                               | 바꾸는 것                                    | 볼 것                                                                                               |
| ------------------------------------------------------------------ | -------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| [기울어진 로봇](packages/widgets/src/tilt-sensor.tsx)              | 기울어진 각도, 센서의 오차, 각도를 구하는 식 | 같은 0.01 g의 오차가 0°에서 0.57°, 80°에서 4.16°가 됩니다. 82°부터는 arcsin에 답이 없습니다         |
| [두 위치로 구한 방향](packages/widgets/src/heading-from-fixes.tsx) | 두 위치 사이의 거리, 위치의 오차             | 5 m를 갔을 때 방향의 오차는 40.1°, 50 m를 갔을 때는 3.2°입니다                                      |
| [각도의 평균](packages/widgets/src/angle-average.tsx)              | 실제 방향, 퍼진 정도                         | 177°, 179°, −179°, −177°의 숫자 평균은 0°, 화살표 평균은 180°입니다                                 |
| [3D 보기](packages/widgets/src/spatial-tilt.ts)                    | pitch                                        | pitch가 커지면 roll의 오차가 ±0.57°에서 ±34.96°로 커집니다. yaw는 가속도계의 값에 나타나지 않습니다 |
| [MuJoCo의 수레](packages/widgets/src/mj-tilt.tsx)                  | 판의 각도, 수레의 움직임                     | 1 m/s²로 속도를 올리는 동안 30°가 35.82°로 계산됩니다                                               |

예제의 `error`를 0.01에서 0.0001로 바꾸면 0°에서는 오차가 백 배 줄고 90°에서는 열 배만 줄어듭니다.

</details>

<details>
<summary>작은 걸음으로 돌리는 수업의 실습과 파일</summary>

| 실습                                                           | 바꾸는 것                              | 볼 것                                                                    |
| -------------------------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------ |
| [한 바퀴 돌린 화살표](packages/widgets/src/rotation-steps.tsx) | 한 걸음의 각도, 돌리는 규칙            | 10°, 1°, 0.1°씩 돌리면 길이가 1.7162, 1.0564, 1.0055가 됩니다            |
| [작은 각 근사](packages/widgets/src/small-angle.tsx)           | 각도 0.1\~50°                          | 네 근사의 오차가 1 %가 되는 각도는 8.07°, 9.91°, 13.99°, 37.93°입니다    |
| [두 번 돌린 점](packages/widgets/src/angle-sum.tsx)            | 먼저 도는 각도와 이어서 도는 각도      | 30°와 45°에서 가로는 0.6124 − 0.3536 = 0.2588입니다                      |
| [두 바퀴 로봇의 위치](packages/widgets/src/wheel-odometry.tsx) | 한 번 읽는 동안 도는 각도, 더하는 방법 | 30°씩 읽으면 도착할 때 111.1 mm, 1.6 mm, 0.0 mm 틀립니다                 |
| [3D 보기](packages/widgets/src/spatial-rotations.ts)           | 한 바퀴를 나눈 걸음 수                 | 세 축의 길이가 1.652, 1.442, 1.442가 되고 상자의 부피가 2.945배가 됩니다 |
| [MuJoCo의 자이로](packages/widgets/src/mj-gyro.tsx)            | 자이로를 읽는 횟수, 규칙, 바이어스     | 10초 뒤 화살표의 길이는 1.1313이고, 바이어스 0.5 °/s는 5.00°가 됩니다    |

</details>

<details>
<summary>지구 위의 길과 두 번의 회전 수업의 실습과 파일</summary>

| 실습                                                              | 바꾸는 것                  | 볼 것                                                                                                                |
| ----------------------------------------------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| [지구본 위의 길](packages/widgets/src/flight-globe.tsx)           | 경로, 경로 위의 위치       | 서울에서 부산까지 330.88 km이고 145.38°로 출발합니다. 로스앤젤레스까지는 방위각이 48.79°에서 133.97°로 계속 바뀝니다 |
| [거리를 구하는 세 식](packages/widgets/src/distance-formulas.tsx) | 드론까지의 거리            | arccos 식은 10 cm를 13.4 cm로 냅니다. haversine 공식은 모두 맞습니다                                                 |
| [두 번의 회전](packages/widgets/src/rotation-triangle.tsx)        | 두 회전각, 돌리는 순서     | 90°씩 두 번 돌리면 120°짜리 회전 하나와 같습니다. 순서를 바꾸면 축이 달라집니다                                      |
| [3D 보기](packages/widgets/src/spatial-globe.ts)                  | 출발할 때의 방위각         | 49°로 떠나면 로스앤젤레스에서 23.7 km, 90°로 떠나면 4574.2 km 떨어진 곳에 닿습니다                                   |
| [MuJoCo의 두 그리퍼](packages/widgets/src/mj-two-turns.tsx)       | 두 각도, 한 번에 도는 방법 | 쿼터니언의 곱으로 구한 회전은 자세가 같고, 두 각을 벡터처럼 더하면 90°에서 62.35° 어긋납니다                         |

예제의 `real`을 `np.float32`로 바꾸면 arccos 식이 100 m와 1 km를 0 m로 냅니다.

</details>

<details>
<summary>떨림을 지우는 수업의 실습과 파일</summary>

| 실습                                                      | 바꾸는 것                   | 볼 것                                                                                                                      |
| --------------------------------------------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| [감쇠비](packages/widgets/src/overshoot-lab.tsx)          | 감쇠비                      | 감쇠비 0.2에서는 60°를 지나 91.6°까지 가고 4.90초에 멈춥니다. 0.78에서 0.77로 내리면 정착시간이 0.90초에서 1.37초로 뜁니다 |
| [명령 나누기](packages/widgets/src/input-shaper.tsx)      | 팔과 명령, 둘째 명령의 시각 | 반 주기 뒤에 둘째 명령을 보내면 떨림이 0 %입니다. 감쇠가 있으면 39.3°와 20.7°로 나누어야 합니다                            |
| [두 진동 모드](packages/widgets/src/mode-shapes.tsx)      | 놓는 모양, 시각             | 불규칙한 떨림은 주기가 1.02초와 0.39초인 두 모드의 합입니다                                                                |
| [3D 보기](packages/widgets/src/spatial-modes.ts)          | 놓은 뒤의 시간              | 모드 2에는 돌지 않는 점이 하나 있습니다                                                                                    |
| [MuJoCo의 두 모드](packages/widgets/src/mj-vibration.tsx) | 명령을 나누는 수            | 공구의 범위가 −19.1°\~140.0°, 54.1°\~65.9°, 59.9°\~60.1°로 좁아집니다                                                      |

[vibration-parts.tsx](packages/widgets/src/vibration-parts.tsx)는 실습 1과 2가 함께 쓰는 그림입니다. 예제의 `n_waves`를 10에서 50으로 바꾸어도 명령이 튀는 높이는 65.4°로 남습니다.

</details>

<details>
<summary>국소 최소점이 없는 지도 수업의 실습과 파일</summary>

| 실습                                                 | 바꾸는 것                           | 볼 것                                                                                    |
| ---------------------------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------- |
| [이웃의 평균](packages/widgets/src/harmonic-map.tsx) | 지도, 평균으로 바꾸는 횟수, 출발 칸 | 당김과 밀침의 지도에서는 3걸음 뒤에 갇히고, 이웃 평균 지도에서는 50걸음에 도착합니다     |
| [긴 통로](packages/widgets/src/fading-slope.tsx)     | 숫자를 저장하는 방식, 통로의 길이   | 단정밀도는 22칸, 배정밀도는 49칸까지 갑니다. 로그로 저장하면 60칸에서도 도착합니다       |
| [세 지도](packages/widgets/src/distance-map.tsx)     | 칸에 적는 수                        | 거리 지도의 길은 34.4칸이고 벽에 붙습니다. 이웃 평균의 길은 44.6칸이고 벽에서 떨어집니다 |
| [3D 보기](packages/widgets/src/spatial-harmonic.ts)  | 높이에 섞는 로그 눈금               | 첫걸음에 내려가는 높이가 0.026 mm에서 46.8 mm로 커집니다                                 |
| [MuJoCo의 공](packages/widgets/src/mj-harmonic.tsx)  | 지도, 공의 질량                     | 당김과 밀침에서는 0.85 m를 가서 멈추고, 이웃 평균에서는 15.4초에 도착합니다              |

예제는 무작위로 걷는 로봇 1만 대로 목표에 닿을 확률을 셉니다. 같은 계산을 출발 칸마다 120만 대로 되풀이해서, 이웃 평균으로 구한 확률과 맞는지 2026-12-23에 따로 확인했습니다. 지도를 그리는 [harmonic-map-grid.tsx](packages/widgets/src/harmonic-map-grid.tsx)는 실습 1과 3이 함께 씁니다.

</details>

<details>
<summary>열과 파동 수업의 실습과 파일</summary>

| 실습                                                    | 바꾸는 것                 | 볼 것                                                                                                           |
| ------------------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------- |
| [같은 봉우리](packages/widgets/src/same-bump.tsx)       | 걸음 수, 파동의 처음 속도 | 열의 봉우리는 40걸음 뒤에 0.424로 낮아지고, 파동은 높이 0.500인 상자 둘로 갈라집니다                            |
| [방열 패드](packages/widgets/src/heat-pad.tsx)          | 패드의 두께, 하우징 쪽 면 | 두께가 1 mm에서 2 mm가 되면 50 °C가 되는 시각이 3.43초에서 13.73초로 네 배 늦어집니다                           |
| [당긴 케이블](packages/widgets/src/wave-cable.tsx)      | 줄을 당기는 힘, 오른쪽 끝 | 고정한 끝에서는 뒤집혀 돌아오고, 자유로운 끝에서는 두 배로 솟습니다                                             |
| [걸음의 크기](packages/widgets/src/step-limit.tsx)      | 규칙, 걸음 크기, 걸음 수  | 열은 r이 0.5를, 파동은 C가 1을 넘으면 값이 터집니다                                                             |
| [3D 보기](packages/widgets/src/spatial-pulse.ts)        | 걸음                      | 열은 낮아지는 언덕, 파동은 V자로 갈라지는 능선입니다                                                            |
| [MuJoCo의 구슬 사슬](packages/widgets/src/mj-cable.tsx) | 구슬의 수, 시간 간격      | 구슬이 많아질수록 파동의 속력이 식의 22.36 m/s에 가까워집니다. 시간 간격이 2.5 ms이면 구슬이 41개일 때 터집니다 |

</details>

- 숫자: 여덟 수업의 기준값은 `packages/kinematics/fixtures/`의 `make_arm_triangles_fixtures.m`, `make_triangulation_fixtures.m`, `make_sensor_angles_fixtures.m`, `make_small_rotations_fixtures.m`, `make_great_circle_fixtures.m`, `make_vibration_fixtures.m`, `make_harmonic_potential_fixtures.m`, `make_heat_and_waves_fixtures.m`이 클라우드의 Octave 8.4.0으로 만들었습니다. Octave 11.3.0으로 다시 만들어 비교했습니다(93번).
- 검토: 수업마다 만든 에이전트와 다른 에이전트가 식을 다시 유도하고, 숫자를 따로 계산하고, 휴대폰 폭에서 실습을 따라 했습니다. 그 뒤에 이 세션이 여덟 수업을 끝까지 다시 읽었습니다.
- 교재에서 찾은 잘못: 223쪽의 둘째 답, 54쪽과 257쪽의 $\tan^{-1}$, 257쪽의 부등호, 부록 B의 식 (B.11)과 (B.13)의 오식입니다. 두 정오표에 없습니다. [자료 명단](content/lessons/sources.md)과 수업에 적었습니다.
- 지구 전체 보기: 대원 수업의 3D 보기에서 CesiumJS를 고르면 지구 전체에 길이 나타납니다. `packages/widgets/src/globe-view.ts`가 그리고, 다른 수업도 `spatial-types.ts`의 `earth`에 좌표를 넣어 쓸 수 있습니다.
- 휴대폰 화면: 390 px에서 작게 줄어들던 수식을 찾아 여러 줄로 나누었습니다. 표 안의 수식은 줄이지 않고 표를 옆으로 밀어 읽습니다. 3R 팔 수업의 넓은 표 두 개도 화면에 맞게 고쳤습니다.
- 먼저 만든 수업에 더한 글: `matrix-exponential`에 행렬의 코사인과 사인을, `non-euclidean`에 평면, 구면, 쌍곡면의 코사인 법칙을 비교하는 글을 더했습니다. 먼저 만든 수업 열두 개에서 새 수업으로 가는 링크도 더했습니다.

## 라그랑주 역학부터 CHOMP까지 수업 다섯 개 (2026-12-23)

81번에서 받은 자료로 보충 수업 다섯 개를 만들었습니다. 수업마다 로봇이 겪는 문제 하나로 시작하고, 실습에서 값을 바꿔 답을 찾은 뒤 수식을 읽습니다.

| 수업                                                                                      | 실습에서 해 보는 것                                                                                                                         | 계산                                                       |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| [라그랑주 역학으로 로봇 팔의 토크 구하기](content/lessons/lagrangian-mechanics.mdx)       | joint 1만 돌 때 joint 2의 모터에 필요한 토크를 찾고, 같은 토크를 운동에너지의 기울기에서 다시 구하기. MuJoCo의 팔에서 보상 항을 하나씩 빼기 | [lagrangian.ts](packages/kinematics/src/lagrangian.ts)     |
| [해밀턴 역학으로 시뮬레이션의 에너지 확인하기](content/lessons/hamiltonian-mechanics.mdx) | 마찰 없는 진자가 계산 방법에 따라 저절로 더 높이 오르는지 비교하고, 에너지 지도에서 그 이유를 찾기                                          | [hamiltonian.ts](packages/kinematics/src/hamiltonian.ts)   |
| [오일러 경로와 해밀턴 경로로 순찰 길 정하기](content/lessons/eulerian-path.mdx)           | 다리와 복도를 한 번씩 지나는 길, 바닥의 모든 칸을 한 번씩 지나는 길을 직접 그리고 가장 짧은 순찰 길 정하기                                  | [graph-routes.ts](packages/kinematics/src/graph-routes.ts) |
| [오일러 관점과 라그랑주 관점으로 흐름 읽기](content/lessons/flow-descriptions.mdx)        | 고정된 센서와 함께 움직이는 센서의 값을 비교하고, 카메라의 한 pixel에서 물체의 움직임을 읽기                                                | [flow.ts](packages/kinematics/src/flow.ts)                 |
| [CHOMP로 장애물에 부딪히는 경로 고치기](content/lessons/chomp.mdx)                        | 기둥을 뚫고 가는 경로를 조금씩 밀어내고, 처음 경로에 따라 멈추는 경우를 찾기. MoveIt 2의 CHOMP를 실행한 기록과 비교하기                     | [chomp.ts](packages/kinematics/src/chomp.ts)               |

<details>
<summary>라그랑주 역학 수업의 실습과 파일</summary>

책상에 눕힌 두 링크 팔에서 joint 1만 도는데 토크는 joint 2의 모터가 냅니다. 이 토크를 힘과 거리로 구하고, 같은 값을 운동에너지와 위치에너지의 기울기로 다시 구합니다.

| 실습                                                                     | 바꾸는 것                                                  | 볼 것                                                                                                                   |
| ------------------------------------------------------------------------ | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| [어느 모터가 토크를 낼까요](packages/widgets/src/arm-torque.tsx)         | 도는 joint, joint 1의 속도, 팔꿈치 각도, 눕힌 팔과 세운 팔 | 도는 joint는 0.00 N·m, 멈춘 joint는 1.00 N·m입니다. 힘의 선이 joint를 지나가면 토크가 0입니다                           |
| [두 에너지의 기울기](packages/widgets/src/energy-torque.tsx)             | 각도, 속도, 가속도                                         | 위치에너지의 기울기 8.50과 운동에너지 기울기의 변화 1.00을 더하면 9.50 N·m입니다. 속도를 올려도 토크는 같습니다         |
| [팔꿈치 각도와 운동에너지](packages/widgets/src/elbow-energy.tsx)        | 팔꿈치 각도, joint 1의 속도                                | 90°에서 기울기 −1.00의 부호를 바꾸면 joint 2의 토크 1.00 N·m입니다. 운동에너지가 가장 큰 0°에서는 0입니다               |
| [모터 1을 끈 팔](packages/widgets/src/free-shoulder.tsx)                 | 모터 1을 끄거나 1 rad/s로 지키기, 팔꿈치 각도              | 모터 1을 끄면 각운동량 4.00이 그대로입니다. 팔을 접는 동안 joint 1이 0.40, 1.00, 4.00 rad/s로 빨라집니다                |
| [길과 작용](packages/widgets/src/action-lab.tsx)                         | 길의 높이, 에너지의 부호, 던진 상자와 용수철               | 상자가 실제로 가는 1.23 m에서 작용의 기울기가 0입니다. 용수철에 달린 추가 2초 동안 가만히 있는 길은 언덕의 꼭대기입니다 |
| [수직으로 세운 팔](packages/widgets/src/spatial-lagrangian.ts)           | 팔꿈치 각도 0°, 90°, 180°                                  | joint 1이 버티는 토크가 29.43, 19.62, 9.81 N·m로 줄어듭니다                                                             |
| [모터의 토크에서 항 하나씩 빼기](packages/widgets/src/mj-lagrangian.tsx) | joint 1의 속도, 모터 2의 토크에서 빼는 항                  | 속도 항을 빼면 1.85초, 중력 항을 빼면 0.57초에 팔꿈치가 펴집니다                                                        |

계산은 [lagrangian.ts](packages/kinematics/src/lagrangian.ts)에 있고, 기준값은 GNU Octave의 [make_lagrangian_fixtures.m](packages/kinematics/fixtures/make_lagrangian_fixtures.m)으로 만듭니다. 본문의 숫자는 [lagrangian.test.ts](packages/kinematics/test/lagrangian.test.ts), [mj-lagrangian.test.ts](packages/widgets/test/mj-lagrangian.test.ts), [spatial-lagrangian.test.ts](packages/widgets/test/spatial-lagrangian.test.ts)가 확인합니다. 네 그림은 [arm-parts.tsx](packages/widgets/src/arm-parts.tsx)의 링크, 추, 토크 화살표와 숫자 칸을 함께 씁니다. 숫자가 선에 겹치지 않는 자리를 고르는 함수도 이 파일에 있습니다. [GNU Octave](content/lessons/code/lagrangian-mechanics.m)와 [Scilab](content/lessons/code/lagrangian-mechanics.sce) 프로그램은 식 (8.10)의 토크와 에너지의 기울기로 구한 토크를 나란히 출력합니다.

</details>

<details>
<summary>해밀턴 역학 수업의 실습과 파일</summary>

모터를 끈 진자가 시뮬레이션에서 저절로 높이 오르는 까닭을 찾습니다. 토크를 계산하는 줄의 순서만 바꿔도 결과가 달라집니다. 에너지를 각도와 운동량으로 적은 Hamiltonian으로 틀린 계산을 찾습니다.

| 실습                                                                          | 바꾸는 것                         | 볼 것                                                                                                  |
| ----------------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [저절로 높이 오르는 진자](packages/widgets/src/integrator-lab.tsx)            | 계산 방법, 시간 간격              | 명시적 오일러는 4.40초에 맨 위를 넘고, 반암시적 오일러는 9.29 J과 10.37 J 사이에 머뭅니다              |
| [에너지의 지도](packages/widgets/src/phase-portrait.tsx)                      | 시작 각도와 운동량, 계산 방법     | 운동량 6.2에서는 되돌아오고 6.3에서는 한 바퀴 돕니다. 상태는 등고선을 따라갑니다                       |
| [시작 상태 한 뭉치](packages/widgets/src/phase-area.tsx)                      | 계산 방법, 시각                   | 모양은 바뀌어도 넓이는 그대로입니다. 명시적 오일러에서는 4초 뒤에 2.20배가 됩니다                      |
| [같은 토크로 멈추거나 계속 도는 joint](packages/widgets/src/stop-or-turn.tsx) | 토크, 시작 각도와 운동량          | 4.9 N·m에서 놓으면 30.0°에 멈추고 5.4로 밀면 한 바퀴에 1.42초씩 계속 돕니다. 3.8 N·m에서는 늘 멈춥니다 |
| [Lagrangian의 접선](packages/widgets/src/legendre-lab.tsx)                    | 각속도, 질량                      | 접선의 기울기가 운동량이고 절편이 Hamiltonian의 음수입니다                                             |
| [크레인에 매달린 짐](packages/widgets/src/spatial-hamiltonian.ts)             | 축 둘레의 각운동량                | 0.5 kg·m²/s로 밀면 짐이 축에서 21.8 cm까지만 다가옵니다                                                |
| [MuJoCo의 에너지](packages/widgets/src/mj-hamiltonian.tsx)                    | 적분 방법, 간격, 약한 모터의 토크 | 1 N·m 모터가 19.68 J의 일을 하고 11.45초에 진자를 맨 위로 넘깁니다                                     |

계산은 [hamiltonian.ts](packages/kinematics/src/hamiltonian.ts)에 있고, 기준값은 GNU Octave의 [make_hamiltonian_fixtures.m](packages/kinematics/fixtures/make_hamiltonian_fixtures.m)으로 만듭니다. 본문의 숫자는 [hamiltonian.test.ts](packages/kinematics/test/hamiltonian.test.ts), [mj-hamiltonian.test.ts](packages/widgets/test/mj-hamiltonian.test.ts), [spatial-hamiltonian.test.ts](packages/widgets/test/spatial-hamiltonian.test.ts)가 확인합니다. 진자 그림은 [pendulum-shape.tsx](packages/widgets/src/pendulum-shape.tsx), 각도와 운동량의 지도는 [phase-map.tsx](packages/widgets/src/phase-map.tsx), 범례는 [point-legend.tsx](packages/widgets/src/point-legend.tsx)를 함께 씁니다. [GNU Octave](content/lessons/code/hamiltonian-mechanics.m)와 [Scilab](content/lessons/code/hamiltonian-mechanics.sce) 프로그램은 같은 표를 출력합니다.

</details>

<details>
<summary>순찰 길 수업의 실습과 파일</summary>

[오일러 경로와 해밀턴 경로로 순찰 길 정하기](content/lessons/eulerian-path.mdx)에서는 다리 일곱 개를 한 번씩만 건널 수 있는지부터 묻습니다. 홀수를 세어 답한 다음, 두 번 지나갈 복도를 고르고 바닥의 모든 칸을 지나는 길을 만듭니다. 마지막에는 같은 길이 로봇 팔의 엔코더 코드가 됩니다.

| 실습                                                         | 바꾸는 것                                          | 볼 것                                                                                                       |
| ------------------------------------------------------------ | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| [다리 건너기](packages/widgets/src/bridge-walk.tsx)          | 출발하는 땅, 다리의 수                             | 7개는 어디에서 출발해도 6개까지 건넙니다. 8개는 섬에서 출발하면 모두 건너고, 9개는 출발한 땅으로 돌아옵니다 |
| [고리 끼워 넣기](packages/widgets/src/circuit-builder.tsx)   | 고리를 만들 땅                                     | 4개에서 막힌 길에 서쪽 섬의 고리 하나를 끼우면 8개를 모두 건넙니다. 북쪽부터 고르면 고리가 두 번 필요합니다 |
| [복도 순찰](packages/widgets/src/inspection-route.tsx)       | 짝지을 갈림길, 건물                                | 가까운 곳부터 짝지으면 106 m, 가장 좋은 짝은 98 m입니다. 사무실에서는 112 m와 110 m입니다                   |
| [모든 칸 지나기](packages/widgets/src/room-tour.tsx)         | 로봇의 길, 기둥의 자리                             | 5×5 방은 두 색이 13칸과 12칸이라 돌아오지 못합니다. 가운데에 기둥을 두면 24칸을 돌아 충전기로 돌아옵니다    |
| [큰 칸 잇기](packages/widgets/src/tree-sweep.tsx)            | 이을 큰 칸, 방의 모양                              | 모두 이으면 고리가 하나가 되어 작은 칸 36개를 지납니다. 하나를 더 이으면 고리가 둘로 나뉩니다               |
| [경계에 걸린 엔코더](packages/widgets/src/gray-code.tsx)     | 코드, 센서가 읽은 값, 팔의 각도                    | 이진수는 180°에서 157.5°까지 틀립니다. 그레이 코드는 모든 경계에서 22.5°입니다                              |
| [정육면체 위의 코드](packages/widgets/src/spatial-routes.ts) | 구간 번호, 보는 도구(평면도, Babylon.js, CesiumJS) | 그레이 코드는 모서리만 따라갑니다. 이진수는 3에서 4로 갈 때 정육면체를 가로지릅니다                         |
| [꺾는 횟수가 다른 두 길](packages/widgets/src/mj-routes.tsx) | 최고 속력                                          | 길이가 13.2 m로 같아도 0.5 m/s에서 50.2초와 62.0초가 걸립니다                                               |

계산은 [graph-routes.ts](packages/kinematics/src/graph-routes.ts), 칸으로 나눈 바닥은 [graph-routes-floor.ts](packages/kinematics/src/graph-routes-floor.ts), 엔코더 코드는 [graph-routes-disc.ts](packages/kinematics/src/graph-routes-disc.ts)에 있습니다. GNU Octave의 [make_graph_routes_fixtures.m](packages/kinematics/fixtures/make_graph_routes_fixtures.m)이 만든 기준값과 [graph-routes.test.ts](packages/kinematics/test/graph-routes.test.ts)에서 비교합니다. MuJoCo의 시간과 정육면체의 길은 [mj-routes.test.ts](packages/widgets/test/mj-routes.test.ts)와 [spatial-routes.test.ts](packages/widgets/test/spatial-routes.test.ts)가 확인합니다. 실습 1과 2는 다리 지도 [bridge-map.tsx](packages/widgets/src/bridge-map.tsx)를, 실습 1부터 5까지는 화면 부품 [routes-shared.tsx](packages/widgets/src/routes-shared.tsx)를 함께 씁니다. 바닥의 길과 로봇의 속력은 [mj-routes-model.ts](packages/widgets/src/mj-routes-model.ts)에서 정합니다. 복도 실습은 [GNU Octave](content/lessons/code/eulerian-path.m)와 [Scilab](content/lessons/code/eulerian-path.sce) 프로그램으로 다시 계산합니다.

</details>

<details>
<summary>흐름 읽기 수업의 실습과 파일</summary>

[수업](content/lessons/flow-descriptions.mdx)은 강에 박은 말뚝과 떠내려가는 로봇의 기록이 왜 다른지에서 시작합니다. 센서가 읽는 변화를 그 자리의 변화와 센서가 움직여서 생기는 변화로 나누고, 이 식 하나로 온도계, 연기, 카메라의 pixel을 차례로 풉니다.

| 실습                                                               | 바꾸는 것                                  | 볼 것                                                                                                                            |
| ------------------------------------------------------------------ | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| [좁아지는 강](packages/widgets/src/channel-flow.tsx)               | 말뚝의 위치, 강 끝의 너비, 그래프의 가로축 | 말뚝의 값은 0.67 m/s 그대로인데 로봇은 0.50에서 1.00 m/s로 빨라집니다. 말뚝 옆에서 1초에 0.667 × 0.111 = 0.074 m/s씩 빨라집니다. |
| [데워지는 방](packages/widgets/src/field-drive.tsx)                | 로봇의 속력과 가는 방향                    | 방은 데워지는데 0.4 m/s로 120°나 240°로 가면 로봇의 온도계는 19.5 °C 그대로입니다.                                               |
| [도는 바람 속의 굴뚝](packages/widgets/src/flow-lines.tsx)         | 바람, 로봇이 만난 연기의 나이, 시각        | 유선, 유적선, 유맥선이 갈라집니다. 15초 된 연기를 만나 바람을 거슬러 간 로봇은 굴뚝을 19.1 m 비껴갑니다.                         |
| [작은 창으로 본 움직임](packages/widgets/src/optical-flow.tsx)     | 변 하나, 나란한 변, 꼭짓점, 변을 돌린 각도 | 변 하나로는 움직임의 한 성분만 나오고, 꼭짓점에서는 (2.0, 1.0) pixel로 정해집니다.                                               |
| [도는 로봇과 원점에 선 말뚝](packages/widgets/src/spatial-flow.ts) | 말뚝에서 회전축까지의 거리                 | 로봇은 늘 2.0 m/s인데 말뚝이 읽는 속도는 0.0, 2.0, 4.0 m/s로 커집니다. Modern Robotics의 $v_s$가 이 말뚝의 값입니다.             |
| [바람에 실려 가는 공](packages/widgets/src/mj-flow.tsx)            | 공의 질량, 출발 속도                       | 5 g 공은 말뚝 옆을 0.55 m/s로 지납니다. 말뚝의 값 0.67 m/s보다 느립니다.                                                         |

계산은 [flow.ts](packages/kinematics/src/flow.ts)에 있습니다. 기준값은 [make_flow_fixtures.m](packages/kinematics/fixtures/make_flow_fixtures.m)이 GNU Octave로 만들고, [flow.test.ts](packages/kinematics/test/flow.test.ts)가 수업에 나오는 숫자까지 비교합니다. MuJoCo 모델은 [mj-flow-model.ts](packages/widgets/src/mj-flow-model.ts), 그 시험은 [mj-flow.test.ts](packages/widgets/test/mj-flow.test.ts)이고, 3D Scene의 시험은 [spatial-flow.test.ts](packages/widgets/test/spatial-flow.test.ts)입니다. 예제 프로그램은 [flow-descriptions.m](content/lessons/code/flow-descriptions.m)과 [flow-descriptions.sce](content/lessons/code/flow-descriptions.sce)이고, 두 프로그램의 출력이 같습니다.

</details>

<details>
<summary>CHOMP 수업의 실습과 파일</summary>

[CHOMP로 장애물에 부딪히는 경로 고치기](content/lessons/chomp.mdx)에서는 기둥을 뚫고 가는 직선을 조금씩 밀어내며 고칩니다. 비용을 줄이면 언제나 기둥을 비켜 가는지 묻고, 비켜 가지 못하는 세 가지 경우를 실습에서 찾습니다.

| 실습                                                     | 바꾸는 것                              | 볼 것                                                                                     |
| -------------------------------------------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------- |
| [경로](packages/widgets/src/path-push.tsx)               | 고친 횟수, 팽팽한 정도 λ, 고칠 점의 수 | 여섯 번째에 비켜 갑니다. λ가 0.21이면 끝까지 닿고, 점이 3개면 점 사이가 기둥에 닿습니다.  |
| [거리와 비용](packages/widgets/src/obstacle-cost.tsx)    | 거리 D, 시작 거리 ε, 비용을 매기는 법  | 기둥 속에서도 세기 1로 밀어냅니다. 닿는지만 보면 미는 방향이 없습니다.                    |
| [이웃한 점](packages/widgets/src/path-spread.tsx)        | 미는 점, 움직이는 법                   | 점 1개를 밀면 7개가 움직입니다.                                                           |
| [처음 경로](packages/widgets/src/chomp-starts.tsx)       | 옆으로 굽힌 거리, 고친 횟수            | 1.2 m에서 시작하면 기둥 사이에 끼이고 1.3 m에서 시작하면 바깥으로 돌아갑니다.             |
| [Panda 팔의 기록](packages/widgets/src/moveit-chomp.tsx) | 기둥의 거리, 중간 자세, 고친 횟수      | 기둥이 30 cm면 세 번 만에 비켜 갑니다. 26 cm면 200번을 반복해도 실패합니다.               |
| [경로 따라가기](packages/widgets/src/mj-chomp.tsx)       | 고친 횟수, 움직이는 시간               | 여유가 1.4 cm인 경로를 1초에 지나가면 팔이 기둥을 스칩니다. 4초에 지나가면 닿지 않습니다. |
| [3차원](packages/widgets/src/spatial-chomp.ts)           | 고친 횟수, Babylon.js와 CesiumJS       | 세 번 고치면 손끝이 기둥과 받침 사이로 지나갑니다.                                        |

계산은 [chomp.ts](packages/kinematics/src/chomp.ts)에 있습니다. [make_chomp_fixtures.m](packages/kinematics/fixtures/make_chomp_fixtures.m)이 GNU Octave로 만든 기준값과 [chomp.test.ts](packages/kinematics/test/chomp.test.ts)에서 비교합니다. 본문에 적은 MoveIt과 MuJoCo의 숫자는 [chomp-lesson.test.ts](packages/widgets/test/chomp-lesson.test.ts)와 [mj-chomp.test.ts](packages/widgets/test/mj-chomp.test.ts)가 확인합니다. 손으로 푼 예제는 [chomp.m](content/lessons/code/chomp.m)과 [chomp.sce](content/lessons/code/chomp.sce)로 다시 계산합니다. 실습 1의 경로는 [chomp.py](content/lessons/code/chomp.py)로도 고칩니다. [python.test.mjs](packages/widgets/test/python.test.mjs)가 이 프로그램을 Pyodide로 실행해 화면과 같은 숫자가 나오는지 확인합니다. Panda 팔의 기록은 [기록 프로그램](tools/moveit-chomp/README.md)이 MoveIt 2.15.2로 만들었습니다. PC에서 MoveIt 2를 켜는 명령은 Ubuntu 24.04의 Docker에서 끝까지 실행했습니다. 학습자 PC의 WSL에서는 컨테이너의 창이 뜨는 것까지 확인했습니다(93번).

</details>

- 숫자: 계산 모듈의 기준값은 모듈과 다른 방법으로 GNU Octave에서 구했습니다. 수업 글의 숫자도 테스트합니다. 지금 기준값은 클라우드의 Octave 8.4.0으로 만들었습니다. Octave 11.3.0으로 다시 만들어 비교했습니다(93번).
- MoveIt 2: 공식 Docker 이미지 `moveit/moveit2:lyrical-release`(MoveIt 2.15.2)로 Panda 팔의 CHOMP를 클라우드에서 실행했습니다. 실습에는 그때의 기록이 들어 있습니다. 학습자 PC에서는 메모리가 모자라 이미지를 받지 못했습니다(93번).
- 그림: 교재의 그림 8.2만 출처와 함께 실었습니다. 나머지 그림은 원문의 정의와 숫자로 계산해서 그렸습니다.
- Hermes에게 맡긴 PDF 두 개: Hermes가 PC에서 끝까지 읽고 쓴 노트에서 배울 내용을 골라 실습 두 개를 더했습니다. 라그랑주 역학 수업의 실습 4는 변하지 않는 각운동량(뇌터 정리)을, 해밀턴 역학 수업의 실습 4는 마찰과 일정한 토크가 있는 joint를 다룹니다. 그림은 옮기지 않았고 숫자는 이 저장소의 식으로 계산했습니다. 다른 에이전트가 식과 숫자를 따로 계산하고 두 사이트에서 실습을 따라 했습니다.

## Autoware로 배우는 자동차의 조향 (2026-12-22)

[Autoware 문서](https://docs.autoware.org/)를 바탕으로 [자율주행차는 앞바퀴를 얼마나 돌릴까요?](content/lessons/autoware.mdx)를 만들었습니다. 센서 데이터가 앞바퀴 각도가 되기까지의 길을 따라가고, 마지막 단계인 제어를 직접 계산합니다.

| 실습                                                      | 해 보는 것                                                             |
| --------------------------------------------------------- | ---------------------------------------------------------------------- |
| [구성 요소](packages/widgets/src/autoware-map.tsx)        | 한 부분을 끄고 어디까지 입력이 끊기는지 보기                           |
| [목표점](packages/widgets/src/steering-arc.tsx)           | 앞쪽의 한 점을 지나는 원과 앞바퀴 각도 구하기                          |
| [모퉁이](packages/widgets/src/pursuit-lab.tsx)            | 전방주시거리, 속력, 조향 지연에 따라 경로에서 벗어나는 거리 비교하기   |
| [실제 주행 기록](packages/widgets/src/autoware-drive.tsx) | Autoware 2.0.0이 MPC와 Pure Pursuit로 달린 기록을 수업의 식과 비교하기 |
| [미끄러운 모퉁이](packages/widgets/src/mj-car.tsx)        | MuJoCo의 자동차를 마찰 계수가 다른 바닥에서 돌게 하기                  |
| [차의 방향](packages/widgets/src/spatial-sensing.ts)      | 지도에 고정한 목표점을 Babylon.js와 CesiumJS에서 차의 좌표로 보기      |

PC에서 Autoware의 계획 시뮬레이션을 여는 순서도 실었습니다. 공식 이미지 2.0.0으로 Ubuntu 24.04에서 끝까지 실행해 확인했고, 실습의 주행 기록도 그때 만들었습니다. 학습자 PC의 WSL에서는 아직 실행하지 않았습니다. 다음 단계 43번입니다.

## 싣지 못하는 그림을 계산해서 다시 그리기 (2026-12-22)

이용 조건 때문에 싣지 못하고 글로만 소개하던 그림을 모든 수업에서 찾았습니다. 원문의 정의, 식, 숫자로 다시 계산해 실습 22개를 만들었습니다. 그림마다 원문 링크가 있고, 원문에 없어서 수업이 정한 값은 캡션에 적었습니다. 공통 틀은 [RebuiltFigure](packages/widgets/src/rebuilt-figure.tsx)입니다.

| 수업                                                               | 실습에서 해 보는 것                                           | 다시 계산한 원문                           |
| ------------------------------------------------------------------ | ------------------------------------------------------------- | ------------------------------------------ |
| [마찰 원뿔](content/lessons/friction-cone.mdx)                     | 렌치의 범위와 파지 품질 비교                                  | Stanford CS237B 파지 노트                  |
| [극좌표](content/lessons/polar-coordinates.mdx)                    | 나침반의 방위각을 월드 각도로 바꾸기                          | Favinger의 글                              |
| [가상 포텐셜 필드](content/lessons/virtual-potential-fields.mdx)   | 출발점 바꾸기, 막힌 곳에서 빠져나오기                         | 10.6절 영상, Columbia 강의                 |
| [격자 탐색](content/lessons/grid-search-heuristics.mdx)            | A\*가 노드를 꺼내는 순서                                      | 10.2.4절 영상                              |
| [C-Space의 위상](content/lessons/configuration-space-topology.mdx) | 펼친 조각의 가장자리, 북극을 지나는 점                        | 교재 표 2.2, 2.3.2절 영상                  |
| [로봇 비전](content/lessons/robot-vision.mdx)                      | 소실점, disparity와 깊이의 닮은 삼각형                        | Illinois CS 445, MIT 컴퓨터 비전 교재      |
| [YOLO 로봇 팔](content/lessons/yolo-robot-arm.mdx)                 | IoU의 등급, 수치 역기구학의 반복                              | Illinois CS 444, 6.2절 영상                |
| [LQR과 MPC](content/lessons/lqr-mpc.mdx)                           | 용수철 입력, 비용 곡선, 상태 가중치, 구간 수, 차로 복귀, 수레 | MIT, 워싱턴대, Stanford, UT Arlington 강의 |
| [칼만 필터](content/lessons/kalman-filter.mdx)                     | 분포를 곡선과 접선에 통과시키기                               | Berkeley CS 287(2013년 가을)               |
| [파티클 필터](content/lessons/particle-filter.mdx)                 | 문을 두 번 감지해 위치 가려내기                               | Berkeley CS 287(2019년 가을)               |
| [SLAM](content/lessons/slam.mdx)                                   | 복도 예제를 그래프로 그려 맞추기                              | 영문 위키백과                              |
| [비유클리드 기하](content/lessons/non-euclidean.mdx)               | 두 원판에 그린 같은 측지선                                    | 영문 위키백과                              |
| [브라우저의 MuJoCo](content/lessons/mujoco-wasm.mdx)               | 빌드할 때와 실행할 때의 파일                                  | DeepWiki                                   |

## 검색 API와 FastAPI 공식 지침 (2026-12-22)

[FastAPI의 AI 개발 안내](https://fastapi.tiangolo.com/ai-development/)에 맞춰 [검색 API](tools/search/README.md)를 고쳤습니다. 서버는 시작할 때 접속 정보와 색인 파일을 한 번 읽습니다. `fastapi dev`, Gunicorn, `opensearch.py serve`가 같은 앱을 실행합니다. Codex와 Claude Code는 `fastapi` 스킬을 거쳐 설치된 버전의 공식 지침을 읽습니다.

## LQR과 MPC의 일곱 실습과 원문 대조 (2026-12-21)

[LQR과 MPC 수업](content/lessons/lqr-mpc.mdx)에 예제와 강의의 표기·조건 차이를 넣었습니다. MIT의 이산시간 식과 워싱턴대 19쪽부터 24쪽까지를 잇는 [LqrBackward](packages/widgets/src/lqr-backward.tsx)는 기존 jointLqrHorizon과 같은 계산을 사용합니다. 두 입력과 끝 오차는 GNU Octave와 Scilab의 lqr_horizon 예제로 확인할 수 있습니다. 워싱턴대의 이득 부호와 Caltech의 1 cm 가중치는 원본 페이지 이미지로 확인했습니다. 접근이 제한된 ScienceDirect 자료는 출처 기록에 남은 공개 범위만 사용했습니다.

## LQR과 MPC에서 비용을 읽는 순서 (2026-12-21)

[LQR과 MPC 수업](content/lessons/lqr-mpc.mdx)에서 MIT의 위치 응답과 제곱 오차, Berkeley의 구간 근사, Stanford의 현재 비용과 남은 비용을 각각 본문에서 확인합니다. 원문에서 인용한 문장, 직접 계산한 도표, 4° joint 예제를 구분했습니다. 다음 수업에서도 참고 쪽을 소개할 때는 그 쪽에서 던진 질문과 가정, 기호의 뜻, 예제에 대입하는 과정을 같은 자리에 설명합니다.

## MuJoCo MPC와 Predictive Sampling (2026-12-21)

[MuJoCo MPC 수업](content/lessons/mujoco-mpc.mdx)에서 네 계획을 비교하고, 1초에 물체를 밀어 재계획합니다. [후보 선택](packages/kinematics/src/mujoco-mpc.ts)은 TypeScript로, [각 칸의 운동](packages/widgets/src/mjpc-model.ts)은 MuJoCo WebAssembly로 계산합니다. 원문 알고리즘 4에 따라 기준 후보를 포함해 총 N개를 평가합니다. 수업은 1축 모델의 이동 직후 상태에 비용을 매깁니다.

## Windows Hermes 자동 연결 (2026-12-21)

[연결 안내](CONNECT.md)에 따라 Windows에서 한 번 등록하면 Hermes Agent가 SSH 연결과 일회용 인증 티켓을 관리합니다. 클라우드에서는 `scripts/hermes-ssh`를 통해 기존 기본 프로필과 대화를 사용합니다. 수동 연결은 복구용으로 남겼습니다. 환경 ID와 인증 정보는 저장소에 올리지 않습니다.

## MIT Cheetah 3와 접촉 힘 계획 (2026-12-21)

[LQR과 MPC](content/lessons/lqr-mpc.mdx) 실습 9에서 **두 발**과 **모두 공중**을 차례로 누릅니다. 끝 속도 가중치가 3이면 첫 구간의 수직 반력 합이 421.4 N에서 737.45 N으로 커집니다. **한 발**을 누르면 666 N에서 멈춥니다. 40 ms씩 두 구간의 수직 속도만 계산하는 수업용 예제입니다. 수평 힘을 두 방향으로 나눠 제한할 때의 차이는 [마찰 원뿔](content/lessons/friction-cone.mdx) 실습과 연결했습니다.

[자료 목록](content/lessons/sources.md)에 학습자가 보낸 다섯 주소와 DOI `10.1109/IROS.2018.8594448`을 모았습니다. MIT에서 서지를 확인했습니다. 쪽수와 식은 공동 저자 Patrick Wensing이 공개한 8쪽 원고를 따릅니다. IEEE Xplore 인용 목록과 ACM 서지 페이지는 직접 확인하지 못했습니다.

논문 식 (4)는 원문의 부호를 유지했습니다. 지면 반력이 만드는 외력 토크와 다른 부하가 없는 정적 평형에서 모터가 내는 토크를 구분했습니다.

Windows와 Linux에서 `cheetah_contact.m`과 `cheetah_contact.sce`의 출력이 일치했습니다. GNU Octave의 `qp`와 Modern Robotics의 `EulerStep`으로 기준값을 구했습니다. Next.js와 Docusaurus의 정적 빌드를 390 px와 1280 px에서 열어 30가지 설정의 힘, 속도와 화살표 길이를 대조했습니다.

## MuJoCo와 Predictive Sampling (2026-12-21)

Howell 외의 arXiv:2212.00541 초판과 개정판을 대조했습니다. [LQR과 MPC](content/lessons/lqr-mpc.mdx) 실습 2에서 **MuJoCo 불러오기**와 **Predictive Sampling**을 차례로 누릅니다. 회전 joint를 4°에서 출발시켜 두 명령을 한 쌍으로 시험합니다. 두 번째 탐색은 첫 명령을 실행하기 전에 같은 상태에서 계획을 다시 고릅니다. 후보 수는 개정판 6쪽 알고리즘 4를 따릅니다. 실습 8에서는 같은 세 후보를 놓고 MPPI의 가중평균과 비교합니다.

`predictive_sampling.m`과 `predictive_sampling.sce`를 Windows와 Linux에서 실행했습니다. 두 환경에서 Octave와 Scilab의 출력이 일치했습니다. `make_predictive_sampling_fixtures.m`은 행렬 지수함수와 Modern Robotics의 `MatrixExp3`로 각도를 따로 구합니다. 두 환경에서 만든 `predictive-sampling.json`의 SHA-256이 일치했습니다.

## AutoRally와 MPPI (2026-12-21)

[LQR과 MPC](content/lessons/lqr-mpc.mdx) 실습 8에서 세 각속도를 가중평균한 뒤 예측한 위치와 세 후보의 위치를 가중평균한 결과를 비교합니다. 실제 차가 미끄러질 때의 차체 방향과 이동 방향을 별도 그림으로 설명했습니다. 실습은 옆으로 미끄러지지 않는 바퀴를 가정합니다. [자료 목록](content/lessons/sources.md)에서 ICRA 2016의 공개 초록과 후속 연구의 계산 절차를 구분했습니다.

Windows와 Linux에서 GNU Octave와 Scilab 예제의 출력이 일치했습니다. Modern Robotics의 `MatrixExp6`로 기준값을 만들었습니다. 두 사이트의 정적 빌드에서 390 px와 1280 px로 조작하고 각 조건에서 위치와 막대 길이를 기준값과 대조했습니다.

## 두 구간 MPC와 OSQP (2026-12-21)

[OSQP 수업](content/lessons/osqp.mdx)은 [LQR과 MPC](content/lessons/lqr-mpc.mdx)의 4° 오차를 사용합니다. 브라우저에서는 논문 알고리즘 1을 두 입력에 맞춰 풀고 [PC 예제](tools/osqp/verify.py)에서는 OSQP 패키지로 같은 문제를 풉니다. 원문 그림의 판독값과 수업에서 새로 계산한 joint 예제를 구별합니다.

[MIT DSpace](https://dspace.mit.edu/handle/1721.1/131868)와 [Princeton의 출판 기록](https://collaborate.princeton.edu/en/publications/osqp-an-operator-splitting-solver-for-quadratic-programs/)은 같은 논문입니다. [출판본 663쪽 표 7](https://web.stanford.edu/~boyd/papers/pdf/osqp.pdf#page=27)의 MPC 실험에서 계산 시간과 평균 반복 횟수를 나란히 비교합니다. 두 구간 예제에서는 반복 후보와 사영한 두 값을 React Three Fiber와 Babylon.js에서 대조합니다.

## Open Navigation과 창고 점검 실습 (2026-12-19)

[새 수업](content/lessons/opennav.mdx)에서는 같은 창고를 CVAT 영상 주석, CloudCompare의 Point Cloud, Nav2 지도에서 찾아봅니다. 카트 관측을 얼마 동안 유지하는지에 따라 경로가 어떻게 바뀌는지 비교합니다. [PC 실습](tools/opennav/README.md)은 합성 자료를 사용합니다.

## Gazebo와 RViz에서 LiDAR 관측 비교 (2026-12-19)

[새 수업](content/lessons/rviz-gazebo.mdx)에서 같은 다섯 광선을 Gazebo의 월드와 RViz의 고정 좌표계에서 비교합니다. 센서가 측정한 값과 ROS 2를 거쳐 표시된 점을 구분합니다. PC용 [예제 파일](tools/rviz-gazebo/README.md)은 ROS 2 Lyrical과 Gazebo Jetty 기준입니다.

## 모든 실습 수업의 3D 보기와 NumPy (2026-12-19)

두 사이트의 실습 22개에서 평면도, Babylon.js, CesiumJS를 번갈아 사용할 수 있습니다. 점검 로봇은 기존 `#views`, 나머지 수업은 `#spatial`에서 시작합니다. [3R 로봇 팔](content/lessons/forward-kinematics-3r.mdx) 등 수업별 모형은 같은 위치를 작업장과 지구 중심 좌표로 보여 줍니다. [NumFOCUS 지원 프로젝트](https://numfocus.org/sponsored-projects)인 NumPy의 배열과 연산을 모든 수업의 Python 예제에 사용합니다. [배포 파일과 라이선스](third_party/pyodide/README.md)는 Pyodide 버전과 함께 관리합니다.

## 점검 로봇의 디지털 트윈 (2026-12-19)

[실습](content/lessons/robot-digital-twin.mdx)에서 원을 따라가는 점검 로봇의 모의 주행 기록을 평면도와 Babylon.js, CesiumJS로 확인합니다. 같은 시각의 작업장 좌표와 지구 중심 좌표를 비교합니다.

## GeoLite 파일로 IP 주소 조회 (2026-12-19)

두 사이트 [학습 안내](content/lessons/intro.md)의 `#geolite`에서 MaxMind의 연습용 파일이나 직접 선택한 MMDB로 조회합니다. WP Statistics의 gzip 파일과 P3TERX의 Country, City, ASN 형식을 지원합니다. 방문자를 자동으로 조회하지 않습니다. [테스트 자료](third_party/maxmind-test)는 실습 전용입니다.

## 브라우저에서 Python 예제 실행 (2026-12-19)

실습 수업 21개에 [Pyodide](https://pyodide.org/en/stable/) 예제를 추가했습니다. 두 사이트의 CodeMirror에서 편집하고 실행합니다. GNU Octave와 Scilab에는 기존 원본 실행 결과를 유지합니다. Python 예제 원본은 `content/lessons/code/`에 있습니다. 추가 방법과 실행 한도는 [README 2.7절](README.md#27-브라우저에서-python-예제-실행)에 정리했습니다.

## 구면좌표로 로봇 팔의 방향과 속력 구하기 (2026-12-19)

[구면좌표 실습](content/lessons/spherical-coordinates.mdx)은 원통좌표 수업에서 들어 올린 물체를 거리와 두 각으로 찾습니다. 수업은 OpenStax의 각도 표기를 따릅니다. 미적분학과 전자기학의 기호를 바꾸고 극각과 고도각을 구별합니다. MuJoCo는 RRP 팔의 극각을 1°씩 바꿔 181개 자세에서 순간 속도를 계산합니다. GNU Octave의 Modern Robotics로 위치와 속도를 따로 검증합니다.

## 원통좌표로 로봇 팔의 위치와 속력 구하기 (2026-12-19)

[원통좌표 실습](content/lessons/cylindrical-coordinates.mdx)은 극좌표 수업에서 본 위치에 높이를 더합니다. 위에서 본 그림과 세로 단면을 비교하고, 3D에서 좌표 하나씩을 고정합니다. MuJoCo에서는 RPP 로봇 팔의 반지름을 바꿔 End-effector의 속력을 확인합니다.

## Husky로 Git 훅 관리 (2026-12-19)

[README 2.3절](README.md#23-커밋과-pr-검사)에 설치와 확인 방법을 정리했습니다. 개발 환경에서 `pnpm install`을 실행하면 Husky가 Git 훅을 연결합니다. 검사 항목은 [pre-commit 설정](.pre-commit-config.yaml)에서 관리합니다. CI와 별도 Git 훅을 쓰는 환경은 자동 설치에서 제외합니다.

## 두 학습 사이트의 릴리스 (2026-12-19)

[GitOps 절차](tools/release/README.md#gitops)를 추가했습니다. Pages 배포 후 후보가 있으면 `release-preview`에 배포본, 체크섬과 변경 내역이 저장됩니다. 같은 커밋과 버전의 태그를 새로 푸시할 때만 GitHub 릴리스를 공개합니다.

## 커밋할 파일 검사 (2026-12-19)

[README 2.3절](README.md#23-커밋과-pr-검사)에 설치 순서를 적었습니다. 기존 pre-commit 훅으로 lint-staged를 실행합니다. Prettier는 서식을 검사하고, ESLint는 `apps/web`과 `packages/ui`에서 TypeScript와 TSX도 검사합니다. GitHub Actions에서는 PR에 포함된 파일을 검사합니다.

## 검색 API와 프로젝트 검사 (2026-12-19)

기존 검색 API를 FastAPI로 옮기고, 여기서 내보낸 OpenAPI 문서로 두 사이트가 쓰는 타입과 검증 코드를 생성합니다. 커밋 검사와 공급망 검증을 추가합니다. GitHub Pages에서는 기기 안에서 검색하는 기본 설정을 유지합니다.

## 의존성과 브라우저 점검 (2026-12-19)

[README 2절](README.md)에 점검 명령을 정리했습니다. `pnpm deps:check`는 선언한 버전 범위 안에서 후보를 찾습니다. `pnpm deps:latest`는 고정 버전과 주요 버전 변경도 보여 줍니다. 두 명령 모두 조회만 합니다. 사이트별 빌드 대상은 `pnpm browsers:web`과 `pnpm browsers:docs`로 확인합니다.

## Kalman gain 표기 (2026-12-19)

본문과 실습 화면에서 Kalman gain으로 통일했습니다. 칼만 필터와 SLAM 수업에서는 K로 씁니다. LQG 실습에서는 Kalman gain을 L로, 제어 이득을 K로 씁니다.

## 수업별 수식과 기호 읽기 (2026-12-19)

수학 보충 수업 두 편을 포함한 19개 수업에 대표 식의 풀이와 기호표를 넣었습니다. 본문에서 같은 문자를 다른 뜻으로 쓸 때는 해당 식 옆에서 설명합니다. 예를 들어 [카메라](https://kwangseok-won.github.io/ai-robotics-study/lessons/robot-vision/#math-guide)와 [칼만 필터](https://kwangseok-won.github.io/ai-robotics-study/lessons/kalman-filter/#math-guide)에서 K의 뜻이 다릅니다.

두 사이트에서 수식 확대 창의 **이 수업의 기호**를 펼치면 본문 기호표를 볼 수 있습니다. 표의 두 열에 **기호**와 **이 수업에서의 뜻**이라는 머리글을 붙입니다. 검색과 목차에서는 각 수업의 **수식과 기호 읽기**로 연결합니다.

## 수학 보충 수업 두 편 (2026-12-19)

[행렬식과 그레이디언트](content/lessons/determinant-gradient.mdx)에서는 정사각형의 넓이, 비용의 1차 근사와 2R 팔의 속도를 다룹니다. Modern Robotics 2017년 5월 공개본 172쪽과 174쪽의 원본 그림 두 개를 실었습니다. 교재의 GNU Octave 코드로 15개 자세를 확인하고, MuJoCo로 361개 자세에서 자코비안의 두 열을 측정합니다.

[노름과 확률](content/lessons/norm-softmax.mdx)에서는 같은 오차를 세 가지 노름으로 잽니다. 그리스 문자 24개를 표로 모았습니다. 소프트맥스의 온도와 점수의 공통 이동량을 조절하고 MuJoCo 거리 센서의 관측을 점유 확률로 바꿉니다. 거리는 엔진이 한 번 계산합니다. 관측 횟수를 바꿀 때는 조건부 독립인 관측이 같은 결과를 반복했다고 가정합니다.

원본 보고서 파일은 저장소에 넣지 않았습니다. 각 수업에 넣은 GNU Octave와 Scilab 예제의 출력은 서로 일치합니다. 두 사이트에서 320px와 390px 터치 화면, 1280px 화면을 검사했습니다. 표를 정렬한 직후에도 머리글의 글자가 잘 보이도록 색 대비를 높였습니다.

## 수업 문단의 영문 주소 (2026-12-19)

두 사이트의 본문 제목, 목차, 검색 결과와 링크 미리보기가 같은 영문 주소를 사용합니다. 예를 들어 [RRRP 로봇 팔](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/yolo-robot-arm/#rrrp-arm)의 주소는 `#rrrp-arm`입니다. 한글로 저장한 기존 북마크도 원래 문단으로 연결됩니다.

새 문단의 짧은 영문 이름은 `packages/widgets/src/lesson-anchors.mjs`에서 정합니다. 제목을 고칠 때는 기존 영문 이름을 유지합니다. 2026-12-19 전에 한글 주소로 공개된 제목을 고치면 같은 파일의 `formerFragments`에 옛 한글 주소를 적습니다. 별도 이름이 없는 새 제목에는 다른 문단의 순서에 영향을 받지 않는 주소가 자동으로 붙습니다.

## 수업별 데이터 탐색과 모바일 미리보기 (2026-12-19)

두 사이트의 20개 페이지에서 TanStack Table로 주요 값을 정렬하고 TanStack Charts로 그래프를 그립니다. 전체 표를 열 때만 AG Grid Community를 불러옵니다. 첫 열의 값을 검색하거나 정렬한 뒤에도 선택한 행은 같은 측정값을 가리킵니다.

MuJoCo 수업 17개에서는 그래프나 행을 고르면 재생 시각이나 입력값이 바뀝니다. [격자 탐색](content/lessons/grid-search-heuristics.mdx)에서 8방향 경로의 6번 자세를 고르면 팔과 원판이 겹칩니다. 학습 안내, 용어집, 참고 자료 명단에서는 두 사이트가 빌드할 때 원문 표에서 값을 읽습니다. 원문 표의 제목을 바꾸면 `remark-lesson-data.ts`와 `reference-data.test.tsx`도 확인합니다.

모바일에서 링크나 링크가 걸린 그림을 0.4초간 누르면 Floating UI 미리보기가 열립니다. 링크를 짧게 누르면 바로 이동합니다. 링크가 없는 그림은 한 번 누릅니다. 두 사이트를 Chromium의 터치 화면과 데스크톱 화면에서 확인했습니다.

## MuJoCo 실습 데이터 비교 (2026-12-19)

[LQR과 MPC](content/lessons/lqr-mpc.mdx)와 [Riccati 방정식](content/lessons/riccati.mdx)의 MuJoCo 실습에서 **표와 그래프로 차이 비교**를 누르면 이상적 모델과의 차이를 볼 수 있습니다. TanStack Table은 주요 시점을 정렬합니다. TanStack Charts는 전체 곡선을 그립니다. AG Grid Community는 전체 표를 펼칠 때만 불러옵니다. 시간 검색은 그 표에만 적용됩니다. 그래프와 표에서 고른 시각을 재생 위치에 연결했습니다.

[프로젝트 스킬 사용법](README.md#4-ai-에이전트로-작업하기)을 추가했습니다. Codex와 Claude Code의 스킬은 설치한 TanStack 패키지의 문서와 AG Grid의 Community용 지침을 참조합니다. 전역 설정과 기존 에이전트 지침은 유지했습니다. 두 사이트의 정적 빌드와 6개 제어 설정의 계산을 검사했습니다. Riccati 실습에서 끝 가중치가 0이면 1.52초와 1.53초 사이에 두 곡선이 교차합니다.

## Riccati 방정식 보충 수업 (2026-12-18)

학습자가 보낸 두 Wikipedia 문서, Brown 대학교의 두 강의 페이지와 arXiv:2502.20688v1을 [Riccati 방정식으로 joint의 속도 정하기](content/lessons/riccati.mdx)에 반영했습니다. 초기값에 따른 해와 접선, 남은 시간에 따라 달라지는 이득, 0.01초마다 명령을 갱신하는 MuJoCo의 회전 joint를 비교합니다. Brown 원본은 연결 시간이 초과되어 Mathematica는 2025년, Maple은 2020년의 보관본을 확인했습니다. 예제 4의 방향장을 식에서 다시 그렸습니다.

GNU Octave 9.4.0과 Scilab 2024.1.0의 실행 결과가 일치했습니다. 두 사이트의 Chromium 390px 및 1280px 화면에서 첫 실습 93가지와 두 번째 실습 63가지를 검증했습니다. MuJoCo는 세 가지 끝 가중치에 대해 각각 201개 시점의 값을 독립적으로 계산해 비교했습니다.

## YOLO 로봇 팔 수업 수정 (2026-12-06)

학습자가 지정한 표기 Scene, joint, End-effector를 용어집과 수업 화면에 반영했습니다. YOLO 수업에 로봇 비전의 카메라 실습, Modern Robotics 그림 2.13, 4.12, 6.1과 연습문제 4.2의 조건을 넣었습니다. 두 사이트를 GitHub Pages 경로로 빌드했고, Chromium에서 너비 390 px와 1280 px로 그림 로딩과 카메라 조작을 확인했습니다. 테스트 133개를 통과했습니다. 변경 사항은 클라우드 작업 브랜치에 있습니다.

## Codex에게 Python 예제를 넘기는 방법 (2026-12-23)

지금 넘길 일은 없습니다. 81번의 새 수업 다섯 개에 들어갈 Python 예제는 Claude Code 클라우드 세션이 만들었습니다(83번). Pyodide는 클라우드 세션의 Node.js에서도 실행됩니다. `pnpm --filter @workspace/widgets exec vitest run test/python.test.mjs`가 모든 예제를 실행합니다.

나중에 Codex에게 맡길 예제가 생기면 이 절에 수업 이름, 계산할 것, 바꿀 줄, 바꾸기 전과 뒤의 출력을 적습니다. Codex는 다음 순서로 만듭니다. 예제를 넣는 방법과 실행 한도는 [README 2.7절](README.md#27-브라우저에서-python-예제-실행)에 있습니다.

1. main의 최신 커밋에서 브랜치 `codex/python-examples`를 만듭니다.
2. `content/lessons/code/<수업>.py`를 25\~60줄로 씁니다. 패키지는 NumPy만 씁니다. 학습자가 바꾸는 값은 맨 위의 한 줄에 둡니다. 이름, 주석, 출력은 영어로 씁니다.
3. 수업의 `## GNU Octave와 Scilab으로 확인하기` 바로 앞에 `## Python으로 직접 실행하기`를 넣습니다. 무엇을 계산하는지, 어느 줄을 바꾸면 무엇이 달라지는지 쓰고 코드 블록을 둡니다. 코드 블록은 `.py` 파일과 글자까지 같아야 합니다. [Autoware 수업](content/lessons/autoware.mdx#python)이 본보기입니다.
4. `packages/widgets/test/python.test.mjs`에 시험 한 줄을 더합니다. 수업 이름, 바꾼 줄, 바꾸기 전과 뒤의 출력을 적습니다.
5. `pnpm --filter @workspace/widgets test`, `python3 tools/lessons/check_tildes.py`, `pnpm format:check`를 실행합니다. 두 사이트의 개발 서버에서 **실행**을 눌러 출력을 확인합니다. 화면 폭 390 px에서도 봅니다.
6. 커밋하고 `codex/python-examples`를 올립니다.

## 진행 중인 요청

학습자가 2026-12-04 오전에 다음을 요청했습니다.

1. 선택지 질문의 대기 시간을 늘립니다. `agent.clarify_timeout`을 1800초로 바꿨습니다. 완료했습니다.
2. 조회할 사이트를 추가합니다. DigiKey(https://www.digikey.com/)와 DigiKey 유튜브 채널입니다.
3. 용어 규칙을 추가합니다. LLM식 직역 어투를 피하고 업계 관례 용어와 MathJax 표기를 우선합니다. 다음 사이트의 용어를 확인합니다.
   - https://ttlab.hopto.org/blog/tag/robotics
   - https://www.techrraforming.com/tracks
   - https://wikidocs.net/book/22010
   - https://wikidocs.net/book/6651
   - https://wikidocs.net/book/14021
   - https://wikidocs.net/book/9091
   - https://pythonprogramming.net/robotics-raspberry-pi-tutorial-gopigo-introduction/ (17번에서 추가)
   - https://wikidocs.net/book/5942 (17번에서 추가)
   - https://pasus.tistory.com/m/35 (17번에서 추가)
   - https://jinyongjeong.github.io/about/ (18번에서 추가)
4. 사이트 조회가 막히면 시도할 방법을 추가합니다. LangChain Deep Agents의 브라우저 사용과 OpenCode Browse입니다.
5. 페이지 스택에 Prettier 설정을 추가합니다. prettier-plugin-tailwindcss(다른 플러그인보다 마지막에 로드)와 `.editorconfig`입니다.
6. Next.js + shadcn/ui 결과물과 Docusaurus 결과물을 같은 수업 하나로 비교합니다.
7. Codex Cloud 환경 오류를 브라우저(Brave)에서 대신 해결합니다.
8. 학습자는 입문자입니다. 학습 자료에는 정확한 시각적 인터랙티브 실습 자료를 함께 만듭니다. MATLAB 대신 GNU Octave와 Scilab을 씁니다.
9. 위험 작업(dangerous)이 아니면 승인을 묻지 않고 실행합니다. 기준은 Claude Code의 auto mode입니다. Hermes의 `approvals.smart_policy`에 이 기준을 넣었고 `approvals.timeout`을 1800초로 늘렸습니다. 완료했습니다.
10. 휴대폰에서 이 PC의 Octave, Scilab 작업을 맡길 수 있게 Claude Code 원격 제어(Remote Control)를 켭니다. 2026-12-04 15:32 KST에 `C:\opt\hermes\study`에서 `claude remote-control --name ai-robotics-study --permission-mode auto`(same-dir)로 실행했습니다. Hermes가 띄운 프로세스라 Hermes 앱을 종료하면 함께 꺼집니다. 완료했습니다.
11. 데스크톱, 원격 제어, 클라우드에서 이 저장소를 쓰는 방법을 README.md에 씁니다. 적은 명령은 모두 실행해 확인했습니다. 완료했습니다.
12. 원격 제어를 다시 켜고(Hermes 재시작으로 꺼졌습니다), OpenManus의 Browser Use CLI(`uvx browser-use --cli-mcp`)와 WSL의 ROS 2 컨테이너(`python-book-ros:lyrical-sys`)를 실행합니다. MuJoCo 3.17.0(`C:\opt\usr\mujoco`)과 함께 AGENTS.md, README.md에 기록했습니다. 2026-12-04 16:00 KST 무렵 세 프로세스 모두 실행 중입니다. 완료했습니다.
13. 다음 수업을 이어서 씁니다. 두 번째 수업 `content/lessons/matrix-exponential.mdx`(회전과 강체 운동의 행렬 지수)를 만들었습니다. 완료했습니다.
14. 휴대폰에서 GNU Octave, Scilab Xcos, MuJoCo를 원격 제어할 수 있는지 확인합니다. 2026-12-04 오후에 Claude Code 클라우드 세션에서 확인했고, 사용법을 README.md 4.4절에 적었습니다. 완료했습니다.
15. 만든 학습 자료를 미리 빌드해 두고 휴대폰에서 원격으로 바로 볼 수 있게 합니다. 학습자 원문: "제작된 학습자료를 미리 Transpile 해 놓아, 모바일에서 원격으로 바로 조회할 수 있어야 한다". 두 사이트를 GitHub Pages에 올렸습니다. 완료했습니다.
16. 학습 자료를 만들 때 영문 위키백과("학습자료를 제작할 때 영문 wikipedia.org도 참고한다")와 다른 .edu 강의 자료도 참고합니다. 수업에 쓴 도메인은 다음 주제를 준비할 때 찾아볼 명단으로 관리합니다. MIT OCW는 "모든 진도가 올라와 있으면서 내용이 정확한 것 중에서 가장 최근 학기 자료 위주로" 씁니다. fau.edu는 Retrieval fallback이 필요할 수 있습니다. 명단, 수업 보강, AGENTS.md 반영을 마쳤습니다. 완료했습니다.
17. 용어 규칙 사이트(3번)에 세 곳을 추가합니다. 핵심 교재(Modern Robotics, Dive into Deep Learning)의 내용이 틀렸거나, 빠졌거나, 어려워서 선행지식이 필요하면 용어 규칙 사이트의 내용도 학습 자료에 결합합니다. compmath.korea.ac.kr도 학습 참고 자료로 명단에 넣습니다. 학습자 원문: "용어규칙 사이트에 들어있는 내용 또한 학습자료 생성에 결합한다", "https://compmath.korea.ac.kr 도 학습 참고자료로써 .ac.kr 규칙에 따라 관리목록에 넣는다". 규칙과 명단 반영은 완료했습니다. 새 사이트 가운데 클라우드에서 열리는 두 곳의 확인과 재집계는 18번에서 했습니다. WikiDocs 책 5942는 남았습니다.
18. 학습자가 클라우드 환경의 네트워크를 모든 호스트 허용으로 바꿨습니다. MIT OCW 18.06 Linear Algebra(2010년 봄)를 선행지식 보충 자료 후보로, Jinyong Jeong의 블로그를 보충 자료이자 용어 자료로 추가합니다. 학습자 원문: "잠재적 선행 보충 자료 https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/", "보충 및 용어자료 https://jinyongjeong.github.io/about/". 명단 반영과 용어 재집계는 완료했습니다. WikiDocs 책 5942는 학습자 PC에서 셉니다.
19. wikidocs.net의 Cloudflare 확인 화면을 우회해 WikiDocs 책 5942를 받아 봅니다. 학습자 원문: "wikidocs.net에 우회 시도". 사이트의 보호 장치를 무력화하지 않는 경로는 클라우드에서 모두 막혀 있었습니다. 웹 검색으로 제목만 확인했습니다. 책 내용은 학습자 PC에서 받습니다.
20. 다음 페이지를 학습 보강 자료로 씁니다. 학습자 원문: "아래의 내용도 학습 보강 자료로 사용". 명단과 수업 1, 2에 반영했습니다. 24번에서 PR #3으로 main에 합쳤습니다.
    - https://en.wikipedia.org/wiki/Robotics
    - https://web.pdx.edu/~erdman/
    - https://textbooks.math.gatech.edu/ila/
    - https://web.mit.edu/8.286/www/lecn18/
    - https://web.mit.edu/8.286/www/index.html
21. 컴퓨터 비전(computer vision) 자료를 추가합니다. 위키백과 문서 네 편은 학습 자료로 씁니다. 나머지 다섯 페이지는 컴퓨터 비전에 관해 참고만 하는 자료입니다. 학습자 원문: "학습 자료 추가", "아래는 Computer Vision 관련 참고만 하는 자료". 명단과 수업 1, 2에 반영했습니다. 24번에서 PR #3으로 main에 합쳤습니다.
    - https://en.wikipedia.org/wiki/Outline_of_computer_vision
    - https://en.wikipedia.org/wiki/Pose_(computer_vision)
    - https://en.wikipedia.org/wiki/Fundamental_matrix_(computer_vision)
    - https://en.wikipedia.org/wiki/Feature_(computer_vision)
    - 참고만 하는 자료: https://hai.stanford.edu/ai-definitions/what-is-computer-vision
    - 참고만 하는 자료: https://www.ibm.com/think/topics/computer-vision
    - 참고만 하는 자료: https://azure.microsoft.com/en-us/resources/cloud-computing-dictionary/what-is-computer-vision/
    - 참고만 하는 자료: https://aws.amazon.com/what-is/computer-vision/
    - 참고만 하는 자료: https://www.intel.com/content/www/us/en/learn/what-is-computer-vision.html
22. 2026년 12월 5일에는 《Deep Learning》 웹판과 2017년 PDF 인쇄본을 함께 주교재로 지정했습니다. 24번에서 PR #3으로 반영했습니다. 12월 28일부터 두 판 모두 보충 자료로 옮기고 딥러닝 주교재를 D2L로 바꿨습니다.
23. Turborepo(https://turborepo.dev/)를 적용해도 지장이 없으면 프로젝트에 설치합니다. 학습자 원문: "https://turborepo.dev/ 적용해도 지장 없으면 프로젝트에 설치". turbo 2.11.11은 이미 설치되어 있었습니다(shadcn/ui 모노레포 템플릿). 지장이 없음을 확인하고 최신판 2.11.13으로 올렸습니다. 24번에서 PR #3으로 main에 합쳤습니다.
24. Turborepo와 Next.js의 익명 사용 통계(telemetry)를 끕니다. 그리고 20번부터 23번까지의 작업을 PR로 만들어 main에 합치고 GitHub Pages 배포를 확인합니다. 21번의 컴퓨터 비전 학습 자료도 여기에 들어 있습니다. 학습자 원문: "`pnpm exec turbo telemetry disable`", "https://nextjs.org/telemetry#how-do-i-opt-out", "Computer Vision 학습 자료도 PR -> merge -> GitHub Pages 배포". PR #3으로 합쳤고 Pages 배포를 확인했습니다. 학습자 PC의 통계 끄기(다음 단계 18)와 Codex Cloud의 변수(다음 단계 19)가 남았습니다.
25. 다음 주제인 로봇 비전(robot vision) 수업을 만들고, PR로 main에 합친 뒤 배포합니다. 두 사이트에 다크 테마(dark theme)를 넣고 밝기도 조절할 수 있게 합니다. 학습자 원문: "다음 주제인 로봇 비전(robot vision) 제작 - PR - merge - 배포", "다크 테마를 추가하되, 밝기 조절도 할 수 있도록". PR #4로 합쳤고 Pages 배포를 확인했습니다.
26. 로봇 팔(robot arm)에 Ultralytics YOLO(COCO로 학습한 객체 검출 모델)를 적용한 예제를 만듭니다. 학습자 원문: "Robot Arm에 YOLO/COCO (https://www.ultralytics.com/)를 적용한 예제 제작". 수업 4와 Python 예제 `apps/yolo-arm`을 만들어 브랜치 `claude/keen-davinci-l8if32`에 push했습니다. 27번에서 PR #5로 main에 합쳤고 사이트에 올렸습니다.
27. 26번의 수업 4와 예제를 PR로 main에 합치고 사이트에 올립니다. 학습자 원문: "PR 및 merge하여 사이트에 올릴 것". PR #5로 합쳤고 Pages 배포와 온라인 확인을 마쳤습니다.
28. 학습 자료를 만들 때 참고하는 wikidocs.net 주소들을 Hermes에서 Retrieval fallback으로 조회합니다. 학습자 원문: "학습자료 생성에 참고하는 wikidocs.net 주소들을 hermes를 통해서 Retrieval fallback으로 조회". 클라우드 세션(Codex)에서는 프록시가 wikidocs.net을 막아서, 학습자가 그 대화를 학습자 PC의 Hermes로 옮겼습니다. 완료했습니다.
29. styled-jsx가 구문 강조(syntax highlighting)를 해 주는 확장이나 `/* css */` 같은 방법을 제공하면 이 프로젝트에 도입합니다. 학습자 원문: "[styled-jsx](https://nextjs.org/blog/styling-next-with-styled-jsx)가 syntax highlighting을 해 주는 Extension이나 /* css */ 같은 방법을 제공한다면, `ai-robotics-study` 프로젝트에 도입". 함께 준 문서는 https://nextjs.org/docs/app/guides/css-in-js#styled-jsx 입니다. Next.js 판에 도입하고 VS Code 권장 확장을 더해 브랜치에 push했습니다. 30번에서 PR #7로 main에 합쳤습니다.
30. 29번의 작업을 PR로 main에 합치고 배포합니다. Docusaurus 판에도 styled-jsx를 넣습니다. 18번 상태에 적은 `opt` 폴더 문제를 해결합니다. 학습자 원문: "PR - merge - 배포", "docusaurus 판에도 styled-jsx", "`HANDOFF.md` 상태 18번 접속: 에서 원격 제어 목록의 PC 폴더 `opt`는 여전히 클라우드 세션에 제공되지 않아서(not_available) PC로 넘기지 못했습니다. 해결하시오". PR #7(https://github.com/Kwangseok-Won/ai-robotics-study/pull/7)로 main에 합치고 배포를 확인했습니다. Copilot 리뷰가 찾은 규칙 문장은 PR #8(https://github.com/Kwangseok-Won/ai-robotics-study/pull/8)로 고쳐 합쳤습니다.
31. Docusaurus 판(`apps/docs`)에서 수식이 있는 페이지마다 콘솔에 나는 React 하이드레이션(hydration) 오류 #418의 원인을 고칩니다. 수식은 두 사이트에서 지금과 똑같이 보여야 합니다. 요청 원문: "Fix the cause so the pages hydrate without errors." 고쳐서 브랜치 `claude/dazzling-lamport-ocido7`에 push했습니다. 그 브랜치의 HANDOFF에서는 29번이었습니다. 32번에서 PR로 main에 합칩니다.
32. 다른 세션이 만든 브랜치 `claude/dazzling-lamport-ocido7`(31번)를 합치고 PR로 main에 합친 뒤 배포합니다. 학습자 원문: "다른 세션이 만든 브랜치 `claude/dazzling-lamport-ocido7` 를 합치고 PR - merge - 배포". 학습자 PC의 Hermes(데스크톱 앱)에서 합쳤습니다.
33. 학습자가 준 자료로 학습 자료를 만듭니다. 학습자 원문: "아래 학습자료 제작". 자료는 Configuration Space의 위상(Modern Robotics 2.3.1절)과 탐색의 휴리스틱(heuristic), 거리 변환(distance transform), 거리 공간(metric space)을 다룹니다. 학습자 PC의 Hermes에서 만들고 있습니다.
    - https://modernrobotics.northwestern.edu/nu-gm-book-resource/2-3-1-configuration-space-topology/
    - https://en.wikipedia.org/wiki/Configuration_space_(physics)
    - https://users.wpi.edu/~zli11/teaching/rbe550_2017/slides/3-Cspace.pdf
    - https://math.uchicago.edu/~may/VIGRE/VIGRE2009/REUPapers/Mackevicius.pdf
    - https://publish.illinois.edu/ece470-intro-robotics/files/2025/09/ECE470FA25Lec34Ann.pdf
    - https://theory.stanford.edu/~amitp/GameProgramming/Heuristics.html
    - https://en.wikipedia.org/wiki/Heuristic
    - https://en.wikipedia.org/wiki/Distance_transform
    - https://en.wikipedia.org/wiki/Metric_space
34. VS Code 권장 확장을 설치한 일과 다른 세션의 브랜치를 합친 일을 기록하고, 작업 브랜치의 기록을 PR로 main에 합친 뒤 배포합니다. 학습자 원문: "VS Code 권장 확장 두 개를 설치했음", "31: 다른 세션이 만든 브랜치 `claude/dazzling-lamport-ocido7` 을 git pull 하여 합쳤음", "PR - merge - 배포할 것". PR #10(https://github.com/Kwangseok-Won/ai-robotics-study/pull/10)로 main에 합치고 배포를 확인했습니다.
35. Hermes와 Claude Code가 서로의 세션 대화 기록을 볼 수 있게 합니다. 학습자 원문: "Hermes와 Claude (Code)끼리 세션 대화 내역을 공유했으면 좋겠다". 이 PC 안에서만 공유합니다. 방법은 README 4.6절에 있습니다.
36. 자료 조회가 막힐 때 시도하는 순서(AGENTS.md의 Retrieval fallback)에 FlareSolverr를 추가합니다. 학습자 원문: "Retrieval fallback에 @url:`https://github.com/FlareSolverr/FlareSolverr` 추가". 학습자 PC의 WSL에 설치해 시험했고 2번에 넣었습니다. 완료했습니다.
37. PC를 다시 시작해도 돌던 백그라운드 작업이 다시 켜지게 합니다. 학습자 원문: "시스템 재부팅에 대비하여 지금 돌고 있는 일곱 Background 작업을", "Hermes를 켰을 때 자동으로 같이 실행", "시스템이 켜질 때 자동으로 Startup". Windows에 로그인할 때 켜는 작업 스케줄러 작업으로 만들었습니다. 다섯 개를 등록했고, 검증용 임시 서버 두 개는 껐습니다. 완료했습니다.
38. 32번 이후의 기록, 33번의 용어 집계, 35번부터 37번까지의 문서를 커밋하고 PR로 main에 합친 뒤 배포합니다. 학습자 원문: "commit - PR - merge - 배포 할 것". 수업 5, 6의 작업 중인 코드는 넣지 않습니다.
39. 수업 5, 6을 마치고 PR로 main에 합친 뒤 배포합니다. 학습자 원문: "수업 5, 6의 작업 중인 코드가 완성되어 PR에 넣어도 된다면 넣고 - merge - 배포". 33번에서 시작한 수업 5의 위젯과 수치 모듈에 수업 5의 본문, 수업 6의 본문과 위젯 둘, 두 수업의 Octave와 Scilab 예제를 더했습니다.
40. 공유 위젯(`packages/widgets`)이 서버 렌더링 때 SVG에 쓰는 좌표를 브라우저가 계산한 값과 같게 만들어, 개발 빌드에서 React가 속성의 하이드레이션 불일치를 알리지 않게 합니다(31번 상태의 남은 경고, 다음 단계 32). 요청 원문: "make the SVG coordinates that the interactive widgets in `packages/widgets` write during server rendering identical to the ones the browser computes, so React no longer reports an attribute hydration mismatch in development builds". 고쳐서 브랜치 `claude/ecstatic-mccarthy-0qjbbh`에 push했습니다. 41번에서 PR #13(<https://github.com/Kwangseok-Won/ai-robotics-study/pull/13>)으로 main에 합쳤습니다.
41. 40번의 작업을 PR로 main에 합치고 배포합니다. 학습자 원문: "문제 없으면 PR - merge - 배포". 그사이 main에 들어온 수업 5, 6(39번, PR #12)을 먼저 브랜치에 합쳤고, 두 수업의 위젯 셋도 SVG 숫자를 `svgNum`으로 쓰게 했습니다. 브랜치 전체를 리뷰해 확인된 지적을 고친 뒤 PR #13(<https://github.com/Kwangseok-Won/ai-robotics-study/pull/13>)으로 main에 합치고(2c27004) 배포했습니다.
42. 마찰 원뿔(friction cone) 자습서를 만듭니다. 학습자 원문: "Friction Cone 자습서 생성". 수업 7로 만들고 작업 브랜치 `claude/keen-davinci-l8if32`에 push합니다. 학습자가 준 자료는 다음 세 곳입니다.
    - https://modernrobotics.northwestern.edu/nu-gm-book-resource/12-2-1-friction/
    - https://en.wikipedia.org/wiki/Friction
    - https://web.stanford.edu/class/cs237b/pdfs/lecture/lecture_5.pdf

43. 학습자가 영문 위키백과의 [LQR 문서에서 MPC를 설명하는 절](https://en.wikipedia.org/wiki/Linear%E2%80%93quadratic_regulator#Model_predictive_control)과 [MPC 문서에서 LQR을 비교하는 절](https://en.wikipedia.org/wiki/Model_predictive_control#MPC_vs._LQR)을 보냈습니다.

44. 학습자가 LQR 자료 일곱 개를 보냈습니다. 43번 보충 수업에 연결해 같은 joint에서 입력 비용과 예측 길이가 첫 명령에 미치는 영향을 살펴봅니다.

45. 학습자가 NASA JPL의 [How to Make a Pinhole Camera](https://www.jpl.nasa.gov/edu/resources/project/how-to-make-a-pinhole-camera/)를 보냈습니다. 로봇 비전 수업의 pinhole camera model과 연결합니다.

46. 학습자가 Stanford 강의 두 편, MIT OCW 16.323의 16강, Rawlings, Mayne, Diehl의 MPC 교재, Purdue 강의 자료를 보냈습니다. 기존 LQR과 MPC 보충 수업에 연결합니다.

47. 학습자가 GNU Octave와 Scilab 코드를 아코디언으로 접어 두는 것을 기본값으로 요청하고 CodeMirror 자료 세 개를 보냈습니다.

48. 학습자가 Modern Robotics 10.6절 영상과 Columbia의 Potential Field Path Planning, McGill의 Local Path Planning Using Virtual Potential Field를 보냈습니다.

49. 학습자가 [Floating UI의 React 문서](https://floating-ui.com/docs/react)를 보내고 링크와 이미지에 마우스를 올리면 미리보기를 표시해 달라고 요청했습니다.

50. 학습자가 [영문 위키백과의 MathJax 문서](https://en.wikipedia.org/wiki/MathJax), [MathJax 공식 사이트](https://www.mathjax.org/), [배포 저장소](https://github.com/mathjax/MathJax)를 보냈습니다.

51. 학습자가 [RRRP 로봇 팔의 그림 2.13](https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/yolo-robot-arm/#rrrp-로봇-팔)처럼 모든 페이지에서 인용한 그림을 발췌해 설명 옆에 넣어 달라고 요청했습니다.

52. 학습자가 GNU Octave와 Scilab 실행 결과에도 CodeMirror를 적용하고 코드와 결과 영역의 크기를 바꿀 수 있게 해 달라고 요청했습니다.

53. 학습자가 파티클 필터에 관한 영문 위키백과, MIT, UC Berkeley, Illinois의 강의 자료와 Künsch의 논문을 보냈습니다.

54. 학습자가 칼만 필터에 관한 영문 위키백과, Wan과 van der Merwe의 논문, UC Berkeley의 2012년과 2013년 EKF, UKF 강의 자료를 보냈습니다.

55. 학습자가 SLAM에 관한 영문 위키백과, MIT의 두 자료와 UC Berkeley의 읽기 자료를 보냈습니다.

56. 재배포 조건 때문에 발췌하지 못한 그림은 같은 개념을 설명하는 SVG와 React Three Fiber(r3f) 실습으로 만들어 달라고 요청했습니다.

57. 학습자가 비유클리드 기하에 관한 영문 위키백과, MIT CSAIL 논문과 arXiv 판, Brown 대학교, MIT OCW, 뉴멕시코 대학교 자료를 보냈습니다.

58. 두 수업 사이트에 검색 기능을 추가합니다. 학습자가 보안 설정을 켠 OpenSearch 클러스터의 빠른 시작과 보안 구성 문서를 보냈습니다.

59. 학습자가 영문 위키백과의 Mahalanobis distance와 Vassili Korotkine의 2023년 8월 17일자 노트를 보냈습니다.

60. 학습자가 극좌표계에 관한 영문 위키백과와 네브래스카 대학교, Lamar 대학교, LibreTexts의 두 교재를 보냈습니다.

61. 학습자가 용어 지침을 추가했습니다. 원문은 "{구성,형성} 공간 -> C-Space 또는 Configuration Space"입니다.

62. 학습자가 Google DeepMind의 MuJoCo wasm 디렉터리와 DeepWiki의 WebAssembly Build 문서를 보냈습니다.

63. Hermes Agent의 클라우드 연결을 확인하고, RRRP 로봇 팔을 포함해 적용 가능한 모든 수업에 MuJoCo WebAssembly를 넣습니다.

64. 학습자가 보낸 Harvard의 LQR 강의, MIT 16.30/31의 18강, UC Berkeley 강의 노트 두 파일을 기존 LQR과 MPC 수업에 반영합니다.

65. 학습자가 보낸 UC San Diego, Duke, UT Arlington의 강의와 Springer 4장을 바탕으로 연속시간 LQR을 보충합니다. UT Arlington의 초기 조건과 그래프를 따로 확인합니다.

66. 학습자가 보낸 Stanford EE363, Augustine의 LQR과 칼만 필터 논문, ScienceDirect 주제 모음, Springer 자료 네 편을 확인합니다. 센서로 추정한 joint 각도를 이용해 제어하는 예제로 두 수업을 잇습니다.

67. 학습자가 보낸 Springer의 《The Riccati Equation》, ScienceDirect의 수학과 컴퓨터과학 자료, 코네티컷대학교 14강을 검토합니다. LQR 수업에서 Riccati 방정식의 해에 따라 오차가 어떻게 변하는지 비교합니다.

68. 학습자가 다시 보낸 Brown 대학교의 Mathematica와 Maple 자료에서 첫 예제를 비교합니다. 분모의 영점을 차례로 찾고 초기값에서 출발한 해가 어디까지 이어지는지 확인합니다.

69. 학습자가 그림을 다루는 규칙을 정했습니다. 원문은 "직접 인용/발췌할 수 없는 자료는 본문 내용을 토대로 계산하여 SVG, r3f, Babylon.js, cesium 등으로 재구성"입니다. 51번과 56번을 넓힌 규칙입니다. 먼저 수업 7의 CS237B 그림을 다시 그리고, 이어서 모든 수업에서 말로만 소개한 그림을 찾아 다시 그립니다.

70. 학습자가 [FastAPI의 AI 개발 안내](https://fastapi.tiangolo.com/ai-development/)를 보냈습니다. 덧붙인 말은 없었습니다. 이 저장소의 FastAPI 서비스인 검색 API에 적용합니다.

71. 학습자가 [Alembic 문서](https://alembic.sqlalchemy.org/en/latest/)를 보냈습니다. 덧붙인 말은 없었습니다. Alembic은 SQLAlchemy로 만든 데이터베이스에서 테이블 구조의 변경 이력을 관리하는 도구입니다. 이 저장소에 쓸 곳이 있는지 확인합니다.

72. 학습자가 [Autoware 문서](https://docs.autoware.org/)를 보냈습니다. 덧붙인 말은 없었습니다. Autoware는 ROS 2로 만든 오픈소스 자율주행 소프트웨어입니다. 문서를 읽고 이 저장소의 다른 수업과 이어지는 학습 자료를 만듭니다.

73. 69번부터 72번까지의 작업과 42번의 남은 수정을 PR로 main에 합치고 배포합니다. 학습자 원문: "PR 합치고 배포".

74. AGENTS.md의 styled-jsx 설명에 `apps/docs/styled-jsx-container-queries.js`도 함께 유지하라는 한 줄을 더합니다(다음 단계 41번). 학습자 원문: "AGENTS.md에 한 줄 추가".

75. 73번의 완료 기록과 74번의 문장을 PR로 main에 합칩니다. 학습자 원문: "PR 만들어 합치기".

76. Docusaurus 판의 첫 페이지가 학습 안내로 한 번만 이동하게 합니다(다음 단계 40번). JavaScript를 켰을 때와 껐을 때 모두 같아야 하고, GitHub Pages의 base path 아래에서도 동작해야 합니다. 요청 원문: "the home page moves to the lessons page once, with JavaScript on and off, and keeps working under the GitHub Pages base path".

77. 76번의 작업을 PR로 main에 합치고 배포합니다. 학습자 원문: "PR 만들고 병합".

78. 이 클라우드 세션(`ai-robotics-study`)의 대화를 2027-01-03 오후 4시 PT(2027-01-04 09:00 KST)까지 학습자 PC의 Hermes에 정기적으로 자동으로 동기화합니다. 학습자 원문: "Hermes 에이전트에 지금 이 `[ai-robotics-study](session_01DEkCU5YCsfveL4dueWopGz)` 세션 또한 Jan 3rd, 4 PM PT까지 정기적으로 자동으로 동기화하고 싶다". 방법을 고른 말: "비공개 저장소로 동기화".
79. 모든 세션의 권한 확인에서 위험한 작업을 빼고 모두 자동으로 허가합니다. 학습자 원문: "모든 세션, 모든 권한 확인에 대해서 dangerous를 제외하고 전부 자동 허가". 9번과 같은 기준을 씁니다.
80. 78번과 79번의 기록과 규칙을 PR로 main에 합칩니다. 학습자 원문: "PR 만들어 합치기".
81. 아래 자료로 학습자료를 만듭니다. 학습자는 주소만 네 묶음으로 보냈고, 두 PDF에는 "Hermes에게 위임"이라고 적었습니다.
    - 라그랑주 역학: <https://en.wikipedia.org/wiki/Lagrangian_mechanics>, <https://www.math.utah.edu/~cherk/teach/5500-19/3-19.pdf>, [Tatum 13장](<https://phys.libretexts.org/Bookshelves/Classical_Mechanics/Classical_Mechanics_(Tatum)/13%3A_Lagrangian_Mechanics>)과 13.1절. Hermes에게 위임: <https://www.ks.uiuc.edu/Services/Class/PHYS480/qm_PDF/chp1.pdf>
    - 해밀턴 역학: <https://en.wikipedia.org/wiki/Hamiltonian_mechanics>, <https://www.mit.edu/~ashrstnv/hamiltonian.html>, [MIT 8.223 강의 15](https://ocw.mit.edu/courses/8-223-classical-mechanics-ii-january-iap-2017/09ab68ae8e7987debc025892e00c0f1f_MIT8_223IAP17_Lec15.pdf), [MIT 18.013A 16.3절](https://ocw.mit.edu/ans7870/18/18.013a/textbook/HTML/chapter16/section03.html), [Tatum 14장](<https://phys.libretexts.org/Bookshelves/Classical_Mechanics/Classical_Mechanics_(Tatum)/14:_Hamiltonian_Mechanics>). Hermes에게 위임: <https://astro.pas.rochester.edu/~aquillen/ast233/lectures/ham1.pdf>
    - 오일러 경로와 오일러 관점: <https://en.wikipedia.org/wiki/Eulerian_path>, <https://discrete.openmathbooks.org/dmoi2/sec_paths.html>, <https://en.wikipedia.org/wiki/Lagrangian_and_Eulerian_specification_of_the_flow_field>, [MIT RES.12-001 글 1](https://ocw.mit.edu/courses/res-12-001-topics-in-fluid-dynamics-fall-2024/mitres_12_001_f24_essay1_pt1.pdf), [Doerr와 Levasseur 9.4절](<https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/Applied_Discrete_Structures_(Doerr_and_Levasseur)/09:_Graph_Theory/9.04:_Traversals-_Eulerian_and_Hamiltonian_Graphs>)
    - CHOMP: [MoveIt 1 문서](https://docs.ros.org/en/melodic/api/moveit_tutorials/html/doc/chomp_planner/chomp_planner_tutorial.html), [MoveIt 2 문서](https://moveit.picknik.ai/main/doc/how_to_guides/chomp_planner/chomp_planner_tutorial.html)
82. Pyodide가 필요한 작업을 Codex 에이전트에게 넘깁니다. 학습자 원문: "to-do: pyodide가 필요한 작업은 codex 에이전트에게 인계".
83. Codex에게 넘기는 일보다 main에 합치고 GitHub Pages에 배포하는 일을 먼저 합니다. 교실 노트북은 공휴일이 아닌 평일 오전 10시(KST)부터 씁니다. 학습자 원문: "claude.ai에서 pyodide를 사용할 수 없기 때문에 codex 위임을 요청한 건데, 그것 때문에 `main`으로 합치는 작업이 미뤄진다면 codex 위임 순위를 미루고 `main` 합치기를 우선하여 GitHub Pages 배포가 이루어지도록 할 것."
84. 83번의 배포를 확인하다가 고친 Python 내려받기를 PR로 main에 합치고 배포합니다. 학습자 원문: "pr - `main`으로 merge - 배포".
85. 학습자가 react-three-rapier의 주소 세 개를 보냈습니다. 덧붙인 말은 없었습니다. react-three-rapier는 React Three Fiber(r3f)로 그린 3차원 Scene에 Rapier 물리 엔진을 연결하는 라이브러리입니다. 문서를 읽고 로봇 실습에 씁니다. 주소: [문서](https://pmndrs.github.io/react-three-rapier/), [GitHub](https://github.com/pmndrs/react-three-rapier), [npm](https://www.npmjs.com/package/@react-three/rapier)
86. 학습자가 Gymnasium, MuJoCo의 rollout, 사족보행 로봇의 MPPI 논문(arXiv:2409.10469), 쿼드로터의 NMPC와 DFBC 비교 논문(arXiv:2109.01365), 산업용 MPC 조사 논문(Qin과 Badgwell, 2003)을 보냈습니다. 참고 자료로 [robotics-roadmap](https://woolimi.github.io/robotics-roadmap/)도 보냈습니다. 학습자 원문: "PR 만들어 합치기". 원문을 확인해 수업으로 만들고 PR로 main에 합칩니다. 2026-12-23에는 [Gymnasium의 설치 안내](https://github.com/Farama-Foundation/Gymnasium#installation)를 더 보냈습니다.
87. 직접 발췌하거나 인용할 수 없는 부분은 다시 만듭니다. 학습자 원문: "직접 발췌 및 인용이 안 되는 부분은 SVG, r3f, Babylon.js PDFium, pdftotext, Ghostscript, PDF.js 등으로 재구성". 원문은 PDFium, pdftotext, Ghostscript, [PDF.js](https://mozilla.github.io/pdf.js/)로 정확히 읽고, 그림은 SVG, r3f, Babylon.js로 그립니다. AGENTS.md의 그림 규칙과 같은 뜻입니다.
88. 학습자가 ROS의 패키지와 이름 규칙에 관한 주소를 보냈습니다. 덧붙인 말은 없었습니다. 수업으로 만듭니다.
    - 패키지 이름: [REP 144](https://reps.openrobotics.org/rep-0144/)([이전 주소](https://www.ros.org/reps/rep-0144.html)), [JMU CS354의 패키지 실습](https://w3.cs.jmu.edu/spragunr/CS354_F22/labs/ros_packages/packaging.shtml), [패키지별 문서](https://design.ros2.org/articles/per_package_documentation.html)
    - 토픽과 서비스 이름: [이름 규칙](https://design.ros2.org/articles/topic_and_service_names.html#ros-2-topic-and-service-name-constraints), [정적 이름 바꾸기](https://design.ros2.org/articles/static_remapping.html#ros-2-remapping-use-cases)
    - 논문: [arXiv:2607.01304](https://arxiv.org/abs/2607.01304)
89. 학습자가 [TanStack Query](https://tanstack.com/query/latest)의 주소를 보냈습니다. 덧붙인 말은 없었습니다. 두 사이트에서 쓸 곳이 있는지 확인합니다.
90. 학습자가 [Fisheye lens](https://en.wikipedia.org/wiki/Fisheye_lens)(영문 위키백과)의 주소를 보냈습니다. 덧붙인 말은 없었습니다. 카메라 수업과 이어지는 수업으로 만듭니다.
91. 학습자가 삼각법과 미분방정식의 주소 26개를 보냈습니다. 덧붙인 말은 없었습니다. 끝까지 읽고 로봇 실습으로 이어지는 학습자료를 만듭니다.
    - 평면 삼각형: [Dave's Short Trig Course](https://mathcs.clarku.edu/~djoyce/trig/laws.html), [Law of cosines](https://en.wikipedia.org/wiki/Law_of_cosines), [Law of sines](https://en.wikipedia.org/wiki/Law_of_sines), [Law of tangents](https://en.wikipedia.org/wiki/Law_of_tangents), [Law of cotangents](https://en.wikipedia.org/wiki/Law_of_cotangents), [Solution of triangles](https://en.wikipedia.org/wiki/Solution_of_triangles)
    - 구면과 쌍곡면의 삼각형: [Spherical trigonometry](https://en.wikipedia.org/wiki/Spherical_trigonometry), [Spherical law of cosines](https://en.wikipedia.org/wiki/Spherical_law_of_cosines), [Half-side formula](https://en.wikipedia.org/wiki/Half-side_formula), [Hyperbolic triangle](https://en.wikipedia.org/wiki/Hyperbolic_triangle)
    - 삼각함수의 항등식: [Unit circle](https://en.wikipedia.org/wiki/Unit_circle), [Pythagorean trigonometric identity](https://en.wikipedia.org/wiki/Pythagorean_trigonometric_identity), [Tangent half-angle formula](https://en.wikipedia.org/wiki/Tangent_half-angle_formula), [List of trigonometric identities](https://en.wikipedia.org/wiki/List_of_trigonometric_identities), [Proofs of trigonometric identities](https://en.wikipedia.org/wiki/Proofs_of_trigonometric_identities), [Small-angle approximation](https://en.wikipedia.org/wiki/Small-angle_approximation#Angle_sum_and_difference), [OpenStax 9.3절](<https://math.libretexts.org/Bookshelves/Algebra/Algebra_and_Trigonometry_1e_(OpenStax)/09%3A_Trigonometric_Identities_and_Equations/9.03%3A_Double-Angle_Half-Angle_and_Reduction_Formulas>)
    - 역함수, 미분, 행렬, 적분: [Inverse trigonometric functions](https://en.wikipedia.org/wiki/Inverse_trigonometric_functions), [Differentiation of trigonometric functions](https://en.wikipedia.org/wiki/Differentiation_of_trigonometric_functions), [Trigonometric functions of matrices](https://en.wikipedia.org/wiki/Trigonometric_functions_of_matrices), [Trigonometric integral](https://en.wikipedia.org/wiki/Trigonometric_integral)
    - 미분방정식: [Differential equation](https://en.wikipedia.org/wiki/Differential_equation), [Elliptic partial differential equation](https://en.wikipedia.org/wiki/Elliptic_partial_differential_equation), [Parabolic partial differential equation](https://en.wikipedia.org/wiki/Parabolic_partial_differential_equation), [Hyperbolic partial differential equation](https://en.wikipedia.org/wiki/Hyperbolic_partial_differential_equation), [Sine and cosine transforms](https://en.wikipedia.org/wiki/Sine_and_cosine_transforms)
92. 85번의 수업과 91번의 수업 여덟 개를 PR로 main에 합치고 배포합니다. 81번에서 남은 실습 두 개도 함께 합칩니다. 학습자 원문: "PR 만들어 합치기".
93. 학습자 PC에서 남은 확인 세 가지를 합니다(다음 단계 42, 46, 47번). 위험한 작업이 아니면 묻지 않고 진행합니다. 학습자 원문: "모든 세션, 모든 권한 확인에 대해서 dangerous를 제외하고 전부 자동 허가". 이어서 이 작업을 PR로 main에 합치고 배포합니다. 열린 이슈가 없으면 필요 없는 브랜치를 지웁니다. 학습자 원문: "pr - merge - 모든 issue close?d이면 필요 없는 branch는 삭제".
94. 학습자가 OpenAI의 로봇 손 논문 "Solving Rubik's Cube with a Robot Hand"의 주소 네 개를 보냈습니다. 덧붙인 말은 없었습니다. 시뮬레이션에서 배운 정책을 실제 로봇으로 옮기는 수업으로 만듭니다.
    - 주소: [arXiv:1910.07113](https://arxiv.org/abs/1910.07113), [OpenAI의 글](https://openai.com/index/solving-rubiks-cube/), [ResearchGate](https://www.researchgate.net/publication/336602546_Solving_Rubik%27s_Cube_with_a_Robot_Hand), [Hugging Face](https://huggingface.co/papers/1910.07113)
95. 학습자가 `pdfinfo`의 설명서 주소 세 개를 보냈습니다. 덧붙인 말은 없었습니다. PDF 자료를 읽기 전에 쪽수와 링크를 확인하는 도구로 쓸 수 있는지 봅니다.
    - 주소: [Debian testing](https://manpages.debian.org/testing/poppler-utils/pdfinfo.1.en.html), [Arch Linux](https://man.archlinux.org/man/pdfinfo.1.en), [linux.die.net](https://linux.die.net/man/1/pdfinfo)
96. 학습자가 보상 함수를 잘못 정한 사례를 다룬 [OpenAI의 글](https://openai.com/index/faulty-reward-functions/)과 그 글을 두고 나눈 [Hacker News의 토론](https://news.ycombinator.com/item?id=13233864)을 보냈습니다. 덧붙인 말은 없었습니다. 로봇의 보상을 정하는 수업으로 만듭니다. 이어서 조건이 맞으면 이 브랜치를 PR로 main에 합치고 배포합니다. 학습자 원문: "`hermes/reward-and-randomization` 조건이 맞으면 pr - merge - GitHub Pages 배포".

## 상태

- 96번: 완료했습니다. 내용은 맨 위의 절에 있습니다. 수업은 `hermes/reward-and-randomization`에서 만들었습니다. 클라우드 세션이 `main`과 합친 뒤 확인하고 PR로 올렸습니다. 합친 시각과 배포 결과는 GitHub의 PR과 Actions 화면에 남습니다.
  - 합치기 전의 확인: 수업을 `main`의 새 용어집에 맞췄습니다. 수업을 만들지 않은 에이전트 둘이 사실과 문장을 검토했습니다. 수업에 적힌 숫자는 다시 계산한 값과 모두 같았습니다.
  - 고친 설명: 제한 시간이 있는 경주에서 포텐셜로 만든 도움 점수가 지켜야 할 조건, 언덕의 높이와 점수의 관계, Sarsa가 값을 고치는 방법, 큐브를 가르칠 때의 할인율, 비용과 제약 조건의 역할입니다. 논문과 토론에 없고 수업에서 정한 값도 본문에 밝혔습니다.
  - Sutton과 Barto의 책: 웹 보관소의 사본은 클라우드 환경에서 열리지 않았습니다. 저자의 사이트가 공개한 548쪽 판으로 54, 55, 470쪽을 대조했습니다. 쪽 번호와 내용이 같습니다.
  - 자료: OpenAI의 글과 Hacker News의 댓글 17개를 끝까지 읽었습니다.
  - 원문에서 찾은 차이: Ng 외의 논문은 자전거가 아주 작은 원을 그렸다고 적었지만, 위키백과가 인용한 원래 논문의 반지름은 20\~50 m입니다. Amodei 외의 논문이 굿하트의 법칙으로 인용한 문장은 1997년에 다른 사람이 정리한 표현입니다. 자세한 내용은 [자료 목록](content/lessons/sources.md)에 있습니다.

- 95번: 설명서 세 편을 끝까지 읽었습니다. Debian과 Arch의 설명서는 같은 내용이고 linux.die.net은 옵션이 적은 옛 판입니다. PC에는 `pdfinfo`가 없고, 클라우드 환경에는 `scripts/cloud-setup.sh`가 pdftotext와 함께 설치합니다. 수업의 PDF 링크가 실제로 있는 쪽을 가리키는지 확인하는 데 쓸지 검토합니다.

- 94번: 96번 다음에 `domain-randomization` 수업으로 만듭니다. 로봇 손의 보상이 두 수업을 잇습니다. `hermes/reward-and-randomization`에서 이어서 작업할 때는 먼저 `main`을 합칩니다.
  - 자료: 논문은 LaTeX 원본으로 51쪽을 부록까지 읽었습니다. OpenAI의 글도 끝까지 읽었습니다. ResearchGate는 403으로 막혔지만 같은 논문이 arXiv에 있습니다. Hugging Face의 쪽은 논문의 초록과 저자를 보여 줍니다.

- 93번: 완료했습니다. 학습자 PC에서 남은 확인 세 가지를 했고 결과를 수업, 용어집, README.md에 반영했습니다. MoveIt 2 이미지로 CHOMP를 실행하는 일만 PC의 메모리가 모자라 남았습니다(46번).
  - PC 연결: 처음에는 PC에 세션 세 개를 만들어 맡겼습니다. 이 연결은 2026-12-23 15:50 KST부터 여러 번 끊겼습니다(`computer_unreachable`). 19:42 KST에는 학습자가 카드 두 장을 승인해서 클라우드 세션이 PC의 `opt` 폴더를 직접 연결했습니다. 18번과 30번에서 되지 않던 방법입니다. PC가 절전 모드로 들어가면 연결이 끊기고, 깨어나면 다시 이어집니다. 사용법과 제한은 README.md 4.4절에 적었습니다. PC의 저장소와 설정은 바꾸지 않았습니다.
  - 승인 카드: 학습자가 같은 날 19:53과 20:37 KST에도 같은 원칙을 알렸습니다. 클라우드 세션과 PC의 Claude Code는 이미 auto mode였습니다. 카드가 뜬 명령 22개는 연결된 폴더 `C:\opt` 바깥의 경로를 쓴 Bash 18개, PowerShell 3개, 컨테이너를 지우는 Bash 1개입니다. 작업 폴더를 `C:\opt` 안으로 옮긴 뒤에는 Bash 명령 9개가 카드 없이 실행됐습니다. 앞으로 PC 작업은 `C:\opt\hermes\work` 아래에서 Bash로 합니다.
  - 기준값과 출력(42번): PC의 Windows판 Octave 11.3.0과 Scilab 2026.1.0으로 모두 실행했습니다. 기준값 스크립트 68개 가운데 28개의 결과는 저장소의 값과 같고, 40개는 차이가 정해 둔 범위보다 작습니다. 가장 큰 차이는 `sensor-angles.json`의 1.1e-10입니다. 예제 114개 가운데 112개의 출력은 수업과 글자까지 같습니다. `yolo_arm.m`과 `yolo_arm.sce`는 반올림 오차(6e-17 이하)만 다릅니다. 그래서 기준값과 수업의 출력은 그대로 둡니다. 비교하는 도구는 [recheck.py](tools/octave/recheck.py)입니다. 같은 버전의 공식 리눅스판을 클라우드에 설치하는 방법은 README.md 4.4절에 있습니다.
    - 고친 기준값: `vibration.json`에서 최고점의 시각이 하나로 정해지지 않는 8건은 시각을 -1로 적습니다. 감쇠가 없어 같은 높이가 주기마다 되풀이되는 경우와 흔들림이 남지 않는 경우입니다. 나머지 최고점의 시각은 속도가 0인 때로 구합니다. Octave의 버전이 바뀌어도 값의 차이는 2.1e-14 이하입니다.
    - 고친 수업: 로봇 비전, YOLO, 마찰 원뿔, 오일러 경로 수업의 버전 표기를 11.3.0과 2026.1.0으로 바꿨습니다(21번과 24번). 행렬 지수와 YOLO 수업에는 반올림 오차를 적은 줄이 컴퓨터마다 조금 다를 수 있다고 적었습니다.
    - 고친 테스트: `cart-lqr.json`의 이득은 소수점 아래 11자리로 반올림한 값이고, 다시 만들면 마지막 자리가 하나 바뀔 수 있습니다. 테스트가 이득을 소수점 아래 10자리까지 비교하도록 고쳤습니다.
    - Scilab: 리눅스에서 `-quit`를 받고도 짧은 스크립트가 끝난 뒤 계속 기다릴 때가 있습니다(2026.1.0은 60번 중 26번). `recheck.py`는 `exit(0)`으로 끝냅니다.
  - MoveIt 2(46번): PC의 WSL에서 컨테이너가 연 X11 창이 6초 만에 PC 화면에 떴습니다. `xhost`는 쓰지 않았습니다. 그래서 [CHOMP 수업](content/lessons/chomp.mdx)과 [Autoware 수업](content/lessons/autoware.mdx)에 `xhost`는 리눅스 PC에서만 실행한다고 적었습니다. MoveIt 이미지는 두 번 받다가 멈췄습니다. WSL이 파일을 푸는 동안 메모리를 채워서 PC의 여유가 한 번은 5분 동안 1,989 MB에서 89 MB로, 한 번은 88초 동안 1,027 MB에서 323 MB로 줄었습니다. PC에 있는 ROS 이미지 네 개에는 `rviz2`가 없어서 RViz2 창은 아직 띄우지 못했습니다.
  - 용어(47번): PC의 아홉 자료에서 개념 614개를 모두 다시 셌습니다([terms_counts.json](tools/terms/terms_counts.json)). 11번, 14번, 27번에서 영어로 두었던 말도 들어 있습니다.
    - 용어집: 로봇 비전 표를 만들고 행 169개를 더했습니다. 먼저 센 용어 53개에서 27개를, 전체를 다시 세면서 142개를 더했습니다. 자세(pose), 국소 최소점, 노드의 행은 횟수를 새로 적었습니다. 횟수가 많은 말은 문맥을 모두 읽지 않았습니다.
    - 브랜치 삭제: 클라우드 세션의 GitHub 프록시는 브랜치 삭제를 거절합니다([공식 문서](https://code.claude.com/docs/en/cloud-environments#github-proxy)의 Push restrictions). `git push --delete`는 HTTP 403을 받았습니다. 합친 브랜치는 학습자가 PR 화면의 Delete branch 단추로 지웁니다.
    - 수업의 표기: 수업 28개와 참고 자료 명단, 위젯, 그림 9개에서 영어로 쓰던 말을 고른 표기로 바꿨습니다. 이미지, 픽셀, 카메라 행렬, 본질행렬, 기초행렬, 에피폴라 선, 경계 상자, 라이다, 이상치, 정규 분포, 이차계획법 같은 말입니다. 문단의 영문 주소는 그대로입니다. 2026-12-19 전에 저장한 한글 북마크도 원래 문단으로 연결되도록, 이번에 고친 제목 10개와 그 전에 고친 제목 5개의 옛 주소를 남겼습니다.
    - 영어로 둔 말: IoU, NMS, RANSAC, Perspective-n-Point, skew, radial distortion, tangential distortion은 자료도 영어로 쓰거나 용례가 없습니다. fine-tuning, inverse dynamics, characteristic polynomial처럼 수업 본문에 나오지 않는 말은 횟수만 있고 용어집에는 행이 없습니다.
    - 먼저 고친 표기: 전방주시거리, Pure Pursuit, 인식(perception), 기준선, 음속, 부족감쇠, 임계감쇠, 과감쇠, 시정수, 메르카토르, 최소제곱, 시야선, 가중 평균, 모션 플래닝, 파티클 필터, 샘플링 기반, 샘플, 시뮬레이션, 솔버, 특이점, 코일입니다.
    - [count_terms.py](tools/terms/count_terms.py): 자세(자세히), 음속(마음속), 라이다(카메라이다), 제어기(제어기술), 정점(측정점)처럼 다른 낱말 안의 글자는 세지 않습니다. 이 도구의 테스트를 `quality.yml`에 넣었습니다. configuration은 학습자가 형상으로 정했으므로 세지 않습니다.
  - 독립 검토: 에이전트 27개가 네 번에 나누어 검토했고, 찾은 곳은 다른 에이전트나 이 세션이 다시 확인해서 고쳤습니다. 첫 번째는 다시 실행하는 도구와 고친 기준값(19건), 두 번째는 용어집의 행과 세는 도구(18건), 세 번째와 네 번째는 우리말로 바꾼 문장과 그림(38건과 48건)을 봤습니다. 마지막 검토에서 고친 곳은 이상치의 뜻이 빠진 문장, 이차계획법과 이차계획 문제를 섞은 문장, 우도의 횟수(22회를 36회로), 픽셀 좌표를 이미지 좌표라고 부른 곳, 처음 나올 때 영어를 적지 않은 용어입니다. 새로 그린 그림 9개에는 문제가 없었습니다. 장면이라고 남아 있던 말도 Scene으로 고쳤습니다.
  - PC에 남은 것: 스크래치 폴더 `C:\opt\hermes\work\request-93`과 `C:\Users\user\AppData\Local\hermes\cache\scratch\request-93-*`는 지워도 됩니다. 다만 앞 폴더의 `moveit_check.py`는 46번에서 쓰므로 46번을 마친 뒤에 지웁니다. 필요한 메모리를 계산해서 모자라면 시작하지 않고, 충분하면 이미지를 받아 데모를 실행하는 스크립트입니다. 93번을 위해 만든 PC 세션 세 개도 닫아도 됩니다.
  - 합치기와 브랜치: 합친 시각과 배포 결과는 GitHub의 PR과 Actions 화면에 남습니다. 2026-12-23 21:16 KST에 열린 이슈는 없었습니다. 브랜치는 커밋이 모두 `main`에 들어간 것만 지웁니다.
    - 지울 브랜치: `claude/keen-davinci-l8if32`는 PR을 합치고 배포를 확인한 뒤에 GitHub에서 지웁니다. 클라우드 세션의 다음 작업은 `main`에서 새로 시작합니다.
    - 남길 브랜치: `hermes/lesson-7-dwa`에는 열려 있는 [PR 15](https://github.com/Kwangseok-Won/ai-robotics-study/pull/15)의 커밋 5개가 있습니다. `hermes/reward-and-randomization`에서는 94번과 96번의 수업을 만들고 있습니다.

- 92번: 완료했습니다. 85번, 91번과 81번의 남은 실습을 [PR 81](https://github.com/Kwangseok-Won/ai-robotics-study/pull/81)로 2026-12-23 15:05 KST에 `main`에 합쳤고, 15:09 KST에 두 사이트에 배포했습니다. 배포한 92쪽이 빌드와 같은 것을 확인했고, 새 수업의 Python, MuJoCo, Babylon.js, CesiumJS, Rapier 실험을 온라인에서 실행했습니다.
  - 합치기 전 검토: 에이전트 다섯이 공유 코드, 빌드와 용량, 기록, `main`과의 병합, 수업 사이의 이동을 나눠서 검토했습니다. 합치기를 막는 문제는 없었습니다.
  - 검토에서 찾아 고친 곳입니다.
    - 검색: "삼각측량"을 찾으면 `triangulation`의 실습이 맨 위에 나옵니다. 두 실습의 제목에 삼각측량과 삼변측량을 넣었습니다.
    - 휴대전화의 수업 목록(Next.js 판): 목록에서 수업을 고르면 제목부터 보입니다. 전에는 목록의 높이만큼 아래로 내려간 곳이 보였습니다.
    - Rapier 실험: WebGL 2가 없는 브라우저에서는 안내만 보여 줍니다. 전에는 움직이지 않는 버튼도 함께 나왔습니다.
    - 라이선스: `third_party/rapier/rapier-notices.txt`에 three.js와 React Three Fiber를 더했습니다.
    - 용어집: 문맥을 읽고 뺀 횟수를 여섯 행에 적고, 따로 센 표기를 `count_terms.py`의 후보에 더했습니다. 단위 벡터의 띄어쓰기도 맞췄습니다.
    - 기준값: `fixtures` 명령에 빠져 있던 스크립트 두 개를 넣었습니다. 두 결과는 지금 파일과 같습니다.

- 91번: 주소 26개의 원문을 모두 받아 끝까지 읽고 새 수업 여덟 개를 만들기로 정했습니다. 여덟 개를 모두 만들고 검토해서 브랜치에 올렸습니다. 내용은 "삼각법과 미분방정식을 로봇에 쓰는 수업 여덟 개" 절에 있습니다. `main`에 합치는 일은 92번입니다.

  | 순서 | 파일                 | 로봇에게 묻는 질문                                      | 쓰는 자료                                                         |
  | ---- | -------------------- | ------------------------------------------------------- | ----------------------------------------------------------------- |
  | 1차  | `arm-triangles`      | 컵까지 40 cm이면 팔꿈치를 몇 도로 굽혀야 할까요?        | 코사인 법칙, 사인 법칙, 코탄젠트 법칙, 탄젠트 반각 치환, 교재 6장 |
  | 1차  | `triangulation`      | 카메라 하나로 기둥까지의 거리를 알 수 있을까요?         | 삼각형의 풀이, 사인 법칙, 탄젠트 법칙                             |
  | 1차  | `small-rotations`    | 회전만 시켰는데 화살표는 왜 길어질까요?                 | 작은 각 근사, 덧셈정리, 반각 공식, 단위원, 교재 3장과 13장        |
  | 1차  | `harmonic-potential` | 구덩이가 없는 지도에서는 로봇이 언제나 도착할까요?      | 타원형 편미분 방정식, 교재 10.6절                                 |
  | 2차  | `sensor-angles`      | 센서 값이 1 % 틀리면 각도는 몇 도 틀릴까요?             | 역삼각함수, 삼각함수의 미분                                       |
  | 2차  | `great-circle`       | 드론은 서울에서 부산까지 어느 방향으로 출발해야 할까요? | 구면삼각법, 구면 코사인 법칙, 반변 공식, 쌍곡삼각형               |
  | 2차  | `vibration`          | 팔이 멈춘 뒤에도 끝이 떨리는 까닭은 무엇일까요?         | 삼각적분, 사인 변환과 코사인 변환, 행렬의 삼각함수, 교재 11장     |
  | 2차  | `heat-and-waves`     | 열은 왜 번지고 파동은 왜 모양을 지킬까요?               | 포물형과 쌍곡형 편미분 방정식                                     |
  - 하위 에이전트 여섯 개가 11:05(KST)에 자료를 모두 읽고 노트를 남겼습니다. 처음에는 Opus의 주간 사용 한도에 걸려 멈췄고, Fable로 바꿔서 끝냈습니다. 이 한도는 2026-12-29 03:00 KST에 풀립니다. 그때까지 하위 에이전트는 Fable로 실행합니다.
  - 새 용어 85개의 횟수를 PC에서 모두 셌습니다. 용어집의 행은 그 용어를 쓰는 수업과 함께 더합니다. 1차 수업의 용어 29개와 2차 수업의 용어 25개를 더했습니다. 미리 세지 못한 용어는 용어집에 "집계하지 않았습니다"라고 적었고 PC에서 셉니다(다음 단계 47번).
  - 위키백과 문서 24개는 받은 판(oldid)을 기록해 두었습니다. 명단에 모두 적었습니다. 진동 수업을 만들며 더 읽은 Input shaping도 적었습니다.
  - 구면삼각형과 쌍곡삼각형은 `non-euclidean`에, 코사인 법칙은 `yolo-robot-arm`에, atan2는 `polar-coordinates`에 이미 나옵니다. 새 수업은 같은 설명을 되풀이하지 않고 그 수업으로 이어 줍니다.
  - 확인(2026-12-23 14:35 KST): `main`의 MPPI 수업과 ROS 2 이름 수업을 브랜치에 받은 뒤 다시 검사했습니다. 수업은 모두 43개입니다. 85번의 `manipulation`과 이 요청의 수업 여덟 개는 그 두 수업 다음에 옵니다. 두 사이트를 GitHub Pages와 같은 설정으로 빌드해 새 수업과 바뀐 수업을 390 px과 1280 px, 밝은 화면과 어두운 화면으로 열었습니다. 가로로 넘치는 쪽, 콘솔 오류, 끊긴 링크가 없습니다. 2차 수업 네 개는 Python, MuJoCo, Babylon.js, CesiumJS도 두 사이트에서 실행했습니다.
  - 번호: 같은 날 다른 세션이 86번부터 90번까지를 먼저 `main`에 적었습니다. 그래서 이 요청을 91번으로 바꿨습니다. 브랜치의 앞선 커밋 메시지에는 86번으로 남아 있습니다.

- 90번: 수업을 만들었습니다. 내용은 "어안렌즈와 화성의 지평선 수업" 절에 있습니다. PR #82로 2026-12-23 16:53 KST에 main에 합쳤고, 배포는 16:59에 끝났습니다. 합치기 전에 두 사이트의 화면을 여덟 가지 조건으로 확인했습니다. 배포된 두 사이트는 휴대폰 너비에서 확인했습니다. 완료했습니다.
  - 원문에서 찾은 차이: 조사 논문은 어안렌즈라는 이름이 1908년에 생겼다고 적었지만 우드의 논문은 1906년에 나왔습니다. 카메라 논문은 Hazcam의 대각선 화각을 172°와 173°로 다르게 적었습니다. 자세한 내용은 [자료 목록](content/lessons/sources.md)에 있습니다.

- 89번: 검토했고 설치하지 않습니다. 두 사이트가 브라우저에서 받는 데이터는 배포할 때 만든 수업 검색 색인 하나이고, 한 번 받아 계속 씁니다. 서버에서 바뀌는 로봇의 상태나 학습 기록을 여러 화면에 보여 줄 때 도입합니다. 이유는 [README](README.md)의 Ky 설명 아래에 적었습니다. 90번과 같은 PR로 합쳤습니다. 완료했습니다.

- 88번: 수업을 만들었습니다. 내용은 "ROS 2의 이름 수업" 절에 있습니다. PR #80으로 2026-12-23 14:18 KST에 main에 합쳤고, 배포는 14:22에 끝났습니다. 배포된 두 사이트에서 휴대폰과 PC 너비, 밝은 화면과 어두운 화면으로 실습을 따라 해 본문의 숫자와 같은 것을 확인했습니다. 완료했습니다.
  - 자료: 설계 문서 세 편과 REP 144, JMU 실습, 논문 arXiv:2607.01304의 본문 26쪽을 끝까지 읽었습니다. `www.ros.org`의 REP 144는 사람인지 확인하는 화면을 보여 주므로, 같은 글을 `reps.openrobotics.org`에서 읽었습니다. JMU 실습은 더 최근인 2023년 가을 학기판을 인용했습니다.
  - 원문과 실제가 다른 곳: 설계 문서가 금지한 `foo__bar`는 토픽으로 만들어지고, 설계 문서가 설명한 `*`는 Lyrical에서 쓸 수 없습니다. 조사 논문은 로봇이 20대 이상이면 한 번에 모두에게 보낼 수 없다고 적었지만, 논문이 함께 인용한 실험에서는 공유기의 속도를 바꾸면 잘 전달됐습니다. 자세한 내용은 [자료 목록](content/lessons/sources.md)에 있습니다.

- 87번: AGENTS.md의 그림 규칙과 같은 뜻이라서 규칙은 고치지 않았습니다. 86번 수업부터 이 순서로 만듭니다. PDF는 pdftotext와 PDFium으로 읽고, 식과 표는 쪽 그림에서 다시 확인합니다.

- 86번: 수업을 만들었습니다. 내용은 "MPPI와 계산 지연 수업" 절에 있습니다. PR #79로 2026-12-23에 합쳤습니다. 배포된 두 사이트에서 휴대폰과 PC 너비, 밝은 화면과 어두운 화면으로 실습을 따라 해 본문의 숫자와 같은 것을 확인했습니다. 완료했습니다.
  - 원문에서 찾은 차이: 사족보행 로봇 논문의 2쪽 그림 설명은 식 (2)와 다르게 적혀 있습니다. 드론 논문의 표 V는 궤적이 76개라고 적었지만 추락률은 75번일 때만 맞습니다. Gymnasium 문서는 행동의 단위를 N으로 적었지만 모델이 100을 곱합니다. 자세한 내용은 [자료 목록](content/lessons/sources.md)에 있습니다.
  - 용어: `quadruped robot`은 용어집 규칙에 따라 사족보행 로봇으로 씁니다. MuJoCo MPC 수업의 표기도 함께 바꿨습니다.
  - 시험: 이 PC에서 전체 시험을 한꺼번에 돌리면 5초 제한에 걸리는 시험이 생깁니다. `--testTimeout=60000`으로는 위젯 시험 1,596개가 모두 통과했습니다. GitHub Actions에서는 기본 제한으로 확인합니다.

- 85번: Modern Robotics 12.3절을 가르치는 새 수업 [`manipulation`](content/lessons/manipulation.mdx)을 만들었습니다. 로봇이 물건을 쥐지 않고 옮기는 법을 다룹니다. react-three-rapier는 이 수업의 3차원 실험에 씁니다.
  - 고른 이유: 12.3절은 접촉, 마찰, 관성력을 함께 다루는데 수업이 없었습니다. Rapier는 접촉과 마찰을 계산하는 물리 엔진이므로, 식으로 예측한 값을 실험으로 확인할 수 있습니다.
  - 실습: 두 손가락 위의 막대(`StickFingers`), 같은 막대의 Rapier 실험(`StickRun`), 두 손가락으로 나르는 물체(`CarriedBlock`), 쟁반 위의 돌 아치와 Rapier 실험(`ArchTray`), 쟁반 위의 컵을 보는 3D 보기, MuJoCo 실습, Python, Octave, Scilab 예제가 있습니다. 학습자가 PC에서 따라 하는 react-three-rapier 코드도 있습니다.
  - 계산: `packages/kinematics/src/manipulation.ts`에 있습니다. 기준값 `fixtures/manipulation.json`은 클라우드의 Octave 8.4.0으로 만들었습니다.
  - Rapier의 순서: 막대를 먼저, 손가락을 나중에 만듭니다. Rapier 0.19.2는 두 물체가 천천히 스치면 접촉점을 새로 구하지 않고 나중에 만든 물체에 붙여 둡니다. 순서를 바꾸면 막대가 허공에 떠 있습니다. `packages/widgets/test/rapier-stage.test.tsx`가 이 순서를 확인합니다.
  - Rapier의 설정: 기본값은 게임에 맞춰져 있어서 `packages/widgets/src/rapier-stage.tsx`에서 네 가지를 바꿨습니다. 이유와 값은 수업의 `#physics-settings`에 있습니다.
  - 라이선스: 고지 파일은 `third_party/rapier/rapier-notices.txt`입니다. `packages/widgets/scripts/copy-rapier.mjs`가 두 사이트로 복사하고, 실험 아래에 링크가 있습니다.
  - 확인: 본문을 교재 494\~501쪽과 다시 비교했습니다. 두 사이트를 390 px과 1280 px, 밝은 화면과 어두운 화면으로 열었고 Rapier, MuJoCo, CesiumJS, Python 실습을 실행했습니다. 본문의 `pnpm` 명령은 새 폴더에서 적힌 대로 실행했습니다.
  - 독립 검토: 2026-12-23에 다른 에이전트 두 개가 검토했습니다. 하나는 사실과 식을 다시 계산했고, 하나는 휴대폰 폭에서 학습자처럼 실습을 끝까지 따라 했습니다. 찾은 것은 모두 고쳤습니다.
    - 실습 2의 위젯은 막대가 천천히 넘어가는 동안에 “막대가 두 손가락 위에 남았습니다”라고 먼저 표시했습니다. 이제 막대가 떨어지거나 완전히 멈출 때까지 기다립니다. 손으로 끌 때와 버튼을 누를 때를 비교하도록 손가락의 평균 속도와 최고 속도를 함께 보여 줍니다(`packages/widgets/src/stick-run-watch.ts`).
    - 손가락이 1.5 m/s로 지나갈 때 막대가 얻는 속도를 0.2 m/s에서 0.3 m/s로 고쳤습니다. 손가락이 중심에 다가갈수록 끄는 힘이 커지는 것을 빠뜨렸습니다. 실습 1의 5단계에서 왼쪽 손가락에 막대가 남는 까닭도 다시 적었습니다.
    - 실습 1의 계단 부분을 확대해서 그리고, 마찰력 막대그래프에 설명을 붙였습니다. 3D 보기의 힘 화살표를 컵 위로 길게 뽑아 눈에 띄게 했습니다.
  - `main`에 합치는 일은 92번입니다.

- 84번: 아래 83번에 적은 Python 내려받기 수정을 [PR](https://github.com/Kwangseok-Won/ai-robotics-study/pull/78)로 2026-12-23 08:59 KST에 main에 합쳤고, 배포는 09:02에 끝났습니다. 온라인의 두 사이트에서 새 파일 세 개(`worker.mjs`, `python-downloads.mjs`, `python-packages.mjs`)가 저장소의 파일과 같은지 확인했습니다. 81번의 수업 다섯 개와 `friction-cone`의 Python 예제는 한 번 누르면 끝까지 실행됩니다.

- 83번: [PR](https://github.com/Kwangseok-Won/ai-robotics-study/pull/77)을 2026-12-23 04:32 KST에 main에 합쳤고, 배포는 04:36에 끝났습니다. 온라인에서 새 수업 다섯 개를 두 사이트, 390 px과 1280 px, 밝은 화면과 어두운 화면으로 열었습니다. Python, MuJoCo, Babylon.js, CesiumJS도 두 사이트에서 실행했습니다. 새 수업 다섯 개의 Python 예제는 이 세션에서 만들었습니다. 이 세션의 Node.js에서 Pyodide가 실행되므로 Codex를 기다리지 않았습니다. 앞으로도 새 수업은 교실에서 노트북을 켜는 평일 10:00 KST 전에 배포합니다.
  - 배포 뒤에 찾은 문제: Python을 처음 실행할 때 파일을 받는 시간이 90초를 넘으면, 받는 중에도 실행을 멈췄습니다. 다시 누르면 가장 큰 파일을 처음부터 받으므로 초당 80 KB인 망에서는 끝나지 않았습니다. 81번 이전부터 있던 문제입니다.
  - 고친 것(커밋 `96bce3b`, `56e52da`, `826721c`): 데이터가 오는 동안에는 기다리고, 90초 동안 아무것도 오지 않을 때만 멈춥니다. 연결이 끊기면 바로 알립니다. 3초가 넘게 걸리면 지금까지 불러온 양을 MB로 보여 줍니다. NumPy 파일은 브라우저가 해시(hash)를 확인하느라 다 받을 때까지 진행을 알려 주지 않았습니다. 해시는 사이트를 빌드할 때 확인하므로 브라우저의 확인을 껐습니다.
  - 독립 검토에서 찾은 것: 받은 양을 세는 첫 방식은 Chrome과 Edge가 컴파일해 둔 WebAssembly를 다시 쓰지 못하게 해서 두 번째 실행부터 느렸습니다. 지금은 응답의 복사본으로 셉니다. 이 방식을 바꿀 때는 `python-downloads.mjs`의 주석을 먼저 읽습니다.
  - 잰 값: 초당 80 KB로 보내는 서버에서 두 사이트 모두 약 165초에 실행을 마쳤습니다. NumPy 파일만 초당 25 KB로 보내면 약 126초가 걸렸습니다. 연결이 끊기거나 서버가 503으로 답하면 1초 안에 안내합니다. 다시 실행하는 시간의 중앙값은 2.4초로 고치기 전과 같습니다.
  - Chromium 158, WebKitGTK 2.52.6, Firefox 162.0.2에서 확인했습니다. 배포 전에 열어 둔 탭에 새 파일이 섞여도 실행됩니다. 시험은 `packages/widgets/test/use-python.test.ts`와 `python.test.mjs`에 있습니다.
  - 이 고침은 84번에서 main에 합쳤습니다.

- 82번: 83번에 따라 뒤로 미뤘습니다. 지금 Codex에게 넘길 일은 없습니다. 넘기는 방법은 위의 "Codex에게 Python 예제를 넘기는 방법" 절에 남겼습니다.

- 81번: 수업 다섯 개를 만들었습니다. 내용은 "라그랑주 역학부터 CHOMP까지 수업 다섯 개" 절에 있습니다. 자료 18개 가운데 16개는 클라우드에서 끝까지 읽었습니다. 나머지 PDF 두 개는 학습자의 Hermes Agent가 PC에서 끝까지 읽고 노트를 썼습니다. 그 노트에서 고른 내용을 두 수업의 실습 4로 더했습니다.
  - 브랜치는 `claude/keen-davinci-l8if32`입니다.
  - 용어(2026-12-23): PC에서 아홉 자료로 120개를 셌습니다. [용어집](content/lessons/glossary.md)에 77개 행을 더했고, 고른 표기에 맞춰 수업, 실습 화면, 그림의 글자를 함께 고쳤습니다. 바뀐 표기는 운동에너지, 위치에너지, 관성행렬, 운동방정식, 관성모멘트, 무게중심, 라그랑주 곱수, 목적함수, 플래너, 부드러움, 국소 최소점, 포텐셜, 랜드마크, 시간 간격, 초기값입니다.
  - 횟수를 셀 때 주의할 점: 다른 낱말 안의 글자도 함께 세어집니다. "사인 법칙" 10회는 모두 "코사인 법칙" 안의 글자이고, "상공간" 15회는 모두 "형상공간" 안의 글자입니다. 새 용어를 셀 때도 문맥을 읽고 용어집에 뺀 횟수를 적습니다.
  - 클라우드에서 열리지 않은 두 PDF: `www.ks.uiuc.edu`는 연결을 끊고, `astro.pas.rochester.edu`는 404를 돌려줍니다. PC의 세션에는 공개 보관본의 주소도 함께 적어 보냈습니다.

- 80번: 78번과 79번의 커밋을 [PR 하나](https://github.com/Kwangseok-Won/ai-robotics-study/pull/76)로 main에 합칩니다. 앞의 PR처럼 병합 커밋을 씁니다. AGENTS.md, README.md, HANDOFF.md만 바뀌고 수업과 위젯은 그대로입니다. 같은 때 다른 세션의 PR도 76번과 77번을 써서, 이 PR의 번호를 78번과 79번으로 바꿨습니다. 이 PR의 커밋 메시지에는 바꾸기 전의 번호가 남아 있습니다. 합친 시각과 배포 결과는 GitHub의 PR과 Actions 화면에 남습니다.

- 79번: 적용했습니다. 위험한 작업만 막고 나머지는 묻지 않는 자동 모드(auto mode)를 씁니다. 모든 확인을 건너뛰는 `bypassPermissions`와 모든 명령을 허용하는 규칙은 쓰지 않습니다. 둘 다 위험한 작업까지 통과시키기 때문입니다. 모든 에이전트가 따르도록 AGENTS.md의 Rules에도 적었습니다.
  - 이 클라우드 세션: 이미 자동 모드로 동작합니다.
  - PC의 Claude Code: 2026-12-22 18:23 KST에 PC 세션이 사용자 설정의 기본 권한 모드를 `auto`로 정했습니다. 학습자가 그 세션에도 같은 말을 직접 썼습니다. 기존 허용 규칙 297개는 그대로입니다. 새로 시작하는 세션부터 적용됩니다(README.md 4.2).
  - 새 클라우드 세션: 저장소의 설정 파일로는 자동 모드를 기본값으로 만들 수 없습니다. 학습자가 시작할 때 Auto를 고릅니다(README.md 4.4).
  - Hermes: 9번에서 같은 기준을 넣었습니다.
  - 사람이 직접 답하는 확인은 어느 모드에나 남습니다. 클라우드 환경 변경, PC 연결, 키 저장이 그렇습니다. PR과 병합은 지금처럼 학습자가 요청할 때 합니다.

- 78번: 동작합니다. 클라우드 세션이 새 글을 올리고, PC의 Hermes가 매시간 15분에 가져갑니다. 학습자는 2026-12-22 17:53 KST에 비공개 저장소를 거치는 방법을 골랐고, 비공개 저장소 [hermes-session-sync](https://github.com/Kwangseok-Won/hermes-session-sync)를 만들었습니다. 18:12에는 PC 세션에서 설치를 승인했습니다. 쓰는 방법과 멈추는 방법은 README.md 4.6에 있습니다.
  - 클라우드 쪽: 이 컨테이너의 `~/.claude/settings.json`에 훅(hook) 두 개를 넣었습니다. Claude의 답이 끝날 때마다 새 글을 비공개 저장소에 올리고, 긴 작업 중에는 20분에 한 번 올립니다. 첫 두 번의 실행으로 글 621개를 올렸고, 이메일 주소와 키가 들어 있지 않은 것을 검사했습니다.
  - PC 쪽: 18:13에 예약 작업 `ai-robotics-session-sync`(ID `439ac004f738`)를 만들었습니다. 첫 실행은 9분 동안 멈춰 있어서 PC 세션이 끝냈습니다. Hermes는 자기 안에 든 git을 먼저 쓰는데, 이 git은 자격 증명 도구를 고르는 창을 띄우고 답을 기다립니다. PC에 설치된 git을 직접 부르도록 고쳤습니다. 18:30의 실행은 3분 만에 성공했고, 글 634개가 빠짐없이 순서대로 들어갔습니다. 19:15의 정기 실행도 약 2분 만에 성공했고, 그사이에 쓴 글까지 647개가 빠짐없이 들어갔습니다.
  - 시험한 것: 올리는 스크립트는 시험 14가지를 통과했습니다. 짧아진 기록, 겹친 실행, 끊긴 연결, GitHub에서 고친 파일이 들어 있습니다. PC용 스크립트는 PC와 같은 Hermes 1.0.8을 클라우드에 설치하고 실제 비공개 저장소로 실행했습니다. 글이 모두 순서대로 들어갔고, 끝나는 시각이 지난 실행에서 작업이 스스로 멈췄습니다. 고친 뒤에는 끝나지 않는 git을 제한 시간 뒤에 그 프로세스까지 끝내는 것도 확인했습니다.
  - PC가 이 세션을 직접 가져오지 못하는 이유: 이 세션은 2026-12-04에 PC 사용을 허용받았습니다. 그런 세션은 신뢰하는 기기에서만 열리고, 이 제한은 되돌릴 수 없습니다(README.md 4.4). PC의 `claude --teleport`와 `list_events`가 모두 거절되었고, 이 제한은 우회하지 않았습니다. 비공개 저장소와 Hermes에 놓인 사본은 이 제한의 보호를 받지 않습니다.

- 77번: 76번의 커밋을 PR 하나로 main에 합칩니다. 앞의 PR처럼 병합 커밋을 씁니다. 배포가 끝나면 온라인의 첫 페이지를 JavaScript를 켜고 끈 채로 다시 엽니다. 합친 시각과 배포 결과는 GitHub의 PR과 Actions 화면에 남습니다.

- 76번: 완료. [첫 페이지](apps/docs/src/pages/index.tsx)에서 `<Redirect>`를 빼고 meta refresh와 링크만 남겼습니다. JavaScript를 켜도, 꺼도 학습 안내로 한 번 이동합니다. 작업 브랜치 `claude/laughing-albattani-fqkefa`에서 만들었고 77번에서 main에 합칩니다.
  - 원인: 학습 안내로 가는 이동이 세 번까지 시작됐습니다. 정적 HTML의 meta refresh와 `<Redirect>`가 한 번씩 시작합니다. 나머지 한 번은 `<Head>` 때문입니다. `<Head>`가 쓰는 react-helmet-async는 하이드레이션 때 정적 HTML의 refresh 태그를 지우고 새 태그를 넣습니다. 새 태그가 이동을 다시 시작하면 먼저 보낸 문서 요청이 `net::ERR_ABORTED`로 끊깁니다.
  - 고른 방법: Next.js 판처럼 `<meta>`를 `<Head>` 밖에 씁니다. React 19는 정적 HTML의 태그를 그대로 쓰므로 이동이 한 번만 시작됩니다. `<Redirect>`만 빼고 태그를 `<Head>`에 두는 방법과 같은 조건에서 75번씩 비교했습니다. `<Head>`에 두면 39번은 이동이 두 번 시작됐고, 고른 방법은 한 번도 없었습니다. 두 번 시작돼도 Chromium이 대개 중복을 걸러 냅니다. 태그의 변화를 기록하는 스크립트를 페이지에 넣었을 때는 24번 끊겼습니다.
  - 고르지 않은 방법:
    - `<Head>` 안의 `<noscript>`: Docusaurus 3.10.2가 정적 HTML에 쓰지 않습니다. JavaScript를 끄면 첫 페이지에 머뭅니다.
    - 본문의 `<noscript>`와 `<Redirect>`: 한 번만 이동하지만, 스크립트를 받지 못하면 빈 화면에 머뭅니다. 느린 휴대폰 조건(왕복 150 ms, 1.6 Mbit/s, CPU 4배 느림)에서 학습 안내가 보일 때까지 5.0초가 걸렸습니다. 고른 방법은 2.8초입니다.
    - `@docusaurus/plugin-client-redirects`: 이미 있는 주소에는 동작하지 않습니다. 첫 페이지를 지우면 사이트 제목의 링크가 깨진 링크로 잡혀 빌드가 실패합니다.
    - 스크립트가 없는 정적 페이지: 같은 조건에서 1.3초로 가장 빠릅니다. 빌드 플러그인을 따로 관리해야 해서 넣지 않았습니다.
  - 측정: Pages와 같은 환경 변수로 빌드하고 `/ai-robotics-study/docusaurus/` 아래에서 열었습니다. 390 px와 1280 px에서 JavaScript를 켜고 36번, 끄고 36번 열었습니다. 매번 학습 안내 문서를 한 번 받아 한 번 이동했고, 실패한 요청은 0이었습니다. 고치기 전에는 JavaScript를 켠 12번 모두 두 번 이동했고 7번이 끊겼습니다.
  - 다른 경우: 수업에서 사이트 제목이나 집 모양 아이콘을 누를 때, 스크립트를 모두 막았을 때, 개발 서버에서 열 때도 한 번 이동합니다. 뒤로 가면 첫 페이지에 들어오기 전의 페이지가 열립니다.
  - 사이트 확인: 31개 페이지를 모두 390 px로 열고 끝까지 내렸습니다. 학습 안내부터는 사이트 안에서 이동하며 한 번 더 열었습니다. 콘솔 메시지, 하이드레이션 오류, 실패한 요청, 가로 넘침은 없었습니다.
  - 검사: `pnpm format:check`, `pnpm test`, `pnpm typecheck`, `pnpm lint`, `python3 tools/sources/check_sources.py`, `python3 tools/lessons/check_tildes.py`가 통과했습니다.
  - 설명 페이지: [첫 페이지 이동 비교](https://claude.ai/artifact/23NDHCRsAe1TsKfry5veMx)에서 다섯 방법의 실제 기록을 한 단계씩 넘겨 볼 수 있습니다. 지금은 학습자만 열 수 있습니다.
  - 남은 것: Chromium에서만 확인했습니다. 배포된 사이트는 main에 합친 뒤에 바뀝니다.
  - 따로 본 것: 로컬에서 Docusaurus 판의 404 화면을 연 뒤 수업으로 이동하면 검색창의 styled-jsx 경고 두 개가 콘솔에 나옵니다. 배포된 사이트는 없는 주소에 Next.js 판의 404 화면을 보여 주므로 이 경로가 없습니다.

- 75번: AGENTS.md와 HANDOFF.md만 바꾼 커밋을 PR 하나로 main에 합칩니다. 앞의 PR처럼 병합 커밋을 씁니다. 수업과 위젯은 바뀌지 않습니다. 합친 시각과 배포 결과는 GitHub의 PR과 Actions 화면에 남습니다.

- 74번: 완료. AGENTS.md에서 Docusaurus 판이 함께 유지할 네 가지를 적은 문장 뒤에 한 문장을 더했습니다. 이 파일이 하는 일, 빠졌을 때 생기는 문제, 확인하는 시험을 적었습니다.

- 73번: 완료. 2026-12-22 15:12 KST에 [73번 PR](https://github.com/Kwangseok-Won/ai-robotics-study/pull/73)을 main에 합쳤습니다. 최근의 PR처럼 병합 커밋(0f8d7dd)을 써서 커밋을 하나씩 남겼습니다. [Pages 배포](https://github.com/Kwangseok-Won/ai-robotics-study/actions/runs/50987978456)는 15:16 KST에 끝났습니다.
  - 온라인 확인: 바뀐 페이지 22개와 학습 안내를 두 사이트에서 390 px와 1280 px, 밝은 테마와 어두운 테마로 열었습니다. 콘솔 오류와 가로 넘침은 없었습니다. Autoware 수업의 실습도 순서대로 조작해 본문의 숫자와 비교했고, 검색으로 새 수업이 열리는 것을 확인했습니다.
  - 합치기 전에 Autoware 수업을 한 번 더 검토해 12건을 고쳤습니다. 가장 큰 것은 PC 실습에 빠진 단계입니다. 컨테이너 안에서는 네트워크 수신 버퍼의 한도를 올릴 수 없어서, PC에서 먼저 올리지 않으면 Autoware가 시작하지 않습니다. 앞의 확인에서는 한도를 미리 올려 두어 이 문제를 놓쳤습니다. 이번에는 기본 한도에서 오류를 확인한 뒤, 고친 명령을 빈 홈 폴더에서 끝까지 실행했습니다. 컨테이너의 권한도 `privileged`에서 `NET_ADMIN`으로 줄였습니다.
  - 실습 3은 차가 끝까지 따라가면 차로 안에서 달렸다고 표시했습니다. 모퉁이에서는 앞쪽 바깥 모서리가 차선을 넘을 수 있으므로 벗어난 거리만 보여 주게 고쳤습니다.
  - 나머지는 YOLOX와 OSQP가 맡는 일, 앞을 보는 시간이 일정한 속력의 범위, 가상으로 만드는 부분, 확인 문제 5번, 자료 목록의 두 문장, 기록 프로그램의 설명입니다.
  - 이 완료 기록은 합친 뒤에 썼고, 75번에서 main에 합칩니다.

- 72번은 [Autoware 수업](content/lessons/autoware.mdx)에 반영했습니다. 실습 목록은 "Autoware로 배우는 자동차의 조향" 절에 있습니다.
  - 읽은 자료: Autoware 2.0.0의 문서, 원본 저장소의 README와 기본 설정값, Pure Pursuit와 MPC의 코드입니다. 조향의 바탕은 교재 13.3.1.3절과 13.3.4절, 카네기멜런 대학교 보고서 두 편에서 확인했습니다.
  - 계산: [pure-pursuit.ts](packages/kinematics/src/pure-pursuit.ts)가 원의 반지름, 두 앞바퀴의 각도, 모퉁이 주행을 구합니다. Octave로 만든 기준값과 비교하고, 수업에 적은 숫자도 모두 시험합니다. MuJoCo의 자동차는 바퀴가 미끄러지지 않을 때 자전거 모델과 0.12 m 안에서 같은 길을 달립니다.
  - 실제 실행: 클라우드 컨테이너의 Docker에서 Autoware 2.0.0의 계획 시뮬레이션을 켰습니다. PC 실습은 설정 파일과 예제 지도만 받는 순서로 줄이고, 빈 홈 폴더에서 그대로 따라 해 확인했습니다. [기록 프로그램](tools/autoware/README.md)으로 MPC와 Pure Pursuit를 다섯 번씩 달렸습니다. 수업의 식으로 구한 조향각은 실제 Pure Pursuit의 명령과 평균 0.06° 다릅니다. 같은 계획을 따라간 수업의 자동차는 실제 기록에서 옆으로 0.02 m 안에 있습니다.
  - 실습에 쓴 값: 바퀴 사이의 거리, 조향 지연 0.24초, 시정수 0.27초, 전방주시거리의 규칙은 Autoware의 기본 설정을 따릅니다. 차로의 폭 3.5 m, 모퉁이의 반지름 10 m, 세 가지 속력은 수업에서 정했습니다.
  - Autoware 문서에서 찾은 오류: `base_link`의 정의가 문서마다 다릅니다. MPC 유도 과정의 첨자와 각도, 칼만 필터의 관측식, EKF의 오차 한계, 회전 반지름 예제에도 맞지 않는 값이 있습니다. 바른 값과 확인한 방법은 [자료 목록](content/lessons/sources.md)에 있습니다.
  - 화면 확인: 두 사이트를 GitHub Pages와 같은 설정으로 빌드했습니다. 새 수업을 390 px와 1280 px, 밝은 테마와 어두운 테마로 열어 실습 순서를 모두 따라 했습니다. 본문의 숫자와 화면이 같았고 콘솔 오류와 가로 넘침은 없었습니다. 굵은 글씨를 고친 수업 7개, 학습 안내, 용어집, 자료 목록도 같은 조건으로 열었습니다.
  - 함께 고친 것: README.md와 학습 안내에 적힌 수업 개수가 하나씩 모자랐습니다. Python, 세 가지 공간 보기, MuJoCo가 있는 수업은 27개이고 `#spatial` 주소가 있는 수업은 26개입니다.

- 71번: 지금은 관리할 데이터베이스가 없어서 설치하지 않았습니다. 잠금 파일 어디에도 SQLAlchemy, SQLModel, Alembic이 없습니다. 검색 API는 OpenSearch에 접속하고 두 사이트는 정적 파일입니다. README.md 2.5절에 도입 조건을 한 문장으로 적었습니다.
  - 데이터를 SQL에 저장하는 서비스를 만들 때의 계획입니다. 서비스는 `apps/` 아래 별도 uv 프로젝트로 두고 SQLAlchemy 2.0 이상이나 SQLModel을 씁니다. `uv add "alembic>=1.20,<1.21"`로 설치합니다. Alembic은 유의적 버전을 따르지 않으므로 부 버전까지 고정합니다. 1.20은 Python 3.10 이상과 SQLAlchemy 2.0 이상에서 동작합니다.
  - 설정은 `pyproject.toml`에 둡니다. `alembic revision --autogenerate`가 만든 파일은 사람이 검토합니다. 자동 생성은 테이블이나 열의 이름 변경을 삭제와 추가로 읽습니다. CI에서는 `alembic check`로 빠진 변경을 찾습니다.
  - 무엇을 저장할지는 학습자가 정합니다. 예를 들면 확인 문제의 풀이 기록, 실습 설정, 센서 측정 기록이 있습니다. GitHub Pages는 서버 프로그램을 실행하지 않으므로 이 서비스는 PC나 별도 서버에서 실행해야 합니다.

- 70번은 [검색 API](tools/search/README.md)에 반영했습니다.
  - 스킬: [`fastapi`](.agents/skills/fastapi/SKILL.md)는 잠긴 버전의 FastAPI에 들어 있는 공식 스킬의 위치를 알려 줍니다. 안내에 나온 `uvx library-skills`는 `.venv` 안을 가리키는 링크를 만듭니다. 그 경로에는 Python 버전이 들어가고 Windows에서는 모양이 달라서 저장소에 넣지 않았습니다.
  - 코드: 앱을 만드는 함수 두 개를 모듈의 `app` 하나로 바꾸고 `pyproject.toml`에 `entrypoint = "api:app"`을 적었습니다. 접속 정보와 색인은 수명 주기 의존성(lifespan dependency)이 서버를 시작할 때 한 번 읽습니다. 이 기능이 들어온 0.166 이상을 요구합니다. 본문 크기는 계속 `SearchRoute`가 검사합니다. FastAPI의 `max_body_size`는 크기를 미리 알린 본문을 `text/plain`으로 거절해서 문서에 적은 오류 형식과 어긋납니다.
  - 검사: 내보낸 `openapi.json`과 생성한 타입은 바뀌지 않았습니다. API 시험 16개와 색인기 시험 5개가 통과했습니다. OpenSearch를 흉내 낸 HTTPS 서버에 연결해 `fastapi run`, `fastapi dev`, Gunicorn, `opensearch.py serve`로 실행했습니다. 정상 요청과 잘못된 요청 여섯 가지의 응답이 네 방식에서 같았습니다. 실제 OpenSearch 클러스터에는 연결하지 않았습니다.
  - 적용하지 않은 것: FastAPI Cloud 배포와 그 플러그인입니다. 학습자가 정한 `fastapi[standard-no-fastapi-cloud-cli]`를 유지합니다.

- 69번은 수업 13개에 실습 22개로 반영했습니다. 목록은 "싣지 못하는 그림을 계산해서 다시 그리기" 절의 표에 있습니다.
  - 찾은 방법: 모든 수업에서 원문의 그림, 표, 그래프를 가리키면서 보여 주지 않는 곳을 찾았습니다. 다시 그릴 곳은 22군데였고 21군데를 그렸습니다. 수업 7의 [실습 6](content/lessons/friction-cone.mdx)은 그보다 먼저 만들었습니다.
  - 그리지 못한 것: [비유클리드 기하](content/lessons/non-euclidean.mdx)의 실습 2 앞에서 소개하는 Cohn 외 논문의 평면 팔 그림입니다(선행판 14쪽, 학술지판 22쪽). 가운데 joint가 한 바퀴 넘게 돌며 장애물을 피합니다. 원문에 링크의 길이와 장애물의 위치가 없어서 계산할 수 없습니다. 값을 추측해 그리지 않았습니다.
  - 계산: 수치는 `packages/kinematics/src`의 모듈이 구하고, Octave 스크립트 14개가 만든 기준값과 비교해 시험합니다. 기준값은 클라우드의 Octave 8.4.0으로 처음 만들었습니다. Octave 11.3.0으로 다시 만들어 비교했습니다(93번).
  - 원문에서 새로 찾은 오류: MIT 컴퓨터 비전 교재 40.3.1절의 그림은 두 카메라의 x축을 왼쪽으로 그렸지만 식 (40.1)은 오른쪽일 때 맞습니다. Illinois CS 444 12강 슬라이드 8의 IoU 0.51은 그려진 두 box로 계산하면 0.557입니다. 자세한 내용은 [자료 목록](content/lessons/sources.md)에 있습니다.
  - 고친 시험: 수업 7의 실습 6을 넣은 커밋 dd304ba에서 `textbook-figure.test.tsx`가 실패했습니다. 원문 그림의 번호를 부르면 그 그림이 같은 수업에 있어야 하는데, 이 시험이 다시 그린 그림을 몰랐습니다. 시험의 `rebuilt` 목록에 위젯과 그림 번호를 적도록 고쳤습니다. 다른 자료의 그림 번호를 수업에서 부를 때 이 목록에 더합니다.
  - 규칙: [AGENTS.md](AGENTS.md)의 Learning material 절에 학습자의 말을 인용해 넣었습니다. 별도 커밋(80d4706)이라서 이 규칙만 되돌릴 수 있습니다.
  - 화면 확인: 두 사이트를 GitHub Pages와 같은 설정으로 빌드했습니다. 그림이 들어간 수업 13개를 390 px와 1280 px, 밝은 테마와 어두운 테마로 열었습니다. 콘솔 오류와 가로 넘침은 없었습니다. 가상 포텐셜 필드와 극좌표 수업에 적힌 실습 순서는 두 사이트에서 그대로 따라 해 보았습니다.
  - 함께 고친 것: 수업 7개에서 `**`가 굵은 글씨로 바뀌지 않고 글자로 남은 곳이 37군데 있었습니다(de613c1). 닫는 `**` 앞이 괄호나 단위 기호이고 바로 뒤에 조사가 붙으면 Markdown이 굵은 글씨로 읽지 않습니다. 조사를 띄거나 기호를 굵은 글씨 밖으로 옮겼습니다. `lesson-emphasis.test.ts`가 모든 수업에서 남은 `**`와 `$`를 찾습니다.

- 68번은 [분모가 처음 0이 되는 곳](content/lessons/riccati.mdx#분모가-처음-0이-되는-곳)에 반영했습니다. 원본 두 곳에서 HTTP 503이 돌아와 두 보관본을 다시 확인했습니다. 초기값이 −1일 때 4.1785는 세 번째 양의 영점입니다. 첫 영점은 약 2.223378입니다. 실습의 급수 계산을 베셀 함수와 수치 적분으로 대조했습니다. 학습자 PC와 클라우드의 Octave 기준 파일이 일치했습니다. 두 환경에서 GNU Octave와 Scilab으로 구한 영점도 소수점 아래 여섯 자리까지 일치했습니다.

- 67번은 [실습 7](content/lessons/lqr-mpc.mdx#실습-7-riccati-방정식의-두-해-중-어느-쪽을-쓸까)에 반영했습니다. 두 해에서 첫 속도와 1초 뒤의 오차를 비교합니다. 서로 다른 두 이득에서 시작해 Kleinman 알고리즘으로 비용을 줄여 봅니다. 학습자 PC와 클라우드에서 생성한 Octave 기준 파일이 일치했습니다. GNU Octave와 Scilab으로 실행한 12가지 결과도 일치했습니다.

- 66번은 [실습 6](content/lessons/lqr-mpc.mdx#실습-6-센서가-3도를-가리키면-몇-도를-되돌릴까)에 반영했습니다. Kalman gain과 제어 이득을 구별합니다. 센서가 읽은 값을 그대로 쓸 때와 추정값을 쓸 때의 명령과 기대 비용을 비교합니다. Stanford 공식 강의와 Augustine의 arXiv 원문을 읽었습니다. ScienceDirect의 공개 발췌에서 비용의 차이를 그림으로 다시 만들었습니다. Springer 네 편은 공개 초록과 서지 정보만 확인했습니다.
  - 학습자 PC의 Octave 11.3.0과 클라우드의 9.4.0에서 측정값, 표준편차, 입력 가중치 30가지 조합의 기준 파일이 일치했습니다. Octave와 Scilab의 실행 결과도 일치했습니다. 두 사이트의 390px와 1280px 화면에서 모든 조합과 칼만 필터 수업을 오가는 링크를 확인했습니다.

- 65번은 [실습 5](content/lessons/lqr-mpc.mdx#실습-5-수레가-왜-목표에서-먼저-멀어질까)에 반영했습니다. 도립진자의 기울기와 각속도를 구별하고 입력 가중치를 바꿔 봅니다. UT Arlington 8쪽과 10쪽의 곡선은 7쪽에 적힌 기울기 대신 각속도에 0.1을 넣었을 때 재현됩니다. 그림에서 추정한 조건으로 표시했습니다. Springer 4장은 공개 초록과 서지만 확인했습니다.
  - GNU Octave 9.4.0과 Scilab 2024.1.0의 실행 결과가 일치했습니다. Octave 11.3.0의 `lqr`과 `expm`으로 계산한 기준값을 사용했습니다. 두 사이트의 390px와 1280px 화면에서 네 가지 조합을 각각 확인했습니다.

- 64번은 [LQR과 MPC 수업](content/lessons/lqr-mpc.mdx)에 반영했습니다. 네 PDF 중 Berkeley 두 파일은 같은 강의 노트입니다. MIT 18강의 그림 1을 이용 조건과 함께 실었습니다. [두 입력을 나누는 예제](content/lessons/lqr-mpc.mdx#두-입력을-똑같이-나누면-언제-유리할까)에서 입력 제곱합을 최소화하면 전체 비용이 9이고 중간 오차까지 고려하면 8.8입니다. [실습 4](content/lessons/lqr-mpc.mdx#실습-4-외란이-생기면-피드백이-매번-이길까)의 기본값에서 피드백과 계획 유지의 비용은 30과 29이고, 네 경우의 평균은 36과 37입니다.
  - GNU Octave 9.4.0과 Scilab 2024.1.0에서 두 예제를 실행해 결과가 일치함을 확인했습니다. 두 사이트를 정적 빌드하고 Chromium의 390px와 1280px 화면에서 밀림과 외란 27가지 조합을 각각 검증했습니다.

- 63번은 두 사이트의 16개 수업에 반영했습니다. 3R 실습은 정기구학과 MuJoCo 수업에서 함께 씁니다. [YOLO 수업](content/lessons/yolo-robot-arm.mdx#휴대폰에서-rrrp-로봇-팔-움직이기)에서는 저장된 검출 결과를 고르거나 RRRP 팔의 네 joint를 직접 움직입니다. 탁자 위 목표에 접근할 때까지 계산합니다. 물체를 쥐거나 들어 올리는 동작은 생략했습니다.
- 다른 수업은 회전 joint, 카메라, 2R 팔과 원판, 마찰 블록, 이동체와 거리 센서를 씁니다. 카메라와 충돌 실습은 주어진 자세에서 측정하거나 간격을 구합니다. 추정 수업에서 MuJoCo는 실제 위치와 센서값을 만들고 기존 필터가 추정값을 구합니다. 실습을 열 때만 엔진을 받고 수업을 바꿀 때 모델과 상태를 해제합니다.
- 실제 WASM으로 여섯 물체와 양쪽 팔꿈치 해, 1,296개 자세의 충돌 판정, 카메라 투영, 센서, 마찰과 제어를 검사했습니다. 두 앱의 빌드와 테스트 1,109개가 통과했습니다. Windows Hermes Agent의 저장된 연결은 클라우드 호스트 키가 달라지면 세션 토큰도 갱신해야 합니다. [연결 안내](CONNECT.md)에 확인 절차를 적었습니다.

- 62번은 [브라우저에서 실행하는 MuJoCo](content/lessons/mujoco-wasm.mdx) 실습에 반영했습니다. 수업 1의 평면 3R 로봇 팔이 목표 각도로 움직입니다. 스마트폰에서 PC에 연결하지 않고 실행할 수 있습니다. MuJoCo Studio로 PC에 있는 모델을 원격으로 조작하는 14번과는 별개입니다.
- 두 사이트에서 버튼을 누르면 같은 사이트에 둔 단일 스레드용 `@mujoco/mujoco` 4.2.0이 로드됩니다. 다섯 시점에서 Python용 MuJoCo의 각도와 Modern Robotics의 끝점 위치를 대조했습니다. GNU Octave와 Scilab의 계산 결과가 일치했습니다. [참고 자료 명단](content/lessons/sources.md)에 소스 빌드의 스레드 기본값과 버퍼 API의 표기 차이를 적었습니다. 9개 용어 자료의 원문이 클라우드에 없어 새 빈도 집계는 보류했습니다.

- 61번을 공통 지침과 [용어집](content/lessons/glossary.md)에 반영했습니다. [C-Space의 위상](content/lessons/configuration-space-topology.mdx)에서 Configuration Space와 약칭 C-Space를 함께 소개합니다. 관련 수업과 실습 화면에서도 같은 표기를 씁니다. 개별 형상과 용례 집계는 그대로 두었습니다.

- 60번을 [극좌표로 로봇이 본 랜드마크의 위치 구하기](content/lessons/polar-coordinates.mdx)에 반영했습니다. 같은 점을 나타내는 세 극좌표, 원점과 사분면, 센서 좌표와 월드 좌표를 2D와 3D로 확인합니다. 6 m까지 측정하는 센서로 3 m 앞의 벽을 비추며 측정값이 없는 이유를 구분합니다.
- 위키백과와 LibreTexts에서 재사용 조건을 확인한 원본 그림 세 개를 [출처 명단](content/lessons/sources.md)에 기록했습니다. LibreTexts의 두 PNG는 비영리 이용 조건이 있습니다. GNU Octave와 Scilab의 예제 출력이 일치합니다. 용어 집계 원문이 클라우드에 없어 용어집의 새 빈도 수치는 보류했습니다.

- 59번을 [마할라노비스 거리로 로봇의 관측 확인하기](content/lessons/mahalanobis.mdx)에 반영했습니다. 같은 길이의 두 관측 차이를 95% 타원, 백색화한 원, 3D 정규분포에서 비교합니다. 칼만 필터와 SLAM 수업의 예를 다시 계산하고 관측 차이와 상태 추정 오차의 검증을 구분했습니다.
- 영문 위키백과의 기온과 강수량 그림은 CC BY-SA 4.0 원본을 사용했습니다. Korotkine 노트의 두 검정은 카이제곱 분포로 다시 그렸습니다. 평균 NEES는 GNU Octave에서 200회 모의 실험으로 새로 구했습니다. 노트 식 (3), (23), (26)의 주의점은 [출처 명단](content/lessons/sources.md)에 정리했습니다.
- 9개 사이트의 용어 집계 원문이 클라우드에 없어 마할라노비스 거리와 백색화 등은 영어를 병기하고 용어집의 새 빈도 집계는 보류했습니다.

- 58번을 두 사이트의 머리글에 반영했습니다. 돋보기나 Ctrl+K로 수업 본문, 코드, 용어집, 참고 자료를 검색하고 해당 절로 이동합니다. 빌드할 때 만든 색인은 19개 페이지의 시작 부분 19개와 절 304개로 구성됩니다. GitHub Pages에서는 색인을 처음 검색할 때만 받아 기기 안에서 찾습니다.
- [자체 서버용 OpenSearch 설정](tools/search/README.md)은 선택 사항입니다. OpenSearch 3.3.2에서 사설 CA로 TLS를 검증하고, 검색 계정의 쓰기와 색인 계정의 검색이 거부되는 것을 확인했습니다. 같은 출처의 검색 API가 중단되면 두 사이트 모두 정적 색인으로 전환합니다. 계정 정보와 인증서를 저장소나 사이트 빌드에 넣지 않습니다.

- 57번을 [비유클리드 기하와 로봇의 최단 경로](content/lessons/non-euclidean.mdx)에 반영했습니다. 회전 joint의 금지 구간을 켜고 끄며 경로를 비교하고, 구면·평면·쌍곡평면의 삼각형을 같은 조건에서 만듭니다. 구면 모형은 **3D로 살펴보기**에서 돌릴 수 있습니다. GNU Octave와 Scilab의 실행 결과가 일치했습니다. Cohn 등의 두 판은 [참고 자료 명단](content/lessons/sources.md)에 따로 기록했습니다.
- Brown 대학교 페이지는 HTTP 503으로 본문을 확인하지 못해 아래 수동 조회 목록에 남겼습니다. 용어 집계에 쓰는 원본 자료가 이 작업 공간에 없어 새 용어의 빈도는 집계하지 않았습니다.

- 51번과 56번을 함께 반영했습니다. [수업과 참고 자료 명단](content/lessons) 15개 페이지의 설명 99곳에서 그림과 출처를 바로 읽을 수 있습니다. PR #30에서 재배포 허락이 불분명했던 그림과 표 22개 및 칼만 필터와 SLAM의 참조 6개를 [수업용 SVG](packages/widgets/src/diagrams)로 새로 그렸습니다. 그림 설명에서 원문과 수업용 예시를 구분합니다. 발췌한 파일은 저자가 인용을 조건으로 사용을 허락한 Modern Robotics 그림과 Wikimedia Commons의 CC0, CC BY-SA 그림 두 개입니다. [그림의 출처와 이용 조건](content/lessons/sources.md)에 근거를 기록했습니다.
- C-Space 표 2.2, 카메라 투영 그림 39.5, 포텐셜 함수 그림 4.2에는 **3D로 살펴보기**가 있습니다. 버튼을 눌러야 React Three Fiber를 불러옵니다. WebGL 2를 사용할 수 없어도 SVG는 볼 수 있습니다. 두 사이트의 390 px와 1,280 px 화면에서 그림과 출처, 모형 조작을 확인했습니다.

- 55번은 [SLAM 수업](content/lessons/slam.mdx)에서 랜드마크 A를 다시 관측할 때 보이지 않는 B의 추정 위치도 바뀌는 이유를 설명했습니다. 두 랜드마크가 있는 복도에서 공분산을 유지한 계산과 지운 계산을 비교합니다. [출처 목록](content/lessons/sources.md)에 논문 두 판의 차이와 강의 자료의 수식 정정 사항을 적었습니다. GNU Octave와 Scilab의 수치가 일치했습니다.

- 54번은 [칼만 필터 실습](content/lessons/kalman-filter.mdx)에서 왼쪽 벽과 높은 랜드마크를 구분하고, 랜드마크 바로 아래에서는 EKF와 UKF 모두 위치를 보정하지 못하는 이유를 설명했습니다. [참고 자료 명단](content/lessons/sources.md)에 네 자료의 수식과 기호 차이를 기록했습니다. GNU Octave와 Scilab의 수치가 일치했습니다.

- 53번은 [파티클 필터 보충 수업](content/lessons/particle-filter.mdx)에 교재 그림 13.22와 복도 실습을 넣었습니다. 로봇이 랜드마크까지의 거리만 알 때와 왼쪽 벽까지의 거리도 알 때를 비교합니다. [출처 목록](content/lessons/sources.md)에 다섯 자료의 쪽수와 주의점을 적었습니다. GNU Octave와 Scilab으로 가중치와 다시 뽑은 개수를 확인했습니다.

- 52번은 두 사이트의 수업 9개에서 코드 24개와 실행 결과 17개에 CodeMirror를 적용했습니다. GNU Octave와 Scilab 각각에만 해당하는 결과가 5개씩이고 두 프로그램의 공통 결과가 7개입니다. 결과는 읽기 전용이며 코드가 접혀 있어도 보입니다. 긴 행렬은 결과 안에서 가로로 스크롤합니다.
  - 오른쪽 아래 **크기 조절**을 끌거나 방향키를 누르면 너비와 높이가 바뀝니다. **기본 크기**를 누르면 수정한 코드를 유지한 채 크기만 돌아갑니다. [학습 안내](content/lessons/intro.md)와 [새 예제 작성 방법](README.md)에 사용법을 적었습니다.
  - Chromium에서 너비 390 px와 1,280 px로 두 사이트의 12개 페이지를 JavaScript를 켜고 끈 상태에서 확인했습니다. 96가지 검사를 통과했습니다. 터치와 마우스, 키보드로 코드와 결과의 크기 조절, 복사, 원본 복원도 확인했습니다.

- 50번은 [학습 안내](content/lessons/intro.md)에 교재 137쪽 식 (4.3)으로 수식을 확대하고 TeX 원문을 복사하는 예를 넣었습니다. 세 자료와 실제로 사용하는 MathJax 버전은 [출처 목록](content/lessons/sources.md)에 적었습니다.
  - 두 사이트 모두 빌드할 때 만든 수식 SVG에 TeX 원문을 남깁니다. 목차와 외부 자료 미리보기에서 문장 안의 수식을 본문 그대로 보여 줍니다. 별도 줄에 표시한 수식은 누르거나 Tab 키로 이동해서 Enter 키를 누르면 확대됩니다.
  - 자동 테스트 790개가 통과했습니다. JavaScript를 끄고도 두 사이트에서 각각 수식 2,937개를 확인했습니다. 119개는 별도 줄에 있고 2,818개는 문장이나 표 안에 있습니다. Chromium에서 화면 너비 390 px와 1,360 px로 미리보기와 확대, 원문 복사, 복사 권한이 없을 때의 안내를 확인했습니다.

- 49번은 두 사이트의 수업 링크와 그림에 Floating UI로 미리보기를 붙였습니다. 마우스를 0.3초 동안 올리거나 Tab 키로 이동하면 열립니다. Esc 키로 닫습니다. 터치 화면에서는 링크를 한 번 누르면 이동합니다.
  - 수업과 절은 제목과 요약을 보여 줍니다. 외부 자료는 수업 본문과 [출처 목록](content/lessons/sources.md)에서 설명을 가져옵니다. 마우스를 올릴 때 외부 사이트에 요청을 보내지 않습니다. 본문에 같은 PDF 쪽을 인용한 그림이 있으면 함께 보여 줍니다.
  - 자동 테스트 784개가 통과했습니다. 두 사이트에서 창 크기를 여덟 가지로 바꿔 PDF 링크를 클릭해 보았습니다. 키보드와 터치 조작, 교재 그림과 MuJoCo 실습 그림도 확인했습니다.

- 48번은 수업 6에 이어서 읽는 [가상 포텐셜 필드 보충 수업](content/lessons/virtual-potential-fields.mdx)입니다. 교재 388쪽 그림 10.21을 본문에 넣었습니다. 실습에서는 원을 두 개로 줄이고 389쪽의 영향 범위가 있는 포텐셜을 씁니다.
  - 통로 폭이 0.6이고 목표가 (8.1, 0)이면 점 로봇은 (3.1, 0) 근처에서 멈춥니다. 힘의 성분을 더해 보고 이 지점이 지역 최솟값인지 계산합니다. 폭을 1.2로 넓히면 사이로 지나갑니다. 폭을 0.6에 두고 목표를 (8.1, 3)으로 옮기면 위쪽 원을 돌아갑니다.
  - Columbia 23강의 경사하강법과 McGill 보고서의 벽 앞에서 멈추는 예를 수업 6의 wavefront와 비교합니다. 교재 정오표와 자료의 부호 차이는 [참고 자료 명단](content/lessons/sources.md)에 적었습니다.
  - GNU Octave 9.4.0과 Scilab 2024.1.0에서 예제 출력이 일치했습니다. 15가지 설정을 Modern Robotics의 `EulerStep`으로 검산했습니다. 각 선분과 원 사이의 거리, 매 단계의 포텐셜도 검사했습니다. 두 사이트에서 Chromium 너비 390 px와 1280 px로 경로, 재생, 단계 이동과 수식을 확인했습니다.

- 47번은 두 사이트에 같은 규칙을 적용했습니다. 수업 8개의 GNU Octave 예제 11개와 Scilab 예제 11개를 각각 접어 둡니다. 설명과 실행 결과는 본문에 남습니다.
  - 예제를 펼치면 [CodeMirror 6](https://codemirror.net/)에서 원본을 읽고 복사할 수 있습니다. 편집한 코드는 접었다 펼쳐도 유지됩니다. 새로고침하거나 원본 복원을 누르면 원래 코드로 돌아갑니다. 실행 방법은 [학습 안내](content/lessons/intro.md)에, 참고 자료 세 개는 [출처 목록](content/lessons/sources.md)에 적었습니다.
  - 예제를 추가할 때는 [README 3절](README.md#3-octave와-scilab-예제-실행)처럼 파일 이름을 지정합니다. 공통 변환기가 코드만 접습니다. 테스트에서 수업의 코드와 저장소에 있는 파일을 대조합니다.
  - 두 사이트의 정적 HTML 16개에서 코드 44개가 모두 접혀 있고 원본과 일치했습니다. JavaScript가 꺼졌거나 늦게 도착하는 경우와 편집기를 불러오지 못하는 경우도 Chromium에서 확인했습니다.

- 46번은 [LQR과 MPC 보충 수업](content/lessons/lqr-mpc.mdx)에 실습 3을 추가했습니다. Stanford EE392m과 EE364b, MIT OCW 16.323, Purdue ECE 680의 강의 자료와 Rawlings, Mayne, Diehl 교재 2판의 1.3절, 2.2절을 읽었습니다.
  - 두 구간의 입력을 좌표로 그렸습니다. 정사각형은 두 입력의 한도, 점선은 끝 오차가 0인 입력 쌍을 나타냅니다. 한 구간을 실행한 뒤 예상치 못한 외란으로 계획이 불가능해지는 경우와 끝 오차에 비용을 매기는 경우를 비교합니다.
  - Octave 9.4.0과 Scilab 2024.1.0에서 예제 출력이 일치했습니다. 12가지 설정을 Octave의 이차 계획법과 Modern Robotics의 `EulerStep`으로 대조했습니다. 두 사이트를 빌드하고 Chromium에서 390 px와 1280 px로 세 실습, 수식과 출처 링크를 확인했습니다.

- 45번은 [로봇 비전 수업](content/lessons/robot-vision.mdx)에 JPL의 제작법과 안전 수칙을 추가했습니다. 태양을 등지고 종이에 맺힌 상만 관찰합니다. 실습 1과 2의 번호는 유지했습니다.
  - 종이 사이의 거리와 구멍 수를 바꾸는 실습에서 각지름은 0.5°, 구멍 간격은 10 mm로 가정했습니다. Octave 9.4.0과 Scilab 2024.1.0의 출력이 일치했습니다. Modern Robotics의 회전행렬로 빛이 종이에 닿는 위치를 따로 구해 지름과 겹침 여부를 확인했습니다.
  - 두 사이트를 빌드하고 Chromium에서 390 px와 1280 px로 거리 여섯 가지와 구멍 수 두 가지, 초기화, 기존 실습 1의 focal length 조절, 코드와 출처 링크를 확인했습니다.

- 44번은 [LQR과 MPC 보충 수업](content/lessons/lqr-mpc.mdx)에 [강의 자료 일곱 개](content/lessons/sources.md#underactuatedmitedu)를 반영했습니다. MIT 강의의 슬라이드와 배포본은 쪽 번호가 다릅니다. Illinois ECE 515 발췌본은 Florida의 Sean Meyn 자료실에 있습니다. Stanford와 워싱턴대학교 강의의 이득 부호, Caltech 예제의 단위 환산도 확인했습니다.
  - 첫 실습에서는 4°의 오차에서 출발해 입력 가중치, 구간 수와 끝 비용을 바꿉니다. 한 번 구한 계획의 이득과 입력을 표로 읽고, 두 번째 실습에서 MPC가 다시 계획할 때와 비교합니다.
  - Octave 9.4.0과 Scilab 2024.1.0에서 같은 출력을 얻었습니다. Octave의 이차 계획법과 Modern Robotics의 `EulerStep`으로 36가지 설정을 확인했습니다. 두 사이트를 빌드하고 Chromium에서 390 px와 1280 px로 실습과 수식을 확인했습니다.

- 43번은 교재 11.3.1절의 joint 하나로 두 방법을 비교하는 보충 수업입니다. [두 구간을 내다보는 실습](content/lessons/lqr-mpc.mdx)에서 끝 비용 유무와 한 구간 정지를 비교합니다. 기존 수업 번호와 다음 수업 후보는 그대로 두었습니다.
  - 두 위키백과 문서의 고정 판과 Stanford EE364b의 설명을 대조했습니다. 표준 LQR의 입력 비용은 명령 크기에 대한 비용입니다. 두 방식 모두 측정한 상태를 사용합니다.
  - Octave 9.4.0과 Scilab 2024.1.0에서 같은 예제 출력을 얻었습니다. Octave의 이차 계획법과 Modern Robotics의 `EulerStep`으로 기준값 54건을 만들었습니다. 두 사이트를 빌드해 Chromium에서 390 px와 1280 px로 조건 변경, 한 구간 실행, 이전 단계와 초기화를 확인했습니다.

- 42번: 2026-12-15 11:10 KST에 Claude Code 클라우드 세션에서 시작했고 Codex가 검토를 이어받았습니다. 브랜치는 `claude/keen-davinci-l8if32`입니다.
  - 브랜치: main(354695d)에 PR #11부터 #16까지가 들어와 있어서 작업 브랜치를 main에서 다시 시작했습니다. 브랜치에만 있던 34번의 합친 뒤 기록(6dfb72a)은 34번 상태와 다음 단계 30에 옮겨 적었습니다.
  - 계획: 세 자료와 교재 12.2절(2017년판 484\~494쪽)을 끝까지 읽습니다. 수치 모듈 `packages/kinematics/src/friction.ts`와 Octave 기준값, 위젯, 수업 `content/lessons/friction-cone.mdx`, Octave와 Scilab 예제를 만듭니다. 두 사이트를 빌드해 390 px와 1280 px에서 확인하고 브랜치에 push합니다. PR은 학습자가 요청하면 만듭니다.
  - 읽은 것(11:40 KST): 12.2.1 영상 페이지의 설명과 대본, 교재 12.2절, Stanford CS237B 5강 노트(7쪽)의 글을 끝까지 읽었습니다. 위키백과 Friction은 판 1390799154(2026-12-11)를 읽습니다. 위키백과 API가 두 번째 요청부터 HTTP 429를 돌려주어 간격을 두고 다시 받습니다.
  - 도구: 이 컨테이너에는 Octave 8.4.0과 Scilab 2024.0.0이 있습니다. 기준값과 예제는 여기서 실행하고, 학습자 PC의 Octave 11.3.0과 Scilab 2026.1.0으로 다시 실행하는 일은 다음 단계에 적습니다.
  - 진행(12:20 KST): 수치 모듈 `friction.ts`, Octave 기준값 `friction.json`, vitest 319개(새로 226개)를 커밋했습니다(af93dad, ef5ce93). 선형 계획법 (12.14)의 해 k를 돌려주는 `closureWeights`도 넣었습니다(예 12.7에서 k = (2, 1, 2, 1)). 위젯 다섯 개(`CoulombFriction`, `FrictionConeSide`, `FrictionPyramid`, `WrenchCone`, `TwoFingerGrasp`)는 공용 파일 `friction-shared.tsx`와 자리표시만 등록했고, 워크플로로 만들고 있습니다. Octave와 Scilab 예제 `content/lessons/code/friction_cone.m`, `friction_cone.sce`도 썼습니다. 이 컨테이너의 Octave 8.4.0과 Scilab 2024.0.0에서 두 출력이 글자 하나까지 같습니다. 수업 본문, 명단과 용어집 갱신, 두 사이트 빌드 확인이 남았습니다.
  - 학습자 PC(12:50 KST): PC의 Fable 세션은 실행 전에 Fable 사용 한도에 걸렸습니다(12월 22일 03:00 KST에 풀림). 학습자 선호에 따라 같은 PC 연결에 Opus 세션을 새로 열어 실행했습니다. 커밋 54bf471을 임시 폴더에 받아 Octave 11.3.0과 Scilab 2026.1.0으로 예제를 실행했고, 두 출력은 바이트까지 같았습니다(43줄, 2,106바이트). 이 출력은 클라우드 Octave 8.4.0의 출력과도 같습니다. 클라우드 Scilab 2024.0.0만 끝에 빈 줄 하나를 더 씁니다. 기준값 스크립트를 Octave 11.3.0으로 다시 돌린 `friction.json`은 수치 3,647개 가운데 57개가 달랐고, 가장 큰 차이는 선형 계획법 이분법 경계의 2.4e-7이었습니다. 시험의 허용 오차 안이고, 참거짓 판정은 하나도 바뀌지 않았습니다. PC가 돌려준 차이(diff)를 적용하면 PC의 파일과 SHA-256까지 같아지는 것을 확인했습니다. README의 규칙대로 기준값은 PC의 Octave 11.3.0 결과로 바꿉니다. 영상 길이는 YouTube가 PC에도 봇 확인 로그인 요구를 돌려주어 받지 못했습니다. PC의 임시 폴더는 지웠고 본 checkout은 그대로입니다.
  - 컨테이너 쿼리(13:05 KST): 위젯을 만들던 에이전트가 Docusaurus 판에서 `@container` 규칙이 깨지는 것을 찾았습니다. styled-jsx 5.1.6의 Babel 플러그인이 쓰는 stylis 3은 `@container` 블록을 선택자로 읽습니다. 그래서 블록의 첫 규칙은 브라우저가 버리고, 나머지 규칙은 늘 적용됩니다. 직접 변환해 재현했습니다. 수업 5, 6의 위젯(`CSpaceTorus`, `CSpaceDistanceMaps`, `CSpaceAStar`)도 Docusaurus 판에서는 두 열 배치가 적용되지 않았고, 슬라이더 칸의 `label` 규칙이 늘 적용되었습니다. `apps/docs/styled-jsx-container-queries.js`가 변환 전에 `@container`의 조건을 `@media` 규칙 안에 숨기고 변환 뒤에 되돌리게 했습니다. `apps/docs/test/styled-jsx-container-queries.test.mjs`가 이 사이트의 Babel 설정으로 위젯을 변환해 확인합니다. 수정을 빼면 세 시험 가운데 둘이 실패합니다. `turbo.json`에 `docs#test`를 넣었고 README 1.4에 적었습니다. AGENTS.md의 Docusaurus styled-jsx 설명(네 가지를 함께 유지)에 이 파일을 더하는 일은 학습자의 승인을 받아 합니다.
  - 위젯(13:30 KST): 다섯 위젯을 워크플로로 만들고 있습니다. 위젯마다 만드는 에이전트 하나와 검토하는 에이전트 하나가 차례로 맡습니다. `TwoFingerGrasp`와 `FrictionPyramid`는 만들기를 마쳤고, `WrenchCone`과 `FrictionConeSide`를 만드는 중입니다. 두 위젯의 실습 단계에 나오는 숫자는 `friction.test.ts`의 "values in the widget steps"에서 시험합니다(kinematics 시험 336개). 위젯과 검토가 끝나면 수업 MDX를 채우고, 변경 전체를 네 관점으로 다시 리뷰한 뒤 두 사이트를 빌드해 확인합니다.
  - 위젯 완료(16:20 KST): 워크플로의 에이전트 10개가 모두 끝났습니다. 위젯마다 만드는 에이전트와 검토하는 에이전트가 차례로 맡았고, 검토가 찾은 것을 고쳤습니다(fdc960b, dfe4896, ab03c56).
    - `coulombState`: 당기는 힘이 최대 정지 마찰력과 같으면 버티는 쪽으로 판정합니다. 반올림 오차만큼 큰 값(한계의 1e-12배 이내)도 같은 값으로 봅니다. 미끄러질 때의 운동 마찰력 `kinetic`도 돌려줍니다.
    - `graspQuality`: force closure의 경계에서 정확히 0을 돌려줍니다. 이전에는 3e-17 같은 값이 남았습니다.
    - 컨테이너 쿼리 플러그인: CSS 주석 안의 `@container`는 건드리지 않습니다. 시험을 하나 더해 Docusaurus 시험은 4개입니다.
    - 단추 이름: 예시를 고르는 단추 묶음의 이름 "예"는 대답의 "예"로 읽힐 수 있어서 "예시"로 바꿨습니다.
    - 그대로 둔 것: 1280 px에서 라디오 단추의 둘째 항목이 줄을 바꾸는 것, μ가 0.2 이하일 때 피라미드 그림이 좁아지는 것, 어두운 테마에서 힘과 미끄러짐의 색이 가까운 것, `FrictionConeSide`에서 μ 1.5와 |f| 1.5일 때 화살표 끝이 잘리는 것, `WrenchCone`에서 7,200가지 조합 가운데 2가지의 글자가 겹치는 것입니다. 모두 읽을 수 있어서 고치지 않았습니다.
  - 수업 본문(16:33 KST): `content/lessons/friction-cone.mdx`를 썼습니다(10d583a). 쿨롱 마찰, 마찰 원뿔과 마찰각, 피라미드 근사, 렌치 원뿔, force closure의 다섯 절에 실습이 하나씩 있고, Octave와 Scilab 출력, 확인 문제 7개, 더 읽을거리, 출처가 이어집니다. 실습 단계와 확인 문제에 나오는 숫자는 모두 `friction.test.ts`에서 시험합니다(kinematics 시험 360개, 위젯 시험 152개).
    - Prettier: 본문에 `lecture_5.pdf`를 링크 없이 쓴 두 곳에서, Prettier가 그 밑줄을 같은 문단의 수식 안 밑줄과 짝지어 `*`로 바꿨습니다(`lecture*5.pdf`, `\alpha*{i,j}`). 두 곳을 링크로 바꿔 해결했습니다. 링크 글자 안의 밑줄은 Prettier가 건드리지 않습니다.
    - 화면: 두 사이트를 Pages 경로로 빌드했습니다. Chromium에서 수업 5, 6, 7을 390 px와 1280 px, 밝은 테마와 어두운 테마로 열어 가로 넘침, 콘솔 오류, MathJax 오류, 글자로 남은 `**`와 `$`가 없는 것을 확인했습니다. 다섯 위젯은 390 px에서 한 열, 1280 px에서 두 열로 놓였습니다. 처음에는 렌치 실습 2단계의 인라인 수식(388 px)이 390 px 화면을 넘쳐서 둘로 나눴습니다.
  - 검토: 교재의 쪽 번호와 식을 대조하고 파지 예제의 수치를 독립적으로 계산했습니다. 음의 법선력과 한 평면에 놓인 렌치의 처리를 고쳤습니다. 두 접촉점이 겹치거나 파지가 불가능할 때의 조건을 본문과 두 예제에 반영했습니다. 원뿔 그림이 잘리는 경우와 피라미드의 한계값이 반올림으로 하중과 같아 보이는 경우도 고쳤습니다. Claude Artifact 게시는 별도 작업입니다.
  - [PR #19](https://github.com/Kwangseok-Won/ai-robotics-study/pull/19)에서 Copilot 의견을 반영했습니다. 접선력 손잡이는 방향키로 크기와 방향을 조절합니다. 마찰 한계가 0일 때 작은 하중도 미끄러지는지 시험합니다. 위치 지도는 방향키로 칸을 옮기고 Enter나 스페이스바로 선택할 수 있습니다. 두 사이트 모두 Chromium에서 390 px와 1280 px로 다섯 실습을 조작했습니다. Octave 9.4.0과 Scilab 2024.1.0에서 수정한 예제의 출력이 본문과 일치했고, 경계 조건을 여덟 가지씩 확인했습니다.
  - 수업 3은 [PR #21](https://github.com/Kwangseok-Won/ai-robotics-study/pull/21)로 보완했습니다. 학습자가 보낸 위키백과 두 문서와 대학 강의 PDF 다섯 개를 읽고, 투영과 역투영, 카메라 위치, 소실점을 실습 1의 정육면체로 설명했습니다. 자료별 기호 차이와 식의 오류는 참고 자료 명단에 적었습니다.
  - 합친 뒤의 최종 검토(2026-12-22): 수업 7의 인용과 숫자를 원문과 다시 대조했습니다(b627ddb). 7쪽짜리 CS237B 노트가 이전 판임을 밝히고 인용마다 어느 노트인지 적었습니다. 선형 계획법의 목적 함수 설명을 교재 480쪽의 문장에 맞췄습니다. 한계값과 접선력이 같은 숫자로 보이지 않도록 자릿수를 늘리는 함수는 세 위젯이 함께 씁니다. 컨테이너 쿼리 플러그인은 따옴표 안의 글자를 바꾸지 않습니다.
  - 실습 6(2026-12-22): CS237B 노트의 파지 그림을 본문의 정의로 다시 계산했습니다(dd304ba). 정사각형을 잡은 세 가지 파지에서 렌치의 범위와 파지 품질을 비교합니다. Octave의 `convhulln`과 `glpk`로 만든 파지 160가지의 기준값과 대조합니다.
- 41번: 2026-12-08 19:21부터 22:24 KST까지 Claude Code 클라우드 세션에서 했습니다. 40번과 같은 브랜치 `claude/ecstatic-mccarthy-0qjbbh`에서 이어 했습니다.
  - main 합치기: 40번 뒤에 main에 들어온 PR #12(39번, 수업 5와 6)를 브랜치에 합쳤습니다(9f66af1). 겹친 곳은 HANDOFF.md의 번호였습니다. PR #12가 요청 39번, 상태 39번, 다음 단계 35, 36을 먼저 썼으므로, 이 브랜치의 기록을 요청 40번, 상태 40번, 다음 단계 37로 옮기고 그 번호를 가리키는 곳도 고쳤습니다.
  - 수업 5, 6의 위젯: `CSpaceTorus`, `CSpaceDistanceMaps`, `CSpaceAStar`는 SVG 숫자를 `toFixed`로 반올림해 소수 둘째, 셋째, 넷째 자리까지 썼습니다. 그래서 시험의 여덟 경우에서도 SVG가 바뀌지 않았습니다. 다만 화살촉 꼭짓점처럼 반올림하지 않은 값이 있어 -4.8999999999999995 같은 글자가 SVG에 남았습니다. 세 위젯도 `svgNum`, `svgPoints`, `svgLine`, `svgCircle`, `svgViewBox`로 쓰게 했고, `cspace-shared.tsx`의 `r2`는 지웠습니다(1eee85e). 격자의 각도처럼 정수인 값은 엔진마다 같으므로 그대로 씁니다. SVG를 그리는 위젯은 이제 아홉 개입니다.
  - 바뀐 값: 두 사이트의 정적 HTML을 main 빌드와 비교했습니다. 수업 5에서 SVG 숫자 10,770개가 바뀌었습니다. 대부분 소수 셋째 자리에서 넷째 자리로 늘어난 것이고, 가장 큰 차이는 `viewBox`의 0.0011입니다. 수업 6에서는 화살촉 꼭짓점의 좌표 12개가 바뀌었습니다. 6개는 -4.8999999999999995에서 -4.9로, 6개는 4.8999999999999995에서 4.9로 바뀌었습니다(차이 8.9e-16 이하). 수업 1\~4의 숫자는 40번과 같았고, 명단 페이지는 아래의 수식 하나가 셋으로 나뉜 것만 달랐습니다. 화면에 보이는 글자는 그대로입니다.
  - 명단 페이지: 390 px 화면에서 참고 자료 명단 페이지가 가로로 넘쳤습니다. PR #12가 넣은 긴 인라인 수식 때문이었고 main에서도 같았습니다. MathJax의 인라인 수식은 줄이 바뀌지 않으므로 그 수식을 세 조각으로 나눴습니다(87c643f). 이제 두 사이트 모두 넘치지 않습니다.
  - 리뷰: 위젯, 시험, 문서, 빌드의 네 관점으로 main과 브랜치의 차이 전체를 리뷰했습니다. 지적마다 다른 에이전트가 반박을 시도했습니다. 13건 가운데 11건이 확인되었고, 겹치는 것을 합치면 8가지입니다. 모두 고쳤습니다.
    - 목록 시험: 이전 시험은 `<svg>`를 그리는 파일의 수와 `WIDGETS`의 항목 수를 비교했습니다. 그래서 한 파일이 위젯 둘을 내보내면(`detect-and-reach.tsx`의 `DetectAndReach`, `YoloArmScenes`) 두 번째 위젯을 바르게 넣어도 실패했고, 다른 파일이 불러오는 파일은 검사에서 빠졌습니다. 새 시험은 두 사이트의 MDX 컴포넌트 목록을 읽습니다. 등록된 위젯은 모두 `WIDGETS`(SVG를 그리는 위젯)나 `DRAWS_NO_SVG`(그리지 않는 위젯)에 있어야 하고, `DRAWS_NO_SVG`의 `TextbookFigure`와 `YoloArmScenes`는 서버 렌더에 `<svg>`가 없어야 통과합니다. `turbo.json`에 `@workspace/widgets#test`를 넣어, 두 목록 파일이 바뀌어도 이 시험이 다시 돌게 했습니다.
    - 0이 섞인 호출: 시험은 인수에 0이나 무한대가 하나라도 있는 호출의 결과를 바꾸지 않았습니다. 명세는 `Math.hypot(x, 0, z)`처럼 0이 섞인 호출에도 근사를 허용합니다. 이제 인수가 모두 0, 무한대, NaN인 호출과 `pow(x, 0)`만 그대로 둡니다. `CSpaceTorus`에서는 이전 규칙이 건너뛴 `hypot` 호출 2,815개도 바뀐 값으로 시험합니다.
    - 속성: 엔진을 바꾼 렌더에서 SVG 밖의 태그와 속성도 원래와 같아야 통과합니다. 태그 사이의 글자는 비교하지 않습니다(다음 단계 37).
    - 자릿수 시험: 좌표, 길이, 경로를 담는 SVG 속성을 10개보다 많이 요구하던 조건을 1개 이상으로 낮췄습니다. 이런 속성이 적은 SVG를 그리는 위젯도 넣을 수 있습니다.
    - 기록: README 2절의 시험 수와 5절의 문제 해결 표, 이 파일의 머리 시각, 40번 상태의 머리말과 낱말(시드(seed), 자릿수), 다음 단계 16과 32, 설명 페이지의 HANDOFF 번호와 위젯 수를 고쳤습니다.
    - 반박된 2건: 시험이 SVG만 비교한다는 지적은 머리 주석이 범위를 이미 적었으므로 결함이 없다고 판정되었습니다. 그래도 위의 속성 비교를 더했습니다. vitest에서 styled-jsx 변환을 돌리라는 지적은 지금 숫자에 영향이 없어 선택 사항으로 판정되었습니다. vitest는 이 변환을 하지 않으므로 `<style jsx>`가 보통 `<style>`로 그려지고, React가 "Received `true` for a non-boolean attribute `jsx`" 경고를 냅니다. 이 내용을 시험의 머리 주석에 적었습니다. `<style jsx>` 블록에 값(`${...}`)을 넣으면 styled-jsx가 붙이는 클래스 이름이 엔진마다 달라질 수 있으므로, 그런 블록이 있으면 실패하는 시험도 더했습니다.
  - 두 번째 리뷰: 고친 브랜치를 코드, 사실, 글의 세 관점으로 다시 리뷰했습니다. 지적마다 다른 에이전트가 반박을 시도했습니다. 13건 가운데 10건이 확인되었고, 겹치는 것을 합치면 9가지입니다. 모두 고쳤습니다.
    - 그리지 않는 위젯: `DRAWS_NO_SVG`의 두 위젯은 엔진을 바꾼 렌더와 비교되지 않았습니다. 이제 여덟 경우마다 태그와 속성이 원래와 같아야 통과합니다.
    - 목록 읽기: 정규식(regular expression)은 별칭(`as`), 주석 처리한 import, 두 단계 이상의 하위 경로, default import(`import X from`), namespace import(`import * as X from`)를 잘못 읽었습니다. 이제 TypeScript 컴파일러의 구문 분석기(parser)로 import를 읽습니다. default import나 namespace import로 등록한 위젯이 있으면 실패합니다.
    - styled-jsx 검사: `<style global jsx>`, 여는 태그와 템플릿을 다른 줄에 쓴 블록, `src`의 하위 폴더에 있는 파일을 놓쳤습니다. 이제 하위 폴더까지 읽습니다. 블록을 찾는 방법은 세 번째 리뷰에서 다시 고쳤습니다.
    - 기록: 아래 개발 빌드 확인의 main 범위, 위의 화살촉 좌표의 부호, 자릿수 시험의 조건, `toFixed`의 반올림, PR #13 링크, README의 낱말(시험 대신 테스트)을 고쳤습니다. GFM(GitHub Flavored Markdown)은 링크를 다음 빈칸까지 읽으므로, 괄호 안 주소 뒤에 조사가 붙은 PR 링크가 GitHub에서 404를 냈습니다. 그래서 주소를 `<...>`로 감쌌습니다.
    - 반박된 3건: 시험 수의 "목록 5개"라는 이름, main을 합친 커밋을 적은 문장, 41번 상태의 인수, 명세, 근사에 영어 용어가 없다는 지적은 고칠 결함이 없다고 판정되었습니다. 그래도 시험 수는 아래처럼 나눠 적었습니다. main을 합친 커밋(9f66af1)에서는 이전 목록 시험 2개가 수업 5, 6의 새 SVG 위젯을 잡아 실패했고, 다음 커밋(1eee85e)에서 고쳤습니다.
  - Copilot 리뷰: PR을 열자 Copilot 리뷰가 자동으로 요청되었고, 13분 뒤(20:48 KST) 지적 하나가 왔습니다. 엔진 이름의 "1 ULP larger"와 "smaller"가 음수 결과에서는 반대가 된다는 지적이었습니다. 시험은 결과의 비트 패턴을 옮기므로 바뀌는 것은 절댓값입니다. 그래서 엔진 이름을 "every result 1 ULP farther from zero", "every result 1 ULP closer to zero", "magnitudes moved -2 to 2 ULPs, seed N"으로 고쳤습니다. 세 번째 이름은 아래 세 번째 리뷰에서 줄였습니다.
  - 세 번째 리뷰: 커밋하기 전의 변경을 코드와 기록의 두 관점으로 리뷰했습니다. 지적마다 다른 에이전트가 반박을 시도했고, 6건이 모두 확인되어 모두 고쳤습니다.
    - 엔진 이름: vitest는 시험 이름의 `$name` 자리에 넣는 값이 40자를 넘으면 앞 39자에 "…"를 붙여 줄입니다. 무작위 엔진의 새 이름(49자)이 잘려 시드가 사라졌고, 시험 66개가 이름 11개를 나눠 썼습니다. 이름을 37자로 줄이고 이 한계를 엔진 목록 위의 주석에 적었습니다. 이제 시험 107개의 이름이 모두 다릅니다.
    - styled-jsx 검사: 두 번째 리뷰 뒤의 검사는 `<style ... jsx`라는 글자를 세었습니다. 그래서 주석이나 문자열에 이 글자가 있으면 파일 이름 없이 실패했습니다. 이제 구문 분석기로 `jsx` 속성이 있는 `<style>` 요소만 찾습니다. 요소의 내용은 `${...}`가 없는 템플릿 문자열이거나, 같은 파일에서 `css`로 만든 상수(README 1.4절의 `frame`)여야 통과합니다. 실패하면 파일과 줄 번호를 알립니다.
    - 링크 수와 고치는 방법: 다음 단계 38의 남은 링크를 GitHub의 렌더러로 다시 셌습니다. `www.`로 시작하는 주소도 자동 링크가 되므로 수가 달라졌습니다. Docusaurus는 `content/lessons/sources.md`를 MDX로 읽어서, 그 파일에 `<...>`를 쓰면 빌드가 실패한다는 점도 적었습니다.
    - 용어와 시각: 정규식, 구문 분석기, 자동 링크, GFM의 영어를 처음 나오는 곳에 적었습니다. 이 파일의 머리와 41번 상태의 시각은 커밋 시각으로 맞췄습니다.
  - 변이 시험(mutation test): 시험 사본 스물한 개를 만들어 마지막 시험을 돌렸습니다. 바꾸지 않은 사본은 107개가 모두 통과했습니다.
    - 위젯 목록: `YoloArmScenes`에 반올림하지 않은 SVG를 넣으면 "draws no SVG" 시험과 엔진 시험 8개가 실패했고, 그 위젯을 `WIDGETS`로 옮기면 9개가 실패했습니다. 반올림한 SVG를 넣고 `WIDGETS`로 옮기면 모두 통과했습니다. `YoloArmScenes`의 SVG 밖 속성에 `Math.cos`로 계산한 값을 넣으면 엔진 시험 8개가 실패했습니다.
    - 등록 목록: `WIDGETS`에서 `CSpaceDistanceMaps`를 빼면 두 사이트의 목록 시험이 실패했습니다. Next.js 판에만 위젯을 하나 더 등록하거나 두 단계 하위 경로(`@workspace/widgets/sub/extra`)로 등록하면 그 판의 목록 시험만 실패했고, Docusaurus 판에 default import로 등록하면 그 판의 목록 시험만 실패했습니다. 별칭, 여러 줄 import, 주석 처리한 import, 타입 import를 함께 넣은 사본은 모두 통과했습니다.
    - styled-jsx: 블록에 값을 넣으면 `<style jsx>`, `<style global jsx>`, `<style jsx global>`, 템플릿을 다음 줄에 쓴 블록, 하위 폴더의 파일에서 모두 값 검사가 실패했고, 실패 메시지에 파일과 줄 번호가 나왔습니다. 템플릿 대신 보통 문자열 상수를 넣어도, `css` 상수에 값을 넣어도 실패했습니다. `<style jsx>`를 적은 주석과 문자열은 통과했습니다.
    - 반올림: `svgNum`이 반올림하지 않게 하면 107개 가운데 86개가 실패했습니다.
    - `css` 상수: README 1.4절처럼 `css`로 만든 상수를 `<style jsx>{frame}</style>`로 넣으면 값 검사는 통과했습니다. 그러나 vitest는 styled-jsx 변환을 하지 않으므로 `css` 태그가 실행될 때 "styled-jsx/css: ... were not transpiled" 오류를 냈고, `TextbookFigure`의 렌더 시험 9개가 실패했습니다(다음 단계 39).
  - 수정 전 코드: 지금 시험을 main의 위젯 코드(5ffb2c2)에 돌리면 107개 가운데 48개가 실패합니다. `Planar3RArm`, `RotationExp`, `ScrewMotion`, `PinholeCamera`, `DetectAndReach`는 9개씩 실패하고, C-Space 위젯 셋은 화살촉의 `points` 때문에 자릿수 시험만 실패합니다. `DRAWS_NO_SVG`의 두 위젯과 목록 시험은 통과합니다. `EpipolarGeometry`는 처음 화면의 SVG가 마지막 비트를 따르지 않으므로 모두 통과합니다. 40번 상태에서 이 위젯의 엔진 시험 8개가 실패한 원인은 시험의 전제 조건이었습니다. 그때의 규칙은 0이 섞인 `hypot` 호출을 건너뛰었고 `**`로 계산하던 깊이 목록은 바꿀 수 없어서, 바뀐 결과가 하나도 없었습니다("expected 0 to be greater than 0").
  - 시험 수: `pnpm test`는 kinematics 93개, display 51개, widgets 107개를 돌립니다. widgets는 `svg-number.test.ts` 5개와 `server-render.test.tsx` 102개입니다. SVG를 그리는 위젯 아홉 개마다 9개, 그리지 않는 위젯 두 개마다 8개, `WIDGETS` 블록 5개(등록 목록 2개, SVG 없음 2개, styled-jsx 값 1개)입니다.
  - 확인(개발 빌드): `docusaurus build --dev` 빌드와 `next dev`에서 열 페이지(첫 페이지, 학습 안내, 수업 여섯 편, 명단, 용어집)를 390 px와 1280 px, 밝은 테마와 다크 테마로 열었습니다. 사이트마다 페이지를 40번 열었고, 하이드레이션 경고는 0건이었습니다. main의 `next dev`에서는 수업 여섯 편만 밝은 테마의 390 px와 1280 px로 열었습니다(12번). 수업 2에서 두 너비 모두 경고가 났고, 수업 5, 6에서는 나지 않았습니다. 이 확인 뒤의 커밋은 위젯 코드를 바꾸지 않았습니다. Docusaurus 개발 빌드의 `config---5-e-9-4f3.js` 404는 전과 같습니다.
  - 확인(프로덕션 빌드): Pages와 같은 환경 변수로 `pnpm build`를 실행했습니다. 두 사이트의 열 페이지를 390 px와 1280 px로 열었고, 콘솔 메시지, 실패한 요청, 가로 넘침, 수식 오류가 모두 0이었습니다. 한 너비에서 수식 1,822개가 그려졌습니다.
  - 검사: `pnpm format:check`, `pnpm test`, `pnpm typecheck`, `pnpm lint`, `python3 tools/sources/check_sources.py`(호스트 31개), `python3 tools/lessons/check_tildes.py`가 통과했습니다.
  - 설명 페이지: https://claude.ai/artifact/98Y6SwHPFpgyPQSWNdjAx7 에 아홉 위젯, 수업 5, 6에서 바뀐 숫자, 새 목록 시험, 엔진의 새 이름과 시험 수를 넣고 HANDOFF 번호를 고쳤습니다. 합친 뒤에는 맨 아래 문단에 합친 커밋, 배포 시각, 두 사이트의 링크와 온라인 확인 결과를 더했습니다.
  - PR: #13(<https://github.com/Kwangseok-Won/ai-robotics-study/pull/13>)입니다. 커밋 7개로 파일 21개를 바꿨습니다.
  - 합치기: 22:12 KST에 1번부터 12번 PR처럼 squash로 합쳤습니다. main은 2c27004입니다. 합친 main의 파일 내용이 합치기 전 브랜치(a414807)와 같은 것을 트리 해시로 확인하고, 작업 브랜치를 main에서 다시 시작했습니다. 합친 뒤 a414807에 온 Copilot 리뷰는 사용량 한도(rate limit) 때문에 리뷰하지 못했다는 알림이었습니다.
  - Pages: 합친 커밋 2c27004의 Pages workflow(<https://github.com/Kwangseok-Won/ai-robotics-study/actions/runs/48067660036>)가 성공했습니다. 빌드는 57초, 배포는 18초 걸렸고 22:13 KST에 끝났습니다. 빌드 작업에서 시험 251개(kinematics 93개, display 51개, widgets 107개), 명단 검사(호스트 31개), 물결표 검사(파일 9개)가 통과했습니다.
  - 온라인 확인(22:18 KST): 배포된 두 사이트에서 열 페이지(첫 페이지, 학습 안내, 수업 여섯 편, 명단, 용어집)를 390 px와 1280 px, 밝은 테마와 다크 테마로 열었습니다. 사이트마다 40번입니다. 모두 HTTP 200이었고, 하이드레이션 경고, 콘솔 메시지, 페이지 오류, 가로 넘침, 수식 오류가 0이었습니다. 너비와 테마마다 수식 1,822개가 그려졌습니다.
  - 끊긴 요청: Docusaurus 판 첫 페이지(다크 테마, 1280 px)에서 학습 안내의 문서 요청 하나가 `net::ERR_ABORTED`로 끊겼습니다. 이 첫 페이지는 meta refresh와 클라이언트 쪽 `<Redirect>`를 함께 써서 학습 안내로 두 번 이동합니다. JavaScript를 켜고 첫 페이지를 22번 열었더니 3번 끊겼고, 끄고 연 6번은 끊기지 않았습니다. 학습 안내는 매번 열렸습니다. 이 페이지는 처음 배포한 커밋(ed33320)부터 그대로이고, Next.js 판 첫 페이지에서는 끊긴 요청이 없었습니다. 다음 단계 40에 적었습니다.
  - 후속 PR: #14(<https://github.com/Kwangseok-Won/ai-robotics-study/pull/14>)입니다. 합친 뒤의 이 기록을 담았고 HANDOFF.md만 바뀝니다. 앞의 PR처럼 squash로 합칩니다.
- 40번: 2026-12-08 15:45부터 16:30 KST까지 Claude Code 클라우드 세션에서 했습니다. main(f32899e)에서 시작한 브랜치 `claude/ecstatic-mccarthy-0qjbbh`에 push했습니다. 이 상태는 main(PR #12)을 합치기 전의 기록입니다. 수업 5, 6의 위젯, 고친 시험과 바뀐 시험 수는 41번에 있습니다.
  - 재현: 수정 전 코드로 `docusaurus build --dev` 빌드와 `next dev`를 띄우고, Chromium 158로 여덟 페이지(첫 페이지, 학습 안내, 수업 네 편, 명단, 용어집)를 열었습니다. 두 사이트 모두 수업 2에서만 "A tree hydrated but some attributes of the server rendered HTML didn't match" 경고가 한 번 났습니다. 경고가 가리킨 값은 `ScrewMotion`의 SVG 좌표 네 개입니다. 서버(Node 22.23.5)는 `y2="-0.38366349782896614"`, 브라우저는 -0.3836634978289662처럼 마지막 자리만 달랐습니다.
  - 원인: ECMAScript는 `Math.sin`, `Math.cos`, `Math.exp`, `Math.atan2`, 거듭제곱(`**`) 같은 연산의 결과를 엔진이 근사하도록 허용합니다(명세의 implementation-approximated). Node와 Chromium의 V8은 이런 연산에서 마지막 비트가 다른 값을 돌려줍니다(31번 상태의 측정). 위젯은 이 값으로 계산한 좌표를 자르지 않고 SVG 속성에 썼습니다. React는 개발 빌드에서만 속성을 비교하므로 경고도 개발 빌드에서만 났습니다.
  - 수정: `packages/widgets/src/svg-number.ts`를 새로 만들었습니다. `svgNum`은 SVG 속성에 쓰는 숫자를 소수 넷째 자리로 반올림하고 -0을 0으로 씁니다. `svgPoints`, `svgLine`, `svgCircle`, `svgViewBox`는 이 함수로 `points`, 선, 원, `viewBox`의 값을 만듭니다. SVG를 그리는 여섯 위젯(`Planar3RArm`, `RotationExp`, `ScrewMotion`, `PinholeCamera`, `EpipolarGeometry`, `DetectAndReach`)이 좌표, 반지름, 글자 크기, 경로(`d`), `viewBox`를 모두 이 함수로 씁니다. 위젯마다 있던 `pointsAttr`와 `polygonAttr`는 지웠습니다. `EpipolarGeometry`의 깊이 목록은 `**` 대신 같은 값을 내는 `Math.pow`로 만듭니다. 연산자는 시험에서 바꿀 수 없기 때문입니다. Node에서 80개 값이 모두 같았습니다.
  - 바꾸지 않은 것: 위젯이 글자로 보여 주는 숫자, `packages/kinematics`의 계산과 기준값(fixture), 수업 파일입니다.
  - 오차: 넷째 자리 반올림은 좌표 하나를 최대 0.00005 단위 옮깁니다. 가장 크게 그려지는 그림은 `DetectAndReach`의 탁자를 위에서 본 그림입니다. 1.1 m를 460 px에 그리므로(1 m에 418 px) 좌표 하나는 최대 0.021 px, 점은 최대 0.03 px 움직입니다. 다른 그림에서는 좌표 하나가 0.0072 px 이하로 움직입니다. 마지막 비트의 차이는 값의 1e-16 정도입니다. 그래서 값이 반올림 경계에 그만큼 가깝지 않으면 두 엔진이 같은 글자를 씁니다.
  - 시험: `packages/widgets`에 vitest를 넣었고 `pnpm test`가 함께 돌립니다. `test/svg-number.test.ts`(5개)는 반올림과 -0을 보고, 보고된 두 값이 같은 글자 "-0.3837"이 되는지 봅니다. `test/server-render.test.tsx`(61개)는 여섯 위젯을 서버처럼 `renderToString`으로 그립니다. 엔진이 근사하는 `Math` 함수 22개의 결과를 마지막 자리 단위(ULP, unit in the last place)로 바꾼 여덟 경우에서 SVG가 원래와 같아야 통과합니다. 여덟 경우는 결과의 절댓값을 모두 1 ULP 키우는 것, 모두 1 ULP 줄이는 것, 결과마다 -2에서 2 ULP 사이의 정수만큼 무작위로(시드(seed) 6개) 바꾸는 것입니다. 시험마다 모듈을 새로 불러오므로, 불러올 때 계산하는 상수도 바뀐 값으로 다시 계산됩니다. SVG 속성의 숫자가 소수 넷째 자리 이하인지도 봅니다. `<svg>`를 그리는 파일의 컴포넌트가 시험 목록 `WIDGETS`에 없으면 실패하는 시험도 있습니다.
  - 시험의 확인: 같은 시험을 수정 전 코드에 돌리면 54개 가운데 53개가 실패했습니다. 통과한 하나는 `EpipolarGeometry`의 자릿수 시험입니다. 절댓값을 모두 1 ULP 키운 경우는 Chromium이 낸 값(1.1354281042825292, -0.8835609516731535)을 그대로 만들었습니다. `WIDGETS`에서 `ScrewMotion`을 빼면 목록 시험이 실패하는 것도 확인했습니다.
  - 확인(개발 빌드): 수정 뒤 `docusaurus build --dev` 빌드와 `next dev`에서 같은 여덟 페이지를 390 px와 1280 px로 열었습니다. 하이드레이션 경고는 모두 0건입니다. Docusaurus 개발 빌드의 `config---5-e-9-4f3.js` 404는 전과 같습니다(31번 상태).
  - 확인(프로덕션 빌드): `pnpm --filter web build`와 `pnpm --filter docs build`가 통과했습니다. 두 사이트의 정적 HTML을 수정 전 빌드와 비교했습니다. 스크립트와 스타일시트 태그를 빼면 달라진 것은 위젯 SVG 속성의 숫자뿐입니다. 수업 1에서 98개, 수업 2에서 208개, 수업 3에서 129개, 수업 4에서 125개이고, 가장 큰 차이는 0.00005입니다. 화면에 보이는 글자와 숫자는 그대로입니다. 여덟 페이지의 390 px와 1280 px 전체 화면 캡처는 크기가 같았습니다. 다른 픽셀은 위젯 안의 원 가장자리와 라벨 글자의 안티에일리어싱(anti-aliasing)뿐이었습니다. 콘솔 오류, 실패한 요청, 가로 넘침, 수식 오류는 수정 전후 모두 0이었습니다.
  - 검사: `pnpm format:check`, `pnpm test`(kinematics 82개, display 51개, widgets 66개), `pnpm --filter @workspace/kinematics test`, `pnpm typecheck`, `pnpm lint`, `python3 tools/sources/check_sources.py`(호스트 27개), `python3 tools/lessons/check_tildes.py`가 통과했습니다.
  - 문서: README 2절의 시험 수와 5절의 문제 해결 표, `turbo.json`의 test 설명, Pages workflow의 시험 단계 이름에 위젯 시험을 더했습니다.
  - 설명 페이지: https://claude.ai/artifact/98Y6SwHPFpgyPQSWNdjAx7 에서 서버와 브라우저의 좌표를 글자 단위로 대조합니다. 마지막 비트를 옮기는 슬라이더와 반올림 스위치로 경고가 나고 사라지는 것을 볼 수 있고, 반올림이 위젯마다 몇 px를 옮기는지도 보여 줍니다. 390 px, 720 px(다크 테마), 1280 px에서 가로 넘침과 콘솔 오류가 없었습니다.
  - 클라우드 컨테이너: turbo로 돌리는 `pnpm test`가 다시 "Exec format error"로 멈췄습니다. 요청에 적힌 대로 pnpm 도구 캐시의 `install.js`를 실행해 이 컨테이너에서만 고쳤습니다(다음 단계 16).
  - 남은 위험: 위젯이 글자로 보여 주는 반올림 오차도 마지막 비트를 따릅니다. 시험처럼 `Math` 결과를 바꾸면 `Planar3RArm`의 2.2e-16이 3.3e-16이나 8.9e-16으로, `RotationExp`의 2.22e-16이 1.11e-16 등으로, `ScrewMotion`의 0 두 개가 2.22e-16 등으로, `DetectAndReach`의 1.2e-16이 2.3e-16 등으로 바뀌었습니다. 지금 Node 22와 Chromium 158은 같은 글자를 냅니다. 서버와 다른 엔진에서는 이 글자가 달라져 프로덕션에서도 React #418이 날 수 있습니다. 이 요청은 보여 주는 숫자의 정밀도를 유지하라고 해서 그대로 두었습니다(다음 단계 37).
- 39번: 2026-12-08 14:55부터 학습자 PC의 Hermes에서 했습니다.
  - 넣은 것: 수업 5 `content/lessons/configuration-space-topology.mdx`, 수업 6 `content/lessons/grid-search-heuristics.mdx`, 위젯 `CSpaceTorus`(수업 5)와 `CSpaceAStar`, `CSpaceDistanceMaps`(수업 6), 수치 모듈 `packages/kinematics/src/cspace.ts`, 시험 `packages/kinematics/test/cspace.test.ts`(11개), 기준값 `packages/kinematics/fixtures/cspace.json`과 그 생성기 `make_cspace_fixtures.m`, 예제 `content/lessons/code/cspace_topology.m`, `.sce`, `grid_search.m`, `.sce`입니다. 두 사이트의 MDX 컴포넌트 목록에 위젯 셋을 등록했고, 학습 안내의 수업 목록, 용어집, 참고 자료 명단을 고쳤습니다.
  - 기준값: Octave 11.3.0으로 `make_cspace_fixtures.m`을 다시 실행했습니다(122초). A* 104가지(경로, 확장 순서, 마지막 OPEN), 허용성 검사 492가지, 일관성 검사 114가지, wavefront, 거리 변환, 내리막 경로 6가지, 반례 그래프(다시 열지 않으면 비용 8, 다시 열면 7, 다익스트라 7)가 들어 있습니다. 링크 끝의 위치는 교재 라이브러리의 `FKinSpace`로 구합니다.
  - 예제: 네 스크립트를 Octave 11.3.0과 Scilab 2026.1.0에서 실행했고 두 프로그램의 출력이 같았습니다. 수업에 실린 출력은 이 실행 결과입니다. `grid_search.m`의 A* 확장 수는 기준값, 위젯과 같습니다.
  - 정오표: 2026-12-08에 위키의 API와 curl은 두 정오표에 HTTP 403을 돌려주었습니다. Hermes의 headless Chromium으로는 열려서 2장과 10장의 항목을 모두 읽었습니다. 수업 5, 6이 적은 교재의 틀린 곳(25쪽과 28쪽 각주 4의 $S^2 \times S^1$, 366쪽의 최적성 문장)은 두 정오표에 없습니다. 자세한 내용은 명단의 교재 절에 있습니다.
  - 용어: 33번의 용어 집계로 용어집에 수업 5, 6의 표기를 넣었습니다. 용어집이 task space를 작업공간으로 정했으므로, 수업 5, 6은 로봇과 장애물이 놓인 평면을 수업 1처럼 작업공간(task space)이라고 부르고, 교재 10장의 workspace obstacle은 영어로 적었습니다. 학습자가 정한 Scene 표기도 지켰습니다.
  - 새 도메인: users.wpi.edu(RBE 550, 2018년 봄), publish.illinois.edu(ECE 470, 2026년 가을), math.uchicago.edu(Mackevicius 2009), theory.stanford.edu(Amit Patel)를 명단에 넣었습니다. 학기를 고른 이유와 찾은 틀린 곳은 명단에 있습니다.
  - 검사: `pnpm test`(93개, cspace 11개), `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `check_tildes.py`, `check_sources.py`(31개 도메인)가 통과했습니다. Pages와 같은 환경 변수로 `pnpm build`를 실행해 두 사이트를 정적 HTML로 만들었습니다(39초). 그 결과를 로컬 서버로 열고 headless Chromium의 390 px 화면에서 두 판의 수업 5, 6을 확인했습니다. 네 페이지 모두 가로로 넘치지 않았고, 수식은 수업 5에서 135개, 수업 6에서 122개가 오류 없이 그려졌습니다. 수업 본문의 실습 순서에 적은 위젯의 숫자(충돌 판정, 성분 크기, A*의 경로 비용과 CLOSED 개수, 허용성과 일관성 문구, wavefront와 거리 변환의 값)를 위젯을 직접 움직여 모두 확인했습니다.
  - PR: #12(https://github.com/Kwangseok-Won/ai-robotics-study/pull/12)입니다. throwaway index로 origin/main(f32899e) 위에 커밋(87055e5)을 만들었습니다. Copilot 리뷰(21분)가 세 가지를 지적했고 모두 고쳤습니다. 8방향 wavefront의 가장 큰 값은 대각선 비용 √2 때문에 소수인데 척도와 읽은 값이 정수로 반올림해 보여 주던 것(`fmtCost`로 바꿈), 시험 파일의 쓰지 않는 import 여덟 개, 드롭다운 항목의 글자색을 다른 위젯처럼 `color: initial`로 두지 않은 것입니다. 두 번째 리뷰(20분)는 두 가지를 더 지적했습니다. Scilab 예제 `cspace_topology.sce`의 `if h == [] then`은 Scilab에서 빈 행렬과의 비교가 참 또는 거짓 하나를 돌려주어 지도에 숫자가 바르게 찍혔지만, Octave 예제와 맞춰 `isempty(h)`로 바꿨고 Scilab 2026.1.0의 출력이 바뀌기 전과 바이트 단위로 같았습니다. 위젯의 `fmt`가 무한대를 "Infinity"로 쓰던 것(다른 연결 성분 문제에서 정확한 남은 비용을 고르면 보임)은 ∞로 쓰게 고쳤습니다. 세 번째 리뷰는 남은 지적이 없다고 하면서 사람이 볼 곳 세 가지를 적었고, 그것도 고쳤습니다. 거리 변환 지도의 라디오 버튼과 탐침 문장이 "장애물"이라고만 써서 작업공간의 장애물로 읽힐 수 있던 것을 "형상공간 장애물"로 바꿨고, 장애물 두 개에 걸친 칸(삼각형 두 개로 칠함)에 격자 테두리를 그렸고, 공유 컴포넌트의 주석을 위젯 셋에 맞췄습니다.
- 38번: 2026-12-08 14:45 KST부터 학습자 PC의 Hermes에서 했습니다.
  - 넣은 것: AGENTS.md(36번의 Retrieval fallback 2번, 37번의 자동 시작), README.md(35번의 4.6절, 36번의 6절, 37번의 4.3절과 7절), HANDOFF.md, 33번의 용어 집계(`tools/terms/count_terms.py`, `tools/terms/terms_counts.json`)입니다.
  - 넣지 않은 것: 수업 5, 6의 작업 중인 코드와 수업 5의 임시 MDX입니다. 학습자 PC에만 있습니다(33번).
  - 번호: 그사이 main에 PR #10(49990dc, 34번)이 들어와서 HANDOFF.md의 번호가 겹쳤습니다. 34번은 PR #10의 기록으로 두고, 이 PC에서 34번부터 36번으로 적었던 요청을 35번부터 37번으로 바꿨습니다.
  - 브랜치: 로컬 main에는 2026-12-08 12:20 KST에 이 폴더에서 실행된 `git pull origin claude/dazzling-lamport-ocido7`가 만든 병합 커밋(f528221)이 있었습니다. 파일 내용은 2a55bf3과 같아서, PR 브랜치는 origin/main(49990dc)에서 만들었습니다.
  - 리뷰: PR #11(https://github.com/Kwangseok-Won/ai-robotics-study/pull/11)의 Copilot 리뷰가 의견 하나를 남겼습니다(https://github.com/Kwangseok-Won/ai-robotics-study/pull/11#discussion_r4836640441). `count_terms.py`에 새로 넣은 개념 `workspace (reachable set)`이 `task space`, `workspace`와 같은 표기를 다시 세어서 같은 수가 두 번 실린다는 지적입니다. 맞는 지적이라 그 개념을 빼고, 두 행을 함께 보라는 주석을 달았습니다. 다시 센 `terms_counts.json`은 그 개념이 빠진 것 말고는 같습니다.
- 37번: 2026-12-08 14:20부터 14:40 KST까지 학습자 PC의 Hermes에서 했습니다.
  - 방법: 학습자가 준 두 방법 가운데 Windows 로그인 때 켜는 쪽을 골랐습니다. Hermes 앱을 열지 않아도 휴대폰에서 원격 제어를 쓸 수 있기 때문입니다. 작업 스케줄러(Task Scheduler)의 작업 `AI-Robotics-Study-Services`가 로그인 45초 뒤에 `C:\opt\hermes\autostart\run-hidden.vbs`로 `ai-study-services.ps1 start`를 창 없이 실행합니다. 로그인한 사용자 세션에서만 돌아서 비밀번호를 저장하지 않습니다. 사용법은 README 7절과 AGENTS.md의 학습자 PC 환경에 있습니다.
  - 대상: 일곱 작업 가운데 다섯 개입니다. Next.js 개발 서버(3000), Docusaurus 개발 서버(3001), 원격 제어 `ai-robotics-study`, OpenManus의 Browser Use CLI, ROS 2 컨테이너입니다. 나머지 두 개는 12월 7일 PR #9 검증 때 Hermes가 띄운 임시 서버라서 껐습니다. scratch 폴더의 정적 빌드를 보여 주던 `python -m http.server 3100`과 페이지 검사용 headless Edge(9333 포트)입니다. scratch 폴더는 하루 동안 쓰지 않으면 지워지므로 다음 부팅 때는 보여 줄 파일이 없을 수 있습니다.
  - 옮기기: Hermes가 띄운 다섯 작업을 끄고 작업 스케줄러 작업을 직접 실행했습니다. 결과 코드는 0x0이었고, 작업이 끝난 뒤에도 다섯 작업이 계속 돌았습니다. 두 개발 서버에서 `/lessons/robot-vision`이 HTTP 200을 돌려주었습니다. 원격 제어는 같은 환경(env_01F4FnMLA4K48P5CQmpaiXSR)으로 "Connected"가 되었습니다. ROS 2 컨테이너는 `ros2-robo-cleaner`라는 이름을 붙여 다시 만들었고, 안에서 `ROS_DISTRO=lyrical`을 확인했습니다.
  - 시험: `start`를 한 번 더 실행하면 다섯 작업을 모두 건너뜁니다. `restart browser-use-mcp`, `restart ros2-container`, `stop docs-dev` 뒤의 `start docs-dev`가 모두 동작했습니다. 로그인 때 실제로 켜지는지는 다음 재부팅 때 확인합니다.
  - 남은 것: OpenManus의 Browser Use CLI는 표준 입출력(stdio)으로 말하는 MCP 서버라서, 이렇게 따로 띄운 프로세스에는 붙는 클라이언트가 없습니다. Codex 앱은 자기 Browser Use MCP 서버를 따로 띄웁니다. Hermes 게이트웨이와 예약 작업(35번)은 Hermes 앱을 열어야 돕니다.
- 36번: 2026-12-08 14:05부터 14:20 KST까지 학습자 PC의 Hermes에서 했습니다. FlareSolverr(https://github.com/FlareSolverr/FlareSolverr, MIT 라이선스)는 Cloudflare와 DDoS-GUARD의 확인 화면을 자기 헤드리스(headless) Chromium으로 통과하고, 받은 HTML과 쿠키(cookie)를 돌려주는 프록시 서버입니다.
  - 설치: WSL의 Docker에 `ghcr.io/flaresolverr/flaresolverr:latest`(v3.5.2, 2026-09-12 빌드, Chromium 152)를 받아 컨테이너 `flaresolverr`를 만들었습니다. FlareSolverr README가 밖에 열면 악용될 수 있다고 경고하므로 `127.0.0.1:8191`에만 열었습니다. 자동 재시작은 넣지 않았습니다. 켜면 3초 뒤에 응답합니다. 시험한 뒤에는 꺼 두었습니다. 켜고 끄는 명령은 README 6절과 AGENTS.md의 학습자 PC 환경에 있습니다.
  - 시험: curl이 HTTP 403을 받은 네 주소에 한 번씩 요청했습니다.
    - www.digikey.com: 확인 화면을 18.0초 만에 통과하고 DigiKey 첫 페이지를 받았습니다.
    - ScienceDirect의 공개 논문 페이지(Procedia Computer Science, `pii/S1877050926008033`): 29.5초 만에 통과하고 논문 제목이 있는 본문을 받았습니다.
    - wikidocs.net/book/5942: 15.4초 만에 통과하고 책 목차 페이지를 받았습니다.
    - www.researchgate.net: 받지 못했습니다. 이 사이트는 DataDome 확인 화면을 씁니다. FlareSolverr는 이 화면을 알아보지 못하고 "Challenge not detected!", HTTP 200과 함께 2.8 KB짜리 확인 화면을 돌려주었습니다. 5초를 더 기다려도 같았습니다.
    - 통과한 세 곳에서는 FlareSolverr가 돌려준 쿠키와 User-Agent를 curl에 넣으면 curl도 HTTP 200을 받았습니다.
  - 순서: 학습자 브라우저(1번) 바로 다음에 두었습니다. 사람이 손대지 않아도 되고, API 키나 비용이 들지 않기 때문입니다. 원래 2번부터 6번은 3번부터 7번이 되었습니다. OpenManus를 가리키던 README와 AGENTS.md의 번호도 고쳤습니다.
  - 지킬 점: 계정 없이 읽을 수 있는 페이지에만 씁니다. 학습자의 로그인 정보는 넘기지 않습니다. 같은 사이트에서 여러 쪽을 받을 때는 몇 초씩 쉬고, 확인 화면이 다시 나오면 멈춥니다.
- 35번: 2026-12-07 20:50부터 21:15 KST까지 학습자 PC의 Hermes에서 했습니다. 공유는 이 PC 안에서만 합니다. 이 저장소는 공개 저장소라서 대화 기록을 올리지 않습니다.
  - Claude Code에서 Hermes로: Hermes 스킬 `session-sharing`(Hermes 홈의 `skills/autonomous-ai-agents/session-sharing`)의 `cc_history.py`가 `~/.claude/projects`의 대화 기록을 읽기 전용으로 보여 주고 검색합니다. Hermes 예약 작업 `claude-code-session-import`(id 5347e27e1cc6, 한 시간마다, 모델을 부르지 않는 스크립트 작업)가 `C--opt-hermes-study`, `C--opt-hermes`, `C--opt` 폴더에서 6시간 동안 바뀌지 않은 대화를 `hermes sessions import`로 Hermes 세션 목록에 한 번씩 가져옵니다. 처음 실행에서 여섯 개를 가져왔고, 대화가 없는 기록 하나는 건너뛰었습니다. Hermes의 `session_search`가 가져온 대화의 글을 찾는 것을 확인했습니다.
  - Hermes에서 Claude Code로: Claude Code 사용자 스킬 `hermes-history`(`~/.claude/skills/hermes-history`)가 `hermes sessions list`와 `hermes sessions export --format md --redact`로 Hermes 대화를 `~/.claude/hermes-sessions`에 Markdown으로 내보내고 검색합니다. `claude -p`로 연 새 Claude Code 세션이 이 스킬을 찾아 Hermes 세션 세 개의 제목과 id를 답했습니다.
  - 확인한 제약: 같은 기록을 두 번 가져오면 Hermes 사본이 둘 생깁니다(Hermes 문서에는 기존 사본을 연다고 적혀 있습니다). 그래서 예약 작업은 가져온 경로를 기억합니다. 처음 시험에서 생긴 중복 사본 하나는 지웠습니다. 가져온 사본은 그 뒤에 이어진 대화를 담지 않으므로, 최신 내용은 `cc_history.py`가 원본에서 읽습니다.
  - 남은 범위: 클라우드 세션(claude.ai/code)의 대화는 이 PC에 없습니다. 클라우드 세션이 Hermes 기록을 봐야 하면 이 PC의 원격 제어 세션에 물어보게 합니다. 원격 제어 세션에도 `hermes-history` 스킬이 있습니다.
- 34번: 2026-12-08 12:22부터 12:37 KST까지 Claude Code 클라우드 세션에서 했습니다. PR #10으로 main에 합치고 배포를 확인했습니다. 33번은 학습자 PC의 Hermes가 진행 중이어서 이 요청은 34번입니다.
  - 진행: main(2a55bf3, PR #9)을 작업 브랜치에 합쳤습니다. 학습자가 알린 설치를 다음 단계 30에 적었습니다. PR #9의 Pages 실행과 온라인 확인을 여기에 기록했습니다.
  - 합치기(브랜치): 12:25 KST에 main(2a55bf3)을 작업 브랜치에 합쳤습니다(1a21712). HANDOFF.md의 두 곳에서 글자 충돌이 났습니다. 마지막 갱신 줄은 새로 적었습니다. 30번 요청 줄과 30번 상태의 첫 줄은 브랜치 쪽을, 31번부터 33번까지의 요청과 31번, 32번 상태는 main 쪽을 남겼습니다.
  - PR #9의 Pages: 합친 커밋 2a55bf3의 Pages workflow(https://github.com/Kwangseok-Won/ai-robotics-study/actions/runs/47811679564)가 성공했습니다. 빌드는 56초, 배포는 21초 걸렸고 2026-12-07 20:37 KST에 끝났습니다. Copilot 리뷰는 PR #9에 남은 문제가 없다고 했습니다.
  - PR #9의 온라인 확인(12:27 KST): 배포된 두 사이트에서 30번과 같은 Playwright 검사 72개 항목(페이지 56개, 그림 8개, 실습 단계 8개)이 통과했습니다. React #418은 밝은 테마와 다크 테마, 390 px와 1280 px의 네 가지 경우에서 모두 0건입니다. PR #9 전에는 경우마다 6건이었습니다. 수업 4의 교재 그림에서 16가지 설정으로 읽은 배치와 styled-jsx 값 2,624개가 30번의 로컬 빌드와 같았습니다. 달라진 것은 사라진 #418 오류 4건뿐입니다. styled-jsx CSS는 JavaScript를 켜면 `<head>`에, 끄면 `#__docusaurus` 안에 있습니다.
  - 설명 페이지: 30번 설명 페이지(https://claude.ai/artifact/8boRVmdK7V92G9hc7YzCyf)를 고쳤습니다. 수업 4에 #418이 난다는 문장을 고치고, PR #9 전후에 MathJax CSS가 문서 어디에 있었는지 보여 주는 단면 두 개와 PR #9의 일정을 더했습니다. 390 px와 1280 px, 밝은 테마와 다크 테마에서 가로 넘침과 콘솔 오류가 없었습니다.
  - PR: https://github.com/Kwangseok-Won/ai-robotics-study/pull/10 (12:30 KST). 30번의 합친 뒤 기록(810463d), main을 합친 커밋(1a21712), 34번 기록을 담았습니다. main과 다른 파일은 HANDOFF.md뿐입니다. 1번부터 9번 PR처럼 squash로 합칩니다.
  - 합치기: 12:31 KST에 squash로 합쳤습니다. main은 49990dc입니다. 합친 main의 파일 내용이 합치기 전 브랜치(968e9af)와 같은 것을 확인하고, 작업 브랜치를 main에서 다시 시작했습니다.
  - Pages: Pages workflow(https://github.com/Kwangseok-Won/ai-robotics-study/actions/runs/47979501911)가 성공했습니다. 빌드는 54초, 배포는 10초 걸렸고 12:32 KST에 끝났습니다. 로그에서 시험 133개(kinematics 82개, display 51개), 출처 검사(호스트 27개), 물결표 검사(파일 7개)가 통과한 것을 확인했습니다. 배포된 두 사이트에서 Playwright 검사 72개 항목이 다시 통과했고, #418은 0건입니다.
  - Copilot 리뷰: PR #10에 의견 하나를 남겼습니다(https://github.com/Kwangseok-Won/ai-robotics-study/pull/10#discussion_r4835584520). 다음 단계 30을 완료로 적으면서 끝에 확인할 일을 남긴 것은 맞는 지적이어서, 설치만 끝났고 색과 자동 완성을 확인한 기록은 없다고 고쳐 적었습니다. 같은 의견이 34번의 계획 문장도 과거형으로 바꾸라고 했습니다. 42번에서 34번의 진행 기록을 과거형으로 고쳤습니다.
  - 위의 세 항목은 합친 뒤에 쓴 기록입니다. 작업 브랜치에만 있다가 42번에서 이 파일에 옮겨 적었습니다.
- 33번: 2026-12-07 20:45부터 학습자 PC의 Hermes에서 하고 있습니다. 자료를 두 수업으로 나눕니다. 수업 5는 "C-Space의 위상"(`configuration-space-topology`, Modern Robotics 2.3절과 10.2.1절)이고, 수업 6은 "격자 탐색의 휴리스틱과 거리"(`grid-search-heuristics`, 10.2.4절과 10.4절)입니다.
  - 실습: 두 수업이 같은 Scene을 씁니다. 원판 장애물 세 개(A, B, C) 사이의 2R 로봇 팔이고, C-Space는 joint 각도마다 10° 간격의 36×36 격자입니다. 수업 5의 위젯은 작업공간, C-Space 정사각형, 정사각형을 접어 토러스로 만드는 3D 그림을 함께 보여 줍니다. 수업 6의 위젯은 같은 격자에서 A* 알고리즘의 휴리스틱, wavefront, 거리 변환을 비교합니다. 수치는 `packages/kinematics/src/cspace.ts`에 있고, Octave 기준값(`fixtures/make_cspace_fixtures.m`)과 vitest로 비교합니다.
  - 용어: 학습자 PC에서 pasus, PPN, JJ의 글 32편을 받아 아홉 자료를 모두 갖추고 `count_terms.py`로 셌습니다(`--carry-over` 없이). 형상공간 17(기사), 형상공간 장애물 8(기사), 옥타일 거리 5(기사), 허용적 9(기사 3, TF 6), 간선 26 등입니다. 거리 공간, 거리 변환, 토러스, 연결 성분은 용례가 없습니다.
  - 자료: 학습자가 준 아홉 곳을 받아 두었습니다(`C:\opt\hermes\work\cspace`). WPI RBE550은 학습자가 준 2017년판과 함께 2018년판(L06, L07)이 있고, Illinois ECE 470은 학습자가 준 2025년 가을 34강과 함께 진행 중인 2026년 가을 학기가 있어서 어느 학기를 쓸지 비교합니다.
  - 진행(2026-12-08 14:50 KST): 출처 정리 노트 `factsheet.md`는 끝났습니다. 수치 모듈(`packages/kinematics/src/cspace.ts`, vitest 8개 통과)과 수업 5 위젯(`CSpaceTorus`)의 일부는 학습자 PC에만 있고 아직 커밋하지 않았습니다. 위젯을 맡긴 서브에이전트는 사용량 한도(HTTP 429)로 멈췄습니다. 수업 6 위젯, 본문, Octave와 Scilab 예제, 두 사이트의 빌드 확인이 남았습니다. 받아 둔 자료와 노트는 하루 뒤 지워지는 scratch 폴더에서 `C:\opt\hermes\work\cspace`로 옮겼습니다.
- 32번: 2026-12-07 20:16부터 학습자 PC의 Hermes(데스크톱 앱)에서 했습니다. 브랜치 `claude/dazzling-lamport-ocido7`(31번)에 main(b47b4d3)을 합치고, PR #9(https://github.com/Kwangseok-Won/ai-robotics-study/pull/9)로 main에 합쳤습니다. 1번부터 8번 PR처럼 squash로 합쳤습니다(2a55bf3).
  - 합치기: 그 브랜치는 a747866에서 갈라졌고, main에는 그 뒤로 PR #7과 #8(styled-jsx)이 들어왔습니다. `apps/docs/docusaurus.config.ts`와 HANDOFF.md에서 글자 충돌이 났습니다. 설정은 두 플러그인 정의를 모두 남기고 `plugins: [displaySettings, mathjaxStyleSheet, styledJsx]`, `clientModules: ["./src/display-sync.ts", "./src/styled-jsx-client.ts"]`로 했습니다(30번 상태와 다음 단계 31의 안내). HANDOFF는 그 브랜치의 29번을 31번으로, 그 브랜치의 다음 단계 30을 32로 바꿨고, 그 브랜치가 맨 위에 둔 요약은 31번 상태에 내용이 모두 있어서 뺐습니다. AGENTS.md는 충돌 없이 합쳐졌습니다(`apps/docs` 항목의 MathJax CSS 문장).
  - 합치기 전: 배포된 Docusaurus 판의 수업 1, 2와 명단을 20:25 KST에 열었더니 세 페이지 모두 콘솔에 "Minified React error #418"이 났습니다.
  - 확인(검사): `pnpm format:check`, 출처 검사(호스트 27개), 물결표 검사(파일 7개), `pnpm test`(kinematics 82개, display 51개), `pnpm typecheck`, `pnpm lint`가 통과했습니다. Pages workflow와 같은 변수로 `pnpm build --force`를 했습니다(171초).
  - 확인(정적 빌드): 두 사이트의 일곱 페이지(학습 안내, 수업 네 편, 명단, 용어집)를 별도 headless Edge에서 390 px로 열었습니다. 열네 페이지 모두 콘솔 오류, 수식 오류, 가로 넘침이 0이었습니다. Docusaurus 판은 MathJax CSS가 `<head>`에만 있고 본문에는 없습니다. Next.js 판은 바뀌지 않았습니다(본문의 `<style>` 하나).
  - PC 저장소 `C:\opt\hermes\study`는 20:16 KST에 main(b47b4d3)으로 당겨 오고 `pnpm install`을 했습니다(다음 단계 30의 앞부분). 합친 뒤에는 2a55bf3으로 당겨 오고 Docusaurus 개발 서버를 다시 켰습니다. `docusaurus.config.ts`가 바뀌었기 때문입니다.
  - 리뷰: Copilot 리뷰가 "Approval recommended", "No open issues"였고 줄 단위 의견은 없었습니다. PR의 Pages 빌드(실행 47810793523)도 성공했습니다.
  - 배포: main의 Pages 실행 47811679564가 성공했습니다(build 56초, deploy 21초). 20:40 KST에 배포된 두 사이트의 일곱 페이지씩, 모두 열네 페이지를 390 px로 열었습니다. 콘솔 오류, 수식 오류, 가로 넘침이 모두 0이었습니다. Docusaurus 판의 #418이 사라졌고 MathJax CSS는 `<head>`에만 있습니다.
- 31번: 2026-12-07 17:45부터 18:12 KST까지 Claude Code 클라우드 세션에서 했습니다. 그 브랜치의 HANDOFF에서는 29번이었습니다. 브랜치 `claude/dazzling-lamport-ocido7`에 push했고, 32번에서 main에 합쳤습니다.
  - 원인: rehype-mathjax는 수식이 있는 문서의 끝에 MathJax CSS를 담은 `<style>` 요소를 넣습니다. Docusaurus에서는 이 요소가 React 트리의 일부입니다. 프로덕션 빌드의 HTML 최소화(swc, `minifyCss: true`)가 정적 HTML 안의 이 CSS만 줄이고, 클라이언트 번들에는 원래 글자가 남습니다. 그래서 하이드레이션 때 두 글자가 달라 #418이 났습니다. `docusaurus build --dev`로 만든 빌드의 오류 문구가 두 글자를 보여 줍니다. 클라이언트 쪽은 `mjx-container[jax="SVG"] {` 뒤에 줄바꿈과 들여쓰기가 있는 원래 CSS이고, 서버 쪽은 `mjx-container[jax=SVG]{direction:ltr}`처럼 줄인 CSS입니다. 개발 서버(`pnpm --filter docs start`)는 서버 렌더링을 하지 않아서 이 오류가 나지 않습니다.
  - 수정: `apps/docs/docusaurus.config.ts`가 rehype-mathjax를 감싼 플러그인 `rehypeMathjaxWithoutStyle`로 수업을 컴파일합니다. 이 플러그인은 rehype-mathjax가 붙인 `<style>`을 트리에서 뺍니다. 같은 CSS는 설정을 읽을 때 rehype-mathjax로 한 번 만들고, 플러그인 `mathjax-style-sheet`가 모든 페이지의 `<head>`에 넣습니다. SVG 출력의 CSS는 MathJax의 모든 요소를 다루고 수식 내용과 관계없이 같습니다. 문서마다 뺀 CSS가 `<head>`의 CSS와 다르면 빌드가 멈춥니다. 일부러 다르게 만든 임시 설정으로 빌드가 멈추는 것을 확인했습니다. AGENTS.md의 `apps/docs` 항목에 이 플러그인을 유지하라고 적었습니다. `apps/web`과 수업 파일은 바꾸지 않았습니다.
  - 확인(로컬 프로덕션 빌드): 수식이 있는 여섯 페이지(수업 네 편, 명단, 용어집)와 `/lessons/`, `/`를 390 px와 1280 px로 열었습니다. React 오류를 포함한 콘솔 메시지, 실패한 요청, 수식 오류, 가로 넘침이 모두 0이었습니다. 수정 전 빌드와 비교하면 HTML은 `<style>`의 자리와 본문 끝의 공백 텍스트 노드 하나만 다릅니다. MathJax SVG 마크업은 바이트 단위로 같습니다. 여섯 페이지의 MathJax 요소 40,565개는 계산된 스타일(속성 782개)과 상자 위치가 라이트 1280 px와 다크 390 px에서 모두 같았습니다. 수정 전후의 390 px 화면 캡처도 바이트 단위로 같았습니다.
  - 확인(Pages와 같은 정적 빌드): Pages workflow의 변수(`STATIC_EXPORT=1`, 기준 경로 `/ai-robotics-study`)로 `pnpm build`를 하고, 두 사이트의 일곱 페이지를 390 px로 열었습니다. 모두 200이었고 콘솔 오류, 수식 오류, 가로 넘침이 없었습니다. 수업 1, 2, 명단, 용어집의 수식 956개는 두 사이트의 SVG 마크업이 같습니다. Docusaurus의 `<head>`에 들어간 CSS는 swc가 줄인 글자라서 Next.js 판의 CSS와 글자가 다릅니다(규칙 20개와 21개). 선언이 같은 두 규칙을 합치고 색 이름을 rgb 값으로 바꾼 정도입니다. 수정 전에는 #418 뒤에 React가 원래 CSS를 다시 넣었으므로, 위의 계산된 스타일 비교가 두 CSS의 결과가 같음을 보여 줍니다. 사이드바로 수식 페이지를 오가는 페이지 이동과 개발 서버에서도 오류가 없었습니다.
  - 검사: `pnpm format:check`, `python3 tools/sources/check_sources.py`(호스트 27개), `python3 tools/lessons/check_tildes.py`, `pnpm --filter @workspace/kinematics test`(82개), `pnpm test`(kinematics 82개, display 51개), `pnpm typecheck`, `pnpm lint`, `pnpm --filter web build`, `pnpm --filter docs build`가 통과했습니다.
  - `/lessons/intro/`의 404: `content/lessons/intro.md`의 `slug: /` 때문에 학습 안내 페이지의 주소는 `/lessons/`입니다. `/lessons/intro/`라는 페이지는 없어서 Docusaurus의 404 페이지가 상태 404로 열립니다. 콘솔의 404 한 건은 이 페이지 요청입니다. 사이트 안에 이 주소를 가리키는 링크는 없습니다.
  - 남은 개발 모드 경고: `docusaurus build --dev` 빌드의 수업 2(행렬 지수)에서 React가 "A tree hydrated but some attributes of the server rendered HTML didn't match"를 냅니다. `ScrewMotion` 위젯의 SVG 좌표 `y2`가 서버(Node)에서는 -0.38366349782896614, 브라우저에서는 -0.3836634978289662로 마지막 자리가 다릅니다. 이 컨테이너의 Node 22.23.5와 Chromium 158에 같은 입력 20만 개를 넣었더니 `Math.sin`, `Math.cos`는 3.4%, `Math.exp`는 9.9%, `Math.atan2`는 17.6%의 입력에서 결과가 달랐고 `Math.hypot`, `Math.sqrt`는 같았습니다. 수정 전에도 #418의 오류 문구에 같은 차이가 들어 있었습니다. 프로덕션 React는 속성 차이를 검사하지 않아 콘솔에 아무것도 내지 않고, 화면에서 보이는 차이도 없습니다(다음 단계 32). 40번에서 고쳤습니다.
  - 개발 모드 빌드의 404: `docusaurus build --dev`로 만든 빌드에서만 모든 페이지가 `config---5-e-9-4f3.js`를 요청해 404를 받습니다. 프로덕션 빌드에는 이 요청이 없습니다.
  - 클라우드 컨테이너: turbo로 돌리는 `pnpm test`, `pnpm typecheck`, `pnpm lint`가 21번에 적은 "Exec format error"로 다시 실패했습니다. 같은 `install.js`로 이 컨테이너에서만 고쳤습니다(다음 단계 16). `pnpm typecheck`의 `web:typecheck`는 `next build`가 `apps/web/next-env.d.ts`를 만들기 전에는 `.webp` 모듈 선언을 찾지 못해 실패하고, 빌드 뒤에는 통과합니다.
- 30번: 2026-12-07 19:16부터 20:10 KST까지 Claude Code 클라우드 세션에서 했습니다. Docusaurus 판과 공유 위젯에서 styled-jsx를 쓰게 하고, `opt` 폴더 문제를 PC에서 점검했습니다. PR #7과 PR #8로 main에 합치고 배포를 확인했습니다.
  - 계획: Docusaurus 판의 JavaScript 변환에 styled-jsx의 Babel 플러그인을 넣고, 서버 렌더링 때 모은 CSS를 정적 HTML에 넣습니다. 공유 위젯(`packages/widgets`)에서도 쓸 수 있게 의존성과 타입을 더하고, 두 사이트에서 CSS가 위젯 안에만 적용되는지 빌드로 확인합니다. `opt` 폴더는 원격 제어 목록과 PC 환경을 다시 확인하고, 클라우드 세션에서 PC로 작업을 넘기는 방법을 찾습니다. 끝나면 29번과 30번의 작업을 PR로 main에 합치고, Pages 배포와 온라인 페이지를 확인합니다.
  - 조사(Docusaurus 3.10.2 설치본): `future.faster.swcJsLoader`를 끄면 JavaScript 변환이 babel-loader로 바뀌고, 사이트 폴더의 `babel.config.js`를 씁니다(`@docusaurus/bundler`의 `lib/loaders/jsLoader.js`, `@docusaurus/babel`의 `lib/utils.js`). `future.faster`에 적지 않은 다른 설정은 `future.v4`를 따라 켜진 채로 남습니다(`@docusaurus/core`의 `lib/server/configValidation.js`). 클라이언트 모듈은 `App.js`가 맨 앞에서 불러오므로, `clientEntry.js`가 하이드레이션(hydration)을 시작하기 전에 실행됩니다. 서버 렌더링은 `renderToPipeableStream`의 `onAllReady`를 기다린 뒤 HTML을 씁니다.
  - 조사(styled-jsx 5.1.6 설치본): 서버에서는 `<style jsx>`가 React context로 받은 registry에 CSS를 더합니다. 브라우저에서는 모듈에 하나 있는 registry가 CSS를 `<head>`에 넣습니다. 이 registry는 처음 CSS를 넣을 때 문서에서 id가 `__jsx-`로 시작하는 요소를 모두 찾고, 같은 id의 CSS는 다시 넣지 않습니다. 프로덕션 빌드의 Babel 플러그인은 규칙을 하나씩 나눠 넣습니다.
  - 바꾼 파일: `apps/docs/babel.config.js`(새 파일), `apps/docs/docusaurus.config.ts`(`future.faster.swcJsLoader: false`, `styled-jsx` 플러그인, 클라이언트 모듈), `apps/docs/src/theme/Root.tsx`(새 파일), `apps/docs/src/styled-jsx-client.ts`(새 파일), `packages/widgets/src/styled-jsx.d.ts`(새 파일), `packages/widgets/src/textbook-figure.tsx`, 두 패키지의 `package.json`과 `pnpm-lock.yaml`(styled-jsx 5.1.6), README 1.4절, 4.4절, 5절, AGENTS.md의 styled-jsx 규칙입니다.
  - 한 벌의 styled-jsx: 설치해 보니 `apps/docs`와 `packages/widgets`가 서로 다른 styled-jsx 설치본을 가리켰습니다. pnpm이 선택적 peer dependency인 `@babel/core`를 7.29.7과 8.1.2로 다르게 풀었기 때문입니다. registry는 설치본마다 따로 만든 React context로 전해지므로, 다른 설치본을 쓰는 위젯은 Root의 registry를 찾지 못합니다. 그래서 `docusaurus.config.ts`의 `styled-jsx` 플러그인이 번들의 모든 `styled-jsx` import를 `apps/docs`의 설치본으로 보냅니다. 빌드한 main 번들에 styled-jsx가 한 번만 들어간 것을 확인했습니다.
  - 위젯: 교재 그림 위젯(`TextbookFigure`)의 inline style을 `<style jsx>`로 옮겼습니다. 그림이 하나면 최대 너비 27rem, 둘이면 38rem인 격자입니다. Next.js 판에서 서버 컴포넌트로 그려지지 않도록 `"use client"`를 붙였습니다.
  - 확인(정적 HTML): 수업 4의 HTML에서 Next.js 판은 `<head>`에, Docusaurus 판은 `#__docusaurus` 안의 footer 뒤에 범위가 붙은 CSS(`.panels.jsx-2367011271` 등)가 들어갔습니다. Docusaurus 판에서 JavaScript를 켜면 이 요소가 `<head>`로 옮겨집니다.
  - 확인(배치): 수업 4의 교재 그림 세 개를 두 사이트, JavaScript 켬과 끔, 밝은 테마와 다크 테마, 390 px와 1280 px에서 열어 바꾸기 전 빌드와 비교했습니다. 계산된 스타일과 상자 위치 1,696개 값이 모두 같았습니다.
  - 확인(하이드레이션): 이 브랜치의 Docusaurus 판 수업 4에는 이미 알려진 React #418(수식 CSS)만 납니다. 다른 세션이 만든 수식 CSS 수정(아래)을 임시로 합쳐 빌드하니 수업 4의 콘솔 오류가 0건이었습니다. styled-jsx 변경은 하이드레이션 오류를 만들지 않습니다.
  - 대조 시험: 클라이언트 모듈을 빼고 빌드해도 오류는 나지 않았습니다. React 19.3.1은 루트 끝에 남는 요소를 그대로 둡니다. 그러나 #418처럼 하이드레이션이 실패하면 React가 루트를 비우고 다시 그리므로, 루트 안에 남긴 CSS도 지워집니다. 그때는 styled-jsx가 같은 규칙 세 개를 브라우저에서 다시 넣었습니다. 클라이언트 모듈이 있으면 CSS가 `<head>`에 남아 그대로 쓰입니다.
  - 확인(페이지 이동): 두 사이트에서 다른 수업에서 수업 4로 이동하면 브라우저의 registry가 규칙 세 개를 넣었고, 수업 4를 떠나면 지웠습니다. 수업 4를 직접 열고 떠나면 서버가 넣은 CSS가 지워졌고, 다시 오면 규칙 세 개가 들어갔습니다. 모든 단계에서 그림 배치 값이 같았습니다.
  - 확인(개발 서버): `docusaurus start`와 `next dev`에서도 그림 배치가 같았고 styled-jsx와 관련된 콘솔 메시지는 없었습니다. `next dev`를 127.0.0.1 주소로 열면 Next.js 16이 교차 출처 요청을 막아 HMR WebSocket 오류가 납니다. localhost로 열면 나지 않습니다.
  - 측정: 캐시를 비운 Docusaurus 빌드가 바꾸기 전 14.4초, 바꾼 뒤 13.6초와 12.6초였습니다. Babel로 바꿔도 느려지지 않았습니다. JavaScript는 Docusaurus 판이 9,641바이트(main 번들 8,657바이트), Next.js 판이 4,086바이트 늘었습니다.
  - 확인(검사): `pnpm format:check`, 물결표 검사(수업 7개, README와 HANDOFF), 출처 검사(호스트 27개), `pnpm test`(kinematics 82개, display 51개), `pnpm lint`, `pnpm typecheck`, `apps/yolo-arm`의 pytest 8개가 통과했습니다. 커밋한 코드로 두 사이트를 Pages 경로로 다시 빌드하고 Playwright 검사 72개 항목(페이지 56개, 그림 8개, 실습 단계 8개)을 통과했습니다. 콘솔 오류는 이미 알려진 React #418뿐입니다.
  - `opt` 폴더(18번 문제): 30번을 시작하며 원격 제어 목록을 다시 확인했고, 여전히 not_available이었습니다. 목록이 드는 원인 후보는 세 가지입니다. 홈 폴더 바로 아래의 숨김 폴더나 `~/Library` 안에 있는 경우, PC의 Claude 앱이 Windows에서 폴더를 제공하는 판보다 오래된 경우, 클라우드 세션이 그 PC에서 명령을 실행하도록 허용되지 않은 경우입니다. 어느 것인지는 목록이 알려 주지 않습니다.
  - PC 점검(19:19부터 19:21 KST): 이 클라우드 세션이 PC 원격 제어 환경(`C:\opt`)에 읽기만 하는 점검 세션을 만들었습니다. 12월 4일에 받은 승인으로 새 승인 없이 실행되었습니다. `C:\opt`의 속성은 Directory, Archive이고 숨김 폴더가 아닙니다. 이 환경은 Claude 데스크톱 앱 18.35363.2.0이 제공하고, 점검 세션은 앱에 들어 있는 Claude Code 2.1.335로 실행되었습니다. 앱은 MSIX 패키지이고 SignatureKind가 Developer여서, Microsoft Store가 아닌 설치 파일로 설치한 판입니다. 점검 세션은 Store 판이라고 추정했지만 이 값에 맞춰 고쳐 적었습니다. 독립 실행 CLI(`C:\Users\user\.local\bin\claude.exe`)는 2.1.332, VS Code 확장은 2.1.337이고, `claude remote-control` 프로세스는 없었습니다. Windows는 10.0.26300.9974입니다. PC 저장소 `C:\opt\hermes\study`는 main과 같은 a747866입니다.
  - 결론: 첫 번째 원인 후보는 빠집니다. 남은 두 후보는 PC에서만 확인할 수 있어서 README 5절과 다음 단계 5에 적었습니다. 원인이 확실하지 않으므로 그 조치로 풀리지 않을 수 있습니다. PC에 작업을 넘기는 일은 이번처럼 원격 제어 환경에 세션을 만들면 됩니다. README 4.4절에 적었습니다.
  - 다른 세션의 브랜치: `claude/dazzling-lamport-ocido7`(2026-12-07 17:45부터 18:12 KST, PR 없음)가 Docusaurus 수식 페이지의 React #418을 고쳤습니다. 그 브랜치의 HANDOFF는 그 일을 "29번"이라 적어서 이 파일의 29번(styled-jsx)과 번호가 겹칩니다. `apps/docs/docusaurus.config.ts`와 AGENTS.md의 같은 자리를 고쳐서 합치면 글자 충돌이 납니다. 두 플러그인을 모두 남기면 됩니다(`plugins: [displaySettings, mathjaxStyleSheet, styledJsx]`). 이렇게 합친 설정으로 빌드한 수업 4에서 콘솔 오류가 0건이었습니다(다음 단계 31).
  - PR: https://github.com/Kwangseok-Won/ai-robotics-study/pull/7 (19:51 KST). 27번의 합친 뒤 기록(25178f1), 29번의 커밋 3개(5fbea23, cc47897, 0568df0), 30번의 커밋 3개(5b91b8a, a93397c, 4ddc87a)와 이 기록을 담았습니다. main(a747866)에는 브랜치에 없는 커밋이 없습니다. 1번부터 6번 PR처럼 squash로 합칩니다.
  - 합치기: 19:52 KST에 squash로 합쳤습니다. main은 aceb4f7입니다. 합친 main의 파일 내용이 합치기 전 브랜치(79d72c3)와 같은 것을 확인하고, 작업 브랜치를 main에서 다시 시작했습니다.
  - Pages: 합친 커밋의 Pages workflow(https://github.com/Kwangseok-Won/ai-robotics-study/actions/runs/47804506978)가 성공했습니다. 빌드는 56초, 배포는 15초 걸렸고 19:54 KST에 끝났습니다. 로그에서 시험 133개(kinematics 82개, display 51개), 출처 검사(호스트 27개), 물결표 검사(파일 7개)가 통과한 것을 확인했습니다. Docusaurus 빌드가 내는 `localStorage` 경고(ExperimentalWarning)는 바꾸기 전 실행에도 있던 Node.js 경고입니다.
  - 온라인 확인: 배포된 두 사이트에서 Playwright 검사 72개 항목(페이지 56개, 그림 8개, 실습 단계 8개)이 통과했습니다. 콘솔 오류는 이미 알려진 React #418뿐입니다. 수업 4의 교재 그림도 두 사이트, JavaScript 켬과 끔, 밝은 테마와 다크 테마, 390 px와 1280 px에서 읽었습니다. Next.js 판은 `<head>`에 `__jsx-396545e119c8c1b8`을 두었습니다. Docusaurus 판은 JavaScript를 끄면 `#__docusaurus` 안에, 켜면 `<head>`에 `__jsx-2367011271`을 두었습니다. 읽은 값 2,628개 가운데 2,624개가 로컬 빌드와 같았습니다. 나머지 4개는 #418 오류 메시지이고, 메시지에 든 주소(127.0.0.1과 github.io)만 다릅니다.
  - Copilot 리뷰: PR을 만들자 GitHub의 Copilot 코드 리뷰(https://github.com/Kwangseok-Won/ai-robotics-study/actions/runs/47804376761)가 자동으로 돌았고, 합친 뒤인 19:59 KST에 의견 하나를 남겼습니다(https://github.com/Kwangseok-Won/ai-robotics-study/pull/7#discussion_r4824297929). AGENTS.md가 styled-jsx를 쓰는 모든 파일에 `"use client"`를 쓰라고 하는데, `apps/docs`에서는 이 줄이 아무 뜻이 없다는 지적입니다. 맞는 지적입니다. `apps/docs/src/theme/Root.tsx`도 styled-jsx를 쓰지만 이 줄이 없습니다. AGENTS.md는 `apps/web`과 `packages/widgets`의 파일에만 쓰라고 고치고, README 1.4절에 Docusaurus 판에서는 이 줄이 아무 일도 하지 않는다고 더했습니다.
  - 후속 PR: https://github.com/Kwangseok-Won/ai-robotics-study/pull/8 (20:02 KST). 위의 규칙 고침과 합친 뒤의 기록(7309b23), 이 기록을 담았습니다. 빌드가 읽지 않는 AGENTS.md, README.md, HANDOFF.md만 바뀝니다. PR #7처럼 squash로 합칩니다.
  - 후속 합치기: 20:02 KST에 squash로 합쳤습니다. main은 b47b4d3입니다. 합친 main의 파일 내용이 합치기 전 브랜치(7572232)와 같은 것을 확인하고, 작업 브랜치를 main에서 다시 시작했습니다. Copilot 리뷰는 PR #8에 남은 문제가 없다고 했습니다.
  - 두 번째 Pages: Pages workflow(https://github.com/Kwangseok-Won/ai-robotics-study/actions/runs/47806149374)가 성공했습니다. 빌드는 58초, 배포는 9초 걸렸고 20:04 KST에 끝났습니다. Docusaurus 판 수업 4의 HTML은 첫 배포와 바이트까지 같습니다. 배포된 두 사이트에서 Playwright 검사 72개 항목이 다시 통과했고, 콘솔 오류는 이미 알려진 React #418뿐입니다.
  - 설명 페이지(https://claude.ai/artifact/8boRVmdK7V92G9hc7YzCyf): HTML 문서 구조 그림에서 사이트와 단계(빌드, HTML 도착, 클라이언트 모듈, 하이드레이션, 페이지 이동)를 바꾸며 styled-jsx CSS 요소의 자리를 봅니다. 클라이언트 모듈을 뺀 대조 시험, `opt` 폴더의 원인 후보 표, 합치기와 배포 일정도 담았습니다. 390 px와 1280 px, 밝은 테마와 다크 테마에서 가로 넘침과 콘솔 오류가 없는 것을 확인했습니다.
  - 이 기록은 합친 뒤에 쓴 것이라 작업 브랜치에만 있고, 다음 PR에서 main에 들어갑니다.
- 29번: 2026-12-07 18:14부터 18:43 KST까지 Claude Code 클라우드 세션에서 했습니다. styled-jsx를 Next.js 판에 도입하고 VS Code 권장 확장을 더했습니다. 브랜치 `claude/keen-davinci-l8if32`에 push했습니다.
  - 계획: styled-jsx 5.1.6의 README, Next.js의 CSS-in-JS 안내서와 블로그 글을 끝까지 읽고, README가 든 편집기 확장을 확인합니다. 지원이 있으면 Next.js 판에 안내서의 style registry를 넣고, VS Code 권장 확장 목록(`.vscode/extensions.json`)을 더합니다. Docusaurus 판과 공유 위젯(`packages/widgets`)에서 `<style jsx>`가 어떻게 되는지 빌드로 확인합니다.
  - 조사: styled-jsx 5.1.6의 README(설치된 판, https://github.com/vercel/styled-jsx)를 끝까지 읽었습니다. Syntax Highlighting 절이 편집기별 방법을 듭니다. VS Code는 구문 강조 확장 `Divlo.vscode-styled-jsx-syntax`와 자동 완성 확장 `Divlo.vscode-styled-jsx-languageserver`, JetBrains IDE는 `{/*language=CSS*/}` 주석입니다. 그 밖에 Atom, Emmet, Vim 항목이 있습니다. `/* css */` 주석 방식은 없습니다.
  - 조사: Next.js 안내서(https://nextjs.org/docs/app/guides/css-in-js#styled-jsx)와 블로그 글(https://nextjs.org/blog/styling-next-with-styled-jsx, 2019-03-28)을 끝까지 읽었습니다. nextjs.org는 curl에 403(Vercel challenge)으로 답해서, 설치된 Next.js 16.4.6의 문서와 일반 headless Chromium으로 읽었습니다.
  - 조사: 두 확장의 Marketplace 정보와 VSIX를 받아 읽었습니다. 둘 다 2022-02-19의 1.3.1이고 MIT 라이선스이며 VS Code 1.50 이상에 설치됩니다. Marketplace 설치 수는 15,883과 24,773, Open VSX 내려받기 수는 9,624와 3,738입니다(Open VSX에서 둘 다 verified). 구문 강조 확장의 문법 파일(`syntaxes/jsx-styled.json`)에는 규칙이 두 개뿐입니다. 하나는 `<style jsx>`, `<style global jsx>`, `<style jsx global>`이고, 다른 하나는 `css`, `css.global`, `css.resolve` 태그입니다. 이 문법은 `.js`, `.ts`, `.jsx`, `.tsx` 문법에 주입됩니다.
  - 조사: VS Code 문서(https://code.visualstudio.com/docs/configure/extensions/extension-marketplace)에서 `.vscode/extensions.json`의 권장 확장은 저장소를 처음 열 때 설치 알림을 띄운다는 것을 확인했습니다. 표기 "구문 강조"는 Microsoft Learn 한국어판(https://learn.microsoft.com/ko-kr/visualstudio/extensibility/language-configuration)을 따랐고, 29번 요청 줄의 "문법 강조"도 고쳤습니다.
  - 시험(임시 파일로 빌드하고 지웠습니다): registry 없이 `<style jsx>`를 쓰면 Next.js 판의 정적 HTML에는 `jsx-` 클래스만 있고 CSS는 없었습니다. CSS는 JavaScript chunk에만 들어갔습니다. 안내서의 registry를 넣으니 `<head>`에 `<style id="__jsx-...">` 두 개가 들어갔습니다. JavaScript를 끈 Chromium에서도 켰을 때와 같은 색이 계산되었고, 범위 밖 문단의 색은 그대로였습니다.
  - 시험: 서버 컴포넌트에서 쓰면 `next build`가 `'styled-jsx' cannot be imported from a Server Component module` 오류로 멈춥니다. 공유 위젯에 `<style jsx>`를 넣고 Docusaurus 판을 빌드하니 빌드는 성공했습니다. 그러나 위젯 안의 `p { color }`가 위젯 밖 문단에도 적용되었습니다(둘 다 rgb(7, 8, 9)). 같은 코드에서 `@workspace/widgets`와 `docs`의 typecheck는 `Property 'jsx' does not exist` 오류를 냅니다. Pages workflow는 typecheck를 돌리지 않으므로, 이 오류는 push 전의 `pnpm typecheck`에서 잡힙니다.
  - 시험: Prettier 3.10.1은 `<style jsx>`와 `css` 태그 안의 CSS를 정리했습니다. `/* css */` 주석을 붙인 템플릿 문자열은 그대로 두었습니다. registry를 넣으면 Next.js 판의 JavaScript가 853,743바이트에서 862,296바이트로 8,553바이트 늘어납니다. 수업 4 페이지가 받는 스크립트도 같은 양만큼 늘어납니다. 지금은 styled-jsx를 쓰는 컴포넌트가 없어서 HTML에 들어가는 스타일은 없습니다.
  - 바꾼 파일: `apps/web/components/styled-jsx-registry.tsx`(새 파일), `apps/web/app/layout.tsx`, `.vscode/extensions.json`(새 파일), `.gitignore`(`.vscode` 안에서는 `extensions.json`만 공유), README 1.4절, AGENTS.md의 스택 규칙입니다.
  - 결정: 기존 스타일은 옮기지 않았습니다. 수업 본문의 CSS(`apps/web/app/lessons/lesson.css`)는 서버 컴포넌트가 그리는 MDX에 적용되고, 클라이언트 컴포넌트 네 개는 Tailwind 클래스만 씁니다. 공유 위젯은 CSS Modules를 그대로 씁니다. Docusaurus 판에서도 쓰는 방법은 다음 단계 29에 적었습니다.
  - 확인: `pnpm format:check`, 물결표 검사(수업 7개, README와 HANDOFF), 출처 검사(호스트 27개), `pnpm test`(kinematics 82개, display 51개), `pnpm lint`, `pnpm typecheck`, `apps/yolo-arm`의 pytest 8개가 통과했습니다. README의 예제 코드는 `apps/web`에 임시로 넣어 `tsc`와 Prettier 검사를 통과시킨 뒤 지웠습니다.
  - 확인: 두 사이트를 Pages 경로로 새로 빌드하고 Playwright 검사 72개 항목(페이지 56개, 그림 8개, 실습 단계 8개)을 통과했습니다. 26번의 검사 스크립트는 PR #6에서 바뀐 표기(joint, End-effector)와 수업 4의 실습 두 개에 맞게 고쳐 썼습니다. 콘솔 오류는 이미 알려진 React #418뿐입니다.
  - 설명 페이지(https://claude.ai/artifact/M9s19AY2RV4zdT91WT2CQU): 확장의 문법 파일을 Shiki 4.6.0(VS Code와 같은 TextMate 문법 방식)에 넣어 예제 코드를 칠했습니다. 템플릿 문자열 안의 CSS가 확장 없이는 한 가지 색이고, 확장을 넣으면 Light+ 테마에서 7가지, Dark+ 테마에서 6가지 색으로 나뉩니다. `/* css */` 문자열은 두 경우 모두 문자열 색입니다. 같은 페이지에서 토큰의 TextMate scope, Prettier 전후, CSS 범위 실험, registry 측정값을 볼 수 있습니다.
  - 자료의 오류: 블로그 글의 Alert 예제는 `props.type`을 읽는데, 사용 예는 `variant="warning"`을 넘깁니다. 그대로 쓰면 배경이 회색으로 남습니다. 글은 그 배경 `#fff3cd`를 orange라고 부르지만 실제로는 연한 노란색(색상각 46°)입니다. theme 예제는 정의하지 않은 `theme.colors.light`를 씁니다. `pages/_app.js` 예제의 `Container`는 지금의 `next/app`(16.4.6)에 없습니다. styled-jsx README에는 "let us now"(know) 오타가 있습니다.
- 28번: 2026-12-07 11:44부터 12:01 KST까지 학습자 PC의 Hermes(데스크톱 앱)에서 했습니다.
  - 대상: 용어 규칙 사이트인 WikiDocs 책 다섯 권(22010, 6651, 14021, 9091, 5942)의 목차와, `tools/terms/terms_counts.json`이 표기의 예로 적은 WikiDocs 81쪽입니다.
  - 경로: 학습자 요청대로 Retrieval fallback 1단계(browser-harness의 기본 데몬인 Edge)로 열었습니다. 목차는 탭에서 열고, 81쪽은 같은 탭에서 같은 출처 요청(fetch)으로 1.5초 간격으로 받았습니다. 본문은 `tools/terms/crawl.py`와 같은 함수로 뽑았습니다. 이때 확인 화면은 나오지 않았습니다. 처음에 curl로 보낸 요청 여섯 번도 HTTP 200이었습니다.
  - 네 책: 목차가 50, 101, 524, 111쪽으로 12월 4일 수집과 같습니다. 쪽 번호와 쪽 제목도 모두 같습니다.
  - 81쪽(22010 34쪽, 6651 20쪽, 14021 18쪽, 9091 9쪽): 모두 HTTP 200으로 열렸습니다. 뽑은 본문이 `corpus.jsonl`에 있는 12월 4일 본문과 글자 하나까지 같습니다. 이 쪽들을 예로 든 표기 181건이 모두 그 쪽에 같은 횟수로 있습니다. 나머지 705쪽의 본문은 다시 받지 않았습니다.
  - 책 5942: 제목은 "인공지능(AI) & 머신러닝(ML) 사전"이고, 엮은이는 최용(전뇌해커)입니다. 목차 항목은 462개(머리말, A부터 Z까지의 묶음 26개, 용어 항목 435개)입니다. 항목 제목은 영어 용어 뒤의 괄호에 한국어 번역을 적습니다. 머리말에 따르면 2021년에 인용 모음으로 시작했고, 그 뒤 ChatGPT의 도움으로 정의를 더했습니다. 용어 항목의 본문은 받지 않았습니다(다음 단계 9).
  - 확인 화면: 11:45부터 8분쯤 동안 페이지를 93번 요청한 뒤, 11:55부터 curl과 Edge 탭의 fetch가 모두 HTTP 403(`cf-mitigated: challenge`)을 받았습니다. 11:56에 Edge에서 페이지를 직접 열었을 때는 "보안 확인 수행 중" 화면이 10초 넘게 남았습니다. 그 탭은 손대지 않았는데, 12:01에 보니 책 페이지로 넘어가 있었습니다. 확인 화면을 풀려고 하지 않고 조회를 멈췄습니다. 필요한 자료는 그 전에 모두 받았습니다.
  - 기록: AGENTS.md의 용어 규칙 사이트 목록에 책 5942의 제목과 이 확인 화면을 적었습니다. 명단의 "용어 규칙 사이트" 절과 책 5942 절, 이 파일의 다음 단계 6, 9와 "수동 조회가 필요한 자료"를 고쳤습니다. 받은 목차와 본문은 저장소에 올리지 않았습니다.
- 27번: 2026-12-06 14:24부터 14:36 KST까지 Claude Code 클라우드 세션에서 했습니다. 26번의 작업을 PR #5로 main에 합치고 GitHub Pages 배포를 확인했습니다.
  - PR: https://github.com/Kwangseok-Won/ai-robotics-study/pull/5. 25번의 합치기 기록(54a28d0), 26번의 커밋 3개(ebbf004, c84ecc3, 7a84fba), 이 기록을 담았습니다. main(f85a536)에는 브랜치에 없는 커밋이 없습니다.
  - 확인: 26번에서 마지막으로 확인한 7a84fba 뒤로는 HANDOFF.md만 바뀌었습니다. 그 확인의 결과는 26번 상태와 PR 본문에 있습니다.
  - 합치기: 14:29 KST에 1번부터 4번 PR처럼 squash로 합쳤습니다. main은 0428883입니다. 합친 main의 파일 내용이 합치기 전 브랜치(84d9055)와 같은 것을 확인하고, 작업 브랜치를 main에서 다시 시작했습니다.
  - Pages: 합친 커밋의 Pages workflow(https://github.com/Kwangseok-Won/ai-robotics-study/actions/runs/47613351004)가 성공했습니다. 빌드는 1분, 배포는 13초 걸렸고 14:31 KST에 끝났습니다. 로그에서 시험 133개(kinematics 82개, display 51개), 출처 검사(호스트 27개), 물결표 검사(파일 7개)가 통과한 것을 확인했습니다.
  - 온라인 확인: 배포된 두 사이트에서 로컬 빌드와 같은 Playwright 검사 72개 항목(페이지 56개, 그림 8개, 실습 단계 8개)이 통과했습니다. 페이지 검사는 일곱 페이지를 390 px와 1280 px, 밝은 테마와 다크 테마에서 열고 확인 문제의 답을 모두 펼칩니다. 그림 검사는 수업 4의 그림 7장이 base path 아래에서 열리는지 봅니다. 실습 단계 검사는 7단계에 적은 숫자 23개를 화면의 값과 맞춰 봅니다. 콘솔 오류는 이미 알려진 React #418뿐입니다.
  - 미리 보기 페이지(https://claude.ai/artifact/UN61Px3beo6eZiMtMcXECU): 두 사이트의 수업 링크를 넣고 "남은 일"에서 합치기 항목을 지우려 했습니다. 고치는 도구가 승인을 요구해서 고치지 못했습니다. 그 페이지의 머리말과 "남은 일" 첫 항목은 합치기 전의 내용입니다.
  - 이 기록은 합친 뒤에 쓴 것이라 작업 브랜치에만 있고, 다음 PR에서 main에 들어갑니다.
- 26번: 2026-12-06 11:44부터 14:20 KST까지 Claude Code 클라우드 세션에서 했습니다. 브랜치 `claude/keen-davinci-l8if32`에 push했습니다. PR과 merge는 27번에서 합니다.
  - 수업 4: `content/lessons/yolo-robot-arm.mdx`(YOLO 객체 검출과 로봇 팔의 역기구학)를 만들었습니다. MuJoCo로 그린 탁자 Scene의 카메라 image에 Ultralytics YOLO26s(COCO로 학습, `ultralytics` 8.4.228, CPU)를 적용합니다. box 중심의 pixel은 수업 3의 camera model로 탁자 위의 점으로 되돌립니다(back-projection). 물체의 높이를 알려 주어 ray 위의 점 하나를 고릅니다. 그 점에 RRRP 팔의 손끝을 보내는 관절 값은 그림 6.1의 2R 풀이를 쓴 analytic solution과 6.2절의 Newton-Raphson(`IKinSpace`)으로 구합니다. IoU, confidence threshold, NMS, COCO, 첫 YOLO 논문의 생각도 설명합니다. `intro.md`의 수업 목록과 수업 3의 끝(다음 수업)에 링크를 넣었습니다.
  - 위젯: `DetectAndReach`는 conf threshold, 물체 높이 h, elbow, 말단장치 방향 φ를 바꾸며 box, ray, 탁자 위의 점, 팔을 보여 줍니다. `YoloArmScenes`는 고른 물체에 닿은 팔을 MuJoCo가 그린 그림으로 보여 줍니다. 그림은 WebP 7장(약 130 KB)입니다.
  - 계산과 시험: `packages/kinematics`에 `inverse-kinematics.ts`(2R, RRRP의 역기구학과 정기구학), `detection.ts`(box 중심, 넓이, IoU)를 넣고 `camera.ts`에 ray와 평면의 교점을 더했습니다. Octave로 만든 기준값 `fixtures/yolo_arm.json`(`make_yolo_arm_fixtures.m`)과 비교하는 시험을 더해 kinematics 시험이 82개가 됐습니다. 명암비 시험에 위젯의 색을 더해 display 시험은 51개입니다. `apps/yolo-arm`의 pytest 8개(카메라, back-projection, 역기구학)도 통과합니다.
  - Python 예제: `apps/yolo-arm`(uv 프로젝트, Python 3.13, `mujoco` 4.1.0)입니다. 실행 방법은 README.md 3.1절에 있습니다. 가중치 `yolo26s.pt`(AGPL-3.0, 20,422,725바이트)는 처음 실행할 때 받고 SHA-256을 확인합니다. 가중치는 저장소에 올리지 않습니다. 예제는 `YOLO_OFFLINE=1`로 Ultralytics의 온라인 확인과 사용 통계를 끕니다. Ultralytics의 전역 설정은 바꾸지 않았습니다.
  - 결과: confidence threshold를 0.05로 내려도 box는 여섯 개이고, 여섯 물체(apple, sports ball, banana, cup, orange, bottle)의 class가 모두 맞습니다. 탁자 위의 점의 오차는 2.2\~53.0 mm입니다. banana는 box 중심이 바나나 위에 있지 않아 오차가 가장 큽니다. bottle은 팔이 닿지 않습니다. MuJoCo가 계산한 손끝의 위치와 구한 점은 $10^{-9}$ m 안에서 같습니다.
  - 확인: 두 사이트를 Pages 구성(`STATIC_EXPORT=1`, base path `/ai-robotics-study`)으로 빌드하고, 모든 수업 페이지를 390 px와 1280 px, 밝은 테마와 다크 테마에서 열었습니다. 확인 문제의 답을 모두 펼친 상태에서도 페이지가 옆으로 밀리지 않습니다. 이 확인에서 화면보다 넓은 인라인 수식을 찾아, 수업 4의 다섯 곳과 수업 3의 확인 문제 1 답을 나누거나 표로 바꿨습니다. 그림 7장이 두 사이트의 base path 아래에서 열리고, 실습의 7단계에 적은 숫자 23개가 화면의 값과 같습니다. 7단계가 가리키는 확인 문제 번호를 4에서 5로 고쳤습니다. 확인 문제 4, 5의 답은 반올림한 중간값으로 다시 곱하면 마지막 자리가 1 달라져서, 중간값을 한 자리 더 적었습니다. 이 손계산도 시험에 넣었습니다.
  - 위젯 보완: bottle을 고를 때 나오는 문장의 $|w|$를 수업과 같이 소수 넷째 자리(0.7175)로 보여 줍니다. 위젯 폭이 820 px 이상이면 그림과 숫자 표를 두 열로 놓는데, 1180 px보다 좁으면 숫자 표가 패널 밖으로 나가서 그 폭까지는 한 열로 둡니다. 수업 페이지의 위젯은 이보다 좁아서 화면에는 나타나지 않던 문제입니다.
  - 미리 보기: 수업이 사이트에 올라가기 전에 실습을 써 볼 수 있게 위젯 두 개와 결과 표를 담은 페이지를 올렸습니다: https://claude.ai/artifact/UN61Px3beo6eZiMtMcXECU (지금은 학습자만 열 수 있습니다).
  - Octave와 Scilab: `content/lessons/code/yolo_arm.m`, `yolo_arm.sce`입니다. 이 컨테이너에 apt로 설치된 Octave 8.4.0과 Scilab 2024.0.0으로 실행한 출력을 수업에 실었습니다(다음 단계 24).
  - 출처: 명단에 Ultralytics(www.ultralytics.com, docs.ultralytics.com), arXiv(YOLO, COCO, YOLO26 논문), 일리노이 대학교 CS 444(slazebni.cs.illinois.edu), Modern Robotics 강의 사이트의 대본(modernrobotics.northwestern.edu), 도구 문서(mujoco.org, docs.astral.sh)를 더했습니다. 영문 위키백과 세 편(Object detection, You Only Look Once, Inverse kinematics)과 MIT의 Foundations of Computer Vision 50장, 24장도 넣었습니다. 자료마다 틀린 곳을 적었습니다. 수업이 인용한 호스트 27곳이 모두 명단에 있습니다.
  - AGENTS.md: 학습자가 이름을 든 사이트에 Ultralytics를 넣었습니다. 가중치를 올리지 않는다는 것과 `YOLO_OFFLINE=1`도 적었습니다.
  - `scripts/cloud-allowed-domains.txt`: ultralytics.com, `*.ultralytics.com`, mujoco.org, download.pytorch.org(CPU용 PyTorch), github.com과 release-assets.githubusercontent.com(가중치)을 넣었습니다. AGENTS.md의 Cloud 절은 이 파일을 연구용 호스트 목록이라고 설명합니다. 예제를 내려받는 호스트도 들어 있다는 설명은 학습자가 승인하면 넣습니다.
  - `.prettierignore`: `pnpm format`이 `apps/yolo-arm/.venv`의 설치 파일까지 고쳐 써서 `.venv/`와 `.pytest_cache/`를 뺐습니다. 고쳐 쓴 패키지는 uv 캐시에서 다시 설치했습니다. 위젯이 읽는 `packages/widgets/src/yolo-arm/*.json`은 Python이 쓴 모양 그대로 둡니다.
  - 막힌 곳: release 정보를 GitHub API(api.github.com)로 받으려는 요청은 프록시가 HTTP 403으로 막았습니다. 우회하지 않고 github.com의 내려받기 주소에 HEAD 요청을 보내 크기와 날짜를 확인했습니다. hades 위키의 정오표 판 번호 주소(`oldid=`)는 curl에 HTTP 403을 주어서 번호만 적었습니다. slazebni.cs.illinois.edu는 가끔 접속자를 확인하는 화면을 주었고, 우회하지 않고 나중에 다시 요청했습니다.
  - 계획: MuJoCo로 탁자, 로봇 팔, 물체, 고정 카메라가 있는 Scene을 그리고, 카메라 image에 COCO로 학습한 YOLO를 적용합니다. 검출 상자의 pixel을 수업 3의 camera model로 탁자 위의 점으로 되돌리고, 역기구학(inverse kinematics, Modern Robotics 6장)으로 관절 각을 구해 팔을 물체 위로 보냅니다. Python 예제는 uv 프로젝트로 두고, 위젯, Octave와 Scilab 예제, 기준값 시험은 수업 규칙대로 만듭니다. PR은 학습자가 요청할 때 만듭니다(27번).

- 25번: 2026-12-05 17:31부터 21:15 KST까지 Claude Code 클라우드 세션에서 했습니다. 중간에 작업 프로세스가 다시 시작되어 결과 페이지는 21:14 KST에 올렸습니다. 로봇 비전 수업(수업 3)을 만들고, 두 사이트에 다크 테마와 밝기 조절을 넣었습니다.
  - 계획: 다크 테마와 밝기 조절은 두 사이트(Next.js, Docusaurus)와 위젯의 색에 넣습니다. 로봇 비전 수업은 다음 단계 15의 차례를 따릅니다. 카메라 기하는 핵심 교재에 없으므로 Modern Robotics 예제 3.19에서 시작하고, 명단의 .edu 강의와 영문 위키백과로 보강합니다. 위젯의 수치는 Octave로 만든 기준값과 비교해 시험합니다.
  - 수업 3: `content/lessons/robot-vision.mdx`입니다. Modern Robotics 예제 3.19(95\~97쪽)의 카메라 좌표계에서 시작해 pinhole camera model, intrinsic matrix $K$와 camera matrix $P$, 자세 추정(pose estimation)과 Perspective-n-Point, 두 카메라의 essential matrix $E = [p]R$와 fundamental matrix $F$, 스테레오의 disparity와 깊이를 다룹니다. 위젯 두 개(PinholeCamera, EpipolarGeometry)와 번호를 붙인 실습 단계, 확인 문제 6개가 있습니다. 수업 1, 수업 2, 소개 페이지, README의 수업 목록에서 수업 3으로 이어집니다.
  - 계산과 시험: `packages/kinematics`에 카메라 계산(`camera.ts`)과 RpToTrans, TransToRp, TransInv를 옮겼습니다. 기준값 `fixtures/camera.json`은 Modern Robotics MATLAB 라이브러리를 Octave에서 실행해 만들었습니다. 예제 3.19의 $T_{ce}$는 정오표대로 $160/\sqrt{2}$가 나옵니다. 위젯과 본문이 보여 주는 값은 모두 vitest로 비교하고, kinematics 시험은 28개에서 47개가 되었습니다.
  - 예제 코드: `content/lessons/code/robot_vision.m`과 `robot_vision.sce`입니다. 클라우드 세션에서 apt의 Octave 8.4.0과 Scilab 2024.0.0으로 실행한 출력을 수업에 실었습니다. 학습자 PC에서 다시 실행하는 일은 다음 단계 21에 있습니다.
  - 자료: 영문 위키백과 문서 10편을 oldid로 인용했고, 그중 6편은 이번에 새로 끝까지 읽었습니다. .edu 자료 네 곳을 비교해 MIT의 Foundations of Computer Vision(visionbook.mit.edu, 2024)을 주 자료로 골랐습니다. 이 교재의 $F$ 식($K^{-\mathsf T}EK^{\mathsf T}$)이 틀려서, $F$는 CMU 16-385(2020년 봄) 12강 슬라이드 85쪽으로 확인했습니다. Stanford CS231A(2025년 봄)와 MIT 6.801/6.866(2020년 가을)은 대조만 했습니다. Jinyong Jeong 블로그의 카메라 모델 글 두 편은 축의 방향과 렌즈 왜곡 모델에 썼습니다. 각 자료에서 찾은 틀린 곳은 참고 자료 명단에 적었고, 수업이 인용하는 호스트는 20개가 되었습니다.
  - 영상: YouTube의 영상 페이지가 CAPTCHA로 막혀서, 영상 길이(6분 22초)는 위키의 영상 목록 값을 적었습니다(다음 단계 22).
  - 다크 테마와 밝기: 서브에이전트가 별도 worktree에서 만들었고, 검토한 뒤 합쳤습니다. 새 패키지 `packages/display`가 저장 키, 밝기 범위, `<head>`의 인라인 스크립트, 탭 사이의 동기화를 맡습니다. Next.js 판은 머리글 오른쪽의 **화면 설정** 버튼(shadcn/ui의 popover, toggle-group, slider)에서 바꿉니다. Docusaurus 판은 테마 버튼과 **밝기** 버튼에서 바꿉니다. 사용법은 README 1.3절에 적었습니다.
  - 밝기의 범위와 식: 라이트 테마는 70%에서 100%까지, 다크 테마는 60%에서 140%까지이고 기본값은 100%입니다. 밝기를 $b$라 하면 라이트 테마는 바탕의 OKLCH 명도(lightness)에 $0.6 + 0.4b$를 곱하고 글자의 명도에 $0.32b - 0.32$를 더합니다. 다크 테마는 바탕의 명도에 $b$를 곱하고 글자의 명도에 $0.15b - 0.15$를 더합니다. 필터(filter)나 덮개는 쓰지 않고 색 변수만 바꿉니다. 100%에서는 예전 색과 같습니다.
  - 저장: 설정은 localStorage의 `ai-robotics-study:theme`, `ai-robotics-study:brightness:light`, `ai-robotics-study:brightness:dark`에 남습니다. 두 사이트는 같은 주소(kwangseok-won.github.io)를 쓰므로 설정을 함께 씁니다. 페이지를 처음 그리기 전에 적용하므로 화면이 깜박이지 않습니다. next-themes의 예전 키 `theme`은 옮기지 않았습니다. 그래서 Next.js 판에서 예전에 고른 테마는 한 번 시스템 테마로 돌아갑니다.
  - 명암비(contrast ratio): `packages/display/test/contrast.test.ts`가 두 사이트의 색을 밝기 1% 간격으로 모두 계산합니다. 글자는 4.5:1, 위젯의 선과 점은 3:1 이상이어야 통과합니다. 합칠 때 수업 3 위젯의 점과 카메라 1의 선이 위에서 본 바닥의 옅은 채움 위에서 2.22:1까지 내려가는 것을 찾았습니다. 시험이 반투명 채움 위의 색도 보게 고쳤습니다. 라이트 테마의 카메라 1과 점은 Tailwind 700 색(#1d4ed8, #b91c1c)으로, 바닥과 정육면체의 채움은 8%와 6%로 바꿨습니다. 가장 낮은 값은 글자 4.58:1과 선, 점 3.10:1(둘 다 Docusaurus 라이트 70%)입니다.
  - 확인: `pnpm format:check`, `python3 tools/sources/check_sources.py`(호스트 20개), `python3 tools/lessons/check_tildes.py`(README.md, HANDOFF.md 포함), `pnpm test`(kinematics 47개, display 51개), `pnpm lint`, `pnpm typecheck`가 통과했습니다. Pages와 같은 배치로 두 사이트를 빌드했습니다(26.6초). Playwright로 여섯 페이지를 두 사이트, 두 폭(390 px, 1280 px), 두 테마에서 열어 48번 확인했습니다. 상태 200, 가로 스크롤 없음, 수식 오류 0, 취소선 없음, 위젯 수, 기대한 문장, 테마 적용을 봤습니다. 밝기의 양 끝(라이트 70%와 100%, 다크 60%와 140%)도 두 사이트에서 첫 화면부터 적용되었습니다. 수업 3의 실습 단계를 두 사이트에서 따라 한 값은 서로 같습니다. 콘솔 오류는 이미 알려진 React #418뿐입니다.
  - 남은 점: 코드 블록(Next.js의 Shiki, Docusaurus의 Prism)의 배경은 밝기를 따르지 않습니다(다음 단계 23). Docusaurus 판을 휴대폰에서 볼 때 밝기 슬라이더는 메뉴의 메인 메뉴 쪽에 있어서, 수업 페이지에서는 한 번 더 눌러야 합니다. 360 px와 375 px 폭에서는 Next.js 판의 제목이 두 줄이 됩니다.
  - PR: https://github.com/Kwangseok-Won/ai-robotics-study/pull/4. 25번의 수업, 자료, 테마를 한 PR에 담았습니다.
  - 합치기: 19:01 KST에 1번부터 3번 PR처럼 squash로 합쳤습니다. main은 f85a536입니다. 작업 브랜치는 합친 main에서 다시 시작했습니다.
  - Pages: 합친 커밋의 Pages workflow(https://github.com/Kwangseok-Won/ai-robotics-study/actions/runs/47507176314)가 성공했습니다. 빌드는 1분, 배포는 11초 걸렸고 19:02 KST에 끝났습니다.
  - 온라인 확인: 배포된 두 사이트에서 로컬 빌드와 같은 Playwright 검사 56개 항목(페이지 48개, 밝기 8개)이 통과했습니다. 수업 3의 실습 단계를 따라 한 값도 로컬 빌드와 같습니다. 콘솔 오류는 이미 알려진 React #418뿐입니다.
  - 결과 페이지(학습자 계정에서만 열림): https://claude.ai/artifact/XaqdwJFkcd2PviN8a5hCJP. 두 자료의 카메라 축, 두 $F$ 식의 epipolar line, 밝기에 따른 색과 명암비를 직접 움직여 봅니다.
  - 이 기록은 합친 뒤에 쓴 것이라 작업 브랜치에만 있고, 다음 PR에서 main에 들어갑니다.

- 24번: 2026-12-05 16:34부터 17:08 KST까지 Claude Code 클라우드 세션에서 했습니다. 사용 통계를 끄는 설정을 넣고, 20번부터 24번까지를 PR #3으로 main에 합친 뒤 Pages 배포를 확인했습니다.
  - 읽기: Next.js의 사용 통계 문서(https://nextjs.org/telemetry)를 끝까지 읽었습니다. 끄는 방법은 `next telemetry disable` 명령과 환경 변수 `NEXT_TELEMETRY_DISABLED=1`입니다. 상태는 `next telemetry status`로 봅니다. Turborepo 문서(23번에서 읽음)는 `turbo telemetry disable`, `TURBO_TELEMETRY_DISABLED=1`, `DO_NOT_TRACK=1`을 듭니다.
  - 저장 위치: 끄기 명령은 사용자 설정 폴더에 씁니다. 이 클라우드 컨테이너에서는 `~/.config/turborepo/telemetry.json`과 `~/.config/nextjs-nodejs/config.json`이었습니다. 설치된 Next.js 16.4.6의 소스(`telemetry/storage.js`, `cli/next-telemetry.js`)를 보면, CI나 Docker 안에서는 명령을 실행한 폴더 아래 `cache/`에 씁니다. `next build`는 `.next/cache`를 읽으므로 이 설정을 보지 못합니다. `CI=1`로 실행해 `apps/web/cache/config.json`이 생기는 것을 확인하고 지웠습니다. 그래서 GitHub Actions와 컨테이너에서는 환경 변수로 끕니다.
  - turbo의 strict 모드: turbo는 `turbo.json`에 없는 변수를 작업에서 숨깁니다. 다만 turbo 2.11.13 소스(`crates/turborepo-env/src/lib.rs`)의 기본 통과 목록에 `NEXT_*`와 `TURBO_*`가 있습니다. 시험 작업으로 재 보니 `NEXT_TELEMETRY_DISABLED`와 `TURBO_TELEMETRY_DISABLED`는 작업까지 전달되었고 `DO_NOT_TRACK`은 전달되지 않았습니다. 두 변수를 넣어도 작업 28개의 해시는 그대로였습니다. 그래서 `turbo.json`은 고치지 않았습니다.
  - 바꾼 것: Pages workflow 전체에 두 변수를 넣었습니다. `.claude/settings.json`의 `env`에도 넣었습니다. 이 저장소에서 여는 Claude Code 세션(PC와 클라우드)에 적용됩니다. 이 세션의 작업 프로세스가 다시 시작된 뒤 Bash에서 두 변수가 보였습니다. `scripts/install-deps.sh`는 `pnpm install` 뒤에 `turbo telemetry disable`을 실행합니다. 빈 설정 폴더로 돌려 보니 turbo 설정이 꺼짐으로 저장되었습니다. 이 컨테이너에서도 두 끄기 명령을 실행했고, 두 status가 `Status: Disabled`입니다.
  - 기록: AGENTS.md의 Turborepo 항목, README.md 2절, 다음 단계 18과 19를 고쳤습니다.
  - PR: https://github.com/Kwangseok-Won/ai-robotics-study/pull/3. 20번부터 24번까지의 커밋 14개를 담았습니다.
  - 합치기: 17:01 KST에 1번, 2번 PR처럼 squash로 합쳤습니다. main은 4934b78입니다. 합치기 전 브랜치(1201cbc)와 main의 파일 내용이 같은 것을 확인하고, 브랜치 `claude/keen-davinci-l8if32`를 main에서 다시 시작했습니다. 이 기록은 다음 PR로 main에 들어갑니다.
  - Pages: 합친 커밋의 Pages workflow(https://github.com/Kwangseok-Won/ai-robotics-study/actions/runs/47496920592)가 17:01부터 17:02 KST까지 돌아 성공했습니다. 로그에서 turbo 2.11.13 바이너리 설치, 테스트 28개 통과, 출처 검사(호스트 18개), 물결표 검사를 확인했습니다. 12월 4일 배포 로그에는 `turbo test`와 `next build` 뒤에 Turborepo와 Next.js의 사용 통계 안내문("Attention: ... now collects completely anonymous telemetry regarding usage.")이 찍혀 있었습니다. 이번 로그에는 둘 다 없습니다.
  - 온라인 확인: 배포된 두 사이트에서 수업 목록, 수업 1, 수업 2, 참고 자료 명단, 용어집을 390px와 1280px 폭으로 열었습니다. 두 폭에서 10쪽 모두 200으로 열렸고, 가로 넘침, 수식 오류, 취소선이 없었습니다. 수업 1의 Pose, Feature, Outline 문서 항목, 수업 2의 Fundamental matrix와 Essential matrix 문서 항목, 명단의 컴퓨터 비전 표와 참고만 하는 자료 절, 22번의 PDF 쪽 대응이 보였습니다. Docusaurus의 하이드레이션 오류 #418은 17번에 적은 기존 문제입니다.
  - 결과 페이지(23번과 같은 주소, 학습자 계정에서만 열림): https://claude.ai/artifact/EgjQAUfpF7uQTvxiv7wZDk. 17:07 KST에 판 1796458078-a440으로 다시 게시했습니다. "사용 통계 끄기" 절에서 실행 환경(GitHub Actions, Claude Code 클라우드, Claude Code(PC), Codex Cloud, PC 터미널)을 고르면 turbo와 Next.js의 통계를 무엇이 끄는지와 확인 결과가 나옵니다. "배포 로그 비교" 절은 12월 4일과 12월 5일 Pages 로그의 같은 부분을 바꿔 보여 주고, "배포" 절은 PR #3, workflow 실행, 배포된 컴퓨터 비전 쪽으로 연결합니다. 통계가 기본으로 켜져 있다고 적었던 문장과 PC 확인 단계도 고쳤습니다. 390px, 720px, 1280px 폭에서 스크립트 오류와 가로 넘침이 없었습니다.
  - 학습자 PC와 Codex Cloud: 이 세션에서 쓸 수 있는 PC 폴더가 없어서 PC에서는 끄지 못했습니다(다음 단계 18). Codex Cloud에는 변수를 넣어야 합니다(다음 단계 19).

- 23번: 2026-12-05 15:00부터 16:25 KST까지 Claude Code 클라우드 세션에서 했습니다. 브랜치 `claude/keen-davinci-l8if32`에 push했고, 24번에서 PR #3으로 main에 합쳤습니다.
  - 읽기: turborepo.dev의 문서 색인(llms.txt)과 다음 문서를 끝까지 읽었습니다. 설치(Installation), 판 올리기(Upgrading), 지원 범위(Support policy), turbo.json 설정 전체(Configuring turbo.json), 익명 사용 통계(Telemetry), AI 도구와 쓰기(Using AI with Turborepo), codemod, `turbo docs`입니다. 2.11.11과 2.11.13 사이의 커밋 42개도 읽었습니다. 호환을 깨는 변경은 없었습니다.
  - 원래 상태: turbo 2.11.11은 이미 설치되어 있었습니다. shadcn/ui 모노레포 템플릿이 넣은 것입니다. 루트의 `pnpm build`, `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm dev`가 turbo를 부릅니다. Pages workflow의 마지막 로그(12월 4일)에서도 `turbo test`와 `turbo build`가 경고 없이 돌았습니다.
  - 지원 범위: 문서는 pnpm 8 이상, Linux, macOS, Windows x64를 지원한다고 씁니다. Windows용 바이너리는 C 런타임 라이브러리(Visual C++ 재배포 패키지)가 필요합니다. turbo의 핵심 기능은 Node.js 판과 관계가 없습니다. 이 저장소의 lockfile은 9.0 형식입니다.
  - 바꾼 것: turbo, eslint-plugin-turbo, @turbo/gen을 2.11.13으로 올렸습니다. lockfile에서는 이 세 패키지와 플랫폼별 turbo 바이너리의 판만 바뀌었습니다. 공식 codemod를 dry-run으로 돌려 보니 바꿀 곳은 `turbo.json`의 `$schema` 한 줄이었습니다. 그 줄을 `https://v2-11-13.turborepo.dev/schema.json`으로 고쳤습니다. 이 주소의 스키마는 설치된 패키지의 스키마와 같습니다. 작업마다 `description`을 넣었고, 설명만 바꿔서는 캐시 키가 바뀌지 않는 것을 확인했습니다.
  - 확인: 작업 그래프(작업 28개, 명령, 의존 관계, 입력, 환경 변수)가 2.11.11과 같습니다. `pnpm test`(테스트 28개), `pnpm lint`, `pnpm typecheck`가 통과했습니다. Pages와 같은 환경 변수로 `pnpm build`를 돌리면 22.9초가 걸렸습니다. 결과 폴더를 지우고 다시 돌리면 캐시에서 0.5초 만에 되살아났고(FULL TURBO), 되살린 파일 89개는 처음 빌드와 바이트 단위로 같았습니다. 이 결과를 Pages와 같은 배치로 띄워 두 사이트의 10쪽을 390px와 1280px 폭에서 열었습니다. 수식 오류, 가로 넘침, 깨진 링크가 없었습니다.
  - 캐시: 파일 12곳과 환경 변수 3가지를 하나씩 바꿔 보고 해시가 바뀌는 작업을 쟀습니다. 수업 MDX나 명단을 고치면 두 사이트의 build만 다시 돕니다. 위젯을 고치면 두 사이트의 build, lint, typecheck가 다시 돌고, kinematics를 고치면 test도 다시 돕니다. README.md, HANDOFF.md, `tools/`를 고치면 다시 도는 작업이 없습니다. Pages 변수(BASE_PATH 등)가 다르면 build 캐시가 따로 생깁니다. `turbo.json`에 없는 환경 변수는 해시에 들지 않고, strict 모드라서 작업 안에서도 보이지 않습니다. loose 모드로 돌리면 보입니다.
  - 켜지 않은 것: `agentGuidance`는 끈 채로 두었습니다. 켜면 에이전트가 turbo를 실행할 때마다 turbo가 AGENTS.md에 자기 블록을 쓰고 고칩니다. 원격 캐시(Remote Cache)는 Vercel 계정 연결이 필요해서 쓰지 않습니다. 익명 사용 통계는 기본값(켜짐)으로 두었습니다. 이 세션의 검사에서만 `TURBO_TELEMETRY_DISABLED=1`로 껐습니다.
  - 기록: AGENTS.md의 Stack 절에 Turborepo 항목을 넣었습니다. 판 맞추기, 판별 문서의 위치, 캐시와 환경 변수 규칙, agentGuidance와 통계를 적었습니다. README.md 2절에는 캐시, `pnpm install`, 통계 끄는 법을 적었습니다.
  - 결과 페이지(학습자 계정에서만 열림): https://claude.ai/artifact/EgjQAUfpF7uQTvxiv7wZDk. 16:25 KST에 판 1796455523-bdee로 게시했습니다. 위의 확인과 캐시 실험에서 잰 값만 씁니다. 고를 수 있는 경우는 16가지입니다(아무것도 바꾸지 않음, 파일 12곳, 환경 변수 3가지). 하나를 고르면 작업 28개의 그래프에서 해시가 바뀌는 작업이 산호색으로 바뀌고, 다시 도는 작업과 캐시에서 되살리는 작업의 수가 나옵니다. 작업을 누르면 명령, 먼저 끝날 작업, 뒤에 오는 작업, 해시에 드는 파일 수와 변수가 나옵니다. 2.11.11과 2.11.13의 비교 표, strict 모드와 loose 모드에서 시험 작업이 찍은 실제 출력, 켜지 않은 것, PC에서 해 볼 다섯 단계도 있습니다. 390px, 720px, 1280px 폭에서 스크립트 오류, 가로 넘침, 그래프 글자 겹침이 없었고, 8가지 경우의 결과 문장이 잰 값과 맞았습니다.
  - 따로 찾은 문제: `pnpm lint`는 apps/web와 packages/ui에서 설정 파일 2개씩만 검사합니다. 공용 ESLint 설정(`packages/eslint-config/base.js`)에 `.ts`, `.tsx`를 가리키는 `files` 항목이 없어서 TypeScript 파일을 검사하지 않습니다. turbo 판과 관계없는 기존 문제입니다(다음 단계 20).
  - 학습자 PC: 이 세션에서 쓸 수 있는 PC 폴더가 없어서 Windows에서는 확인하지 못했습니다(다음 단계 18).

- 22번: 2026-12-05 11:35부터 13:30 KST까지 Claude Code 클라우드 세션에서 했습니다. 브랜치 `claude/keen-davinci-l8if32`에 push했고, 24번에서 PR #3으로 main에 합쳤습니다.
  - 읽기: 저장소의 README와 파일 목록을 끝까지 읽었습니다. 읽은 판은 커밋 c505d56(2026-02-04)입니다. 클라우드 세션의 git proxy로 받았고, PDF는 이 저장소 밖의 폴더에 두었습니다. 책 전체 PDF 네 개(각 800쪽, 북마크 194개, 0개, 29개, 0개)와 장별 PDF 28개가 있습니다. 라이선스 파일은 없습니다.
  - 수업은 웹판을 인용하고, PDF 쪽은 웹판 쪽 옆에 덧붙입니다.
  - 쪽 번호: 800쪽을 모두 확인했습니다. 뷰어 쪽은 인쇄된 쪽에 15를 더한 값이고, 본문 1\~785쪽이 빠짐없이 이어집니다. PDF는 2017년 4월 7일에 Chrome 57로 인쇄한 웹판이라서, 지금 웹판과는 1장 10쪽 뒤로 쪽 번호가 다릅니다. 출간본(종이책, Kindle)의 쪽 번호는 저자의 정오표로 확인했고, 두 판과 또 다릅니다. 명단에 웹판과 PDF의 쪽 대응표(20줄)를 넣었습니다. 지금 웹판의 목차(front_matter.pdf)와 PDF의 목차를 맞춰 부, 장, 절, Bibliography, Index 189개 항목의 첫 쪽을 두 판에서 찾았습니다. PDF 목차의 쪽은 북마크와 모두 같고 Index 하나만 다릅니다. 목차는 777쪽으로 적지만 Index는 778쪽에서 시작하고, 북마크도 778쪽을 가리킵니다. 이 오류도 명단의 "본문에서 틀린 곳"에 적었습니다.
  - 내용: 1장과 9장을 문장 단위로 대조했습니다. 1장은 표현을 다듬은 차이뿐입니다. 9장에서는 지금 웹판이 고친 곳 세 군데를 찾았습니다. 9.4절이 가리키는 절(5.2절에서 5.6절로), 9.11절의 회사 이름(NEC에서 NCR로), 9.9절의 "following by"(followed by로)입니다. 웹판에는 식 (9.10) 아래 "where percent is the modulo operation"이라는 교정 실수가 있어서 명단의 틀린 곳에 적었습니다.
  - 저장소의 틀린 곳: README의 "download bookmarked book" 배지가 북마크 없는 파일을 가리킵니다. `Pdf2EpubConverter.java`는 빈 클래스입니다.
  - 반영: AGENTS.md의 Course material에 이 저장소를 Deep Learning 교재의 하위 항목으로 넣었습니다. 명단의 찾는 순서, 교재 표, Deep Learning 교재 절을 고쳤습니다. 수업 1의 출처에 그림 1.2의 PDF 쪽(인쇄 6쪽, 뷰어 21쪽)을 넣었습니다. 명단에서 9.1절을 수업 1에 넣었다고 잘못 적은 문장도 고쳤습니다. 9.1절은 명단의 Feature 문서 메모만 인용합니다.
  - 결과 페이지(17번과 같은 주소, 학습자 계정에서만 열림): https://claude.ai/artifact/XyVAjJBqcg4Hc7bXFJyfRm. 13:23 KST에 판 1796444628-41a7로 다시 게시했습니다. "Deep Learning 교재의 웹판과 2017년 PDF" 절을 더했습니다. 웹판 쪽, PDF 인쇄 쪽, PDF 뷰어 쪽 가운데 하나를 넣으면 그 쪽이 든 절과 다른 판에서 찾을 쪽을 보여 줍니다. 1장, 9장, 12장은 두 판의 글을 맞춘 쪽 단위 대응을 보여 주고, 다른 장은 절의 첫 쪽과 찾을 범위를 보여 줍니다. "두 판이 다른 곳" 표에는 9.4절, 9.9절, 9.11절, 식 (9.10), PDF 목차의 Index 다섯 곳이 있고, "절별 첫 쪽" 표에서 189개 항목을 장별로 보거나 검색합니다. 390px와 1280px 폭에서 스크립트 오류와 가로 넘침이 없었고, 쪽 찾기 사례 14개가 맞았습니다.
  - 확인: `pnpm format:check`, `python3 tools/sources/check_sources.py`(호스트 18개), `python3 tools/lessons/check_tildes.py`(HANDOFF.md, README.md 포함), `pnpm test`(테스트 28개), 두 앱의 빌드가 통과했습니다. 두 사이트에서 명단과 수업 1을 390px와 1280px 폭으로 열어 새 문장, 표 20줄, 링크, 가로 넘침 없음, 취소선 0개를 확인했습니다. 목차 대조와 Index 오류 문장을 더한 뒤 같은 검사를 다시 했고 모두 통과했습니다.

- 21번: 2026-12-05 10:50부터 11:21 KST까지 Claude Code 클라우드 세션에서 했습니다. 브랜치 `claude/keen-davinci-l8if32`에 push했고, 24번에서 PR #3으로 main에 합쳤습니다.
  - 읽기: 아홉 페이지를 끝까지 읽었습니다. 위키백과 판은 Outline 1349613121, Pose 1359658706, Feature 1380968617, Fundamental matrix 1388299003입니다. Pose 문서가 옮겨 보여 주는 Camera resectioning 문서(1370686483)와, Fundamental matrix 문서가 가리키는 Essential matrix 문서(1388274755)도 끝까지 읽었습니다. MediaWiki API가 HTTP 429를 한 번 돌려주어 Retry-After만큼 기다려 받았습니다.
  - 참고만 하는 자료: 네 곳은 curl로 받았습니다. www.intel.com은 curl에 HTTP 403(Access Denied)을 돌려주어, 자동화를 숨기지 않은 headless Chromium(Playwright)으로 열었습니다. Azure와 Intel의 접힌 FAQ 답은 페이지의 JSON-LD에서 읽었습니다. 정의와 예를 Deep Learning 교재 1장, 9장, 12장(웹판)과 대조해 틀린 곳을 명단의 "참고만 하는 자료" 절에 적었습니다. 수업의 근거로는 쓰지 않았습니다.
  - 위키백과의 틀린 곳: Fundamental matrix 문서 세 곳(짧은 설명의 오타, 유도가 빠진 절, 한쪽 방향만 보인 증명), Essential matrix 문서 한 곳(관계식과 정의의 관례가 섞임), Outline 문서 두 곳(빈 절, RANSAC의 분류)입니다. Fundamental matrix 문서의 성질은 임의로 만든 카메라 200쌍으로, Essential matrix 문서의 관례 문제는 500번의 비교로 확인했습니다.
  - 수업: 수업 1의 출처 앞에 Pose, Feature, Outline 문서를 넣었습니다. 교재 3.3.1.2절(91쪽), 2.3.2절(27\~28쪽), Deep Learning 교재 그림 1.2(웹판 6쪽)와 이었습니다. 수업 2에는 식 (3.65)(90쪽)와 식 (3.30)의 반대칭 행렬로 essential matrix $E = [p]R$을 얻는 문단과 Essential matrix, Fundamental matrix 문서를 넣었습니다. 명단의 교재 표에서 Deep Learning 교재를 "수업 1"로 바꾸고, 쪽수는 웹판 쪽 번호라고 적었습니다.
  - AGENTS.md: 영문 위키백과 항목에 네 문서를 더하고, 참고만 하는 다섯 페이지의 규칙을 넣었습니다. 정의를 대조하는 데만 쓰고, 수업의 근거로 쓰지 않으며, 틀린 곳은 명단에 적습니다.
  - 물결표 취소선: 390px 화면을 보다가, 한 문단에 물결표(\~)가 두 개 있으면 GFM이 그 사이를 취소선으로 그리는 것을 찾았습니다. 예를 들어 수업 2 머리말의 `79~85쪽, 3.3.3절 104~108쪽`은 `85쪽, 3.3.3절 104`에 줄이 그어졌습니다. 배포된 main에 4곳(수업 2의 머리말과 출처, 명단 2곳), 20번 작업에 3곳, 이번에 쓴 문장에 2곳이 있었습니다. GitHub도 HANDOFF.md를 같은 규칙으로 보여 줍니다. 수업과 명단의 물결표 40개와 HANDOFF.md의 11개를 `\~`로 바꿨습니다. 다시 생기지 않도록 `tools/lessons/check_tildes.py`를 만들어 Pages workflow에 넣고, AGENTS.md에 규칙을 적었습니다.
  - 클라우드 컨테이너: `pnpm test`(turbo)가 "Exec format error"로 실패했습니다. pnpm 도구 캐시(`~/.local/share/pnpm/.tools/pnpm/12.26.0`)의 `pnpm` 파일이 설치 후처리(`install.js`)를 거치지 않은 shebang 없는 자리표시 파일이어서, turbo가 직접 실행하지 못했습니다. 그 `install.js`를 실행해 native binary로 바꾼 뒤 통과했습니다. 저장소 문제는 아니고 이 컨테이너에서만 고쳤습니다.
  - 확인: `pnpm format:check`, `python3 tools/sources/check_sources.py`(호스트 18개), `python3 tools/lessons/check_tildes.py`, `pnpm test`(테스트 28개), 두 앱의 빌드가 통과했습니다. 두 사이트에서 명단과 수업 1, 2를 390px와 1280px 폭으로 열어 새 문장, 물결표, 수식(오류 0), 링크, 가로 넘침 없음, 취소선 0개를 확인했습니다. Docusaurus의 하이드레이션 오류 #418은 17번에 적은 기존 문제입니다.
  - 결과 페이지(17번과 같은 주소, 학습자 계정에서만 열림): https://claude.ai/artifact/XyVAjJBqcg4Hc7bXFJyfRm. 21번 끝에 판 1796438533-3aa9로 다시 게시했습니다. "카메라 두 대와 epipolar 제약" 절에서는 baseline b, 카메라 2의 회전각 β, image 1의 점 (u, v), 깊이 d를 바꾸며 두 image의 점과 epipolar line, 위에서 본 두 ray를 봅니다. 계산은 교재 식 (3.64), (3.65), (3.30)으로 E = [p]R과 F를 만듭니다. "새로 찾은 틀린 곳"에 위키백과 Essential matrix 문서 항목을 더했고, "교재 위치별 보충 자료" 표에 컴퓨터 비전 자료 10개를 더했습니다. 390px와 1280px 폭에서 스크립트 오류와 가로 넘침이 없었습니다.

- 20번: 2026-12-05 01:11부터 02:19 KST까지 Claude Code 클라우드 세션에서 했습니다. 브랜치 `claude/keen-davinci-l8if32`에 push했고, 24번에서 PR #3으로 main에 합쳤습니다.
  - 읽기: 서브에이전트 4개가 자료를 나눠 끝까지 읽었습니다. Fable 사용량 한도(12월 8일 03:00 KST 초기화)에 걸려 Opus로 실행했습니다. 명단과 수업에 옮긴 문장은 저장한 원문과 교재 PDF에서 다시 확인했습니다.
  - 위키백과 Robotics: 2026-12-03 판(oldid 1389412634)입니다. Research 절의 정기구학, 동역학, inverse dynamics 설명이 교재와 다릅니다. 명단에 차이를 적고, 수업 1에는 주의 문장과 함께 넣었습니다. MediaWiki API가 일반 User-Agent에 HTTP 429를 몇 번 돌려주어 Retry-After만큼 기다려 받았습니다.
  - Interactive Linear Algebra: 6장 32절과 부록, 펼쳐지는 예제(knowl)까지 읽었습니다(PDF판 2019-06-03, 455쪽, 데모 156개). 예제 5.3.3과 6.3.31의 틀린 식을 명단에 적었습니다.
  - Erdman: 홈페이지(2015-10-07 갱신)와 학부 교재 세 권(Linear Algebra, Calculus, A ProblemText in Advanced Calculus)을 읽었습니다. Linear Algebra 정리 20.1.2(symmetric 조건이 빠짐)와 Calculus 12.3절 Problem (9)($x_1 > 0$ 조건이 빠짐)를 명단에 적었습니다.
  - MIT 8.286: 강의 노트 디렉터리 11개 가운데 2018년 가을(lecn18)만 공개되어 있었습니다. 나머지 10개는 MIT 로그인(okta.mit.edu)으로 넘어가서 시도하지 않았습니다. OCW의 2013년 가을 판에는 강의 노트가 없습니다. 2018년 노트 10편을 읽었고, 노트 2(6쪽의 $z$ 값)와 노트 5(식 (5.16), (5.17))의 틀린 곳을 명단에 적었습니다. 두 식은 PDF 그림으로 확인했습니다.
  - 교재 오류: 부록 D의 마지막 예(2017년판 598쪽, 개정판 600쪽)는 등식 제약이 있는 최적화 문제의 해를 부호가 틀리게 적었습니다. 두 판의 정오표에 없습니다. 고친 식과 수치 확인 결과를 명단의 교재 절에 적었습니다.
  - 수업: 수업 1에 ILA 3.1\~3.4절과 5.5절, Erdman Linear Algebra 2.3절, 위키백과 Robotics, 8.286 노트 2와 3을 더했습니다. 수업 2에 ILA 3.4절, 4.3절, 5.3\~5.4절, 6.1절, 6.3절, 6.4절과 Erdman Linear Algebra 2.3절, 4장, 15장을 더했습니다. 용어집에 없는 용어(dot product, orthonormal set, composition 등)는 영어로 두었습니다.
  - 위젯: Docusaurus의 수업 1이 390px 폭에서 가로로 19px 넘쳤습니다. 배포된 main에도 있던 문제입니다. 평면 3R 실습의 패널과 관절 각도 입력 칸이 결과 표의 폭만큼 넓어졌기 때문입니다. 수업 2의 위젯과 같은 방법(패널 열 폭 제한, fieldset의 min-width 0, 좁은 폭에서 표 제목 줄바꿈)으로 `packages/widgets/src/planar-3r-arm.module.css`를 고쳤습니다.
  - 확인: `pnpm format:check`, `python3 tools/sources/check_sources.py`(호스트 17개), 테스트 28개, 두 앱의 빌드가 통과했습니다. 두 사이트에서 참고 자료 명단과 수업 1, 2를 390px 폭으로 열어 새 문장, 수식(오류 0), 링크, 가로 넘침 없음을 확인했습니다. Docusaurus의 하이드레이션 오류 #418은 17번에 적은 기존 문제입니다.
  - 결과 페이지(17번과 같은 주소, 학습자 계정에서만 열림): https://claude.ai/artifact/XyVAjJBqcg4Hc7bXFJyfRm. 10:15 KST에 두 절을 더했습니다. "새로 찾은 틀린 곳"에서는 일곱 가지 오류(교재 부록 D, ILA 예제 5.3.3과 6.3.31, Erdman 정리 20.1.2와 12.3절 Problem (9), 8.286 노트 2와 5)를 값을 바꿔 가며 확인합니다. 부록 D는 임의의 $Q$, $A$, $b$, $c$로 교재의 식, 고친 식, 필요조건을 직접 푼 해를 비교합니다. "교재 위치별 보충 자료"는 24곳을 수업 1, 수업 2, 넣을 후보, 넣지 않음으로 거릅니다. 390px와 1280px 폭에서 스크립트 오류와 가로 넘침이 없었습니다.

- 19번: 2026-12-04 21:05부터 21:13 KST까지 Claude Code 클라우드 세션에서 했습니다. 브랜치 `claude/keen-davinci-l8if32`에 push했습니다. 학습자 요청에 따라 PR #2(https://github.com/Kwangseok-Won/ai-robotics-study/pull/2)로 main에 합쳤습니다.
  - 시도한 경로: curl은 403(`cf-mitigated: challenge`)을 받았습니다. 자동화 표시를 그대로 둔 브라우저(Playwright의 Chromium)는 사람 확인 화면(Turnstile)을 받았고, 25초를 기다려도 저절로 풀리지 않았습니다. 위키독스 공식 API(`https://wikidocs.net/api/v1/toc/5942`)도 같은 확인 화면을 받았습니다. archive.org 조회 API로는 2026-03-09에 저장한 사본이 있지만, 사본을 내려주는 web.archive.org는 클라우드 환경에서 세 번 모두 연결이 끊겼습니다.
  - robots.txt: 모든 사용자 에이전트의 수집을 허용하고 Content-Signal은 `search=yes,ai-train=no,use=reference`입니다. AI 학습용 수집기(ClaudeBot, GPTBot 등)는 막고, 사이트가 "AI 검색/답변 봇"으로 묶은 PerplexityBot, ChatGPT-User, Claude-SearchBot 등은 허용합니다.
  - 확인한 것: 웹 검색 결과에서 책 5942의 제목은 "인공지능(AI) & 머신러닝(ML) 사전"입니다. 영어 용어와 한국어 번역을 함께 적은 AI 용어 사전으로 보입니다. 위키독스 안내서에 "위키독스 API"와 "위키독스 MCP" 페이지가 있다는 것도 검색 결과에서 보았습니다. 두 페이지의 내용은 클라우드에서 읽지 못했습니다.
  - 기록: 명단의 책 5942 절과 용어 규칙 사이트 표, 이 파일의 "수동 조회가 필요한 자료"에 적었습니다. 결과 페이지의 사이트 절에 시도한 경로 표를 더했습니다.

- 18번: 2026-12-04 19:20부터 19:57 KST까지 Claude Code 클라우드 세션에서 했습니다. 브랜치 `claude/keen-davinci-l8if32`에 push했습니다. 학습자 요청에 따라 PR #2로 main에 합쳤습니다.
  - 접속: 환경이 모든 호스트 허용(unrestricted)으로 바뀐 것을 확인했습니다. pasus.tistory.com, pythonprogramming.net, jinyongjeong.github.io, ocw.mit.edu, ttlab.hopto.org, www.techrraforming.com이 200으로 열렸습니다. wikidocs.net은 네트워크 제한과 관계없이 클라우드 IP에 Cloudflare 확인 화면(403, `cf-mitigated: challenge`)을 돌려줍니다. 이미 센 책 22010도 같습니다. 원격 제어 목록의 PC 폴더 `opt`는 여전히 클라우드 세션에 제공되지 않아서(not_available) PC로 넘기지 못했습니다. 2026-12-07에 30번에서 다시 확인하고 PC를 점검했습니다(30번 상태).
  - 새 사이트 확인: pasus 글은 Deep Campus 블로그의 "[Discrete-Time] 최적제어 문제"(2020-10-27)입니다. 식 (13), (14)의 설명이 서로 바뀐 곳과 $J_i'$, $J_t'$ 표기가 섞인 곳을 명단에 적었습니다. pythonprogramming.net은 영어 튜토리얼 "Robotics with Python Raspberry Pi and GoPiGo" 7편이고 코드가 Python 2 문법입니다. Jinyong Jeong 블로그에서는 SLAM, Math, Paper Review 태그의 글 24편을 셌습니다. 그중 15편은 University Freiburg의 Robot Mapping 강의를 정리한 글입니다. WikiDocs 책 5942는 웹 검색으로도 제목을 찾지 못했습니다(19번에서 찾았습니다).
  - MIT 18.06: 강의 계획과 영상 목록(35개, 1999년 가을 녹화)을 읽었습니다. MIT Learn 검색에서 18.06 계열의 다른 판은 18.06SC(2011년 가을)와 18.06CI(2004년 봄)입니다. 학습자가 정한 2010년 봄 판을 기본으로 적고, 혼자 공부하도록 만든 18.06SC를 문제 풀이용으로 적었습니다. 교재에서 선형대수를 안다고 보고 지나가는 곳(3.2.1절 69쪽, 3.2.3.1절 80\~81쪽, 5.4절 197쪽, 6.2절 229쪽)과 Deep Learning 교재 2장에 대응하는 강의를 명단에 적었습니다.
  - 교재 판: 두 판의 목차 200항목을 비교했습니다. 쪽 차이는 3장부터 8.7절까지 개정판이 2쪽 작고, 8.8절부터 1\~2쪽 크며, 9장부터 13장까지 2쪽 큽니다. 9장부터는 PDF 쪽 번호도 4쪽 다릅니다. 명단의 판 메모에 넣었습니다.
  - 집계 도구: `crawl.py`에 WikiDocs 책 5942, pasus 글, GoPiGo 튜토리얼, Jinyong Jeong 블로그를 넣고 `--only`로 묶음을 고르게 했습니다. 이 블로그는 `<p>`를 닫지 않아서 `</article>`에서 잘라 읽습니다. `count_terms.py`는 로컬 원문이 없는 자료가 있으면 멈추고, `--carry-over`를 주면 이전 집계의 값을 이어받습니다. 새 쪽이 없을 때 결과가 이전 `terms_counts.json`과 완전히 같은 것을 확인했습니다. 6651의 출처 이름표 키가 크롤러와 달라서 맞췄습니다.
  - 재집계: 새 세 곳에서 글 32편을 받아 이전 여섯 자료의 값에 더했습니다. 바뀐 횟수는 동역학, 성분, 링크, 좌표계, 위치 추정, 자세, 포즈, 방향, 시뮬레이션, 각속도, 선속도와 영어 약어 SLAM입니다. 고른 표기는 바뀌지 않았습니다. "자세"는 "자세히", "자세한" 안에서도 세어집니다. 새 자료의 14회가 모두 이 경우여서 용어집에 적었습니다.
  - AGENTS.md: Jinyong Jeong 블로그를 학습자가 이름으로 추가한 사이트와 용어 규칙 사이트에 넣었습니다. 용어 집계가 아홉 자료에서 나온다고 고치고, 클라우드에서는 `--only`와 `--carry-over`로 세되 새 용어는 PC에서 센다고 적었습니다.
  - `scripts/cloud-allowed-domains.txt`에 jinyongjeong.github.io를 넣었습니다. ocw.mit.edu와 api.learn.mit.edu는 `*.edu`에 들어 있습니다.
  - 확인: `pnpm format:check`, `python3 tools/sources/check_sources.py`(호스트 14개), 테스트 28개, 두 앱의 빌드가 통과했습니다. 두 사이트에서 참고 자료 명단과 용어집을 390px 폭으로 열어 새 문장, 수식(오류 0), 표의 링크, 가로 넘침 없음을 확인했습니다. 명단에 적은 쪽 번호는 두 판의 PDF 본문에서 다시 찾아 맞췄습니다. Docusaurus의 하이드레이션 오류 #418은 17번에 적은 기존 문제입니다.
  - 결과 페이지(17번과 같은 주소, 학습자 계정에서만 열림): https://claude.ai/artifact/XyVAjJBqcg4Hc7bXFJyfRm. 두 판의 쪽 번호표에 보충 후보 7곳을 더했습니다. 10.7절과 13.4절은 판마다 PDF 쪽이 다릅니다. 사이트 접속 상태와 용어 집계의 변화(바뀐 횟수, 블로그의 영어 표기)도 볼 수 있습니다.

- 17번: 2026-12-04 18:40부터 19:10 KST까지 Claude Code 클라우드 세션에서 했습니다. 브랜치 `claude/keen-davinci-l8if32`에 push했습니다. 학습자 요청에 따라 PR #2로 main에 합쳤습니다.
  - 규칙: AGENTS.md의 Sources 절에 "Terminology-rule sites" 소절을 만들었습니다. 아홉 사이트를 적고, 교재가 틀렸거나 빠졌거나 선행지식이 필요한 곳에 그 내용을 함께 쓰게 했습니다. 보충하는 교재의 절, 쪽, 식을 적고, 페이지 주소를 붙이고, 호스트를 명단에 넣습니다. 교재가 틀렸다고 쓰기 전에는 수업이 인용한 판의 정오표(errata)를 봅니다. Korean terminology 절은 이 소절을 가리키게 고쳤습니다. 16번의 미반영 변경과 충돌을 줄이려고 기존 줄은 한 줄만 바꿨습니다.
  - 명단(`content/lessons/sources.md`): 찾는 순서에 4단계를 넣었습니다. "용어 조사에만 쓰는 곳" 절을 "용어 규칙 사이트"로 바꾸고 세 곳을 더했습니다. 보충 자료에 compmath.korea.ac.kr 절을 만들었습니다. 교재 표 아래에 판, 정오표, 틀린 곳, 선행지식 메모를 넣었습니다.
  - compmath.korea.ac.kr: 첫 페이지는 2018년부터 2026년까지의 강의 자료 사이트 맵입니다. 이 학습에 가까운 자료는 딥러닝 개론 및 연습(2023년, 2024년)과 데이터과학(2025년, 2026년)입니다. `*.ac.kr`이 허용되어 있어 클라우드에서 curl로 받았습니다.
  - 교재 판: 수업은 2017년 5월 3일 공개본(`MR.pdf`)을 인용합니다. 위키가 지금 내려받게 하는 판은 2019년 12월 30일 개정판(`MR-v2.pdf`)입니다. 수업이 인용한 식 22개, 예제 3개, 절 4개를 두 판에서 비교했습니다. 절, 식, 예제 번호와 PDF 쪽 번호는 같고, 인쇄된 쪽 번호는 개정판이 2쪽 작습니다.
  - 정오표: 2017년판 정오표(Modern Robotics Errata, First Edition Version 1, 2020-04-14 수정)를 끝까지 읽었습니다. 수업 1, 2가 인용한 식과 예제에 해당하는 항목은 없습니다. 예제 4.1의 표는 관절 3의 $v_3$을 $(0, L_2, 0)$으로 적었고 $(0, -L_2, 0)$이 맞습니다. 명단의 교재 절에 적었습니다.
  - 수업 2 고침: "이 차이는 교재 4.1.2절에서 다시 나옵니다"를 "4.1.3절의 식 (4.16)"으로 고쳤습니다. 2017년판에서 4.1.2절은 Examples이고, 물체 좌표계 형태의 PoE(식 (4.16))는 4.1.3절 Second Formulation: Screw Axes in the End-Effector Frame에 있습니다. 다음 단계의 세 번째 수업 후보도 같이 고쳤습니다.
  - 용어집: 세 곳이 추가되었고 다음 집계 때 확인한다는 문단을 넣었습니다.
  - 접속: 이 세션의 환경은 기본 환경(Default)입니다. 허용 호스트는 `*.anthropic.com`, `*.claude.ai`, `*.edu`, `*.ac.kr`와 패키지 저장소입니다. pythonprogramming.net, wikidocs.net, pasus.tistory.com, www.deeplearningbook.org는 프록시가 403으로 막았습니다. 규칙에 따라 우회하지 않았습니다. `scripts/cloud-allowed-domains.txt`에 용어 규칙 사이트의 호스트 6줄을 추가했습니다. ttlab.hopto.org와 www.techrraforming.com도 같은 이유로 막혀 있습니다.
  - 확인: `pnpm format:check`, `python3 tools/sources/check_sources.py`(호스트 11개), 테스트 28개, 두 앱의 빌드가 통과했습니다. 두 사이트에서 참고 자료 명단, 용어집, 수업 2를 390px 폭으로 열어 고친 문장, 수식(오류 0), 링크, 가로 넘침 없음을 확인했습니다. Docusaurus는 수식이 있는 모든 페이지에서 React 하이드레이션 오류 #418을 콘솔에 냅니다. 이번에 고치지 않은 수업 1에도 있어서 이번 변경과 무관합니다.
  - 결과 페이지(학습자 계정에서만 열림): https://claude.ai/artifact/XyVAjJBqcg4Hc7bXFJyfRm. 예제 4.1의 $v_3$를 L₂ 값을 바꾸며 계산해 보는 그림, 교재 상태별 찾는 순서, 두 판의 쪽 번호표, 사이트 접속 상태가 있습니다.

- 15번: 두 사이트를 GitHub Pages에 올렸습니다. main에 push할 때마다 `.github/workflows/pages.yml`이 테스트, 출처 검사, 정적 빌드, 배포를 합니다.
  - 주소: Next.js 판 https://kwangseok-won.github.io/ai-robotics-study/lessons/, Docusaurus 판 https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/. 사이트 첫 주소는 Next.js 판 수업 목록으로 넘어갑니다.
  - Pages는 17:53 KST 무렵 `gh api`로 켰습니다(build_type workflow). 첫 배포(run 47301584340, 커밋 72bfa09)는 빌드 42초, 배포 11초로 성공했습니다.
  - 앱 변경: `STATIC_EXPORT=1`이면 Next.js가 `output: "export"`, basePath, trailingSlash로 빌드합니다. 정적 내보내기(static export)에서는 `redirect()`가 동작하지 않아서 첫 페이지는 meta refresh와 링크로 넘깁니다. Docusaurus는 `DOCS_BASE_URL`과 `trailingSlash`를 씁니다. 두 판의 머리글에 서로 가는 링크가 있습니다. 환경 변수가 없으면 로컬 `dev`, `build`, `start`는 전과 같습니다.
  - 휴대폰 화면: Next.js 판은 좁은 화면에서 수업 목록과 목차를 접어서(details) 본문 위에 보여 줍니다. 표는 옆으로 스크롤됩니다. 위젯의 패널과 표가 화면 밖으로 넘치던 문제를 고쳤습니다.
  - 확인: 공개 사이트 9개 페이지를 390 x 844 휴대폰 화면으로 열었습니다. 가로 넘침, MathJax 오류, 실패한 리소스가 모두 없었습니다. 두 판 모두 위젯 슬라이더를 움직이면 값이 바뀌었고(θ = 108°, 45°, -60°에서 x = -1.0428, y = 1.7137, φ = 93°), 휴대폰용 수업 목록으로 페이지를 옮길 수 있었습니다.
  - Windows에서 만든 정적 빌드는 Next.js의 세그먼트 프리페치(prefetch) 파일을 폴더 구조로 써서, 로컬 정적 서버에서 `__next.lessons.$d$slug.__PAGE__.txt` 요청이 404가 납니다. 페이지 이동은 됩니다. GitHub Actions(Linux)가 만든 공개 사이트에는 이 404가 없습니다.
  - 커밋은 ed33320(사이트 배포)과 72bfa09(참고 자료 명단)입니다. 14번 상태에 적힌 c4390fe는 이후 고쳐서 ed33320으로 push했습니다.
- 16번: 참고 자료 명단 `content/lessons/sources.md`를 만들었습니다. 두 사이트에 "참고 자료 명단" 페이지로 나옵니다.
  - 내용: 찾는 순서(교재, 영문 위키백과, 명단의 강의 자료 도메인), 도메인별 자료와 학기, 고른 이유, 가져오는 방법, 자료의 틀린 곳, 읽은 위키백과 판(oldid 6개)입니다. 판 번호와 날짜는 MediaWiki API로 다시 확인했습니다.
  - `tools/sources/check_sources.py`는 수업에 실린 링크의 호스트가 명단에 없으면 실패합니다. 지금 11개 호스트가 모두 있습니다. Pages 워크플로도 이 검사를 돌립니다.
  - MIT OCW: MIT Learn API로 검색했습니다. 1학기 역학(8.01 계열)에서 자료가 모두 있는 가장 최근 학기는 8.01SC Classical Mechanics(2016년 가을)입니다. 다른 판은 8.012(2008년 가을), 8.01L(2005년 가을), 8.01X(2002년 가을)입니다.
  - fau.edu: curl로 바로 받아서 Retrieval fallback은 필요 없었습니다.
  - UVM 실험 매뉴얼에서 틀린 곳 두 개를 찾아 명단에 적었습니다. 5쪽에 각도가 한 번 51.3°로 적혀 있습니다(앞뒤 문장은 53.1°). 11쪽은 가속도가 일정한 운동의 속도 그래프를 수평선이라고 했습니다. 같은 매뉴얼 14쪽은 $v_2 = a\Delta t + v_1$을 기울어진 직선으로 유도합니다.
  - 수업 1: 기구학과 동역학의 정의, "링크를 벡터로 보기" 절, Octave `atan2(y, x)`와 Scilab `atan(y, x)`, 문제 5, 더 읽을거리를 넣었습니다. Scilab에는 `atan2`가 없습니다(`exists("atan2")`가 0). 두 프로그램 모두 성분 (-3, 4)의 각도로 126.8699°를 냈습니다. 수업 2: 위키백과 읽을거리 3개와 기호 차이를 넣었습니다. 새 값은 테스트 2개가 확인합니다(모두 28개).
  - 용어집: kinematics(기구학), dynamics(동역학), component(성분), position vector(위치 벡터), kinematic chain(영어 그대로) 항목을 추가했습니다.
  - AGENTS.md: Sources 절에 영문 위키백과, 명단 관리, 최근 학기 우선을 넣었습니다. Stack 절에 Pages 배포를, Learning material 절에 휴대폰 폭과 배포 확인을 넣었습니다. 처음에는 반영 여부를 물었습니다. 학습자가 9번 규칙을 다시 알려 주어 묻지 않고 커밋했습니다.
  - AGENTS.md에 더 넣으려던 두 가지는 쓰지 못했습니다. 14번에서 학습자 결정으로 남겨 둔 Octave 그림 저장 방법(`octave.exe --no-gui`)과 클라우드 기준값 주의(Octave 8.4.0의 `jsonencode`)입니다. 18:50 KST 무렵 Hermes가 보호 파일(AGENTS.md) 쓰기 승인 창을 띄웠고, 응답 없이 시간이 지나 쓰기가 막혔습니다. 다음 단계 4번에 남겼습니다.
- 14번: 클라우드 세션은 세 프로그램을 설치해 실행하고 결과(값, 그림, 영상)를 휴대폰으로 보낼 수 있습니다. 학습자가 허용 카드를 승인한 뒤에는 클라우드 세션이 PC에 점검 세션을 만들어 PC의 세 프로그램도 창 없이 실행했습니다. 프로그램 창(GUI)을 휴대폰에서 직접 조작하는 방법은 MuJoCo 웹 뷰어 하나만 찾았습니다.
  - 클라우드(Ubuntu 24.04): apt로 Octave 8.4.0과 Scilab 2024.0.0을 설치했고, MuJoCo 3.17.0은 PyPI에서 받았습니다. 297 MB를 내려받았고 53초가 걸렸습니다. 수업 예제 출력은 PC와 같습니다.
  - Xcos: scicos API로 만든 모델(단위 계단 입력, 전달함수 1/(s+1))을 `scilab-cli`에서 `scicos_simulate(scs_m, list(), "nw")`로 시뮬레이션했습니다. Java 없이 0.05초 걸렸고, 1초의 값은 0.6320입니다(이론값 0.6321). Java가 있는 `scilab -nw`에서는 `.zcos` 저장과 불러오기, `xcos_simulate`, `xs2png`도 됩니다. `scilab -nw`는 스크립트 끝에 `exit(0)`이 없으면 끝나지 않습니다.
  - MuJoCo: GPU 없이 EGL 오프스크린 렌더링으로 평면 3R 팔을 그려 PNG와 MP4로 저장했습니다.
  - 창(GUI): 가상 화면(Xvfb)에서 Xcos 편집기와 `mujoco.viewer`가 열리고 캡처됩니다. xdotool로 보낸 키 입력에 Xcos 편집기는 반응하지 않았습니다. `mujoco.viewer`는 닫을 때 Segmentation fault로 끝났습니다.
  - 기준값 주의: Octave 8.4.0에서 `jsonencode(-0.9999999999999999)`는 `0`을 돌려줍니다. 클라우드에서 기준값 120건을 다시 만들자 2건(12번, 72번 사례의 T(1,2))이 틀어졌습니다. 기준값은 PC의 Octave 11.3.0으로만 만듭니다.
  - PC 연결: 원격 제어 목록의 `opt` 폴더(`C:\opt`)는 클라우드 세션에 제공되지 않았고 이유도 표시되지 않았습니다. 클라우드 세션에서 PC 원격 제어 환경(`C:\opt\hermes\study`)에 세션을 만드는 요청은 처음에 거절되었습니다. 17:15 KST 무렵 학습자가 허용 카드를 승인한 뒤 받아들여졌습니다. 그 클라우드 세션은 이제 신뢰하는 기기에서만 열립니다.
  - PC 점검(17:17부터 17:24 KST, PC의 Claude Code 2.1.332): 첫 점검 세션은 Fable 사용량 한도(12월 8일 03:00 KST 초기화)로 시작하지 못해 Opus로 다시 만들었습니다. 점검 세션은 저장소를 읽기만 했고, 만든 파일은 `C:/Users/user/AppData/Local/hermes/cache/scratch/rc-check/`에 있습니다.
    - Octave 11.3.0: 수업 예제 출력이 같습니다. `octave-cli.exe`는 그림 저장에 실패했습니다. 기본 툴킷 fltk는 `print: rendering with fltk toolkit requires visible figure (DISPLAY='')` 오류를 냈고, `graphics_toolkit('gnuplot')`을 지정해도 figure는 fltk로 만들어졌습니다. `octave.exe --no-gui`와 qt 툴킷으로는 PNG(22,467바이트)가 저장되었습니다.
    - Scilab 2026.1.0: 수업 예제 출력이 같습니다. `WScilex-cli.exe`의 `getscilabmode()`는 NW입니다. Xcos 모델을 scicos API로 만들어 `scicos_simulate`로 시뮬레이션했고, 1초의 값은 0.632041입니다(이론값 0.632121). 예제 다이어그램 `TRASH_f_Example.zcos`를 `importXcosDiagram`으로 불러와 `xcos_simulate(scs_m, 4)`로 실행했습니다. 스코프(scope) 블록이 있는 다이어그램은 그래프 창이 열리므로 실행하지 않았습니다.
    - MuJoCo 3.17.0: `C:/opt/usr/mujoco/bin`에 basic, compile, dependencies, mujoco_studio, record, render, simulate, testspeed가 있습니다. `testspeed.exe --nstep=2000`으로 humanoid 모델을 초당 48,581스텝(실시간의 242.9배)으로 계산했습니다. 스텝 수를 위치 인수로 주면 `ParseXML: Error opening file '2000'`이 납니다. WSL 컨테이너의 Python mujoco 3.17.0은 EGL과 OSMesa 모두 소프트웨어 렌더러 llvmpipe로 320x240 프레임을 만들었습니다.
    - 점검 중에 다른 작업이 PC 저장소에 커밋 c4390fe(17:19, Publish both lesson sites on GitHub Pages as static HTML)를 만들었습니다. 17:28 KST 기준으로 이 커밋은 GitHub에 없습니다. 점검 세션이 만든 변경은 없습니다.
  - 휴대폰에서 창 직접 조작: MuJoCo 4.1.0의 웹 뷰어(MuJoCo Studio, `--gfx web`)는 서버 하나가 HTTP와 WebSocket을 함께 제공하고, 브라우저가 WASM으로 3D 화면과 조작 패널을 그립니다. 클라우드에서 서버를 띄우고 iPhone 13 크기로 흉내 낸 Chromium으로 열었을 때 화면과 조작 패널이 나왔고 페이지 오류는 없었습니다. Windows용 패키지가 PyPI에 있습니다. 서버는 인증과 암호화가 없다고 직접 경고합니다. PC의 `C:/opt/usr/mujoco/bin`에도 `mujoco_studio.exe`가 있습니다. 이 프로그램에 웹 뷰어 옵션이 있는지는 확인하지 않았습니다.
  - 결과 페이지(학습자 계정에서만 열림): https://claude.ai/artifact/8EUWydQFPTJ34FooUFkfvW
- 13번: 두 번째 수업은 교재 3.2.3절(79\~85쪽)과 3.3.3절(104\~108쪽)을 다룹니다. 첫 수업이 행렬 지수의 계산을 3장으로 미뤘기 때문에 4.1.2절보다 먼저 썼습니다.
  - 식 (3.30), (3.39)\~(3.42), (3.49)\~(3.51), (3.85)\~(3.89)와 예제 3.12, 3.26의 쪽수와 번호를 공개본 PDF에서 확인했습니다.
  - 실습 위젯은 `packages/widgets/src/rotation-exp.tsx`(로드리게스 공식과 급수의 부분합)와 `screw-motion.tsx`(스크류 운동, 수업 1의 관절 2, 예제 3.26, 피치, 순수한 평행이동)입니다. 3차원 투영과 공통 부품은 `exp-shared.tsx`에 있습니다.
  - 계산은 `packages/kinematics/src/matrix-exp.ts`에 있습니다. 테스트는 모두 26개입니다. 새 19개는 Octave의 MatrixExp3 96건, 부분합 64건, MatrixExp6 180건, 평행이동 6건, 그리고 수업 본문에 적은 값을 비교합니다. 기준값 스크립트는 `fixtures/make_exp_fixtures.m`이고 Octave의 `expm`과도 비교합니다.
  - Octave 11.3.0과 Scilab 2026.1.0 예제(`content/lessons/code/matrix_exp.*`)를 실행했고 수업에 적은 출력과 같습니다.
  - 용어집에 각속도, 평행이동, 반대칭 행렬, 지수 좌표, 로드리게스 공식 등을 추가했습니다. 집계는 `tools/terms/count_terms.py`의 새 항목으로 다시 했습니다.
  - 두 앱의 빌드가 통과했고, 브라우저에서 수식, 두 위젯의 조작, 어두운 테마를 확인했습니다.
- 8번: 첫 수업 `content/lessons/forward-kinematics-3r.mdx`(평면 3R 로봇 팔의 정기구학)를 만들었습니다.
  - 교재 쪽수와 식 번호는 Modern Robotics 2017년 5월 공개본 PDF에서 확인했습니다. 식 (4.1)\~(4.6), (4.10), (4.14)입니다.
  - 실습 위젯은 `packages/widgets/src/planar-3r-arm.tsx`입니다. 계산은 `packages/kinematics`에 있습니다.
  - 테스트 7개가 통과합니다. Octave의 FKinSpace 결과 120건, 수업에 적은 예제 값, 각도 범위 처리를 비교합니다.
  - Octave 11.3.0과 Scilab 2026.1.0 예제를 다시 실행했고 수업에 적은 출력과 같습니다.
- 6번: 두 앱이 같은 `content/lessons`를 렌더링합니다. `apps/web`(Next.js + shadcn/ui)과 `apps/docs`(Docusaurus 3)입니다. 둘 다 빌드에 성공했고 브라우저에서 수식, 위젯, 표를 확인했습니다.
- 3번: 용어집 `content/lessons/glossary.md`를 만들었습니다. 여섯 자료의 표기 횟수와 고르는 규칙을 적었습니다. 수집과 집계 스크립트는 `tools/terms`에 있습니다.
- 5번: `.prettierrc`의 플러그인 순서, `.editorconfig`, `.gitattributes`(LF)를 맞췄습니다. `pnpm format:check`가 통과합니다.
- 2, 4번: 학습자 승인을 받아 AGENTS.md에 반영했습니다. DigiKey 사이트, 조회가 막힐 때의 순서(OpenCode Browse, LangChain Deep Agents 브라우저 사용 포함), Prettier, 학습 자료 규칙, 용어 규칙, Octave와 Scilab 경로입니다.
- 7번: 새 이름으로 다시 시도했지만 실패했습니다. 2026-12-04 13:55 KST에 환경 `ai-robotics-study`(저장소 `Kwangseok-Won/ai-robotics-study`)의 Continue setup이 120초 만에 "Environment setup encountered a problem"으로 끝났습니다. 그래서 이름 변경은 원인이 아닙니다. GitHub의 ChatGPT Codex Connector 설치는 All repositories로 저장되어 있습니다. 같은 계정의 robo-cleaner 환경은 성공합니다. 실패한 설정 대화는 https://chatgpt.com/local/6b1245f2-0480-83e8-8f90-c7d47a21d08a 입니다.
  - 14:40 KST 대조 실험: 새 공개 저장소 `Kwangseok-Won/codex-cloud-probe`를 만들었습니다. README만 있을 때와, ai-robotics-study와 같은 파일 149개를 넣었을 때 모두 환경 준비가 30초 안에 끝났습니다.
  - ai-robotics-study는 SHA-256 저장소입니다. 로컬과 GitHub 모두 커밋 해시가 64자입니다. 성공한 robo-cleaner와 codex-cloud-probe는 SHA-1(40자)입니다. 파일 내용이 같아도 SHA-256 저장소만 실패하므로, 객체 형식(object format)이 원인일 가능성이 큽니다.
  - 14:45 KST: 학습자 승인을 받아 SHA-1 저장소로 옮겼습니다. 기존 SHA-256 저장소는 `Kwangseok-Won/ai-robotics-study-sha256`으로 이름을 바꿔 보존했습니다. 커밋 9개의 작성자, 날짜, 메시지와 파일 149개가 같은 것을 확인했습니다. 커밋 해시만 바뀌었습니다(예: 67aea85는 ad65db2).
  - 새 Codex 환경 `ai-robotics-study`의 설정 대화가 성공했습니다. 의존성 설치, 테스트 7개, lint, 타입 검사, 포맷, 두 앱의 화면 확인, Docusaurus 빌드가 통과했습니다. Next.js 빌드는 Google Fonts 차단으로 막혔습니다. 그래서 Geist 글꼴을 `geist` 패키지에서 읽도록 바꿨고(c106812), 기본 네트워크 정책에서 통과했습니다.
  - 15:09 KST: 학습자가 "Set up ai-robotics-study" 대화에서 환경을 게시했습니다. 환경 목록에서 Unpublished 표시가 사라진 것을 확인했습니다. 대조용 `codex-cloud-probe` 저장소는 학습자 요청으로 GitHub 웹에서 삭제했습니다(gh 토큰에는 delete_repo 권한이 없습니다).

## 다음 단계

1. 백업 저장소 `ai-robotics-study-sha256`을 지울지는 학습자가 정합니다.
2. 4.1.2절 예제와 4.1.3절 식 (4.16), 4.2절 수업을 작성했습니다. 예제 4.1의 부호는 위 17번을 참고하세요. 두 번째 수업에서 $\mathrm{Rot}(\hat{\omega},\theta)$를 앞에 곱할 때와 뒤에 곱할 때의 차이를 미리 다뤘습니다. 행렬 로그(3.2.3.3절, 3.3.3.2절)는 필요할 때 다룹니다. 보충 자료는 `content/lessons/sources.md`의 찾는 순서대로 찾고, 새 도메인을 명단에 추가합니다.
3. PC에서 MuJoCo 웹 뷰어를 실제 휴대폰으로 확인합니다. PC에서 `uvx --python 3.12 --from mujoco-studio==4.1.0 mujoco-studio <모델.xml> --gfx web --port 8080`을 실행하고, 같은 Wi-Fi에 연결한 휴대폰 브라우저에서 `http://<PC의 IP>:8080`을 엽니다. 인증이 없으므로 집 Wi-Fi에서만 켜고, 다 쓰면 Ctrl+C로 끕니다. PC에 이미 있는 `C:/opt/usr/mujoco/bin/mujoco_studio.exe`에 같은 기능이 있는지도 확인합니다.
4. AGENTS.md에 세 가지를 넣습니다. Learner's PC 절의 Octave 줄에는 그림을 PNG로 저장할 때 `octave.exe --no-gui`(qt 툴킷)로 실행한다는 내용을 넣습니다. Cloud 절에는 클라우드 세션이 세 프로그램을 설치해 쓸 수 있다는 것(README.md 4.4)과, 기준값은 Octave 11.3.0으로만 만든다는 것(PC나 README.md 4.4절의 Docker 이미지)을 넣습니다. Cloud 절에는 PC의 `opt` 폴더를 연결한 클라우드 세션이 `C:\opt\hermes\work` 아래에서 Bash로 작업한다는 것(README.md 4.4)도 넣습니다. Hermes는 AGENTS.md를 쓸 때마다 승인 창을 띄웁니다. 학습자가 그 창에서 허용하면 됩니다. 지금은 README.md 3절과 4.4절에만 적혀 있습니다.
5. 완료(93번): 2026-12-23에 PC에서 Claude 데스크톱 앱을 연 뒤 클라우드 세션이 `opt` 폴더를 연결했습니다. 사용법은 README.md 4.4절에 있습니다. 그 전에 연결되지 않은 원인은 확인하지 못했습니다.
6. 17번에서 추가한 세 곳 가운데 pasus 글과 pythonprogramming.net 튜토리얼은 18번에서 확인하고 셌습니다. WikiDocs 책 5942는 19번에서 클라우드 경로를 모두 시도했고, 28번에서 PC로 제목과 목차를 확인했습니다. 용어 집계는 9번 단계에서 합니다.
7. 17번 규칙을 수업 1, 2에 적용합니다. 교재가 틀렸거나, 빠졌거나, 선행지식이 필요한 곳을 찾고, 용어 규칙 사이트와 명단의 자료로 보충할지 정합니다.
8. 학습자가 정합니다: 수업의 교재 판을 2017년 5월판으로 둘지, 위키가 지금 제공하는 2019년 개정판으로 바꿀지 정합니다. 바꾸면 수업 1, 2가 인용한 곳(3, 4장)의 인쇄 쪽 번호가 2씩 줄고 PDF 링크가 `MR-v2.pdf`로 바뀝니다. 그 곳의 PDF 쪽 번호(`#page=`)는 그대로입니다. 9장부터는 쪽 차이가 다릅니다(18번).
9. WikiDocs 책 5942를 더해 PC에서 용어를 다시 셉니다. 나머지 아홉 자료는 93번에서 모두 셌습니다. main을 받은 뒤 `python tools/terms/crawl.py`로 WikiDocs 책 5942와 새 사이트를 받고(이미 받은 쪽은 건너뜁니다), `python tools/terms/count_terms.py`로 모든 자료를 셉니다. 책 5942의 제목, 언어, 구성은 28번에서 확인해 명단에 적었습니다. 집계한 뒤 용어집의 조사한 자료 표에 책 5942를 더합니다. 28번에서는 PC에서도 8분쯤 동안 93쪽을 요청한 뒤 확인 화면이 나왔고, 책 5942만 해도 462쪽입니다. 먼저 일반 브라우저로 wikidocs.net이 열리는지 보고, `crawl.py`의 간격(1.5초)을 늘려서 받습니다. 2026-12-08에는 curl이 책 5942 목차에서 확인 화면을 받았고, FlareSolverr(Retrieval fallback 2번)는 그 화면을 통과했습니다(36번). 브라우저도 막히면 FlareSolverr가 돌려준 쿠키와 User-Agent로 받을 수 있는지 봅니다. 이때도 간격을 늘리고, 확인 화면이 다시 나오면 멈춥니다. `crawl.py`는 403을 받은 쪽을 FAIL로 적고 다음 쪽으로 넘어가므로, 확인 화면이 나오면 직접 멈추고 받은 쪽 수를 목차의 쪽 수와 맞춰 봅니다. `count_terms.py`는 이제 "자세히", "자세한"을 세지 않습니다(93번). 새로 센 표기는 `python tools/terms/context.py --each 3 <표기>`로 문맥을 읽고, 다른 낱말 안의 글자와 뜻이 다른 용례를 뺍니다.
10. 18번 자료를 수업에 씁니다. 다음 수업이나 수업 2를 보강할 때 18.06의 21\~23강(행렬 지수의 선행지식)과 Jinyong Jeong 블로그의 SE(3) 글을 명단의 "쓸 곳 후보"대로 검토합니다. 칼만 필터와 SLAM 주제에서는 블로그의 강의 정리 글을 끝까지 읽고 씁니다.
11. 완료(93번): 20번에서 영어로 둔 용어의 횟수를 PC에서 세고, 고른 표기를 용어집과 수업에 넣었습니다.
12. 20번 자료에서 확인하지 않은 오류 후보(ILA의 다른 예제, Erdman 교재의 답, 8.286 노트 5의 13쪽 문장과 식 (5.78) 등)는 그 부분을 수업에 쓸 때 다시 확인합니다.
13. 완료했습니다. 24번에서 20번부터 24번까지를 PR #3(https://github.com/Kwangseok-Won/ai-robotics-study/pull/3)으로 main에 합쳤습니다. Pages workflow의 결과와 온라인 확인은 24번 상태에 적습니다.
14. 완료(93번): 21번과 25번에서 영어로 둔 용어의 횟수를 PC에서 세고, 고른 표기를 용어집과 수업 3에 넣었습니다.
15. 로봇 비전 주제를 준비합니다. 핵심 교재에는 카메라 기하가 없습니다. Modern Robotics에서 카메라는 예제 3.19(95쪽)처럼 좌표계 $\{d\}$로만 나오고, $T_{db}$와 $T_{de}$는 카메라 측정으로 구할 수 있다고 가정합니다. 2017년판 PDF에 pinhole, focal length, epipolar라는 말은 없습니다. Deep Learning 교재 12.2절은 전처리(contrast normalization, dataset augmentation)만 다룹니다. 그래서 명단의 도메인(MIT OCW 등)에서 카메라 기하를 끝까지 다룬 .edu 강의를 먼저 찾습니다. Jinyong Jeong 블로그의 "Camera Models and distortion (Perspective, Fisheye, Omni)"와 "Opencv Camera model 정리" 글도 후보입니다. 차례는 pinhole camera model과 camera matrix, feature와 대응하는 점, epipolar geometry($E$, $F$), pose estimation 순서를 제안합니다. 25번에서 수업 3(`content/lessons/robot-vision.mdx`)으로 만들었습니다. feature 검출과 대응점 찾기, triangulation, 렌즈 왜곡의 모델은 다음 수업 후보로 남았습니다.
16. 선택: 새 클라우드 컨테이너마다 pnpm 도구 캐시의 자리표시 파일 문제(21번)가 생기는지 확인합니다. 생기면 `scripts/install-deps.sh`가 `pnpm install` 뒤에 그 `install.js`를 실행하게 할지 정합니다. 31번, 40번, 76번의 컨테이너에서도 같은 문제가 다시 생겼습니다.
17. Deep Learning 교재의 1장과 9장 밖은 2017년 PDF 인쇄본(22번)과 지금 웹판의 문장을 아직 대조하지 않았습니다. 그 장을 수업에 쓸 때 같은 방법(문장 단위 대조, 숫자와 고유명사의 차이 확인)으로 웹판이 고친 곳을 찾고, 인용한 쪽을 명단의 쪽 대응표에 더합니다.
18. 학습자 PC에서 turbo 2.11.13을 확인합니다(23번). main을 받은 뒤 `pnpm install`을 실행하고, `pnpm exec turbo --version`(2.11.13), `pnpm test`, `pnpm build`를 돌립니다. Windows용 turbo는 Visual C++ 재배포 패키지가 필요합니다. 이전 판이 PC에서 돌았다면 이미 설치되어 있습니다. 같은 때 사용 통계를 끄는 명령 두 개(`pnpm exec turbo telemetry disable`, `pnpm --filter web exec next telemetry disable`)를 한 번 실행합니다(24번). `pnpm exec turbo telemetry status`와 `pnpm --filter web exec next telemetry status`가 모두 `Status: Disabled`를 보여야 합니다. 이미 실행했다면 status만 봅니다.
19. Codex Cloud 환경의 변수(environment variables)에 `TURBO_TELEMETRY_DISABLED=1`과 `NEXT_TELEMETRY_DISABLED=1`을 넣습니다(24번). Codex는 `.claude/settings.json`을 읽지 않습니다. turbo는 `scripts/install-deps.sh`가 끄지만 Next.js는 변수로만 꺼집니다. 비밀 값이 아니므로 일반 변수로 넣습니다. turbo의 `agentGuidance`(turbo가 AGENTS.md에 판별 문서 안내 블록을 쓰는 기능)는 꺼 둔 채입니다. 켤지는 학습자가 정합니다.
20. 완료했습니다(2026-12-19). `packages/eslint-config/base.js`에 TypeScript 파서를 연결했습니다. `apps/web`과 `packages/ui`에서 `.ts`, `.tsx`를 포함한 27개 파일을 경고 없이 검사했습니다. `turbo/no-undeclared-env-vars`도 TypeScript 파일에 적용됩니다.
21. 완료(93번): 수업 3의 기준값(`camera.json`)과 예제(`robot_vision`)를 Octave 11.3.0과 Scilab 2026.1.0에서 다시 실행했습니다. 수업에 실린 출력과 같아서 버전 표기를 바꿨습니다. 두 프로그램의 리눅스판과 PC의 Windows판으로 확인했습니다.
22. 학습자 PC의 브라우저에서 Modern Robotics 영상 Chapter 3.3.1(https://youtu.be/vlb3P7arbkU)의 길이를 확인합니다(25번). 클라우드 세션에서는 YouTube의 영상 페이지가 CAPTCHA로 막혀서, 수업 3은 위키의 영상 목록에 적힌 6분 22초를 적었습니다. 영상 목록의 길이가 YouTube보다 1초 긴 경우가 있으므로, YouTube가 6:21을 보여 주면 수업 3과 명단의 길이를 고칩니다.
23. 선택: 코드 블록의 배경도 밝기를 따르게 할지 정합니다(25번). 지금은 Next.js 판(Shiki)과 Docusaurus 판(Prism)의 코드 블록이 정해진 배경색을 씁니다. 따르게 하려면 두 하이라이터의 색을 CSS 변수로 바꾸고, 명암비 시험(`packages/display/test/contrast.test.ts`)에 코드 색을 넣습니다.
24. 완료(93번): 수업 4의 기준값(`yolo_arm.json`)과 예제(`yolo_arm`)도 21번과 같은 방법으로 확인했습니다. Scilab의 출력에서 반올림 오차를 적은 두 줄은 2026.1.0의 값으로 바꿨습니다. apt의 Octave 8.4.0은 `jsonencode`가 -0.9999999999999999를 0으로 씁니다. `jsonencode`를 쓰는 `make_fixtures.m`과 `make_exp_fixtures.m`은 Octave 11.3.0으로만 다시 만듭니다.
25. 학습자 PC(Windows)에서 `apps/yolo-arm`을 실행해 봅니다(26번). 먼저 `uv --directory apps/yolo-arm run yolo-arm --reuse-detections`가 카메라 투영 검사를 통과하고 그림을 저장하는지 봅니다. 그다음 `uv --directory apps/yolo-arm run --group detect yolo-arm`으로 YOLO를 돌려 여섯 물체를 같은 class로 찾는지 봅니다. Windows에서는 MuJoCo가 GLFW로 그리므로 pixel이 조금 달라질 수 있습니다. 결과가 다르면 차이를 이 파일에 적습니다. `--publish`는 위젯의 그림과 숫자를 바꾸므로, 수업의 표와 함께 고칠 때만 씁니다.
26. 학습자 PC의 브라우저에서 수업 4의 영상 네 편의 길이를 YouTube로 확인합니다(26번, 22번과 같은 방법). 수업에는 위키의 영상 목록에 적힌 4분 3초, 5분 4초, 4분 47초, 1분 35초를 적었습니다.
27. 완료(93번): 수업 4에서 영어로 둔 용어의 횟수를 PC에서 세고, 고른 표기를 용어집과 수업에 넣었습니다.
28. 완료했습니다. 27번에서 PR #5(https://github.com/Kwangseok-Won/ai-robotics-study/pull/5)로 main에 합쳤습니다. Pages workflow의 결과와 온라인 확인은 27번 상태에 적었습니다.
29. 완료(30번): Docusaurus 판과 공유 위젯에서도 styled-jsx를 씁니다. 방법과 지킬 점은 README 1.4절에 있습니다.
30. 설치 완료(34번): PC 저장소는 32번에서 main(b47b4d3)으로 당겨 왔고, 학습자가 2026-12-08에 VS Code 권장 확장 두 개를 설치했다고 알렸습니다(29번). README 1.4절의 예제에서 색과 자동 완성이 뜨는지 확인한 기록은 아직 없습니다.
31. 완료(32번): 다른 세션의 브랜치 `claude/dazzling-lamport-ocido7`(31번, Docusaurus 수식 페이지의 React #418 수정)를 main에 합쳤습니다. 그 브랜치의 29번은 31번으로 바꿨고, 플러그인 목록은 `[displaySettings, mathjaxStyleSheet, styledJsx]`입니다.
32. 완료(40번, 41번): 위젯은 SVG 속성의 숫자를 `packages/widgets/src/svg-number.ts`의 `svgNum`으로 소수 넷째 자리까지 씁니다. 두 사이트의 개발 모드 빌드(`docusaurus build --dev`, `next dev`)에서 경고가 사라졌습니다. 새 위젯도 이 함수를 씁니다. 두 사이트에 등록한 위젯은 `packages/widgets/test/server-render.test.tsx`의 `WIDGETS`나 `DRAWS_NO_SVG`에 넣습니다.
33. 다음 재부팅 뒤에 `ai-study-services.ps1 status`로 다섯 작업이 로그인 때 켜졌는지 봅니다(37번). 켜지지 않았으면 `C:\opt\hermes\autostart\logs\launcher.log`와 작업 스케줄러의 마지막 실행 결과를 봅니다.
34. 완료(39번): 수업 5, 6을 마쳤습니다. 출처 노트는 학습자 PC의 `C:\opt\hermes\work\cspace\factsheet.md`에 있습니다.
35. 수업 5, 6이 인용한 교재의 쪽을 2019년 개정판(`MR-v2.pdf`)에서 찾아 명단의 교재 절에 적습니다(39번). 10장부터는 두 판의 쪽 차이가 다르므로 개정판의 목차에서 다시 찾습니다.
36. 수업 8 후보는 교재 10.5절(Sampling Methods)과 Illinois ECE 470 21강입니다(42번에서 수업 7은 마찰 원뿔이 되었습니다). 격자를 쓰기 어려운 높은 차원의 C-Space에서 RRT와 PRM으로 경로를 찾습니다.
37. 선택: 위젯이 글자로 보여 주는 반올림 오차 값을 정합니다(40번 상태의 남은 위험). 2026-12-23에 클라우드에서 WebKitGTK 2.52.6과 Firefox 162.0.2로 두 사이트의 35쪽을 모두 열었고, #418은 나지 않았습니다. 페이지의 숫자를 일부러 바꾸면 두 브라우저 모두 #418을 기록하는 것도 확인했습니다. iPhone의 Safari는 수학 함수의 구현이 달라 아직 모릅니다. 학습자가 iPhone을 쓰면 수업 1, 2, 4를 열어 봅니다. #418이 나면 그 값만 하이드레이션 뒤에 쓰는 방법(`useEffect`)을 검토합니다. 보여 주는 숫자의 시험은 그대로 통과해야 합니다.
38. 주소 바로 뒤에 괄호나 조사가 붙은 자동 링크(autolink)를 고칩니다(41번). GFM은 이런 주소를 다음 빈칸까지 읽어, `(https://...)로`의 `)로`까지 주소로 삼고 404를 냅니다. 41번에서 PR #13 링크 3개를 고친 뒤에도 HANDOFF.md에 32개, README.md에 4개, `content/lessons/sources.md`에 3개, AGENTS.md에 1개가 남았습니다. 이 가운데 5개는 `www.intel.com은`처럼 `www.`로 시작하는 주소 뒤에 조사가 붙은 것입니다(HANDOFF.md 4개, `content/lessons/sources.md` 1개). README.md, HANDOFF.md, AGENTS.md에서는 `https://` 주소를 `<...>`로 감싸거나 주소 뒤에 빈칸을 둡니다. `content/lessons/sources.md`는 Docusaurus가 MDX로 읽으므로 `<...>`를 쓰면 빌드가 실패합니다. 이 파일과 `www.`로 시작하는 주소에는 주소 뒤에 빈칸을 두거나 `[이름](주소)` 링크를 씁니다. AGENTS.md는 학습자가 허락한 뒤에 고칩니다. `tools/lessons/check_tildes.py`처럼 이런 링크를 찾는 검사를 Pages workflow에 넣을지도 정합니다.
39. 선택: 위젯에서 README 1.4절의 `css` 상수를 쓰려면 먼저 `packages/widgets`의 vitest가 styled-jsx 변환을 하게 합니다(41번). 지금은 이 변환이 없어 `css` 태그가 실행될 때 오류를 내고, 그 위젯의 렌더 시험이 실패합니다. 지금 위젯은 모두 템플릿 문자열을 `<style jsx>` 안에 직접 씁니다.
40. 완료(76번): Docusaurus 판의 첫 페이지는 meta refresh 하나로 학습 안내에 한 번만 이동합니다. 이 태그는 `<Head>`에 넣지 않습니다. 이유는 76번 상태에 있습니다.
41. 완료(74번): AGENTS.md의 Docusaurus styled-jsx 설명에 `apps/docs/styled-jsx-container-queries.js`를 더했습니다. 자세한 설명은 README 1.4절에 있습니다.

42. 완료(93번): 학습자 PC의 Windows판 Octave 11.3.0과 Scilab 2026.1.0으로 기준값 스크립트 68개와 예제 114개를 다시 실행했습니다. 고칠 값은 없었습니다.
43. 학습자 PC의 WSL에서 [Autoware 계획 시뮬레이션](content/lessons/autoware.mdx#planning-simulation)을 실행합니다(72번). 수업의 명령은 Ubuntu 24.04 클라우드 컨테이너에서 확인했고 WSL에서는 아직 실행하지 않았습니다. `sudo sysctl -w net.core.rmem_max=2147483647`이 WSL에서 되는지, RViz2 창이 뜨는지 먼저 봅니다. PC의 WSL에는 `xhost`가 없지만 컨테이너의 창은 뜹니다(93번). 이미지가 2.5 GB라서 받는 동안 메모리가 모자랄 수 있습니다. 46번처럼 여유를 만들고 시작합니다. 창이 뜨지 않으면 `docker compose logs`에서 수신 버퍼 오류를 찾습니다. 이 오류가 나도 컨테이너는 켜진 채로 남습니다. 이미지를 지운 뒤 Windows의 디스크 사용량을 줄이려면 WSL의 가상 디스크를 따로 압축해야 합니다. 이어서 [기록 프로그램](tools/autoware/README.md)으로 MPC와 Pure Pursuit를 한 번씩 달립니다. 가장 큰 조향각이 각각 16.0°와 19.3° 근처인지 비교합니다. 수업과 다른 명령이나 화면은 수업에 고쳐 적습니다.
44. 78번: 동기화가 끝난 뒤에 정리합니다. 끝나는 시각은 2027-01-04 09:00 KST이고, PC의 마지막 실행은 그날 09:15입니다. 그 뒤에 PC의 작업이 스스로 멈췄는지 확인하고 이 컨테이너의 훅을 지웁니다. 이 클라우드 세션은 신뢰하는 기기에서만 열려서 예약으로 깨울 수 없습니다(2026-12-22에 확인). 그래서 이 일은 학습자가 세션을 열었을 때 합니다.
45. 완료(81번): PC의 세션 두 개가 끝났고 결과를 모두 받았습니다. 용어의 횟수는 용어집과 수업에, Hermes가 PDF 두 개를 읽은 노트는 라그랑주 역학과 해밀턴 역학 수업의 실습 4에 반영했습니다.
46. 학습자 PC의 WSL에서 [MoveIt 2의 CHOMP](content/lessons/chomp.mdx)를 실행합니다(81번). 창은 `xhost` 없이 뜹니다. 남은 문제는 메모리입니다. WSL은 메모리를 7.6 GB까지 쓸 수 있고 평소에 1.2 GB를 씁니다. 이미지를 받기 전에 PC의 여유를 6.5 GB쯤 만들면 모자라지 않습니다. 2026-12-23 20:55부터 21:10 KST까지 세 번 확인한 여유는 0.7\~1.2 GB였습니다. 그날 메모리를 많이 쓰던 프로그램은 Claude 1.9 GB, Edge 0.9 GB, Hermes 0.8 GB, Brave 0.8 GB, Python 0.6 GB입니다. 닫기 어려우면 WSL Settings에서 WSL의 메모리 한도를 4 GB로 낮춥니다. 그러면 여유가 3 GB쯤이어도 됩니다. WSL을 다시 시작해야 적용되고, 그때 실행 중인 컨테이너가 모두 멈춥니다. `--rm`으로 띄운 컨테이너는 지워집니다. 준비되면 클라우드 세션에 알립니다. `C:\opt`에서 `python hermes/work/request-93/moveit_check.py`를 실행하면 필요한 메모리를 계산하고, 충분할 때만 받아서 데모를 실행합니다. 2026-12-23에 확인한 WSL은 Ubuntu 26.04.1, Docker Engine 29.10.2, 디스크 여유 899 GB입니다.
47. 완료(93번): 개념 614개를 PC의 아홉 자료에서 모두 셌고 용어집과 수업에 반영했습니다. 책 5942는 9번에서 더합니다.
48. 92번의 검토에서 나온 개선 후보입니다. 급한 것은 없습니다.
    - Next.js 판의 수업 끝에 이전 수업과 다음 수업으로 가는 링크를 만듭니다. Docusaurus 판에는 있습니다.
    - 수업 하나를 열면 모든 수업의 실습 코드를 함께 받습니다. 92번에서 이 코드가 약 12\~14 % 늘었습니다(Next.js 판은 압축하기 전 2.05 MB에서 2.34 MB). 연 수업의 실습만 받도록 나눕니다.
    - 사이트에 들어가는 npm 패키지의 라이선스 고지를 모두 모읍니다. 지금은 Pyodide, MuJoCo, Rapier, three.js, Babylon.js, CesiumJS의 고지가 있습니다.

## 실행 방법

- 설치: `pnpm install`(turbo 판이 바뀐 커밋을 받은 뒤에도 실행합니다)
- 전체 검사와 빌드: `pnpm test`, `pnpm typecheck`, `pnpm build`. turbo가 실행하고, 입력이 같으면 캐시에서 결과를 되살립니다.
- 테스트: `pnpm --filter @workspace/kinematics test`, 위젯의 SVG는 `pnpm --filter @workspace/widgets test`
- Next.js: `pnpm --filter web dev` 후 http://localhost:3000/lessons
- Docusaurus: `pnpm --filter docs exec docusaurus start --port 3001` 후 http://localhost:3001/lessons/
- 출처 검사: `python tools/sources/check_sources.py`
- 물결표 검사: `python tools/lessons/check_tildes.py`(`--fix`는 물결표를 `\~`로 바꿉니다)
- 휴대폰: https://kwangseok-won.github.io/ai-robotics-study/lessons/ (push 뒤 1분쯤 지나 반영됩니다. 상태는 `gh run list --workflow pages.yml`)
- 원격 제어와 클라우드 사용법을 포함한 전체 안내는 README.md에 있습니다.

## 수동 조회가 필요한 자료

- [Aggressive driving with model predictive path integral control](https://ieeexplore.ieee.org/document/7487277), ICRA 2016, DOI `10.1109/ICRA.2016.7487277`. 일리노이대학교의 공개 초록을 확인했습니다. ResearchGate에서는 저자에게 원문을 요청해야 합니다. 학회 논문 본문 대조가 남았습니다. 실습 8의 계산 절차는 별도 후속 연구인 [arXiv:1707.02342v1](https://arxiv.org/pdf/1707.02342v1#page=8)을 따릅니다.
- [The Riccati Equation](https://link.springer.com/book/10.1007/978-3-642-58223-3), DOI `10.1007/978-3-642-58223-3`. [2장](https://link.springer.com/chapter/10.1007/978-3-642-58223-3_2)과 [7장](https://link.springer.com/chapter/10.1007/978-3-642-58223-3_7)은 공개 초록까지 확인했습니다. 장 본문은 구독이 필요합니다.
- `www.sciencedirect.com`에 직접 연결할 수 없어 검색에서 공개된 부분을 확인했습니다. [Ordinary Differential Equations](https://www.sciencedirect.com/science/article/pii/B9780080471112500236), DOI `10.1016/B978-0-08-047111-2.50023-6`의 16.514절과 16.515절, [Discrete-Time Fake Riccati Equations for Kalman Filtering and Receding-Horizon Control](https://www.sciencedirect.com/science/article/pii/S0090526796800168), DOI `10.1016/S0090-5267(96)80016-8`의 III.A절은 전체 수식과 인쇄본 대조가 남았습니다.

- Van-Truong Nguyen, Harish Garg, [Linear Quadratic Regulators](https://link.springer.com/chapter/10.1007/978-3-032-23361-5_4), 《Underactuated Robot Control》 4장, DOI `10.1007/978-3-032-23361-5_4`. 공개 초록과 서지 정보를 확인했습니다. 본문은 접근 권한이 필요합니다.
- Sudath Rohan Munasinghe, [Linear Quadratic Regulator](https://link.springer.com/chapter/10.1007/978-981-97-8167-6_7), 《Optimization and Optimal Control in a Nutshell》 7장, 53\~63쪽, 2024년. DOI `10.1007/978-981-97-8167-6_7`. 공개 초록만 확인했습니다.
- Tomas Björk, Mariana Khapko, Agatha Murgoci, [The Linear Quadratic Regulator](https://link.springer.com/chapter/10.1007/978-3-030-81843-2_3), 《Time-Inconsistent Control Theory with Finance Applications》 3장, 23\~25쪽, 2021년. DOI `10.1007/978-3-030-81843-2_3`. 공개 초록만 확인했습니다.
- Eugene Lavretsky, Kevin A. Wise, [Optimal Control and Linear Quadratic Regulators](https://link.springer.com/chapter/10.1007/978-3-031-38314-4_4), 《Robust and Adaptive Control》 4장, 177\~245쪽, 2024년. DOI `10.1007/978-3-031-38314-4_4`. 공개 초록만 확인했습니다.
- M. V. Khlebnikov, P. S. Shcherbakov, [Linear Quadratic Regulator: II. Robust Formulations](https://link.springer.com/article/10.1134/S0005117919100060), 《Automation and Remote Control》 80권, 1847\~1860쪽, 2019년. DOI `10.1134/S0005117919100060`. 공개 초록만 확인했습니다.

- Thomas F. Banchoff의 _Beyond the Third Dimension_, [Brown 대학교 9장의 세 번째 페이지](https://www.math.brown.edu/tbanchof/Beyond3d/chapter9/section03.html)입니다. 2026년 12월 17일(UTC)에 다시 요청해도 HTTP 503이 응답으로 왔습니다. 공개 연구자 소개에서 저서와 전자판 계획만 확인했습니다. 본문과 그림은 확인한 뒤 비유클리드 기하 수업과 대조합니다.

- WikiDocs 책 5942, "인공지능(AI) & 머신러닝(ML) 사전", https://wikidocs.net/book/5942. 클라우드 세션에서는 Cloudflare 확인 화면 때문에 열리지 않습니다(19번). 28번에서 학습자 PC의 Edge로 제목, 목차, 머리말을 확인했습니다. 용어 항목 435개의 본문은 아직 받지 않았습니다. 학습자 PC에서 `python tools/terms/crawl.py`로 받고 `python tools/terms/count_terms.py`로 셉니다(다음 단계 9). 새 세 곳의 원문도 함께 받아야 집계가 멈추지 않습니다. 28번 조회 뒤로 PC에도 확인 화면이 나왔으므로, 받기 전에 브라우저로 열리는지 먼저 봅니다.
