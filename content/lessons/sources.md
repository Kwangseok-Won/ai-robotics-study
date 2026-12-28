---
title: 참고 자료 명단
sidebar_position: 98
description: 수업을 만들 때 참고한 사이트를 도메인별로 모으고, 다음 주제를 준비할 때 찾아볼 순서를 정합니다.
---

# 참고 자료 명단

수업을 만들 때 참고한 사이트를 도메인(domain)별로 모읍니다.
다음 주제를 준비할 때는 이 명단의 도메인부터 찾아봅니다.
새 도메인을 수업에 쓰면 이 명단에 추가합니다.
어떤 사이트를 쓸 수 있는지는 저장소의 `AGENTS.md`에 있는 Sources 절이 정합니다.

## 기초 개념 수업의 자료

- [Modern Robotics 실습](/lessons/modern-robotics-course#course-map)은 Madi Babaiasl 교수와 Saint Louis University의 [Modern Robotics 강의 위키](https://github.com/madibabaiasl/modern-robotics-course/wiki)를 따릅니다. 2026년 12월 27일 Git으로 받은 위키 판 `deca71e`에서 학기를 특정하지 않아 수업 번호로 구별했습니다. 교육용 사용 시 출처 표시를 요청한 자료입니다. 강의 1–10, 준비 자료 2편, Lab 1–9, 과제 1–5, 프로젝트 문서 3편의 링크를 본문에 연결했습니다.
  - Lab 5·6과 Lab 9의 각도를 사용했습니다. [제조사 좌표계와 링크 길이](https://github.com/Interbotix/interbotix_ros_manipulators/blob/01c557d65f781697c3a05bffebafbd3404e03eab/interbotix_ros_xsarms/interbotix_xsarm_descriptions/urdf/px100.urdf.xacro)를 [공식 PX100 스크류 축과 영 자세](https://github.com/Interbotix/interbotix_ros_toolboxes/blob/27f7628eb4116e1b5179e6b5a1c44a0f95d0389f/interbotix_xs_toolbox/interbotix_xs_modules/interbotix_xs_modules/xs_robot/mr_descriptions.py#L65-L74)에 대조했습니다. 도구 원점을 `ee_gripper_link`로 정하고 m를 mm로 바꾸었습니다. 두 자세 사이를 잇는 방법과 카메라 예제 수치는 이 수업에서 정했습니다.
  - [프로젝트 1](https://github.com/madibabaiasl/modern-robotics-course/wiki/Project-1:-Computation-of-PincherX-100-End%E2%80%90effector-Twist-Using-ROS-2-Utilities-and-The-Derived-Jacobian-%E2%80%90-Did-someone-say-a-dancing-robot-arm%3F)에서 구하는 공간 twist의 아래 세 성분과 손끝 원점의 속도를 구분했습니다. [교재 5.1.1절](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=196)의 공간 자코비안에서 출발해 베이스 기준 손끝 속도로 바꾼 뒤 MuJoCo와 대조합니다. 실물의 작동이나 오차를 검증한 결과는 포함하지 않습니다.

- [수학 기초](/lessons/math-basics)에서는 [Modern Robotics 3.3.1절 식 (3.65)와 그림 3.14](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=108)의 좌표 변환을 평면에 적용했습니다. 센서와 상자의 위치는 실습용으로 정했습니다. 아래의 세 좌표계에서 같은 점을 읽을 때 축의 방향과 원점의 위치가 모두 달라집니다. [검은 점의 월드 좌표](/lessons/homogeneous-transforms#three-frames)도 직접 계산합니다.

  ![세 좌표계 a, b, c의 원점 사이 변위와 좌표를 바꿔 읽을 한 점 v를 표시합니다.](../../packages/widgets/src/modern-robotics/figure-3-14.webp "figure:3.14")

- [창고에서 쓸 수학 고르기](/lessons/math-basics#math-fields)는 [영문 위키백과 수학 포털](https://en.wikipedia.org/w/index.php?title=Portal:Mathematics&oldid=1338430455#Topics_in_mathematics)의 분야 구분을 따릅니다. 직선거리 5 m와 격자 위 최단 경로 35가지는 수업용 예입니다. 포털의 추천 글은 같은 판을 열어도 달라질 수 있습니다. 열람 당시 추천 글의 로그 그림(`Logarithm_plots.png`)을 센서 신호의 배율로 다시 그렸습니다. 밑이 2, e, 10인 세 곡선은 모두 (1, 0)에서 만납니다.
- [물리 기초](/lessons/physics-basics)에서는 [Modern Robotics 8.1절 식 (8.4)와 (8.5)](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=291)의 질점을 수평으로 달리는 카트로 바꾸었습니다.
- [기계 기초](/lessons/machine-basics)에서는 [같은 책 8.9.1절](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=326)과 영문 위키백과 [Mechanical advantage](https://en.wikipedia.org/w/index.php?title=Mechanical_advantage&oldid=1380910401)를 참고해 드럼과 기어의 힘과 속력을 계산했습니다.
- [머신러닝과 딥러닝 기초](/lessons/ml-basics)에서는 D2L 2장과 4장을 따라 회귀와 신경망을 공부합니다. 참고서 《Deep Learning》의 [5장](https://www.deeplearningbook.org/contents/ml.html)과 [6장](https://www.deeplearningbook.org/contents/mlp.html)에서 선형 회귀 그림과 XOR 예제를 가져왔습니다. 복귀 거리 기록은 이 수업의 예시입니다. 영문 위키백과의 [Machine learning](https://en.wikipedia.org/w/index.php?title=Machine_learning&oldid=1392544201)과 [Deep learning](https://en.wikipedia.org/w/index.php?title=Deep_learning&oldid=1392845319)도 함께 확인했습니다.
- [선형대수 기초](/lessons/linear-basics#least-squares)는 [Modern Robotics 6.2절 229쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=247)의 의사역행렬과 [Linear algebra](https://en.wikipedia.org/w/index.php?title=Linear_algebra&oldid=1392074793)의 고유값 정의를 두 센서의 측정 문제에 적용합니다. 대칭행렬의 고유값과 방향은 실수 범위에서 살펴봅니다.
- [미분방정식 입문](/lessons/differential-equations#solution)은 [영문 위키백과의 낙하 예제](https://en.wikipedia.org/wiki/Differential_equation)에서 공의 무게와 공기 저항을 카트의 추진력과 점성 저항으로 바꿨습니다. [LibreTexts 미분방정식 서가](https://math.libretexts.org/Bookshelves/Differential_Equations)의 [Trench 1.2절](<https://math.libretexts.org/Bookshelves/Differential_Equations/Elementary_Differential_Equations_with_Boundary_Value_Problems_(Trench)/01%3A_Introduction/1.02%3A_Basic_Concepts>)에서 해를 구간 전체에서 확인하는 예를 골랐습니다.
- [MIT 18.03](https://ocw.mit.edu/courses/18-03-differential-equations-spring-2010/)의 첫 강의와 [18.03SC](https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/)의 Unit I에 나오는 방향장과 접선 그림을 식에서 다시 계산했습니다. [위치타주립대 M555 2.4절](https://www.math.wichita.edu/math555/ch2/2_4_LinearAndNonlinearEquations.html)의 예제 2.4.3은 같은 점에서 출발하는 해가 갈라지는 시각을 바꿔 볼 수 있게 했습니다.
- [미적분 기초](/lessons/calculus-basics#derivative)는 [Calculus](https://en.wikipedia.org/w/index.php?title=Calculus&oldid=1390622067)의 두 점 사이 기울기와 직사각형 넓이의 합, [Modern Robotics 9.1절 식 (9.1)](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=344)의 시간에 따른 경로 변화를 왕복 운동으로 설명합니다.
- [확률 기초](/lessons/probability-basics#variance)는 D2L 1.6절의 확률 모형과 [참고서 《Deep Learning》 3장](https://www.deeplearningbook.org/contents/prob.html)의 분산과 베이즈 정리를 센서 자료에 적용합니다. [Probability](https://en.wikipedia.org/w/index.php?title=Probability&oldid=1393017769)의 경우의 수 비율은 각 경우의 확률이 같을 때만 씁니다.
- [제어 기초](/lessons/control-basics#saturation)는 [PID controller](https://en.wikipedia.org/w/index.php?title=PID_controller&oldid=1385048010#Integral_windup)의 적분 오차가 쌓일 때의 대처법을 참고했습니다. 비례 제어에서 오차가 남는지는 정지에 필요한 입력에 따라 달라집니다. 의사 코드 끝에 나온 미분항의 임의 배율은 사용하지 않습니다.

위 네 수업의 영문 위키백과 자료는 2026년 12월 27일 공개 HTML로 확인했습니다.

### 동차변환행렬과 좌표계의 자료

[동차변환행렬 실습](/lessons/homogeneous-transforms#why-homogeneous)에서는 손목에서 잰 위치를 월드 좌표로 바꾸면서 곱셈 순서와 마지막 성분을 확인합니다. 2026년 12월 27일에 원문과 영상 대본을 curl로 읽었습니다. PDF는 pdftotext로 읽고 수식의 행과 열이 섞인 곳은 해당 쪽을 렌더링해 대조했습니다. 학기가 표시되지 않은 자료는 강의명이나 판본 날짜로 구별합니다.

- [Modern Robotics 3.3.1절 영상 대본](https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-3-1-homogeneous-transformation-matrices/)에서는 같은 행렬로 자세를 나타내고, 좌표계를 바꾸고, 물체를 움직입니다. [2017년 5월판 92쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=110)의 설명은 [초판 정오표 3장](https://hades.mech.northwestern.edu/index.php/Modern_Robotics_Errata,_First_Edition_Version_1#Chapter_3)에 따라 바로잡았습니다. $T_{bc}$는 [좌표계 b에서 본 c의 자세](/lessons/homogeneous-transforms#three-frames)입니다. [예제 3.19의 97쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=115)에서 물체 원점의 세 번째 좌표도 정오표에 따라 $160/\sqrt{2}$로 읽습니다.
- Saint Louis University의 Madi Babaiasl 교수는 [강의 위키 5강](https://github.com/madibabaiasl/modern-robotics-course/wiki/Lesson-5:-Pose-in-Robotics-%E2%80%90-Homogeneous-Transformation-Matrices)에서 이동 로봇이 방향을 바꿀 때마다 전진한 거리를 새 방향으로 계산합니다. 같은 강의의 좌표 변환 예제에서는 자유벡터(free vector)라고 부른 값에 1을 붙였습니다. 그 식은 점의 위치에 적용합니다. [두 점의 차인 변위](/lessons/homogeneous-transforms#point-vector)에는 0을 붙여야 평행이동이 사라집니다.
- 일리노이대 ECE 470 [2023년 9월 5강 9쪽과 10쪽](https://publish.illinois.edu/ece470-intro-robotics/files/2023/09/ECE470Lec5-2.pdf#page=9)의 [천장 카메라 예제](/lessons/homogeneous-transforms#quiz)를 [2026년 가을 5강 PDF 13쪽](https://publish.illinois.edu/ece470-intro-robotics/files/2026/09/ECE470FA26Lec5-1.pdf#page=13)과 대조했습니다. 바퀴 달린 플랫폼의 좌표계가 b이고 고정 좌표계가 a이므로 $T_{ab}$는 a에서 본 플랫폼의 자세입니다. [새 강의 PDF 5쪽과 7쪽](https://publish.illinois.edu/ece470-intro-robotics/files/2026/09/ECE470FA26Lec5-1.pdf#page=5)은 점에서 점을 빼면 마지막 성분이 0이 되는 이유를 보여 줍니다.
- 일리노이대 [SE 423의 Homogeneous Transformations 1쪽과 2쪽](https://coecsl.ece.illinois.edu/se423/lecturenotes/coordinatetransformations.pdf)에서는 [회전행렬의 각 열](/lessons/homogeneous-transforms#wrist)을 읽는 법을 확인했습니다. 출발 좌표계의 축을 도착 좌표계에서 본 방향입니다. [CS 418의 Luther Tychonievich, 2025년 10월 2일판 1절과 2.1절](https://cs418.cs.illinois.edu/website/text/math2.html#homogeneous-vectors)에서는 위치와 방향을 구별합니다. 1절에서 동차좌표 전체에 곱할 수 있는 배율은 0을 제외한 실수로 한정합니다.
- 아이오와주립대 Yan-Bin Jia의 COMS 4770/5770 [Homogeneous Coordinates, 2026년 8월 25일판 5쪽부터 8쪽](https://faculty.sites.iastate.edu/jia/files/inline-files/homogeneous-coords.pdf#page=5)은 [두 링크로 된 로봇 팔](/lessons/homogeneous-transforms#compose)에서 회전과 이동을 따로 계산한 뒤 행렬 하나로 합치는 과정을 설명합니다. [Homogeneous Transformations, 9월 1일판 3쪽 식 (2)](https://faculty.sites.iastate.edu/jia/files/inline-files/homogeneous-transform.pdf#page=3)는 회전 중심을 원점으로 옮겨 돌리고 다시 옮겨 놓습니다. 2쪽 예제 1의 결과는 가로 4, 세로 2인 직사각형입니다. 6쪽의 반사 과정에서 3단계에 $-\theta$만큼 돌렸으므로 5단계는 바로 아래 행렬처럼 $+\theta$만큼 되돌립니다. [두 링크의 합성](/lessons/homogeneous-transforms#compose)을 같은 순서로 풀었습니다.
- 템플대 2002년 가을 CIS 581에 수록된 케이프타운대 Nicolas Holzschuch의 [2D transformations and homogeneous coordinates 10쪽부터 18쪽](https://cis.temple.edu/~latecki/Courses/CIS581-02/MatCIS581-02/LectureHolzschuch/2Dtransform.pdf#page=10)은 덧셈과 곱셈을 한 방식으로 통일하는 문제에서 출발합니다. 17쪽에서 회전 후 되돌아갈 때는 처음 평행이동의 역행렬을 곱합니다. [핀을 중심으로 도는 정사각형](/lessons/homogeneous-transforms#pivot)에서 이 순서를 확인합니다.
- 뉴욕대 Denis Zorin의 2004년 가을 Interactive Graphics [5강 6쪽부터 11쪽](https://mrl.cs.nyu.edu/~dzorin/ig04/lecture05/lecture05.pdf#page=6)은 평면에서 2×2 행렬만으로 평행이동을 표현할 수 없는 이유를 다룹니다. 6쪽의 짧은 식에는 이동량이 빠져 있어 왼쪽 전개식에 따라 $Ap+b$로 읽습니다. 둘째 단위벡터에 $A$를 곱한 값의 첫 성분은 $a_{12}$입니다. 이 강의와 Jia의 첫 노트에서 선형이라고 부른 변환 중 원점을 옮기는 경우는 수업에서 아핀변환(affine transformation)으로 구별합니다. [원점으로 검사](/lessons/homogeneous-transforms#origin-test)할 수 있습니다.
- 영문 위키백과 [Transformation matrix의 합성과 역변환](https://en.wikipedia.org/w/index.php?title=Transformation_matrix&oldid=1379255550#Composing_and_inverting_transformations)에서는 열벡터에 먼저 적용할 행렬을 오른쪽에 놓습니다. [Homogeneous coordinates의 도입부](https://en.wikipedia.org/w/index.php?title=Homogeneous_coordinates&oldid=1391471086#Introduction)에서는 마지막 성분으로 나누면 같은 평면 위 점을 얻는 두 표기 (1, 2, 1)과 (2, 4, 2)를 비교합니다. [마지막 수가 2인 예제](/lessons/homogeneous-transforms#scale)에서 배율을 확인합니다.

### 좌표 변환과 센서의 응용 자료

- [DH 파라미터](/lessons/denavit-hartenberg#dh-parameters)는 [Modern Robotics 2017년 5월판 부록 C](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=603)의 축 순서를 따릅니다. 585쪽 식 (C.1) 직후의 아래첨자는 변환 방향에 따라 $T_{i-1,i}$로 읽습니다. 590쪽 식 (C.5)의 각도는 [부록 C 정오표](https://hades.mech.northwestern.edu/index.php/Modern_Robotics_Errata,_First_Edition_Version_1#Appendix_C)에 맞췄습니다. [DH 표기 비교](https://en.wikipedia.org/w/index.php?title=Denavit%E2%80%93Hartenberg_parameters&oldid=1380662527)에서는 축의 배치가 달라질 수 있습니다.
- [손과 카메라의 보정](/lessons/hand-eye-calibration#ax-xb)에서는 [연습문제 3.25](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=145)와 [3장 정오표](https://hades.mech.northwestern.edu/index.php/Modern_Robotics_Errata,_First_Edition_Version_1#Chapter_3)를 대조했습니다. (a)의 $A$에서 3행 3열은 0입니다. [손과 눈의 보정 문제](https://en.wikipedia.org/w/index.php?title=Hand%E2%80%93eye_calibration_problem&oldid=1316140542)에서 회전과 이동을 나눠 푸는 방법을 확인했습니다.
- [수반 표현](/lessons/adjoint#twist)은 [교재 100쪽 정의 3.20](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=118), [트위스트 영상](https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-3-2-twists-part-2-of-2/), [렌치 영상](https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-4-wrenches/)을 따릅니다. [수반 표현의 행렬 정의](https://en.wikipedia.org/w/index.php?title=Adjoint_representation&oldid=1361679547)와 6차원 표현을 연결했습니다.
- [TF의 측정 시각](/lessons/tf-frames#tf-time)은 ROS 2 Lyrical의 [좌표계 트리](https://docs.ros.org/en/lyrical/ROS-Framework/interfaces/Working-with-interfaces/About-Tf2/About-Tf2.html#position)와 [시각 지정](https://docs.ros.org/en/lyrical/ROS-Framework/client-libraries/Working-with-Client-Libraries/Tf2/Learning-About-Tf2-And-Time-Cpp.html#update-the-listener-node)을 사용합니다. [쿼터니언 문서](https://docs.ros.org/en/lyrical/ROS-Framework/interfaces/Working-with-interfaces/Quaternion-Fundamentals.html#components-of-a-quaternion)의 Relative rotations 예제는 입력과 반환의 성분 순서가 다릅니다. [회전의 의미](https://en.wikipedia.org/w/index.php?title=Quaternions_and_spatial_rotation&oldid=1370422953)를 확인하고 메시지에서는 $(x,y,z,w)$를 씁니다.
- [평면 호모그래피](/lessons/projective-transforms#homography)는 [MIT 교재 41.2.2절](https://visionbook.mit.edu/homography.html#planar-surface)의 식 (41.7)과 [두 카메라의 평면 대응](<https://en.wikipedia.org/w/index.php?title=Homography_(computer_vision)&oldid=1300074806>)을 씁니다. [닮음 변환](<https://en.wikipedia.org/w/index.php?title=Similarity_(geometry)&oldid=1386146421>)은 [ORB-SLAM 논문 9쪽](https://arxiv.org/pdf/1502.00956#page=9)의 지도 축척 보정과 연결합니다. arXiv:1502.00956, DOI [10.1109/TRO.2015.2463671](https://doi.org/10.1109/TRO.2015.2463671)입니다.

### 기계공학과 동역학의 자료

- [기계공학](https://en.wikipedia.org/wiki/Mechanical_engineering)의 설계와 운용, [동역학](<https://en.wikipedia.org/wiki/Dynamics_(mechanics)>)의 힘과 운동을 [운반 로봇의 설계](/lessons/engineering-dynamics#mechanical-engineering)에 연결했습니다. [EGR 1010의 14.11.2절](https://eng.libretexts.org/Bookshelves/Introductory_Engineering/EGR_1010%3A_Introduction_to_Engineering_for_Engineers_and_Scientists/14%3A_Fundamentals_of_Engineering/14.11%3A_Mechanics/14.11.02%3A_Dynamics)에서 나누는 기구학과 운동 해석을 [입력과 출력으로 구별](/lessons/engineering-dynamics#forward-inverse)합니다.
- [OpenStax College Physics 2e 4장](https://openstax.org/books/college-physics-2e/pages/4-introduction-to-dynamics-newtons-laws-of-motion)의 돌고래와 [Lumen의 Dynamics](<https://phys.libretexts.org/Bookshelves/University_Physics/University_Physics_(Lumen)/01%3A_Model_1/1.02%3A_Dynamics>)에서 줄을 잡은 사람을 [자유물체도](/lessons/engineering-dynamics#free-body) 앞뒤에서 비교합니다. [Cal Poly Humboldt 3장](https://eng.libretexts.org/Courses/California_State_Polytechnic_University_Humboldt/Introduction_to_Mechanical_Engineering/Chapter_3%3A_Dynamics_and_Vibrations)의 탁자는 [두 다리의 수직항력](/lessons/engineering-dynamics#truck-lab)을, 스프링은 [평형점에서의 변위](/lessons/engineering-dynamics#vibration-model)를 계산합니다.
- [MIT 2.003SC Engineering Dynamics](https://ocw.mit.edu/courses/2-003sc-engineering-dynamics-fall-2011/)의 [4주차](https://ocw.mit.edu/courses/2-003sc-engineering-dynamics-fall-2011/pages/free-body-diagrams-and-fictitious-forces/)와 [MIT 2.032 강의 노트](https://ocw.mit.edu/courses/2-032-dynamics-fall-2004/pages/lecture-notes/)의 [8강](https://ocw.mit.edu/courses/2-032-dynamics-fall-2004/2169caf3c80389065d40d2acb55c0b27_session_8.pdf#page=1)을 [강체의 병진과 회전](/lessons/engineering-dynamics#rigid-body)에 적용했습니다.
- [2.032 7강 3쪽](https://ocw.mit.edu/courses/2-032-dynamics-fall-2004/f448dbceb480502ba767ba96937f4f33_session_7.pdf#page=3)의 [수송 정리](/lessons/rotating-frames#transport)를 이용해 [2.003SC 강의 4의 사탕 발사기](https://ocw.mit.edu/courses/2-003sc-engineering-dynamics-fall-2011/009aa15348fd7fa7c277418e7e9ec93e_iMz0LiqjFmE.pdf#page=12)와 [모터가 달린 레일](/lessons/rotating-frames#tube-slider)을 비교합니다.
- Lynch와 Park의 Modern Robotics [8.3절](https://modernrobotics.northwestern.edu/nu-gm-book-resource/8-3-newton-euler-inverse-dynamics/)과 [8.5절](https://modernrobotics.northwestern.edu/nu-gm-book-resource/8-5-forward-dynamics-of-open-chains/)의 계산을 수평면에서 움직이는 두 링크에 적용해 [힘과 모멘트를 받침으로 전달](/lessons/newton-euler#inward)하고 [두 토크에서 가속도를 복원](/lessons/newton-euler#forward-dynamics)합니다.

### 삼각함수와 측량 실습의 자료

- [합차공식](/lessons/trigonometry#sum-difference)에서는 [각의 합과 차](https://en.wikipedia.org/w/index.php?title=List_of_trigonometric_identities&oldid=1390079999#Angle_sum_and_difference_identities)를 몸체와 카메라의 회전으로 계산합니다. [배각공식](/lessons/trigonometry#double-angle)에서는 [이등변삼각형을 돌려 넓이를 비교하는 증명](https://en.wikipedia.org/w/index.php?title=List_of_trigonometric_identities&oldid=1390079999#Multiple-angle_formulae)을 같은 축척으로 다시 그렸습니다.
- [반각공식](/lessons/trigonometry#half-angle)은 [제곱근 앞의 부호](https://en.wikipedia.org/w/index.php?title=List_of_trigonometric_identities&oldid=1390079999#Half-angle_formulas)를 두 단위원에서 비교합니다. [수업용 공식표](/lessons/trigonometry#trig-cheatsheet)와 [A4 인쇄본](https://kwangseok-won.github.io/ai-robotics-study/handouts/trig-formulas.pdf)에는 분모가 0이 되는 경우와 계산 예를 넣었습니다.
- [삼각함수 입문](/lessons/trigonometry#right-triangle)의 변 이름과 각도는 [영문 위키백과](https://en.wikipedia.org/wiki/Trigonometry), [Wikiversity](https://en.wikiversity.org/wiki/Trigonometry), [Wikibooks](https://en.wikibooks.org/wiki/Trigonometry)에서 확인했습니다. [OpenStax Algebra and Trigonometry 2e](https://openstax.org/details/books/algebra-and-trigonometry-2e)의 [7.3절](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-3-unit-circle)은 반지름 1인 원 위의 이동으로, [Precalculus 2e 5.2절](https://openstax.org/books/precalculus-2e/pages/5-2-unit-circle-sine-and-cosine-functions)은 특수각의 직각삼각형으로 보여 줍니다.
- [사인 법칙](/lessons/trigonometry#law-of-sines)은 [영문 위키백과](https://en.wikipedia.org/wiki/Law_of_sines), [OpenStax Precalculus 8.1절](https://openstax.org/books/precalculus-2e/pages/8-1-non-right-triangles-law-of-sines)과 [Cosumnes River College 13.1절](https://math.libretexts.org/Courses/Cosumnes_River_College/Math_375%3A_Pre-Calculus/13%3A_Non-Right_Triangle_Trigonometry/13.01%3A_The_Law_of_Sines)의 두 줄에 매단 조명에서 높이를 비교합니다. [Corral 2.1절](<https://math.libretexts.org/Bookshelves/Precalculus/Elementary_Trigonometry_(Corral)/02%3A_General_Triangles/2.01%3A_The_Law_of_Sines>)의 예제로 [답이 두 개인 경우](/lessons/trigonometry#ambiguous-ssa)를 확인합니다.
- [코사인 법칙](/lessons/trigonometry#law-of-cosines)은 [영문 위키백과](https://en.wikipedia.org/wiki/Law_of_cosines)의 수선과 [OpenStax Precalculus 8.2절](https://openstax.org/books/precalculus-2e/pages/8-2-non-right-triangles-law-of-cosines)의 세 변을 함께 봅니다. [K12의 둔각 판별](https://k12.libretexts.org/Bookshelves/Mathematics/Trigonometry/04%3A_Non-Right_Triangle_Trigonometry/4.01%3A_Law_of_Sines_and_Law_of_Cosines/4.1.08%3A_Determination_of_Unknown_Angles_Using_Law_of_Cosines)과 [삼각법 응용](https://k12.libretexts.org/Bookshelves/Mathematics/Precalculus/04:_Basic_Triangle_Trigonometry/4.08:_Applications_of_Basic_Triangle_Trigonometry)에서 역삼각함수로 얻은 결과를 검산했습니다.
- [탄젠트 법칙](/lessons/trigonometry#law-of-tangents)은 [Corral 2.3절](<https://math.libretexts.org/Bookshelves/Precalculus/Elementary_Trigonometry_(Corral)/02:_General_Triangles/2.03:_The_Law_of_Tangents>)의 두 변과 끼인각을 사용합니다. [Wikibooks](https://en.wikibooks.org/wiki/Trigonometry/Law_of_Tangents), [영문 위키백과](https://en.wikipedia.org/wiki/Law_of_tangents)와 [Michigan Tech의 Shene](https://pages.mtu.edu/~shene/VIDEOS/GEOMETRY/GEO-HTML/Tri-Proofs/Law-of-Tangents.html)이 변의 차와 합을 각의 차와 합으로 바꾸는 과정을 비교했습니다.
- [OpenStax Astronomy 2e 19.2절](https://openstax.org/books/astronomy-2e/pages/19-2-surveying-the-stars)의 강둑과 지구 궤도에서 관측하는 예를 [시차 실습](/lessons/trigonometry#parallax)에서 비교합니다. 나무까지의 거리와 별까지의 거리는 서로 다른 단위로 표시합니다.
- [라디안](/lessons/trigonometry#radians)에서는 [위키책의 원형 트랙](https://en.wikibooks.org/w/index.php?title=Trigonometry/Radians&oldid=4648605)을 팔 끝의 궤적으로 바꾸고 [영문 위키백과의 라디안 정의](https://en.wikipedia.org/w/index.php?title=Radian&oldid=1391066283#Definition)에 따라 호의 길이를 반지름으로 나눕니다. [단위원의 원둘레를 펴는 그림](https://en.wikipedia.org/w/index.php?title=Unit_circle&oldid=1387386845#Trigonometric_functions_on_the_unit_circle)은 회전각을 골라 호와 직선 눈금을 비교할 수 있게 다시 그렸습니다.
- [특수각의 정확한 값](/lessons/trigonometry#exact-values)에서는 [Exact trigonometric values](https://en.wikipedia.org/w/index.php?title=Exact_trigonometric_values&oldid=1372613309#Constructible_values)에서 45°, 30°, 60°의 사인과 코사인을 구하는 풀이를 따라 직각삼각형의 변을 비교합니다. [삼각함수 항등식](https://en.wikipedia.org/w/index.php?title=List_of_trigonometric_identities&oldid=1390079999#Angle_sum_and_difference_identities)의 [덧셈 공식](/lessons/trigonometry#angle-sum)은 팔을 두 번 돌리는 그림으로, [코사인 제곱 공식](/lessons/trigonometry#mean-square-speed)은 같은 밑변을 두 방법으로 재는 그림으로 설명합니다.
- [반각 공식](/lessons/trigonometry#tangent-half-angle)에서는 [기하학적 증명](https://en.wikipedia.org/w/index.php?title=Tangent_half-angle_formula&oldid=1384014004#Geometric_proofs)의 단위원 위에서 점을 움직입니다. 점이 원의 왼쪽 끝과 다를 때, 두 점을 잇는 직선이 세로축을 지나는 높이가 반각의 탄젠트입니다.
- [역삼각함수](/lessons/trigonometry#inverse-trig)의 그래프에서는 [돌려줄 각도의 범위](https://en.wikipedia.org/w/index.php?title=Inverse_trigonometric_functions&oldid=1392812986#Principal_values)를 정해야 같은 높이에서 각 하나를 얻는 이유를 봅니다. [atan2](/lessons/trigonometry#atan2)는 [기울기가 같은 두 점](https://en.wikipedia.org/w/index.php?title=Atan2&oldid=1387751340#Motivation) (1, 1)과 (−1, −1)을 한 그림에 놓고 두 방향이 반 바퀴 차이 나는 것을 확인합니다.
- [삼각형 풀이 순서](/lessons/trigonometry#choosing-a-law)는 [평면삼각형의 조건별 도해](https://en.wikipedia.org/w/index.php?title=Solution_of_triangles&oldid=1388675069#Solving_plane_triangles)를 주어진 변과 각에 따라 정리합니다. 두 변과 한 변의 맞은편 각이 주어지면 [세 번째 꼭짓점의 후보](/lessons/trigonometry#ambiguous-ssa)를 그림에서 찾습니다. [코탄젠트 법칙](/lessons/trigonometry#law-of-cotangents)에서는 [내접원이 세 변을 나누는 두 그림](https://en.wikipedia.org/w/index.php?title=Law_of_cotangents&oldid=1364817618#Proof)을 변이 3 m, 4 m, 5 m인 삼각형에 겹쳐 그렸습니다.
- [접선과 secant](/lessons/trigonometry#tangent-secant) 실습에서는 [닮음 증명](https://en.wikipedia.org/w/index.php?title=Tangent%E2%80%93secant_theorem&oldid=1273846552)에서 원 바깥의 한 점과 접점을 고정하고 secant의 기울기를 바꿉니다. [구면삼각형](/lessons/trigonometry#half-side)은 [반변 공식](https://en.wikipedia.org/w/index.php?title=Half-side_formula&oldid=1363251009)의 그림을 북극과 적도 위 두 지점으로 단순화했습니다. 세 내각에서 구한 중심각을 호의 길이로 바꿉니다.
- [팔 끝의 높이와 속도](/lessons/trigonometry#trig-derivatives)에서는 [사인 미분의 단위원과 극한 그림](https://en.wikipedia.org/w/index.php?title=Differentiation_of_trigonometric_functions&oldid=1391592887#Proofs_of_derivatives_of_trigonometric_functions)을 다시 그렸습니다. 반대로 [속도에서 높이 변화 구하기](/lessons/trigonometry#trig-integrals)에는 [코사인 적분표](https://en.wikipedia.org/w/index.php?title=List_of_integrals_of_trigonometric_functions&oldid=1343468911#Integrands_involving_only_cosine)의 첫 식을 쓰고, 그래프는 길이 2 m인 팔의 움직임으로 계산합니다.

### 선형대수학 입문과 센서 실습의 자료

- [두 직선과 두 화살표](/lessons/linear-algebra#rows-and-columns)는 [MIT 18.06SC 첫 강의 요약](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/6913aa2f37dada8fdda334168b30339b_MIT18_06SCF11_Ses1.1sum.pdf#page=1)의 두 식을 사용합니다. 1쪽의 두 직선에는 입력을, 2쪽의 두 화살표에는 출력을 표시했습니다. 2쪽 본문에서 두 직선을 둘째 그림으로 지칭하지만, 수업에서는 각 그림 아래의 번호를 따랐습니다.
- [세 평면 실습](/lessons/linear-algebra#three-planes)에는 [영문 위키백과 첫 그림](https://en.wikipedia.org/w/index.php?title=Linear_algebra&oldid=1392074793)의 [원본 도해](https://commons.wikimedia.org/wiki/File:Linear_subspaces_with_shading.svg)를 PNG로 변환해 실었습니다. Alksentrs가 Jakob.scholbach의 그림을 바탕으로 만들었습니다([CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)). 세 센서의 수치와 높이별 단면은 수업용으로 만들었습니다.
- [행렬곱 실습](/lessons/linear-algebra#matrix-order)은 [LibreTexts의 Margalit과 Rabinoff 3.4절](<https://math.libretexts.org/Bookshelves/Linear_Algebra/Interactive_Linear_Algebra_(Margalit_and_Rabinoff)/03%3A_Linear_Transformations_and_Matrix_Algebra/3.04%3A_Matrix_Multiplication#Composition_of_Linear_Transformations>) 예제 6의 두 전단변환과 행을 열과 짝지어 곱하는 규칙을 다시 그렸습니다. 회전 예제에서는 두 순서가 같은 결과를 내는 조건을 살폈습니다.
- [네 기본 부분 공간](/lessons/linear-algebra#four-subspaces)은 [MIT 18.06의 14강](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-14-orthogonal-vectors-and-subspaces/), 18.06SC의 [차원](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/62a9db9eeab190694d40afe4734068ca_MIT18_06SCF11_Ses1.10sum.pdf#page=1)과 [직교](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/fdce42d9c8d8dc4eac7a9db3c1978e18_MIT18_06SCF11_Ses2.1sum.pdf#page=1) 강의 요약, [Strang 6판 머리말 vii쪽과 viii쪽](https://math.mit.edu/~gs/linearalgebra/ila6/Introduction%20to%20Linear%20Algebra%206th%20edition_02.pdf#page=4)을 레이저의 버튼 수에 맞춰 다시 그렸습니다. [정사영 강의 요약](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/00e9c8f0eafedeab21a3d079a17ed3d8_MIT18_06SCF11_Ses2.2sum.pdf#page=1) 1쪽의 수선과 2쪽의 평면 조건은 [가장 가까운 도착점](/lessons/linear-algebra#closest-point)을 찾는 단면도에 적용했습니다.
- [선형대수학 입문](/lessons/linear-algebra#linear-combination)에서 두 이동 명령을 조합하는 순서는 [Wikiversity](https://en.wikiversity.org/wiki/Linear_algebra), [Wikibooks](https://en.wikibooks.org/wiki/Linear_Algebra), [LibreTexts 선형대수 서가](https://math.libretexts.org/Bookshelves/Linear_Algebra)의 벡터와 기저 단원을 참고했습니다. [영문 위키백과](https://en.wikipedia.org/wiki/Linear_algebra)에서 확인한 고유벡터는 [센서 실습 뒤의 설명](/lessons/linear-basics#eigenvalues)에서 다룹니다.
- [MIT 18.06 강의](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/)와 [강의 계획](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/syllabus/)에 따라 연립방정식에서 열공간과 랭크, 직교투영으로 이어지는 순서를 살폈습니다. [공부 자료](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/study-materials/)에 적힌 교재 판본을 확인하고, [18.06SC](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/)와 [A 2020 Vision of Linear Algebra](https://ocw.mit.edu/courses/res-18-010-a-2020-vision-of-linear-algebra-spring-2020/)의 영공간 설명을 [움직여도 출력이 바뀌지 않는 명령](/lessons/linear-algebra#null-space)으로 바꾸었습니다.
- [Strang의 교재 안내](https://math.mit.edu/~gs/linearalgebra/), [5판 목차](https://math.mit.edu/~gs/linearalgebra/ila5/indexila5.html)와 [5판 1.3절 22쪽](https://math.mit.edu/~gs/linearalgebra/ila5/linearalgebra5_1-3.pdf)에서는 행렬의 열마다 수를 곱해 더하는 방법을 확인했습니다. [6판 머리말 v쪽부터 vii쪽](https://math.mit.edu/~gs/linearalgebra/ila6/Introduction%20to%20Linear%20Algebra%206th%20edition_02.pdf#page=2)의 두 열과 그 합을 레이저 점의 이동량으로 삼았습니다. 평면의 격자와 원점으로 돌아오는 경로를 새로 그렸습니다.
- [Strang의 Lecture Notes](https://math.mit.edu/~gs/LectureNotes/)와 [목차](https://math.mit.edu/~gs/LectureNotes/toc.pdf)에서 3부의 부분 공간과 차원, 4부의 최소제곱을 구분했습니다. [조지아공대 Interactive Linear Algebra](https://textbooks.math.gatech.edu/ila/) 2.6절과 2.7절의 정의를 써서 [평면의 출발점을 옮겼을 때](/lessons/linear-algebra#vector-space)와 [기저만 바꿀 때](/lessons/linear-algebra#coordinates)를 비교합니다.
- UC Davis의 두 PDF는 내용이 다릅니다. [Cherney 외, PDF 40쪽 예제 12](https://www.math.ucdavis.edu/~linear/linear-guest.pdf#page=40)의 두 식과 [Denton과 Waldron, PDF 22쪽부터 23쪽](https://www.math.ucdavis.edu/~linear/linear.pdf#page=22)의 자유변수가 남는 식을 [가우스 소거](/lessons/linear-basics#elimination)로 풉니다.
- [Boyd와 Vandenberghe, VMLS](https://web.stanford.edu/~boyd/vmls/vmls.pdf) 89쪽부터 91쪽에서는 영벡터를 만드는 계수로 독립을 판정합니다. 225쪽부터 228쪽 식 (12.1)과 등고선은 [잔차를 줄이는 실습](/lessons/linear-basics#projection)에서 다시 그렸습니다. [Nicholson, Linear Algebra with Applications](https://math.emory.edu/~lchen41/teaching/2020_Fall/Nicholson-OpenLAWA-2019A.pdf) 5.6절 311쪽부터 312쪽의 정규방정식으로 답을 검산하고 6.1절 330쪽에서 벡터 공간의 조건을 확인했습니다.

### 미분방정식의 해와 조건을 비교한 자료

- [Wikiversity](https://en.wikiversity.org/wiki/Differential_equations)의 상미분방정식과 편미분방정식 구분, [Wikibooks](https://en.wikibooks.org/wiki/Ordinary_Differential_Equations)의 2계 식과 연립식, [LibreTexts 미분방정식 서가](https://math.libretexts.org/Bookshelves/Differential_Equations)의 입문 교재를 살폈습니다. [방정식 분류 2.2절 예제 1과 2](<https://math.libretexts.org/Bookshelves/Analysis/Supplemental_Modules_(Analysis)/Ordinary_Differential_Equations/2:_First_Order_Differential_Equations/2.2:_Classification_of_Differential_Equations>)에서 식의 차수와 선형성을 따로 판단합니다.
- [Active Calculus 7.1절의 첫 활동](<https://math.libretexts.org/Bookshelves/Calculus/Active_Calculus_(Boelkins_et_al.)/07%3A_Differential_Equations/7.01%3A_An_Introduction_to_Differential_Equations>)은 속도를 적분한 뒤 처음 위치가 필요한 까닭을 묻습니다. [OpenStax 4.1절](https://openstax.org/books/calculus-volume-2/pages/4-1-basics-of-differential-equations)의 포물선과 지수 함수, [LibreTexts 8장](<https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/08%3A_Introduction_to_Differential_Equations>)의 [8.1절의 두 곡선 모음](<https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/08%3A_Introduction_to_Differential_Equations/8.01%3A_Basics_of_Differential_Equations>)를 [해곡선 실습](/lessons/differential-equations#general-solution)으로 다시 그렸습니다. 지수 함수 예제는 두 판에서 방정식이 달라서 상수를 바꿔도 식을 만족하는지 각각 대입했습니다.
- [MIT ES.1803 Topic 1의 7쪽 예제 1.9](https://ocw.mit.edu/courses/es-1803-differential-equations-spring-2024/mites_1803_s24_topic1.pdf#page=7)에서는 양변을 나누면 빠지는 상수해 두 개를 먼저 찾습니다. [MIT 18.03 강의 노트](https://ocw.mit.edu/courses/18-03-differential-equations-spring-2010/pages/lecture-notes/) 중 8강의 로지스틱 모형에서는 수용량을 넘어설 때 변화율의 부호를 원식으로 검산했습니다.
- [Strang과 Moler의 MIT RES.18-009](https://ocw.mit.edu/courses/res-18-009-learn-differential-equations-up-close-with-gilbert-strang-and-cleve-moler-fall-2015/) 중 ODE4의 네 기울기와 [Nagle, Saff, Snider 9판 134쪽 식 (14)](https://www.ocf.berkeley.edu/~chiep/wp-content/uploads/2024/01/Differential-Equations-9th-Ed.pdf#page=158)의 가중치를 [카트의 첫 1초](/lessons/differential-equations#numerical-methods)에 적용했습니다.
- [1계 미분방정식](/lessons/first-order-ode#separation)에서는 [Whitman 17장](https://www.whitman.edu/mathematics/multivariable/multivariable_17_Differential_Equations.pdf) 예제 17.1.6과 17.4.2에서 변수분리와 해가 성립하는 구간을, [UC Davis의 Tracy 15쪽부터 16쪽](https://www.math.ucdavis.edu/~tracy/courses/math22B/22BBook.pdf#page=23)에서 적분인자를 확인했습니다. [유타대 Gustafson의 정리 1.1과 예제 1.6](https://www.math.utah.edu/~gustafso/debook/deBookGG.pdf#page=14)에서 실내 온도가 변하는 경우를, [LibreTexts 8.E 중 8.3절 41번](<https://math.libretexts.org/Bookshelves/Calculus/Exercises_(Calculus)/Exercises%3A_Calculus_(OpenStax)/08.E%3A_Differential_Equations_(Exercises)>)에서 커피와 실내의 온도 차이를 다룹니다.
- [연립 미분방정식](/lessons/ode-systems#system)에서는 [Charnley 교재 139쪽부터 142쪽](https://sites.math.rutgers.edu/~mpc163/Files/EngODE_Book_current.pdf#page=139)의 스프링을 재구성했습니다. Wikibooks의 [복소 고유값 예제](https://en.wikibooks.org/w/index.php?title=Ordinary_Differential_Equations/Linear_Systems&oldid=4669133#Complex_Eigenvalues)는 오른쪽 끝점에서 위로 움직인다는 것을 대입해 화살표 방향을 정했습니다.
- 미시간주립대의 두 PDF는 Gabriel Nagy의 서로 다른 판입니다. [2021년판](https://users.math.msu.edu/users/gnagy/teaching/ode.pdf) 235쪽 정리 5.1.4와 예제 5.1.8은 2계 식을 두 식으로 바꾸는 방법, 285쪽의 두 해곡선은 평형 근처의 움직임에 쓰였습니다. [2015년판](https://users.math.msu.edu/users/zwang/ode.pdf) 259쪽부터 260쪽 예제 7.1.1부터 7.1.3과 276쪽의 시공간 도식은 [두 끝의 조건](/lessons/boundary-values#endpoints)과 [열 방정식의 세 변](/lessons/boundary-values#initial-boundary)으로 재구성했습니다.

## 수학 보충 수업의 자료

학습자가 제공한 두 보고서의 Markdown과 PDF를 대조했습니다. 실습에서 사용하는 그림과 계산 예제는 수업 안에 넣었습니다.

- [행렬식과 그레이디언트](/lessons/determinant-gradient)는 「행렬식과 그레이디언트 그리고 다변수 함수」 1절부터 9절까지의 예제와 Modern Robotics 5장 도입부, 5.4절을 사용합니다. 2R 팔의 자코비안은 교재 코드와 MuJoCo의 속도 센서로 각각 확인합니다. 외력이 만드는 토크와 정지 상태를 유지하는 모터 토크의 부호를 구분했습니다.
- [노름과 그리스 문자](/lessons/norm-softmax)는 「노름 그리스 문자 소프트맥스와 시그모이드」 1절부터 13절까지를 참고했습니다. 표준편차와 분산, 손실에서 두 항을 빼는 순서, 온도에 따른 미분 계수를 설명합니다. 점유 확률은 사전확률과 관측의 조건부 독립 가정을 밝힌 뒤 구합니다.

## 찾는 순서

1. 로봇공학은 [Modern Robotics](https://modernrobotics.northwestern.edu/), 딥러닝은 [Dive into Deep Learning(D2L)](https://d2l.ai/)을 주교재로 삼아 해당 절을 끝까지 읽습니다.
2. 영문 위키백과(en.wikipedia.org)에서 같은 주제의 문서를 찾아 끝까지 읽습니다. 문서는 계속 고쳐지므로 읽은 판의 고정 링크(oldid)를 이 명단에 적습니다.
3. 아래 강의 자료 도메인에서 같은 주제를 찾습니다. 같은 강의가 여러 학기에 있으면, 모든 진도의 자료가 올라와 있고 내용이 정확한 학기 가운데 가장 최근 학기를 고릅니다. 학습자가 학기를 정한 강의는 그 학기를 씁니다.
4. 교재의 내용이 틀렸거나, 빠졌거나, 어려워서 선행지식이 필요하면 아래 용어 규칙 사이트에서 같은 주제를 찾아 그 내용도 수업에 넣습니다. 수업에는 교재의 어느 절, 쪽, 식을 고치거나 채우거나 준비하는 내용인지 적고, 가져온 페이지의 주소를 붙입니다. 교재가 틀렸다고 쓰기 전에 아래 교재 절의 정오표(errata)를 확인합니다.
5. 자료에서 틀린 곳을 찾으면 이 명단의 메모에 적습니다. 수업에는 맞는 내용만 옮깁니다.
6. 수업을 고친 뒤 저장소 루트에서 `python tools/sources/check_sources.py`를 실행합니다. 수업에 실린 링크의 도메인이 이 명단에 없으면 실패합니다.

## 그림의 출처와 이용 조건

수업에서 인용한 그림은 해당 설명 옆에 있습니다. **수업용으로 다시 그린 그림**에는 원문의 개념을 설명하는 새 예시를 썼습니다. 그림에 쓰인 물체, 색, 좌표와 수치는 원문과 다를 수 있습니다. C-Space, 카메라 투영, 포텐셜 함수는 **3D로 살펴보기**를 눌러 시점을 바꿀 수 있습니다.
그림 아래의 링크로 원문을 확인할 수 있습니다. 그림을 다른 자료에 다시 실을 때는 다음 조건을 살펴보십시오.

- [오일러 경로 수업](/lessons/eulerian-path)의 [엔코더 사진](https://commons.wikimedia.org/wiki/File:Gray_code_rotary_encoder_13-track_opened.jpg)은 Mike1024가 촬영하고 Dicklyon이 명암을 조정한 퍼블릭 도메인 자료입니다. [쾨니히스베르크의 다리 지도](https://commons.wikimedia.org/wiki/File:Bridges_of_Konigsberg.png)는 Twotwos의 자료이며 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)을 따릅니다.
- [3Blue1Brown의 The determinant 중 Two Dimensions](https://www.3blue1brown.com/lessons/determinant/#two-dimensions)는 단위 정사각형이 어떻게 변하는지 보여 줍니다. [행렬식 수업](/lessons/determinant-gradient)에서는 넓이를 좌표로 다시 계산해 그렸습니다.
- [Modern Robotics 공개본 첫 쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=1)은 서지 정보를 갖춰 인용하면 저자의 원본 그림을 다시 쓸 수 있다고 밝힙니다. 공개본 전체의 재배포는 제한합니다. 표 2.2의 네 가지 C-Space는 직접 그렸습니다.
- [Foundations of Computer Vision 저작권 안내](https://visionbook.mit.edu/copyright.html)는 교재 전체에 CC BY-NC-ND 4.0을 적용합니다. 저자가 별도 허락을 받아 실은 자료는 적용 대상에서 제외합니다.
- [NASA의 이미지 사용 안내](https://www.nasa.gov/nasa-brand-center/images-and-media/)는 교과서와 웹 페이지에 NASA의 이미지를 쓸 수 있고, 출처를 NASA로 밝히라고 적습니다. [어안렌즈 수업](/lessons/fisheye-lens)의 화성 사진은 이 조건으로 실었습니다. 원본 JPEG를 WebP로 바꿨습니다.
- 영문 위키백과의 핀홀과 에피폴라 기하(epipolar geometry) 그림은 각각 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)과 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 조건으로 사용했습니다. 원본과 같은 조건으로 WebP 파일을 제공합니다.
- [극좌표 실습](/lessons/polar-coordinates)에서 쓰는 Wikimedia Commons 원본 SVG와 LibreTexts 원본 PNG 두 개는 각각 저작자가 지정한 이용 조건을 따릅니다. 두 PNG는 비영리 이용으로 한정됩니다. 그림 아래에 저자와 출처, 라이선스를 표시했습니다.
- [방향 미분 실습](/lessons/directional-derivative#partials)에 실은 그림 세 장은 Gilbert Strang과 Edwin “Jed” Herman의 [OpenStax 교재를 실은 LibreTexts 14.6절](<https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/14:_Differentiation_of_Functions_of_Several_Variables/14.06:_Directional_Derivatives_and_the_Gradient>)에서 가져왔습니다. 2025년 2월 5일판의 [방향과 기울기](https://math.libretexts.org/@api/deki/files/7847/imageedit_1_5277199439.jpg?revision=1), [접평면](https://math.libretexts.org/@api/deki/files/7846/imageedit_5_4440389145.png?revision=1), [최대 증가와 감소](https://math.libretexts.org/@api/deki/files/3718/CNX_Calc_Figure_14_06_007.jpg?revision=1) 원본을 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)으로 제공합니다. 출처를 밝히고 비영리로 이용해야 하며, 그림을 수정해 공개할 때는 같은 조건이 적용됩니다.
- [원통좌표 실습](/lessons/cylindrical-coordinates)의 PNG 세 개는 원본을 그대로 사용했습니다. WillowW의 [세 좌표면](https://commons.wikimedia.org/wiki/File:Cylindrical_coordinate_surfaces.png)은 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), K. Kikkeri의 [세 방향의 단위 벡터](https://eng.libretexts.org/@api/deki/files/16250/m0096_fCylindricalCoordinates.png?revision=1)와 [원의 둘레](https://eng.libretexts.org/@api/deki/files/16252/m0096_Circle.png?revision=1)는 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)을 따릅니다.
- [구면좌표 실습](/lessons/spherical-coordinates)에는 Wikimedia Commons가 제공하는 PNG 두 장을 그대로 실었습니다. Dmcq와 Geek3의 [수학 표기](https://commons.wikimedia.org/wiki/File:3D_Spherical_2.svg)는 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)입니다. Andeggs의 [물리학 표기](https://commons.wikimedia.org/wiki/File:3D_Spherical.svg#Licensing)는 퍼블릭 도메인(public domain)입니다. K. Kikkeri의 [구면 위의 작은 조각](https://eng.libretexts.org/@api/deki/files/16258/m0097_fSphereArea.png?revision=1)은 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)이며 원본 PNG를 그대로 실었습니다.
- [Tretherington의 기온과 강수량 그림](https://commons.wikimedia.org/wiki/File:Mahalanobis-distance-location-and-scatter-methods.png)은 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 조건으로 원본 PNG를 그대로 사용했습니다.
- [Model Predictive Control의 판권면](https://sites.engineering.ucsb.edu/~jbraw/mpc/MPC-book-2nd-edition-4th-printing.pdf#page=4)은 복제에 출판사의 서면 허락을 요구합니다. 그림 2.2에서 다룬 입력 제한과 비용의 관계는 수업의 계산 예로 그렸습니다.
- [Deep Learning의 FAQ](https://www.deeplearningbook.org/)는 책의 전자 파일 배포를 제한합니다. 이 책과 대학 강의 노트에서 그림만 따로 배포할 수 있다는 허락은 확인하지 못했습니다.
- [YOLO v1](https://arxiv.org/abs/1506.02640v5)과 [COCO](https://arxiv.org/abs/1405.0312v3) 논문에 표시된 이용 조건은 arXiv에 논문을 배포할 권리를 부여합니다. 그림을 다른 곳에 실을 권한은 별도로 확인해야 합니다.

## 교재

| 도메인                          | 자료                                                            | 쓴 수업                                          |
| ------------------------------- | --------------------------------------------------------------- | ------------------------------------------------ |
| hades.mech.northwestern.edu     | Modern Robotics 교재 PDF(2017년 5월 공개본), 영상 목록, 정오표  | 수업 1, 2, 3, 4, 5, 6, 7 및 보충 수업            |
| modernrobotics.northwestern.edu | Modern Robotics 강의 사이트(영상마다 대본이 있음)               | 수업 4, 5, 6, 7 및 보충 수업                     |
| www.youtube.com, youtu.be       | Modern Robotics 강의 영상(Northwestern 공식 재생목록)           | 수업 1, 2, 3, 4                                  |
| github.com                      | Modern Robotics 라이브러리(NxRLab/ModernRobotics, MIT 라이선스) | 수업 1, 2, 3, 4, 5, 6, 7 및 보충 수업            |
| d2l.ai                          | [Dive into Deep Learning](https://d2l.ai/) 영문 웹판            | 확률, 머신러닝과 딥러닝, 소프트맥스, 컴퓨터 비전 |

### Dive into Deep Learning

딥러닝 주교재인 [Dive into Deep Learning(D2L)](https://d2l.ai/)의 각 절을 아래 실습과 연결했습니다. 절 번호는 2026년 12월 28일에 curl로 확인한 영문 2판 웹사이트를 따릅니다. 수업에 쓰는 복도, 거리 센서와 로봇 팔의 수치는 실습을 위해 정했습니다.

| D2L에서 읽을 곳                                                                                                                                                              | 수업에서 확인할 내용                                                                                                                                       |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [1.6절 확률과 통계](https://d2l.ai/chapter_preliminaries/probability.html)                                                                                                   | [센서가 울린 기록](/lessons/probability-basics#conditional)만 모으면 장애물이 있는 비율이 어떻게 바뀔까요?                                                 |
| [2.1절 선형 회귀](https://d2l.ai/chapter_linear-regression/linear-regression.html)와 [2.6절 일반화](https://d2l.ai/chapter_linear-regression/generalization.html)            | [직선의 절편](/lessons/ml-basics#update-bias)을 바꿀 때 [훈련 오차와 검증 오차](/lessons/ml-basics#compare-loss)가 함께 줄어들까요?                        |
| [3.1절 소프트맥스 회귀](https://d2l.ai/chapter_linear-classification/softmax-regression.html)                                                                                | [세 후보의 점수](/lessons/norm-softmax#softmax-and-sigmoid)를 합이 1인 확률로 바꿉니다.                                                                    |
| [4.1절 다층 퍼셉트론](https://d2l.ai/chapter_multilayer-perceptrons/mlp.html)과 [4.3절 역전파](https://d2l.ai/chapter_multilayer-perceptrons/backprop.html)                  | [은닉층의 출력](/lessons/ml-basics#hidden-layer)을 계산하고 [첫 층의 가중치](/lessons/ml-basics#backpropagation)까지 기울기를 거슬러 올라갑니다.           |
| [6.2절 영상의 컨볼루션](https://d2l.ai/chapter_convolutional-neural-networks/conv-layer.html)과 [20.3절 객체 검출](https://d2l.ai/chapter_computer-vision/bounding-box.html) | [필터를 뒤집었을 때](/lessons/gaussian-vision#isolated-dot)의 차이를 보고 [사과의 경계 상자](/lessons/yolo-robot-arm#detector-output)에서 중심을 구합니다. |

### Modern Robotics

- 판: 수업의 쪽수와 PDF 링크는 2017년 5월 3일 공개본(`MR.pdf`) 기준입니다. 위키의 [Modern Robotics](https://hades.mech.northwestern.edu/index.php/Modern_Robotics) 페이지가 지금 내려받게 하는 판은 2019년 12월 30일 개정판(`MR-v2.pdf`)입니다. 2026년 12월 4일에 수업 1, 2가 인용한 곳을 두 판에서 비교했습니다. 절, 식, 예제 번호와 PDF의 쪽 번호는 같습니다. 인쇄된 쪽 번호는 개정판이 2쪽 작습니다. 예를 들어 식 (4.14)는 2017년판 142쪽, 개정판 140쪽에 있습니다. 두 판의 목차(항목 200개)를 비교하면 쪽 차이는 위치마다 다릅니다. 3장부터 8.7절까지는 개정판이 2쪽 작습니다(8.4절만 1쪽). 8.8절부터는 개정판이 1\~2쪽 크고, 9장부터 13장까지는 2쪽 큽니다. 예를 들어 10.7절은 2017년판 392쪽, 개정판 394쪽입니다. 9장부터는 PDF의 쪽 번호도 4쪽 차이가 납니다. 그래서 쪽수를 다른 판으로 옮길 때는 그 판의 목차에서 다시 찾습니다.
- 정오표: 2017년판은 [Modern Robotics Errata, First Edition Version 1](https://hades.mech.northwestern.edu/index.php/Modern_Robotics_Errata,_First_Edition_Version_1), 개정판은 [Modern Robotics Errata](https://hades.mech.northwestern.edu/index.php/Modern_Robotics_Errata)입니다. 수업 1, 2가 인용한 식과 예제에 해당하는 항목은 없습니다. 수업 3이 인용한 예제 3.19에는 항목이 있습니다. 2017년판 97쪽의 $T_{ce}$는 셋째 행 넷째 열을 $130/\sqrt{2}$로 적었고, 정오표는 $160/\sqrt{2}$가 맞다고 적습니다. 정오표는 이 예제에 $T_{ad}$가 필요 없다는 점도 덧붙입니다. 2026년 12월 5일에 Octave로 다시 계산해 $160/\sqrt{2}$를 얻었고, 개정판 95쪽은 고쳐져 있습니다.
- [특이점과 조작성](/lessons/manipulability#velocity-ellipse)은 [교재 173쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=191)의 모터 속도 한계를 [특이점 영상](https://modernrobotics.northwestern.edu/nu-gm-book-resource/5-3-singularities/)과 [조작성 영상](https://modernrobotics.northwestern.edu/nu-gm-book-resource/5-4-manipulability/)의 원과 비교합니다.
- [팔의 정역학](/lessons/arm-statics#virtual-work)은 [교재 190쪽 식 (5.26)](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=208)과 [5.2절 영상](https://modernrobotics.northwestern.edu/nu-gm-book-resource/5-2-statics-of-open-chains/)의 외력 부호를 펜과 턱의 접촉으로 설명합니다.
- [손끝과 공간 원점의 속도](/lessons/twist-jacobians#one-joint)는 [교재 172쪽 식 (5.1)](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=190)의 두 열을 [5.1.1절 공간 자코비안](https://modernrobotics.northwestern.edu/nu-gm-book-resource/5-1-1-space-jacobian/) 및 [5.1.2절 물체 자코비안](https://modernrobotics.northwestern.edu/nu-gm-book-resource/5-1-2-body-jacobian/)의 5R 팔과 비교합니다.
- [URDF 입문](/lessons/urdf#link-tree)은 [4.2절 152쪽부터](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=170) 링크 트리와 UR5의 영점 좌표를 확인합니다. [ROS 2 Lyrical의 가동 모델](https://docs.ros.org/en/lyrical/Capabilities/Simulation/URDF/Building-a-Movable-Robot-Model-with-URDF.html)에서 회전과 직동의 범위를 대조합니다. 카메라를 달아 만든 작은 팔은 이 수업에서 정한 모델입니다.
- [손끝 기준 지수 곱](/lessons/body-poe#change-basis)은 [2017년판 교재 4.1.3절 149쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=167)의 식 (4.16)을 따릅니다. [같은 주제의 공식 영상](https://modernrobotics.northwestern.edu/nu-gm-book-resource/4-1-2-product-of-exponentials-formula-in-the-end-effector-frame/)은 4.1.2입니다. 교재 4.1.2절의 공간 3R 팔과 평면 3R 팔, 영상의 RPR 팔을 구분합니다.
- 영상 길이: 수업 3의 Chapter 3.3.1 영상(6분 22초)은 위키의 [영상 목록](https://hades.mech.northwestern.edu/index.php/Modern_Robotics_Videos)에 적힌 길이입니다. 2026년 12월 5일 클라우드 세션에서는 YouTube의 영상 페이지가 CAPTCHA로 막혀서 YouTube에 보이는 길이를 확인하지 못했습니다. 영상 목록의 길이는 수업 2에 적은 길이보다 1초 긴 곳이 있습니다. 3.2.3절 Part 1은 2:04와 2분 3초, 3.3.3절은 5:00과 4분 59초입니다. 그래서 학습자의 PC에서 YouTube의 길이를 다시 확인합니다. 수업 4의 6장 영상 세 편(4분 3초, 5분 4초, 4분 47초)과 2.5절 영상(1분 35초)도 영상 목록에 적힌 길이입니다. 6장 재생목록의 13분 54초는 세 편의 합과 같습니다. 2026년 12월 6일에도 YouTube는 열어 보지 않았습니다.
- 수업 4의 쪽: 2026년 12월 6일에 수업 4가 인용한 2장, 4장, 6장의 쪽을 두 판에서 비교했습니다. 2017년판의 PDF 쪽은 인쇄된 쪽에 18을 더한 값이고, 개정판은 20을 더한 값입니다. 그래서 4장과 6장은 PDF 쪽이 두 판에서 같고, 인쇄된 쪽은 개정판이 2쪽 작습니다. 예를 들어 6장 도입부는 2017년판 219쪽, 개정판 217쪽이고, PDF는 둘 다 237쪽입니다. 2장은 다릅니다. 예제 2.9와 그림 2.13은 두 판 모두 34쪽과 35쪽에 인쇄되어 있고, PDF 쪽은 2017년판 52, 53쪽, 개정판 54, 55쪽입니다. pdftotext로 뽑은 6장의 글을 쪽마다 비교했습니다. 두 판이 다른 곳은 그림 6.7의 첨자와 6.3절에서 식 (6.7) 다음 첫 문단뿐이고, 둘 다 아래 정오표의 항목을 고친 것입니다.
- 수업 4와 정오표: 2026년 12월 6일에 두 정오표를 끝까지 읽었습니다. 2017년판 정오표는 판 번호(oldid) 25785(2020년 4월 14일 마지막 수정), 개정판 정오표는 26871(2024년 6월 25일)입니다. 이 위키는 판 번호를 붙인 주소(`index.php?title=...&oldid=...`)에 curl로 접속하면 HTTP 403을 돌려주어서 번호만 적습니다. 6장의 항목은 6.3절 식 (6.7) 다음 첫 문장(트위스트(twist)라고 부른 행렬은 트위스트의 se(3) 행렬 표현이라는 것), 그림 6.7의 첨자($\theta_0$은 $\theta^0$), 인쇄판의 쉼표 하나와 겹쳐 쓴 단어("corresponds to to")입니다. 수업 4가 인용한 그림 6.1, 식 (6.1)\~(6.6), 예제 2.9, 그림 2.13, 예제 4.2, 연습문제 4.2, 그림 4.12, 연습문제 6.1에 해당하는 항목은 없습니다.

  ![SCARA의 joint 1, 2, 3 주위에는 회전 화살표가 있고 joint 4의 화살표는 아래를 향합니다. End-effector에는 위치 (x, y, z)와 방향 φ가 표시되어 있습니다.](../../packages/widgets/src/modern-robotics/figure-2-13.webp "figure:2.13")
  ![연습문제 4.2의 홈 자세. 수평 링크 ℓ₁과 ℓ₂는 y₀ 방향으로 펴져 있고, 끝의 좌표계 {b}는 기준 좌표계 {0}보다 ℓ₀만큼 높습니다. 직동 joint 4의 양의 방향은 위쪽입니다.](../../packages/widgets/src/modern-robotics/figure-4-12.webp "figure:4.12")
  ![그림 6.1(a). 고리 모양 작업공간에서 실선과 점선의 2R 팔이 같은 목표점에 닿습니다.](../../packages/widgets/src/modern-robotics/figure-6-1a.webp "figure:6.1")
  ![그림 6.1(b). 두 링크와 목표점까지의 선분이 이루는 삼각형에 밑동의 각 α, 팔꿈치 안쪽 각 β, 목표 방향각 γ가 표시되어 있습니다.](../../packages/widgets/src/modern-robotics/figure-6-1b.webp "figure:6.1")
  ![뉴턴 방법의 첫 단계에서 θ₀에 그은 접선이 가로축과 만나는 점을 다음 추정값 θ₁로 정합니다. 공개본은 반복 횟수를 아래 첨자로 표시합니다.](../../packages/widgets/src/modern-robotics/figure-6-7.webp "figure:6.7")

- 강의 사이트: modernrobotics.northwestern.edu의 영상 페이지마다 영상의 대본(transcript)이 있습니다. 수업 4는 [6.2절 Part 2 페이지](https://modernrobotics.northwestern.edu/nu-gm-book-resource/6-2-numerical-inverse-kinematics-part-2-of-2/)를 링크합니다. 대본은 수치 역기구학을 "a 4-joint RRRP arm"에 적용하고, 4번 반복한 뒤 남은 오차가 눈에 보이지 않는다고 말합니다. 이 팔을 SCARA라고 부르지는 않습니다. 2026년 12월 6일 클라우드 세션에서 curl로 받았습니다. 수업 4의 `NewtonIkSteps`는 이 반복을 수업의 팔로 다시 계산합니다(2026년 12월 22일). 대본에는 링크의 길이와 joint 값이 없어 수업의 값을 썼습니다.
- 틀린 곳: 6장에서 찾은 세 곳이고, 두 정오표 모두에 없습니다(2026년 12월 6일 확인). 앞의 두 곳은 쪽 그림에서 문장을 확인했습니다.
  - 2017년판 221쪽(개정판 219쪽)의 "If $x^2 + y^2$ lies outside the range $[L_1 - L_2, L_1 + L_2]$ then no solution exists."는 길이의 제곱을 길이와 비교합니다. 219쪽이 적은 workspace의 반지름과 맞추면, $\sqrt{x^2 + y^2}$가 이 범위 밖에 있을 때 해가 없습니다. $L_1 < L_2$이면 안쪽 반지름이 $L_2 - L_1$이므로 $|L_1 - L_2| \le \sqrt{x^2 + y^2} \le L_1 + L_2$로 씁니다. 수업 4는 근호를 넣어 적고 이 문장을 경고 상자에 실었습니다.
  - 6.5절 Summary(2017년판 235쪽, 개정판 233쪽)는 반복식을 $\dot\theta^{i+1} = \theta^i + J^\dagger(\theta^i)\mathcal{V}$로 적었습니다. 왼쪽의 점(dot)이 잘못 들어갔습니다. 230\~231쪽과 부록 A는 $\theta^{i+1}$로 씁니다.
  - 예제 6.1의 표(2017년판 232쪽)는 둘째 반복($i = 2$)의 $\mathcal{V}_b$를 $(-0.004, 0.000, -0.004)$로 적었습니다. Octave 8.4.0에서 저장소의 `IKinBody`와 같은 반복을 하면 $(-0.003486, 0.000349, -0.003486)$이고, 셋째 자리에서 반올림하면 $-0.003$입니다. 교재처럼 반올림한 $T_{sd}$로 계산해도 $(-0.003495, 0.000348, -0.003474)$입니다. 셋째 자리의 반올림 차이이고, 세 번 반복한 뒤 허용 오차 안에 든다는 결론은 같습니다.
- 틀린 곳: 2017년판 예제 4.1(4.1.2절)의 표는 joint 3의 $v_3$을 $(0, L_2, 0)$으로 적었습니다. 바로 위 본문의 계산 $v_3 = -\omega_3 \times q_3 = (0, -L_2, 0)$이 맞습니다. 개정판의 표는 고쳐져 있습니다.
- 틀린 곳: 부록 D(Optimization and Lagrange Multipliers)의 마지막 예는 2017년판 598쪽, 개정판 600쪽에 있습니다. 등식 제약 $Ax = b$ 아래에서 $\frac{1}{2}x^{\mathsf T}Qx + c^{\mathsf T}x$를 최소로 만드는 문제입니다. 교재는 필요조건 $Qx + A^{\mathsf T}\lambda = -c$, $Ax = b$의 해를 $x = Gb + (I - GA)Q^{-1}c$, $\lambda = Bb + BAQ^{-1}c$로 적었습니다. 여기서 $B = (AQ^{-1}A^{\mathsf T})^{-1}$, $G = Q^{-1}A^{\mathsf T}B$입니다. 필요조건을 직접 풀면 $x = Gb - (I - GA)Q^{-1}c$, $\lambda = -Bb - BAQ^{-1}c$입니다. 교재의 해를 넣으면 $Ax = b$는 성립합니다. 그러나 $Qx + A^{\mathsf T}\lambda$는 $2A^{\mathsf T}Bb + c$가 되어 $-c$와 다릅니다. 2026년 12월 5일에 임의의 $Q$, $A$, $b$, $c$로 필요조건의 연립방정식을 풀어 비교했고, 고친 식과 일치했습니다. 같은 문단의 $Q \in \mathbb{R}^n$은 $Q \in \mathbb{R}^{n \times n}$이 맞습니다. positive-definite의 조건 $x^{\mathsf T}Qx > 0$도 $x \ne 0$인 $x$에만 요구합니다. 두 판의 정오표에는 이 항목이 없습니다(2026년 12월 5일 확인).
- [파티클 필터 실습](/lessons/particle-filter)은 [13.4절 영상과 대본](https://modernrobotics.northwestern.edu/nu-gm-book-resource/13-4-odometry/)과 [2017년판 546\~548쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=564)의 오도메트리(odometry)를 사용합니다. 바퀴가 미끄러지면 바퀴 회전량으로 계산한 위치에 오차가 쌓입니다. 546쪽은 외부 센서로 이 오차를 줄이는 방법으로 칼만 필터와 파티클 필터를 소개합니다. [그림 13.22와 식 (13.34)](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=565), 식 (13.35)에서 양쪽 바퀴가 나란히 구를 때의 이동 거리를 구했습니다. [첫 쪽의 그림 사용 안내](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=1)에 따라 원본 그림 아래에 출처를 적었습니다.
- [칼만 필터 실습](/lessons/kalman-filter)은 [2017년판 13.4절 첫 문단](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=564)에서 제안한 오도메트리와 거리 센서의 결합을 직접 계산합니다. [13.4절 영상](https://youtu.be/eQ9E0Zvp9jw)과 [대본](https://modernrobotics.northwestern.edu/nu-gm-book-resource/13-4-odometry/)에서 바퀴 회전량으로 이동 거리를 구합니다. 교재 547쪽 그림 13.22와 식 (13.34), 548쪽 식 (13.35)를 사용합니다. 센서의 높이와 오차, 복도의 길이는 센서 두 가지를 비교하기 위해 정한 실습값입니다.
- [MuJoCo 실습](/lessons/mujoco-wasm)에서는 [137쪽과 138쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=155)의 평면 3R 팔에 [432쪽 식 (11.39)](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=450)의 고정 목표 PD 제어를 적용했습니다. [11.4절 첫 영상](https://modernrobotics.northwestern.edu/nu-gm-book-resource/11-4-motion-control-with-torque-or-force-inputs-part-1-of-3/)과 [세 번째 영상](https://modernrobotics.northwestern.edu/nu-gm-book-resource/11-4-motion-control-with-torque-or-force-inputs-part-3-of-3/)의 대본을 2026년 12월 18일에 curl로 읽었습니다.
- [극좌표 실습](/lessons/polar-coordinates)에서는 [6장 219쪽과 220쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=237)의 atan2와 목표 방향을 [영상 및 대본](https://modernrobotics.northwestern.edu/nu-gm-book-resource/inverse-kinematics-of-open-chains/)으로 확인했습니다. [3.3.1절 대본](https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-3-1-homogeneous-transformation-matrices/)의 회전과 평행이동을 [13.3.1.4절 526쪽 식 (13.19)](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=544)처럼 평면에서 계산합니다. [13.3.1절 영상과 대본](https://modernrobotics.northwestern.edu/nu-gm-book-resource/13-3-1-modeling-of-nonholonomic-wheeled-mobile-robots/)은 차체의 위치와 방향을 설명합니다. 교재에서는 차체의 고정점을 다루며 수업에서는 한 시점에 관측한 랜드마크에 적용합니다.
- [원통좌표 실습](/lessons/cylindrical-coordinates)에서 [5장 도입부](https://modernrobotics.northwestern.edu/nu-gm-book-resource/velocity-kinematics-and-statics/)와 [5.3절 Singularities](https://modernrobotics.northwestern.edu/nu-gm-book-resource/5-3-singularities/)의 대본을 참고했습니다. 2026년 12월 19일에 curl로 확인했습니다. 영상은 평면 로봇 팔에서 End-effector가 순간적으로 움직일 수 있는 방향이 줄어드는 경우를 다룹니다. 수업에서는 이 원리를 원통좌표로 움직이는 팔에 적용합니다. $r=0$에서 밑동만 돌리면 End-effector의 방향은 바뀌어도 위치는 그대로입니다. 여기서는 위치에 대한 자코비안(Jacobian)을 봅니다.
- [비유클리드 기하 실습](/lessons/non-euclidean)은 [2.3절 23\~28쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=41)과 [10.1절 353쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=371)에서 출발합니다. 회전 joint의 각도 범위가 어떻게 이어지는지 확인한 다음 자유공간 안에서 경로의 길이를 비교합니다.
- [SLAM 실습](/lessons/slam)은 [2017년판 13.4절](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=564)의 바퀴 이동과 랜드마크 관측을 사용합니다. [공식 영상과 대본](https://modernrobotics.northwestern.edu/nu-gm-book-resource/13-4-odometry/) 및 547쪽 그림 13.22, 식 (13.34), 548쪽 식 (13.35)로 직진과 후진 거리를 구합니다. 랜드마크의 위치까지 함께 추정하는 과정은 Durrant-Whyte와 Bailey의 튜토리얼과 MIT 16.412J 강의로 보충했습니다.

  ![차체 중심에서 왼쪽과 오른쪽 바퀴까지의 거리는 각각 d입니다. 두 바퀴는 차체의 x축을 따라 앞으로 구릅니다.](../../packages/widgets/src/modern-robotics/figure-13-22.webp "figure:13.22")

- [가상 포텐셜 필드 실습](/lessons/virtual-potential-fields)은 [10.6절 영상과 대본](https://modernrobotics.northwestern.edu/nu-gm-book-resource/10-6-virtual-potential-fields/)(5분 9초)과 [2017년판 386\~392쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=404)(PDF 404\~410쪽)을 따릅니다. 영상 페이지의 HTML을 읽고 두 판의 PDF에서 10.6절 전체를 대조했습니다. 388쪽 그림 10.21은 세 장애물의 예입니다. 수업에서는 장애물을 둘로 줄이고 389쪽 식 (10.5) 아래의 영향 범위가 있는 포텐셜을 씁니다. 2026년 12월 22일에는 영상에 나오는 두 경로를 계산으로 다시 만들었습니다. 영상 화면은 싣지 않았습니다. 원 세 개는 그림 10.21과 비슷하게 새로 놓았고 장애물의 높이는 387쪽 식 (10.3)으로 구했습니다.

  ![왼쪽에 작은 원 두 개, 오른쪽 아래에 큰 원 하나가 있습니다. 가운데 더하기 기호가 목표입니다. 포텐셜의 높이, 등고선과 힘의 방향을 비교하면 작은 원 두 개 왼쪽에도 주변보다 낮은 곳이 보입니다.](../../packages/widgets/src/modern-robotics/figure-10-21.webp "figure:10.21")

  - 대본 셋째 문단에서 힘과 기울기가 같다고 하는 부분에는 음수가 빠져 있습니다. 둘째 문단과 교재의 $F=-\nabla P$를 따릅니다. [2017년판 정오표 10장](https://hades.mech.northwestern.edu/index.php/Modern_Robotics_Errata,_First_Edition_Version_1#Chapter_10)은 387쪽 식 (10.4)와 10.6.4절의 감쇠 항을 $-B\dot q$로 고칩니다.
  - [개정판 정오표 10장](https://hades.mech.northwestern.edu/index.php/Modern_Robotics_Errata#Chapter_10)은 10.6.3절 두 번째 표시식의 미분 변수를 고칩니다. 제어점의 위치로 미분해야 그 점에 작용하는 힘을 얻습니다. 처음부터 $q$로 미분하면 자코비안의 전치가 이미 들어 있습니다.

- 수업 5, 6의 쪽: 2017년판의 PDF 쪽은 인쇄된 쪽에 18을 더한 값입니다. 수업 5는 1장 3쪽, 정의 2.1(12쪽), 2.3절(23\~28쪽), 표 2.2(26쪽), 2.5절의 workspace 정의(33쪽), 10.1절(353쪽), 10.2.1절과 그림 10.2(358\~359쪽), 연습문제 10.2(398쪽)를 인용합니다. 수업 6은 10.2.3절(364쪽), 10.2.4절과 Algorithm 10.1(365\~368쪽), 10.4절(369\~370쪽), 그림 10.10과 10.11(371쪽), 10.6.2절(389쪽)을 인용합니다. 개정판의 쪽은 아직 비교하지 않았습니다.
- 수업 5, 6과 정오표: 2026년 12월 8일에 두 정오표를 다시 끝까지 읽었습니다. 이날은 위키의 API와 curl이 HTTP 403을 돌려주었고, headless Chromium으로는 열렸습니다. 2017년판 정오표의 2장 항목은 명제 2.2(Grübler 공식)와 예제 2.3의 철자이고, 10장 항목은 식 (10.4)와 10.6.4절의 부호입니다. 개정판 정오표의 2장 항목은 그림 2.9의 왼쪽 그림에서 굵은 선분이 b의 괄호 밖으로 나가면 안 된다는 것이고, 10장 항목은 10.6.3절의 식입니다. 수업 5는 그림 2.9를 열린 구간과 직선의 위상이 같다는 설명에만 씁니다. 아래 수업 5, 6의 틀린 곳은 두 정오표에 없습니다.

  ![양 끝이 열린 구간을 반원으로 구부리고 중심에서 뻗은 반직선으로 반원 위의 각 점을 직선 위의 한 점에 대응시킵니다.](../../packages/widgets/src/modern-robotics/figure-2-9.webp "figure:2.9")
  ![평면 위의 점은 (2, 1), 구면 진자는 경도 30°와 위도 30°, 2R 로봇 팔은 토러스 위의 두 각 (0, π/2), 손잡이는 원기둥 옆면에서 직선 위치 1과 회전각 π/6으로 나타냈습니다. 각 공간의 주황색 점에서 파란 선을 따라가면 첫째 좌표만, 초록 선을 따라가면 둘째 좌표만 바뀝니다.](../../packages/widgets/src/diagrams/table-2-2.svg "figure:table-2.2")

- 틀린 곳(수업 5): 2017년판 25쪽(2.3.1절)은 3차원 공간 속 강체의 C-Space를 $\mathbb{R}^3 \times S^2 \times S^1$로, 28쪽 각주 4는 회전 전체의 공간을 $S^2 \times S^1$로 씁니다. 차원 6은 맞지만 위상이 다릅니다. $SO(3)$는 3차원 실사영공간 $\mathbb{RP}^3$과 위상이 같고 기본군(fundamental group)의 원소가 2개입니다. $S^2 \times S^1$의 기본군은 정수 전체 $\mathbb{Z}$입니다(아래 영문 위키백과 3D rotation group). 영문 위키백과 Configuration space (physics), WPI RBE 550 L06 10쪽, Illinois ECE 470 1강의 5번 슬라이드는 $\mathbb{R}^3 \times SO(3)$로 씁니다. 수업 5는 이 내용을 경고 상자에 실었습니다.
- 틀린 곳(수업 5): 27쪽의 "theses choices"는 "these choices"의 오타입니다. 4쪽과 2장 요약(37쪽)은 "implicit parametrization", 2.3.2절은 "implicit representation"이라고 써서 이름이 섞여 있습니다. 수업 5는 암시적 표현(implicit representation)으로 씁니다.
- 틀린 곳(수업 6): 366쪽은 낙관적인 남은 비용을 쓰면 가장 짧은 경로를 얻는다고 씁니다("Using an optimistic cost-to-go ensures an optimal solution"). Algorithm 10.1의 9행은 CLOSED의 노드를 다시 열지 않으므로, 허용성(admissibility)만으로는 이것이 보장되지 않고 일관성(consistency)이 필요합니다. 노드 네 개의 반례(S와 A 사이 6, S와 B 사이 3, A와 B 사이 2, A와 G 사이 2, $h(B) = 4$, 나머지 $h = 0$)에서 Algorithm 10.1은 비용 8의 경로를 돌려주고, 가장 짧은 경로의 비용은 7입니다. 2026년 12월 8일에 Octave와 저장소의 TypeScript 구현으로 돌려 확인했습니다. 교재가 예로 드는 직선거리와 4방향 격자의 맨해튼 거리는 일관적이라서 교재의 예에는 영향이 없습니다. 수업 6의 반례 절에 실었습니다.
- 부정확한 곳(수업 6): 366쪽은 남은 비용을 정확히 알면 A*가 꼭 필요한 만큼의 노드만 탐색한다고 씁니다. OPEN에서 값이 같은 노드를 꺼내는 순서에 따라 달라지는 말입니다. 수업 6은 $h$가 작은 노드를 먼저 꺼내므로 경로 위의 노드만 확장합니다.
- 부정확한 곳(수업 6): 370쪽은 정수 계산을 위해 비용 5와 7을 쓸 수 있다고 씁니다. $7/5 = 1.4$는 $\sqrt{2}$보다 1.0% 작아서, 이때 유클리드 거리의 5배를 휴리스틱으로 쓰면 대각선 한 걸음을 $5\sqrt{2} \approx 7.07 > 7$로 크게 어림합니다. 옥타일 거리를 같은 비용으로 바꾼 식을 써야 합니다. 수업 6의 확인 문제 2입니다.
- 빠진 곳(수업 6): 10.4절의 글은 joint 각도가 0과 $2\pi$에서 이어지는 것을 휴리스틱에 넣으라고 쓰지 않습니다. 10.4절 영상과 Illinois ECE 470 20강의 13번 슬라이드는 넣습니다. 수업 6은 각 축의 차이를 짧은 쪽으로 잽니다.

  ![위쪽은 가운데 점의 상하좌우 이웃 4개를, 아래쪽은 대각선까지 포함한 이웃 8개를 선으로 연결합니다.](../../packages/widgets/src/modern-robotics/figure-10-10a.webp "figure:10.10(a)")
  ![가로로 두 칸, 세로로 한 칸 떨어진 두 점 사이에서 유클리드 거리는 빗변의 길이이고 맨해튼 거리는 두 직각변의 길이의 합입니다.](../../packages/widgets/src/modern-robotics/figure-10-10b.webp "figure:10.10(b)")
  ![2R 로봇 팔의 격자 경로가 왼쪽 아래 출발점에서 아래쪽 가장자리를 넘어 위쪽에서 이어지고 회색 장애물을 돌아 목표에 닿습니다.](../../packages/widgets/src/modern-robotics/figure-10-10c.webp "figure:10.10(c)")
  ![가운데 목표 칸의 점수는 0입니다. 회색 장애물을 피해 상하좌우로 움직일 때 목표까지 필요한 최소 걸음 수가 각 칸에 적혀 있습니다.](../../packages/widgets/src/modern-robotics/figure-10-11.webp "figure:10.11")

- 수업 5, 6의 Scene: 그림 10.2의 장애물 A, B, C는 삼각형입니다. 수업 5, 6은 원판 장애물을 그리는 Illinois ECE 470 20강을 따랐습니다. 그래서 C-Space 장애물의 모양과 격자점의 개수는 수업의 Scene에서 잰 값이고, 교재 그림과 비교하지 않습니다.
- 수업 5, 6의 영상: 2.3.1절(4분 36초), 2.3.2절(3분 51초), 10.2.1절(4분 43초), 10.2.3절(2분 24초), 10.2.4절(9분 25초), 10.4절(4분 25초)입니다. 강의 사이트의 영상 페이지에는 길이가 없어서 2026년 12월 7일에 YouTube의 lengthSeconds 값을 적었습니다. 10.2.1절 영상은 그림 10.2의 연결 성분 세 개가 가장자리를 붙여 어떻게 이어지는지 설명합니다. 10.2.1절 페이지의 주소는 `10-2-c-space-obstacles/`이고 제목은 "10.2.1."로 시작합니다. 2.3.1절 영상은 위상이 같다는 것을 "smoothly deformed"로 말하고, 교재는 "continuously deformed"로 씁니다. 수업은 교재의 정의를 씁니다. 2026년 12월 22일에 `AStarSteps`는 10.2.4절 대본의 탐색을, `PoleCrossing`은 2.3.2절 대본과 27쪽의 설명을 다시 계산했습니다. 10.2.4절 대본은 엣지 비용 일곱 개와 휴리스틱을 말하고 노드 2와 3 사이의 비용은 말하지 않습니다. 이 비용은 수업에서 12로 정했습니다. `GluedPatches`는 26쪽의 표 2.2를 다시 그렸습니다.

  ![2R 로봇 팔이 삼각형 장애물 A, B, C를 피하는 동안의 자세와 두 joint 각도로 그린 C-Space의 경로가 같은 번호로 이어집니다.](../../packages/widgets/src/modern-robotics/figure-10-2.webp "figure:10.2")

- 수업 7의 쪽: 수업 7은 3.4절(108\~109쪽), 12.1.7.2절과 예 12.7(480\~481쪽), 12.1.7.3절(482\~483쪽), 12.2.1절(484\~487쪽), 12.2.2절(487\~489쪽), 12.2.3절(489\~491쪽), 정리 12.8(491쪽), 12.2.3.2절(494쪽)을 인용합니다. 2017년판의 PDF 쪽은 인쇄된 쪽에 18을 더한 값입니다. 개정판에서는 그림 12.22가 492쪽, 12.2.3.2절이 496쪽에 있습니다. 2026년 12월 15일에 pdftotext로 뽑은 두 판의 글에서 쪽 머리말과 쪽 끝의 판 표시로 확인했습니다.
- 수업 7과 정오표: 2026년 12월 15일에 두 정오표를 다시 끝까지 읽었습니다. 2017년판 정오표의 12장 항목은 세 개입니다. 예 12.4의 렌치 성분을 $(f_x, f_y, m_z)$ 순서로 잘못 적었다는 것(맞는 순서는 $(m_z, f_x, f_y)$), 그림 12.14 설명의 "rotation if possible"("rotation is possible"이 맞음), 온라인판 예 12.11의 문장입니다. 개정판 정오표에는 12장 항목이 없습니다. 수업 7이 인용한 식 (3.93), (12.14), (12.16), 예 12.7, 그림 12.18, 12.19, 12.22, 정리 12.8에 해당하는 항목은 없습니다.

  ![(a)부터 (c)까지는 삼각형을, (d)와 (e)는 세로와 가로로 긴 타원을, (f)는 양쪽이 오목한 물체를 손가락으로 잡습니다.](../../packages/widgets/src/modern-robotics/figure-12-14.webp "figure:12.14")
  ![(a)는 접촉 법선을 축으로 하는 마찰 원뿔입니다. (b)는 옆에서 본 마찰각 α를, (c)는 원뿔 안에 꼭 맞는 사각뿔을 보여 줍니다.](../../packages/widgets/src/modern-robotics/figure-12-18.webp "figure:12.18")
  ![윗줄은 원판과 바닥이 한 점에서 접촉할 때의 마찰 원뿔과 렌치 원뿔입니다. 아랫줄은 두 접촉점의 마찰 원뿔과 네 모서리 렌치가 만드는 합성 렌치 원뿔입니다.](../../packages/widgets/src/modern-robotics/figure-12-19.webp "figure:12.19")

- 틀린 곳(수업 7): 그림 12.22의 설명(2017년판 490쪽, 개정판 492쪽)은 두 손가락으로 정삼각형을 force closure로 쥘 수 있는 조건을 "μ ≥ tan 30° ≈ 0.577"로 씁니다. $\mu = \tan 30°$이면 두 마찰 원뿔의 위쪽 모서리가 정확히 수평이라서 위를 향하는 렌치가 없고, (12.14)에 해가 없습니다. 맞는 조건은 $\mu > \tan 30°$입니다. 같은 쪽 12.2.3.1절의 시야선(line of sight)도 두 접촉점을 잇는 직선이 두 마찰 원뿔의 안쪽(inside)에 있을 것을 요구합니다. 아래 Stanford CS237B 16쪽판 노트 7쪽의 방주 14도 원점이 grasp wrench space의 경계에 있으면 force closure가 아니라고 씁니다. 2026년 12월 15일에 학습자 PC의 Octave 11.3.0에서 `glpk`로 (12.14)를 풀어 $\mu = \tan 30°$에서는 해가 없고 그보다 조금 크면 해가 있는 것을 확인했습니다(`packages/kinematics/fixtures/friction.json`의 `triangle.boundary`). 클라우드 세션의 Octave 8.4.0도 같은 판정을 냈습니다. 저장소의 TypeScript와 수업의 행렬식 공식도 같은 결과를 줍니다. 두 판의 정오표에 없습니다. 수업 7은 이 내용을 경고 상자에 실었습니다.

  ![두 손가락으로 정삼각형을 쥡니다. (a)에서는 두 마찰 원뿔이 좁고, (b)에서는 두 접촉점을 잇는 점선이 양쪽 원뿔 안을 지납니다.](../../packages/widgets/src/modern-robotics/figure-12-22.webp "figure:12.22")

- 수업 7의 영상: 강의 사이트의 12.1.7절, 12.2.1절, 12.2.2절, 12.2.3절 영상 페이지를 링크합니다. 2026년 12월 15일 클라우드 세션에서 curl로 받아 12.1.7절, 12.2.1절, 12.2.3절의 대본을 끝까지 읽었습니다. 12.2.1절 대본은 사각뿔 근사를 원뿔보다 작은 근사("an underapproximation")라고 부르고, 테플론이나 얼음은 마찰 계수가 0에 가깝고 고무는 1 근처라고 말합니다. 12.2.3절 대본은 force closure가 접촉 위치, 접촉 법선, 마찰 계수에만 달려 있다고 말하고, 손가락 끝이 말랑하면 두 손가락으로도 공간의 force closure를 만들 수 있다고 덧붙입니다. 12.2.2절 페이지는 제목만 확인했습니다. 영상 길이는 적지 않았습니다. 같은 날 YouTube 영상 페이지가 클라우드 세션에는 Google의 자동 요청 차단 페이지(HTTP 429)를, 학습자 PC에는 봇이 아님을 확인하라는 로그인 요구(`LOGIN_REQUIRED`)를 돌려주어 그 자리에서 멈췄습니다.
- [라그랑주 역학 수업](/lessons/lagrangian-mechanics)은 Modern Robotics 8장의 첫머리와 [8.1절 271\~282쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=289)을 따릅니다. 2017년 5월 공개본과 2019년 12월 개정판을 낱말 단위로 비교했습니다. 8.1절의 PDF 쪽은 두 판이 같고, 인쇄된 쪽은 개정판이 2쪽 작습니다. joint의 마찰은 314쪽, End-effector가 미는 힘은 315쪽, 제어기는 429쪽 식 (11.35)와 432쪽 식 (11.37)에서 가져왔습니다. End-effector에서 느껴지는 무게는 281쪽 식 (8.21)이고, 이 무게의 타원은 282쪽에 있습니다. 그림 8.2는 출처를 적고 원본을 실었습니다.
  - 277쪽 식 (8.14)의 왼쪽 $\mathcal K(\theta)$는 $\mathcal K(\theta,\dot\theta)$입니다. [2017년판 정오표](https://hades.mech.northwestern.edu/index.php/Modern_Robotics_Errata,_First_Edition_Version_1)에 있고 개정판에서는 고쳤습니다.
  - 433쪽은 $\dot M-2C$의 성질을 Proposition 8.1.2라고 부릅니다. 맞는 이름은 8.1.2절에 있는 Proposition 8.1입니다. 두 판이 모두 같고 정오표에는 없습니다.

  ![팔꿈치를 90도로 굽힌 두 링크 팔이 세 번 그려져 있습니다. joint 1만 돌면 끝점의 가속도가 joint 1을, joint 2만 돌면 joint 2를 향합니다. 둘 다 돌면 두 가속도에 코리올리 가속도가 아래로 더해집니다.](../../packages/widgets/src/modern-robotics/figure-8-2.webp "figure:8.2")

- [Practice Exercises for Modern Robotics](https://hades.mech.northwestern.edu/images/e/ef/MR_practice_exercises.pdf#page=59)(2018년 12월 6일, 108쪽)에서는 문제 8.1을 혼자 풀 문제로 소개합니다. 문제는 55쪽, 풀이는 62쪽에서 시작합니다. 출처를 적으면 원본 내용을 다시 쓸 수 있습니다.
  - 63쪽 풀이 8.1(h)는 $\theta_1=0$일 때 End-effector의 위치를 $(0,\theta_2)$로 적었습니다. $(\theta_2,0)$이 맞고, 그 아래의 행렬은 바르게 적혀 있습니다.
  - 67쪽 풀이 8.9의 위치에너지에는 중력가속도가 빠져 있고 $\frac12$이 잘못 붙어 있습니다. 68쪽과 71쪽의 풀이 8.11에도 틀린 행렬 이름과 빠진 항이 있지만, 마지막 토크는 식 (8.9)와 같습니다.
- 강의 영상 8.1절 [1부](https://modernrobotics.northwestern.edu/nu-gm-book-resource/chapter-8-1-lagrangian-formulation-of-dynamics-part-1-of-2/)(6분 41초)와 [2부](https://modernrobotics.northwestern.edu/nu-gm-book-resource/8-1-lagrangian-formulation-of-dynamics-part-2-of-2/)(5분 35초), [8.1.3절](https://modernrobotics.northwestern.edu/nu-gm-book-resource/8-1-3-understanding-the-mass-matrix/)(5분 21초)은 대본을 끝까지 읽었습니다. 화면은 보지 못했습니다. 길이는 위키의 영상 목록에 적힌 값입니다.
  - 1부 대본의 theta_i-squared는 각속도의 제곱으로 읽습니다.
  - 2부는 속도 항을 운동량의 변화로 설명합니다. 그림으로는 좋지만 값은 힘과 다릅니다. 질량 $m(x)$가 위치에 따라 변할 때 힘은 $m\ddot x+\frac12m'\dot x^2$이고, 운동량이 1초에 변하는 양은 $m\ddot x+m'\dot x^2$입니다.
- [해밀턴 역학 수업](/lessons/hamiltonian-mechanics)에서는 Modern Robotics 2017년판 [8.5절 298\~300쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=316)의 적분 알고리즘과 319\~320쪽의 `EulerStep`, `ForwardDynamicsTrajectory`를 다룹니다. 299쪽의 식은 각도와 속도를 모두 한 걸음 전의 값으로 고치는 명시적 오일러입니다. 라이브러리의 `ForwardDynamicsTrajectory`로 joint가 둘인 팔을 0.01초 간격으로 떨어뜨려 보니 에너지가 5초 동안 약 7.2 J 늘었습니다. 300쪽은 RK4 같은 고차 방법을 권합니다. 책의 오류는 아니며, 수업에서는 이 차이를 직접 봅니다.
- [8.5절 영상과 대본](https://modernrobotics.northwestern.edu/nu-gm-book-resource/8-5-forward-dynamics-of-open-chains/)은 모터와 마찰을 뺀 팔의 에너지가 거의 일정한지 보아 시뮬레이터를 검사합니다. 같은 검사를 수업의 진자와 MuJoCo 실습에 썼습니다.
- [8.1절 272쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=290)에서 토크와 각속도의 곱이 일률이라는 설명을 가져왔습니다.
- [순찰 길 수업](/lessons/eulerian-path)은 Modern Robotics 2017년판 [10.2.3절 364쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=382)의 노드, 엣지, 행렬 표현에서 출발합니다. 이 행렬은 두 노드 사이에 값을 하나만 적으므로 나란한 복도 두 개를 나타내지 못합니다. GNU Octave 예제는 복도의 수와 거리를 두 행렬에 나눠 적습니다. [304쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=322)에서는 joint마다 달린 엔코더를 확인했습니다.
  - 364쪽은 행렬의 값이 0이거나 음수이면 엣지가 없다고 하고, 365쪽의 `cost` 행렬은 음수일 때만 없다고 합니다. 2019년 12월 개정판의 두 문장도 같고 정오표에는 항목이 없습니다. 코드를 쓸 때는 0의 뜻을 먼저 정해야 합니다.
  - 364쪽과 [10.2.3절 영상의 대본](https://modernrobotics.northwestern.edu/nu-gm-book-resource/10-2-3-graphs-and-trees/)은 트리를 방향이 있는 그래프로 정의합니다. 수업의 신장 트리에는 방향이 없습니다. 대본은 2026년 12월 22일에 curl로 받아 끝까지 읽었습니다.
- [흐름 읽기 수업](/lessons/flow-descriptions)은 Modern Robotics 3.3.2절(97\~102쪽)을 씁니다. 99쪽 식 (3.73) 다음의 설명은 $v_s$를 고정 좌표계의 원점에 있는 물체 위의 점의 속도라고 풀이합니다. 101\~102쪽 예제 3.23의 자동차로 같은 값을 계산합니다. 강의 영상은 [3.3.2 Twists (Part 1 of 2)](https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-3-2-twists-part-1-of-2/)입니다.
- 2017년 5월 공개본과 2019년 12월 개정판을 비교했습니다. 100쪽 식 (3.76) 다음의 식은 $[\mathcal V_s]$에서 대괄호가 빠졌고, 97쪽 예제 3.19의 $130/\sqrt2$는 $160/\sqrt2$입니다. 두 곳 모두 2017년판 정오표에 있고 수업에는 쓰지 않았습니다.
- [CHOMP 수업](/lessons/chomp)은 2017년판 [357쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=375)의 최적화 방법 소개, [10.6.3절 391쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=409)의 자코비안의 전치로 joint에 거는 힘을 구하는 식, [10.7절 392쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=410)을 씁니다. [10.7절 영상의 대본](https://modernrobotics.northwestern.edu/nu-gm-book-resource/10-7-nonlinear-optimization/)도 끝까지 읽었습니다. 점마다 부호 있는 거리를 재는 방법과, RRT로 찾은 거친 경로를 최적화로 다듬는 조합이 나옵니다. 인용한 쪽에서는 틀린 곳을 찾지 못했습니다. 10.6절의 식 (10.4)와 10.6.4절에는 정오표의 수정이 있으며 수업은 이 부분을 쓰지 않습니다.
- [물건을 쥐지 않고 옮기는 수업](/lessons/manipulation)은 2017년판 [12.3절 494\~501쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=512)의 예 12.9부터 12.12까지를 따릅니다. 2026년 12월 23일에 본문을 끝까지 다시 읽고 식 (12.33)의 세 해와 아치의 힘을 따로 계산해 맞췄습니다. 2017년판 정오표에서 이 절의 항목은 온라인판 예 12.11의 문장 하나이고, 숫자는 모두 그대로입니다. 영상 [The Meter-Stick Trick](https://modernrobotics.northwestern.edu/nu-gm-book-resource/12-3-manipulation-and-the-meter-stick-trick/)과 [Transport of an Assembly](https://modernrobotics.northwestern.edu/nu-gm-book-resource/12-3-transport-of-an-assembly/)는 대본을 끝까지 읽었습니다.
  - 498쪽은 오른손을 빠르게 움직일 때 막대가 떨어지는 까닭으로 오른쪽 손가락의 마찰력이 모자란다는 점만 듭니다. 두 손가락의 마찰 계수를 0.5로 놓고 계산하면 막대는 0.49 m/s부터 왼쪽 손가락을 지나쳐 떨어집니다. 교재의 설명대로 떨어지는 것은 0.88 m/s부터입니다.
  - 498쪽에서 중심이 두 손가락의 한가운데("halfway between the fingers")에 온다는 문장은 두 손가락의 마찰 계수가 같을 때 맞습니다. 다르면 중심은 거친 손가락에서 더 멉니다.
  - 그림 12.27에는 돌의 치수가 없습니다. 실습의 돌은 직접 정한 크기입니다.

  ![(a)에서는 아래 손가락과 오른쪽 위 손가락이 블록에 힘 셋을 냅니다. (b)에서는 무게만 받치는 힘의 선이 − 영역에 들어갑니다. (c)와 (d)에서는 왼쪽으로 가속하는 데 필요한 힘까지 더한 선이 + 영역과 − 영역 사이를 지납니다.](../../packages/widgets/src/modern-robotics/figure-12-25.webp "figure:12.25")
  ![왼쪽 위에서는 두 손가락이 미터자를 받칩니다. 나머지 세 그림은 접촉 상태 RSr, SlR, SlSr에서 두 손가락의 힘이 만드는 + 영역과 − 영역입니다. 위를 향한 힘 mg는 SlR에서만 두 영역 사이를 지납니다.](../../packages/widgets/src/modern-robotics/figure-12-26.webp "figure:12.26")
  ![왼쪽은 돌 세 개로 쌓은 아치와 각 돌의 무게입니다. 오른쪽은 돌 1과 돌 2의 접촉점 여덟 곳에 그린 마찰 원뿔의 모서리 열여섯 개입니다.](../../packages/widgets/src/modern-robotics/figure-12-27.webp "figure:12.27")
  ![기울어진 막대가 구멍의 양쪽 벽에 한 점씩 닿아 있습니다. 왼쪽은 두 접촉점의 마찰 원뿔이고, 오른쪽은 막대를 미는 두 힘 F1, F2와 두 원뿔이 만드는 회색 − 영역입니다.](../../packages/widgets/src/modern-robotics/figure-12-28.webp "figure:12.28")

- [삼각형으로 joint 각도 구하기 수업](/lessons/arm-triangles)은 2017년판 [6장 머리말과 6.1.1절 219\~224쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=237)의 두 링크 팔에서 출발하고, 54쪽의 연습문제 2.25, 249쪽의 탄젠트 반각 치환, 257쪽 식 (7.22)를 함께 씁니다. 2026년 12월 23일에 PDF의 글과 쪽 그림을 같이 읽었습니다. 아래 세 가지는 두 정오표에 없고, 2019년 12월 개정판에도 그대로 있습니다.
  - [223쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=241)에서 어깨가 옆으로 비켜 달린 팔의 둘째 답은 $\theta_1=\pi+\operatorname{atan2}(p_y,p_x)+\operatorname{atan2}(d_1,\sqrt{p_x^2+p_y^2-d_1^2})$이 맞습니다. 인쇄된 식은 여기에서 90° 벗어납니다. 손목이 (0.3, 0.2)이고 $d_1=0.1$이면 맞는 답은 −130.2°, 인쇄된 식의 값은 139.8°입니다.
  - [54쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=72)과 [257쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=275)의 $\tan^{-1}(\beta/\alpha)$는 $\operatorname{atan2}(\beta,\alpha)$로 읽습니다. $\alpha$가 음수이면 두 값이 180° 다릅니다.
  - 257쪽은 $\gamma^2\le\alpha^2+\beta^2$이면 답이 없다고 적었습니다. 부등호가 거꾸로입니다. 54쪽에는 바르게 적혀 있습니다.
- [작은 걸음으로 돌리기 수업](/lessons/small-rotations)은 2017년판 정의 3.2(70쪽), 명제 3.4와 3.6(71쪽), 식 (3.50)과 (3.51)(83\~84쪽), 249쪽의 탄젠트 반각 치환, 8.5절의 1차 오일러 방법(299\~300쪽), 13.4절의 오도메트리와 식 (13.34)\~(13.36)(546\~548쪽), 그림 13.22를 씁니다. 식 (13.35)의 조건 "if $\omega_{bz}=0$"은 수식으로 옳습니다. 프로그램에서는 0 대신 작은 문턱값과 비교해야 한다는 점을 수업의 접힌 글에 적었습니다.
- [국소 최소점이 없는 지도 수업](/lessons/harmonic-potential)은 2017년판 [10.6.2절 389\~390쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=407)의 국소 최소점, wavefront, 내비게이션 함수의 네 조건에서 출발합니다. 10장에는 harmonic과 Laplace라는 낱말이 나오지 않습니다. 이웃의 평균으로 만드는 지도는 아래 논문들로 채웠습니다.
- [해밀턴 역학 수업](/lessons/hamiltonian-mechanics)의 실습 4는 2017년판 [11.4.1절 421\~422쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=439)에서 joint 하나의 운동방정식을 가져왔습니다. 식 (11.21)은 각도를 수평에서 재므로 중력의 항에 $\cos\theta$가 들어 있습니다.
- [센서 각도 수업](/lessons/sensor-angles)은 2017년판 6장 머리말의 atan2(219쪽), 회전각을 arccos으로 구하는 [88쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=106)의 식, 172쪽 식 (5.1)의 자코비안을 씁니다. 88쪽의 식은 맞습니다. 단정밀도로 계산하면 0 다음으로 작은 회전각이 0.0198°라는 한계를 수업에서 덧붙였습니다.
- [대원 수업](/lessons/great-circle)은 2017년판 식 (3.23)(75쪽), 식 (3.53)과 (3.54)(86쪽), 부록 B의 식 (B.9)(581쪽)와 식 (B.15)(582쪽)로 두 번의 회전을 한 번으로 합칩니다. 같은 부록에 오식이 둘 있습니다. 두 판에 모두 있고 두 정오표에는 없습니다. [581쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=599) 식 (B.11)의 "r21 − 212"는 $r_{21}-r_{12}$이고, 582쪽 식 (B.13)에서 $Q$의 오른쪽 위에 있는 "q2 + ip3"는 $q_2+iq_3$입니다.
- [진동 수업](/lessons/vibration)은 2017년판 [11.2.1절 406쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=424)의 오버슈트와 정착시간, 11.2.2.2절 410\~413쪽의 식 (11.8)과 세 가지 풀이, 11.4.1.1절 423\~424쪽의 식 (11.25)와 (11.26), 453쪽의 연습문제 11.3을 씁니다. 떨림이 둘인 팔과 명령을 나누는 방법은 교재에 없어서 아래 자료로 채웠습니다.
- [열과 파동 수업](/lessons/heat-and-waves)은 2017년판 [8.9.1절 306쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=324)에서 모터의 권선이 내는 열 $I^2R$과 연속 토크의 한계를 가져왔습니다. [309쪽의 모터 작동 영역](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=327)을 발췌했습니다. 원문 설명에서 두 영역의 명암이 뒤바뀌었습니다. [2017년판 정오표](https://hades.mech.northwestern.edu/index.php/Modern_Robotics_Errata,_First_Edition_Version_1)에 따라 연한 회색은 잠시 쓸 수 있는 범위, 가운데 진한 회색은 연속 운전이 가능한 범위로 읽습니다. 음속 $331.5+0.6T$ m/s는 같은 사이트의 메카트로닉스 위키에 있는 [Ultrasonic ranging](https://hades.mech.northwestern.edu/index.php?title=Ultrasonic_ranging&oldid=10779)의 식입니다. 0\~40 °C에서 제곱근 식과 0.1 % 안에서 같습니다. 2026년 12월 23일에 끝까지 읽었습니다.

- 선행지식: 위키의 Prerequisites 절에 교재를 읽는 데 필요한 배경 지식이 있습니다. 위키는 선형대수 복습 부록(Modern Robotics Linear Algebra Review)도 함께 제공합니다.

## 보충 자료

### Deep Learning

Goodfellow, Bengio, Courville의 [《Deep Learning》](https://www.deeplearningbook.org/)(MIT Press, 2016)은 수식과 그림을 더 살펴볼 때 쓰는 참고서입니다. 웹판과 2017년 PDF 인쇄본의 쪽수가 달라 두 판을 함께 기록합니다.

- 웹판의 쪽수는 HTML에 찍힌 쪽 번호입니다. 2026년 12월 5일에 1장, 9장, 12장을 받아 쪽 번호를 확인했습니다. 9장은 326\~366쪽, 12장은 438\~481쪽이고, 12.2절(Computer Vision)은 447쪽에서 시작합니다. 수업 1의 더 읽을거리에 그림 1.2(6쪽)를 넣었습니다. 9.1절(328쪽)은 아래 위키백과 Feature (computer vision) 문서의 메모에서 인용합니다. 아래 참고만 하는 자료의 설명을 대조할 때도 이 책을 썼습니다. 같은 곳의 PDF 인쇄본 쪽은 아래 표에 있습니다.
- 틀린 곳: Deep Learning 웹판에서 식 (9.10) 바로 아래 문장(347쪽)은 "where percent is the modulo operation"입니다. 식 (9.10)의 %는 modulo operation을 나타내는 기호이므로 "where % is the modulo operation"이 맞습니다. 2017년 PDF 인쇄본(356쪽)은 그렇게 적었습니다. 웹판은 2017년 4월 뒤에 본문의 %를 percent로 바꾸었습니다. 9.11절의 "10 percent"(365쪽)가 그 예입니다. 같은 교정이 기호를 설명하는 이 문장에도 들어간 것으로 보입니다. 저자의 정오표 문서는 웹판의 오류를 기록하지 않고 발견하는 대로 고친다고 씁니다. 그래서 이 항목은 정오표에 없습니다(2026년 12월 5일 확인).
- 2017년 PDF 인쇄본을 대조할 때는 다음 차이를 확인합니다.
  - 자료: [janishar/mit-deep-learning-book-pdf](https://github.com/janishar/mit-deep-learning-book-pdf)는 저자가 아닌 사람이 웹판을 Chrome으로 인쇄해 묶은 PDF를 올린 저장소입니다. 읽은 판은 커밋(commit) [c505d56](https://github.com/janishar/mit-deep-learning-book-pdf/tree/c505d561d8e5a359ff2230baf5558ad0e231e825)(2026-02-04)입니다. 책 전체 PDF는 네 개입니다. 북마크(bookmark) 194개가 있는 것, 북마크가 없는 것, 파일 이름에 저자가 들어간 것(북마크 29개), 태블릿용(북마크 없음)입니다. 장별 PDF는 28개입니다. PDF의 메타데이터는 모두 Chrome 57이 2017년 4월 7일에 만든 파일이라고 적습니다. 저장소에 라이선스 파일은 없습니다.
  - 저자의 안내: 웹사이트 첫 화면의 FAQ는 인쇄할 때 Chrome을 쓰라고 권하고, README는 이 문장을 인쇄의 근거로 듭니다. 그래서 수업의 링크와 쪽 번호는 웹판을 기준으로 합니다.
  - 쪽 번호: 2026년 12월 5일에 책 전체 PDF 800쪽을 모두 확인했습니다. 앞쪽 15쪽(제목 1쪽과 로마 숫자 i\~xiv)이 있어서, 뷰어에 보이는 PDF 쪽은 인쇄된 쪽에 15를 더한 값입니다. 본문 1\~785쪽은 빠지거나 겹친 쪽 없이 이어집니다. 장별 PDF 28개를 차례로 합치면 책 전체 PDF와 같은 800쪽이 됩니다. 태블릿용 PDF는 여백을 잘라서 쪽 머리말과 쪽 번호가 없습니다. 지금 웹판의 목차(웹사이트의 front_matter.pdf)와 이 PDF의 목차를 맞추면 부, 장, 절, Bibliography, Index 189개 항목의 첫 쪽이 두 판에서 나옵니다. 이 PDF 목차의 쪽을 같은 항목의 북마크 189개와 비교했고, 다른 곳은 Index 하나입니다(아래 본문에서 틀린 곳). PDF의 첫 쪽에서 웹판의 첫 쪽을 뺀 값은 1.2절의 −1부터 9.9절의 7까지이고, 항목의 대부분은 2\~5입니다.
  - 웹판과 다른 곳: 이 PDF는 2017년 4월의 웹판을 인쇄한 것입니다. 쪽 번호는 1장 10쪽까지 같고 그 뒤로 달라집니다. 예를 들어 9장은 이 PDF의 330\~372쪽, 지금 웹판의 326\~366쪽이고, 12장은 443\~485쪽과 438\~481쪽입니다. 절, 그림, 식 번호는 같습니다. 문장은 그 뒤 웹판에서 다듬어졌습니다. 1장의 "are only recently matching"은 지금 웹판에서 "only recently have begun matching"이고, 9장의 "we will first describe"는 "we first describe"입니다. 1장과 9장 전체를 문장 단위로 비교했습니다. 1장의 차이는 모두 표현을 다듬은 것이거나 그림 안 글자의 순서 차이입니다. 9장에서는 그 밖에 내용을 고친 곳 세 군데를 찾았습니다. 아래 본문에서 틀린 곳에 적습니다.
  - 출간본과 다른 곳: 웹사이트 첫 화면이 링크한 [출간본 정오표](https://docs.google.com/document/d/1ABlp7FluwZ0B82_fjNOFVQ2uOZkfuF8elbofhZmNXag/edit?usp=sharing)는 출간본(종이책과 Kindle)의 쪽 번호로 그림 11개를 적습니다. 그 쪽 번호는 두 판과 모두 다릅니다. 예를 들어 그림 9.18은 출간본 358쪽, 지금 웹판 363쪽, 이 PDF 370쪽입니다. 그림 12.2는 445쪽, 452쪽, 457쪽입니다. 그래서 출간본으로 읽을 때는 절, 그림, 식 번호로 찾습니다.
  - 본문에서 틀린 곳: 9장에서 찾은 세 곳이고, 지금 웹판은 모두 고쳤습니다. 괄호 안의 쪽은 앞이 이 PDF, 뒤가 웹판입니다. 9.4절 첫 문장(345쪽, 339쪽)은 prior probability distribution을 5.2절에서 찾으라고 합니다. 이 개념은 5.6절 Bayesian Statistics(135쪽, 133쪽)에서 나오고, 웹판은 5.6절로 고쳤습니다. 9.11절(371쪽, 365쪽)은 수표를 읽는 시스템을 배포한 회사를 NEC로 적었고, 웹판은 NCR로 고쳤습니다. 9.9절(363쪽, 357쪽)의 "convolution following by pooling"은 웹판에서 "convolution followed by pooling"입니다. 그래서 이 PDF로 읽을 때도 내용은 웹판으로 확인합니다. 이 PDF의 목차에도 틀린 곳이 하나 있습니다. 목차는 Index를 777쪽으로 적지만, 777쪽은 Bibliography의 마지막 쪽이고 Index는 778쪽(뷰어 793쪽)에서 시작합니다. 북마크는 778쪽을 가리킵니다.
  - 저장소에서 틀린 곳: README의 "download bookmarked book" 배지(badge)는 북마크가 없는 `complete-book-pdf/deeplearningbook.pdf`를 가리킵니다. 북마크 194개가 있는 파일은 `complete-book-bookmarked-pdf/deeplearningbook.pdf`입니다. README는 PDF를 "flawless"라고 쓰지만, 위와 같이 지금의 웹판과 쪽 번호와 문장이 다릅니다. `Pdf2EpubConverter.java`는 내용이 없는 빈 클래스입니다.

[마할라노비스 거리 실습](/lessons/mahalanobis)에는 [3.8절의 공분산 행렬](https://www.deeplearningbook.org/contents/prob.html#pfa)과 [3.9.3절의 다변량 정규 분포](https://www.deeplearningbook.org/contents/prob.html#pfc)를 사용했습니다. 2026년 12월 18일에 curl로 받은 웹판과 2017년 PDF의 수식과 쪽 번호를 대조했습니다. 두 판에서 아래 세 식이 일치합니다.

이 명단과 수업이 인용한 《Deep Learning》의 쪽을 두 판에서 찾은 결과입니다. 2017년 PDF의 쪽은 인쇄된 쪽 번호이고, 뷰어의 쪽은 여기에 15를 더합니다.
표 아래에서 **표와 그래프로 살펴보기**를 누르세요. 웹판 133쪽과 347쪽의 점을 차례로 고르고 두 판의 쪽 번호 차이를 비교해 보세요.
점이 가까이 있어 고르기 어려우면 **전체 21행 보기**를 누르세요. **웹판 검색**에 60을 입력하고 해당 행을 누르면 식 (3.14)와 (3.15)를 인용한 쪽이 표시됩니다.

| 인용한 곳                      |     웹판 | 2017년 PDF |
| ------------------------------ | -------: | ---------: |
| 그림 1.2                       |        6 |          6 |
| 그림 1.4                       |        9 |          9 |
| 2장 도입(선형대수 자료 권장)   |       29 |         31 |
| 식 (3.14), (3.15)              |       60 |         62 |
| 식 (3.21)                      |       61 |         63 |
| 식 (3.23)                      |       62 |         64 |
| 식 (4.6)                       |       85 |         87 |
| 5.6절 첫 쪽                    |      133 |        135 |
| 9장                            | 326\~366 |   330\~372 |
| 9.1절의 피처 맵과 식 (9.5)     |      328 |        332 |
| 식 (9.6)                       |      329 |        333 |
| 9.3절                          |      335 |        339 |
| 그림 9.7                       |      336 |        341 |
| 9.4절 첫 쪽                    |      339 |        345 |
| 식 (9.10)                      |      347 |        356 |
| 9.9절의 Saxe et al.(2011) 문장 |      357 |        363 |
| 9.10절 첫 쪽                   |      358 |        364 |
| 9.10절의 neocognitron          |      361 |        367 |
| 그림 9.18                      |      363 |        370 |
| 9.11절                         | 365\~366 |   371\~372 |
| 그림 9.19                      |      365 |        371 |
| 12장                           | 438\~481 |   443\~485 |
| 12.2절 첫 쪽                   |      447 |        452 |
| 그림 12.2                      |      452 |        457 |

![세 개의 은닉층이 짧은 선, 모서리와 윤곽, 바퀴와 창문 같은 부분을 차례로 찾습니다. 출력층은 그림 속 물체를 트럭으로 분류합니다.](../../packages/widgets/src/diagrams/dl-1-2.svg "figure:dl-1.2")
![인공지능 안에 머신러닝이, 그 안에 표현 학습이, 표현 학습 안에 딥러닝이 있습니다. 깊은 신경망은 여러 단계의 표현을 학습합니다.](../../packages/widgets/src/diagrams/dl-1-4.svg "figure:dl-1.4")
![입력 1, 3, 2, 0, 4에서 이웃한 값의 차를 구하면 2, −1, −2, 4입니다. ReLU로 음수를 0으로 바꾼 뒤 두 칸씩 최댓값을 고르면 2와 4가 남습니다.](../../packages/widgets/src/diagrams/dl-9-7.svg "figure:dl-9.7")
![위의 기준 필터에서 한 번에 한 값만 바꿉니다. 중심을 옮기거나 줄을 기울이고, 감싸는 영역을 가로 또는 세로로 좁힙니다. 주파수를 높이면 줄 간격이 줄고 위상을 반 주기 옮기면 밝고 어두운 부분이 뒤바뀝니다.](../../packages/widgets/src/diagrams/dl-9-18.svg "figure:dl-9.18")
![직접 만든 예에서 왼쪽이 0, 오른쪽이 1인 두 줄의 입력에 세로 경계를 찾는 커널을 적용하면 2, 가로 경계를 찾는 커널을 적용하면 0입니다. 빨강과 파랑의 차이로 만든 입력에서는 세로 경계의 반응이 4입니다.](../../packages/widgets/src/diagrams/dl-9-19.svg "figure:dl-9.19")
![밝기가 100, 120, 140인 구간이 세 칸씩 있습니다. 전체 평균을 기준으로 정규화하면 세 구간의 밝기가 달라집니다. 이웃 세 칸을 기준으로 정규화하면 밝기가 일정한 곳은 회색이고 경계 양옆은 어둡거나 밝아집니다.](../../packages/widgets/src/diagrams/dl-12-2.svg "figure:dl-12.2")

### en.wikipedia.org

영문 위키백과입니다.
학습자가 2026년 12월 4일에 모든 수업의 참고 자료로 추가했습니다.

| 문서                                                                                                                                                                           | 읽은 판                 | 수업                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------- | ------------------------------- |
| [Kinematics](https://en.wikipedia.org/w/index.php?title=Kinematics&oldid=1383498860)                                                                                           | 1383498860 (2026-11-03) | 수업 1                          |
| [Forward kinematics](https://en.wikipedia.org/w/index.php?title=Forward_kinematics&oldid=1384651947)                                                                           | 1384651947 (2026-11-09) | 수업 1                          |
| [Product of exponentials formula](https://en.wikipedia.org/w/index.php?title=Product_of_exponentials_formula&oldid=1356253030)                                                 | 1356253030 (2026-05-26) | 수업 1                          |
| [Rodrigues' rotation formula](https://en.wikipedia.org/w/index.php?title=Rodrigues%27_rotation_formula&oldid=1371698922)                                                       | 1371698922 (2026-08-27) | 수업 2                          |
| [Axis-angle representation](https://en.wikipedia.org/w/index.php?title=Axis%E2%80%93angle_representation&oldid=1386424888)                                                     | 1386424888 (2026-11-18) | 수업 2                          |
| [Screw axis](https://en.wikipedia.org/w/index.php?title=Screw_axis&oldid=1379477737)                                                                                           | 1379477737 (2026-10-10) | 수업 2                          |
| [Robotics](https://en.wikipedia.org/w/index.php?title=Robotics&oldid=1389412634)                                                                                               | 1389412634 (2026-12-03) | 수업 1                          |
| [Outline of computer vision](https://en.wikipedia.org/w/index.php?title=Outline_of_computer_vision&oldid=1349613121)                                                           | 1349613121 (2026-04-18) | 수업 1                          |
| [Pose (computer vision)](https://en.wikipedia.org/w/index.php?title=Pose_%28computer_vision%29&oldid=1359658706)                                                               | 1359658706 (2026-06-16) | 수업 1, 3                       |
| [Feature (computer vision)](https://en.wikipedia.org/w/index.php?title=Feature_%28computer_vision%29&oldid=1380968617)                                                         | 1380968617 (2026-10-19) | 수업 1, 3, 흐름                 |
| [Fundamental matrix (computer vision)](https://en.wikipedia.org/w/index.php?title=Fundamental_matrix_%28computer_vision%29&oldid=1388299003)                                   | 1388299003 (2026-11-27) | 수업 2, 3                       |
| [Essential matrix](https://en.wikipedia.org/w/index.php?title=Essential_matrix&oldid=1388274755)                                                                               | 1388274755 (2026-11-27) | 수업 2, 3                       |
| [Pinhole camera model](https://en.wikipedia.org/w/index.php?title=Pinhole_camera_model&oldid=1364592852)                                                                       | 1364592852 (2026-07-17) | 수업 3                          |
| [Camera matrix](https://en.wikipedia.org/w/index.php?title=Camera_matrix&oldid=1308050758)                                                                                     | 1308050758 (2025-08-27) | 수업 3                          |
| [Camera resectioning](https://en.wikipedia.org/w/index.php?title=Camera_resectioning&oldid=1370686483)                                                                         | 1370686483 (2026-08-22) | 수업 3                          |
| [Epipolar geometry](https://en.wikipedia.org/w/index.php?title=Epipolar_geometry&oldid=1339202506)                                                                             | 1339202506 (2026-02-19) | 수업 3                          |
| [Perspective-n-Point](https://en.wikipedia.org/w/index.php?title=Perspective-n-Point&oldid=1361824110)                                                                         | 1361824110 (2026-06-30) | 수업 3                          |
| [Eight-point algorithm](https://en.wikipedia.org/w/index.php?title=Eight-point_algorithm&oldid=1379516489)                                                                     | 1379516489 (2026-10-10) | 수업 3                          |
| [Object detection](https://en.wikipedia.org/w/index.php?title=Object_detection&oldid=1385954532)                                                                               | 1385954532 (2026-11-16) | 수업 4                          |
| [You Only Look Once](https://en.wikipedia.org/w/index.php?title=You_Only_Look_Once&oldid=1388602079)                                                                           | 1388602079 (2026-11-29) | 수업 4                          |
| [Inverse kinematics](https://en.wikipedia.org/w/index.php?title=Inverse_kinematics&oldid=1380700181)                                                                           | 1380700181 (2026-10-17) | 수업 4                          |
| [Configuration space (physics)](https://en.wikipedia.org/w/index.php?title=Configuration_space_%28physics%29&oldid=1383107182)                                                 | 1383107182 (2026-11-01) | 수업 5                          |
| [3D rotation group](https://en.wikipedia.org/w/index.php?title=3D_rotation_group&oldid=1387252307)                                                                             | 1387252307 (2026-11-23) | 수업 5                          |
| [Metric space](https://en.wikipedia.org/w/index.php?title=Metric_space&oldid=1382363198)                                                                                       | 1382363198 (2026-10-28) | 수업 6                          |
| [Distance transform](https://en.wikipedia.org/w/index.php?title=Distance_transform&oldid=1330308298)                                                                           | 1330308298 (2025-12-30) | 수업 6                          |
| [Heuristic](https://en.wikipedia.org/w/index.php?title=Heuristic&oldid=1389435946)                                                                                             | 1389435946 (2026-12-03) | 수업 6                          |
| [A* search algorithm](https://en.wikipedia.org/w/index.php?title=A*_search_algorithm&oldid=1389390175)                                                                         | 1389390175 (2026-12-03) | 수업 6                          |
| [Admissible heuristic](https://en.wikipedia.org/w/index.php?title=Admissible_heuristic&oldid=1376833995)                                                                       | 1376833995 (2026-09-26) | 수업 6                          |
| [Consistent heuristic](https://en.wikipedia.org/w/index.php?title=Consistent_heuristic&oldid=1307549552)                                                                       | 1307549552 (2025-08-24) | 수업 6                          |
| [Friction](https://en.wikipedia.org/w/index.php?title=Friction&oldid=1390799154)                                                                                               | 1390799154 (2026-12-11) | 수업 7                          |
| [Linear-quadratic regulator](https://en.wikipedia.org/w/index.php?title=Linear%E2%80%93quadratic_regulator&oldid=1390720089#Model_predictive_control)                          | 1390720089 (2026-12-10) | 제어 보충                       |
| [Model predictive control](https://en.wikipedia.org/w/index.php?title=Model_predictive_control&oldid=1380354265#MPC_vs._LQR)                                                   | 1380354265 (2026-10-15) | 제어 보충                       |
| [Inverted pendulum](https://en.wikipedia.org/w/index.php?title=Inverted_pendulum&oldid=1381754437#Inverted_pendulum_on_a_cart)                                                 | 1381754437 (2026-10-24) | 제어 보충                       |
| [Linear-quadratic-Gaussian control](https://en.wikipedia.org/w/index.php?title=Linear%E2%80%93quadratic%E2%80%93Gaussian_control&oldid=1337444202)                             | 1337444202 (2026-02-09) | 제어 보충                       |
| [Riccati equation](https://en.wikipedia.org/w/index.php?title=Riccati_equation&oldid=1391088489)                                                                               | 1391088489 (2026-12-12) | 제어 보충                       |
| [Algebraic Riccati equation](https://en.wikipedia.org/w/index.php?title=Algebraic_Riccati_equation&oldid=1388308743)                                                           | 1388308743 (2026-11-27) | 제어 보충                       |
| [Motion planning](https://en.wikipedia.org/w/index.php?title=Motion_planning&oldid=1389936419#Artificial_potential_fields)                                                     | 1389936419 (2026-12-06) | 경로 보충                       |
| [CodeMirror](https://en.wikipedia.org/w/index.php?title=CodeMirror&oldid=1388572542)                                                                                           | 1388572542 (2026-11-28) | 학습 안내                       |
| [MathJax](https://en.wikipedia.org/w/index.php?title=MathJax&oldid=1388563732)                                                                                                 | 1388563732 (2026-11-28) | 학습 안내                       |
| [Particle filter](https://en.wikipedia.org/w/index.php?title=Particle_filter&oldid=1388833893)                                                                                 | 1388833893 (2026-11-30) | 위치 추정                       |
| [Kalman filter](https://en.wikipedia.org/w/index.php?title=Kalman_filter&oldid=1389837966)                                                                                     | 1389837966 (2026-12-06) | 위치 추정                       |
| [Simultaneous localization and mapping](https://en.wikipedia.org/w/index.php?title=Simultaneous_localization_and_mapping&oldid=1391420222)                                     | 1391420222 (2026-12-14) | SLAM                            |
| [Non-Euclidean geometry](https://en.wikipedia.org/w/index.php?title=Non-Euclidean_geometry&oldid=1360873892)                                                                   | 1360873892 (2026-06-24) | 기하 실습                       |
| [Spherical trigonometry](https://en.wikipedia.org/w/index.php?title=Spherical_trigonometry&oldid=1388600249)                                                                   | 1388600249 (2026-11-29) | 기하 실습                       |
| [MuJoCo](https://en.wikipedia.org/w/index.php?title=MuJoCo&oldid=1391433616)                                                                                                   | 1391433616 (2026-12-14) | MuJoCo                          |
| [Polar coordinate system](https://en.wikipedia.org/w/index.php?title=Polar_coordinate_system&oldid=1382008000)                                                                 | 1382008000 (2026-10-26) | 극좌표                          |
| [Cylindrical coordinate system](https://en.wikipedia.org/w/index.php?title=Cylindrical_coordinate_system&oldid=1370094845)                                                     | 1370094845 (2026-08-19) | 원통좌표                        |
| [Spherical coordinate system](https://en.wikipedia.org/w/index.php?title=Spherical_coordinate_system&oldid=1383917922)                                                         | 1383917922 (2026-11-05) | 구면좌표                        |
| [Mahalanobis distance](https://en.wikipedia.org/w/index.php?title=Mahalanobis_distance&oldid=1366599290)                                                                       | 1366599290 (2026-07-29) | 거리 실습                       |
| [Hyperbolic triangle](https://en.wikipedia.org/w/index.php?title=Hyperbolic_triangle&oldid=1390067861)                                                                         | 1390067861 (2026-12-07) | 기하 실습, 대원                 |
| [Poincaré disk model](https://en.wikipedia.org/w/index.php?title=Poincar%C3%A9_disk_model&oldid=1334133907)                                                                    | 1334133907 (2026-01-21) | 기하 실습                       |
| [Ackermann steering geometry](https://en.wikipedia.org/w/index.php?title=Ackermann_steering_geometry&oldid=1392660812)                                                         | 1392660812 (2026-12-21) | Autoware                        |
| [Lagrangian mechanics](https://en.wikipedia.org/w/index.php?title=Lagrangian_mechanics&oldid=1392759292)                                                                       | 1392759292 (2026-12-22) | 라그랑주                        |
| [Separatrix (mathematics)](https://en.wikipedia.org/w/index.php?title=Separatrix_%28mathematics%29&oldid=1325538394)                                                           | 1325538394 (2025-12-03) | 해밀턴                          |
| [Liouville's theorem (Hamiltonian)](https://en.wikipedia.org/w/index.php?title=Liouville%27s_theorem_%28Hamiltonian%29&oldid=1384972708)                                       | 1384972708 (2026-11-11) | 해밀턴                          |
| [Symplectic integrator](https://en.wikipedia.org/w/index.php?title=Symplectic_integrator&oldid=1341751154)                                                                     | 1341751154 (2026-03-04) | 해밀턴                          |
| [Semi-implicit Euler method](https://en.wikipedia.org/w/index.php?title=Semi-implicit_Euler_method&oldid=1386831255)                                                           | 1386831255 (2026-11-20) | 해밀턴                          |
| [Hamiltonian mechanics](https://en.wikipedia.org/w/index.php?title=Hamiltonian_mechanics&oldid=1389596760)                                                                     | 1389596760 (2026-12-04) | 해밀턴                          |
| [Pendulum (mechanics)](https://en.wikipedia.org/w/index.php?title=Pendulum_%28mechanics%29&oldid=1391115577)                                                                   | 1391115577 (2026-12-12) | 해밀턴                          |
| [Eulerian path](https://en.wikipedia.org/w/index.php?title=Eulerian_path&oldid=1388275772)                                                                                     | 1388275772 (2026-11-27) | 순찰 길                         |
| [Seven Bridges of Königsberg](https://en.wikipedia.org/w/index.php?title=Seven_Bridges_of_K%C3%B6nigsberg&oldid=1382855268)                                                    | 1382855268 (2026-10-30) | 순찰 길                         |
| [Chinese postman problem](https://en.wikipedia.org/w/index.php?title=Chinese_postman_problem&oldid=1388739972)                                                                 | 1388739972 (2026-11-29) | 순찰 길                         |
| [Hamiltonian path](https://en.wikipedia.org/w/index.php?title=Hamiltonian_path&oldid=1361551365)                                                                               | 1361551365 (2026-06-28) | 순찰 길                         |
| [Rotary encoder](https://en.wikipedia.org/w/index.php?title=Rotary_encoder&oldid=1388869940)                                                                                   | 1388869940 (2026-11-30) | 순찰 길                         |
| [Gray code](https://en.wikipedia.org/w/index.php?title=Gray_code&oldid=1390039053)                                                                                             | 1390039053 (2026-12-07) | 순찰 길                         |
| [Lagrangian and Eulerian specification of the flow field](https://en.wikipedia.org/w/index.php?title=Lagrangian_and_Eulerian_specification_of_the_flow_field&oldid=1392254987) | 1392254987 (2026-12-18) | 흐름                            |
| [Material derivative](https://en.wikipedia.org/w/index.php?title=Material_derivative&oldid=1375981221)                                                                         | 1375981221 (2026-09-21) | 흐름                            |
| [Optical flow](https://en.wikipedia.org/w/index.php?title=Optical_flow&oldid=1384537808)                                                                                       | 1384537808 (2026-11-08) | 흐름                            |
| [Streamlines, streaklines, and pathlines](https://en.wikipedia.org/w/index.php?title=Streamlines,_streaklines,_and_pathlines&oldid=1392203934)                                 | 1392203934 (2026-12-18) | 흐름                            |
| [Stick–slip phenomenon](https://en.wikipedia.org/w/index.php?title=Stick%E2%80%93slip_phenomenon&oldid=1355833669)                                                             | 1355833669 (2026-05-24) | 쥐지 않고 옮기기                |
| [Fictitious force](https://en.wikipedia.org/w/index.php?title=Fictitious_force&oldid=1388028176)                                                                               | 1388028176 (2026-11-26) | 쥐지 않고 옮기기                |
| [Arch](https://en.wikipedia.org/w/index.php?title=Arch&oldid=1391194741)                                                                                                       | 1391194741 (2026-12-12) | 쥐지 않고 옮기기                |
| [Keystone (architecture)](https://en.wikipedia.org/w/index.php?title=Keystone_%28architecture%29&oldid=1383927933)                                                             | 1383927933 (2026-11-05) | 쥐지 않고 옮기기                |
| [Linear programming](https://en.wikipedia.org/w/index.php?title=Linear_programming&oldid=1389033783)                                                                           | 1389033783 (2026-12-01) | 쥐지 않고 옮기기                |
| [Physics engine](https://en.wikipedia.org/w/index.php?title=Physics_engine&oldid=1388538903)                                                                                   | 1388538903 (2026-11-28) | 쥐지 않고 옮기기                |
| [Contact dynamics](https://en.wikipedia.org/w/index.php?title=Contact_dynamics&oldid=1340070231)                                                                               | 1340070231 (2026-02-23) | 쥐지 않고 옮기기                |
| [Robot end effector](https://en.wikipedia.org/w/index.php?title=Robot_end_effector&oldid=1365772323)                                                                           | 1365772323 (2026-07-24) | 쥐지 않고 옮기기                |
| [Remote center compliance](https://en.wikipedia.org/w/index.php?title=Remote_center_compliance&oldid=1381644541)                                                               | 1381644541 (2026-10-23) | 쥐지 않고 옮기기                |
| [Law of cosines](https://en.wikipedia.org/w/index.php?title=Law_of_cosines&oldid=1390144288)                                                                                   | 1390144288 (2026-12-07) | 팔과 삼각형, 삼각측량           |
| [Law of sines](https://en.wikipedia.org/w/index.php?title=Law_of_sines&oldid=1391912097)                                                                                       | 1391912097 (2026-12-16) | 팔과 삼각형, 삼각측량           |
| [Law of tangents](https://en.wikipedia.org/w/index.php?title=Law_of_tangents&oldid=1348492199)                                                                                 | 1348492199 (2026-04-13) | 팔과 삼각형, 삼각측량           |
| [Law of cotangents](https://en.wikipedia.org/w/index.php?title=Law_of_cotangents&oldid=1364817618)                                                                             | 1364817618 (2026-07-18) | 팔과 삼각형, 삼각측량           |
| [Solution of triangles](https://en.wikipedia.org/w/index.php?title=Solution_of_triangles&oldid=1388675069)                                                                     | 1388675069 (2026-11-29) | 팔과 삼각형, 삼각측량, 대원     |
| [Trigonometric functions of matrices](https://en.wikipedia.org/w/index.php?title=Trigonometric_functions_of_matrices&oldid=1391236658)                                         | 1391236658 (2026-12-13) | 행렬 지수, 진동                 |
| [Unit circle](https://en.wikipedia.org/w/index.php?title=Unit_circle&oldid=1387386845)                                                                                         | 1387386845 (2026-11-23) | 팔과 삼각형, 작은 회전          |
| [Pythagorean trigonometric identity](https://en.wikipedia.org/w/index.php?title=Pythagorean_trigonometric_identity&oldid=1371599457)                                           | 1371599457 (2026-08-27) | 팔과 삼각형, 작은 회전          |
| [Tangent half-angle formula](https://en.wikipedia.org/w/index.php?title=Tangent_half-angle_formula&oldid=1384014004)                                                           | 1384014004 (2026-11-06) | 팔과 삼각형, 작은 회전          |
| [List of trigonometric identities](https://en.wikipedia.org/w/index.php?title=List_of_trigonometric_identities&oldid=1390079999)                                               | 1390079999 (2026-12-07) | 팔과 삼각형, 작은 회전, 진동    |
| [Proofs of trigonometric identities](https://en.wikipedia.org/w/index.php?title=Proofs_of_trigonometric_identities&oldid=1377757985)                                           | 1377757985 (2026-10-01) | 작은 회전                       |
| [Small-angle approximation](https://en.wikipedia.org/w/index.php?title=Small-angle_approximation&oldid=1354692382)                                                             | 1354692382 (2026-05-17) | 작은 회전                       |
| [Differentiation of trigonometric functions](https://en.wikipedia.org/w/index.php?title=Differentiation_of_trigonometric_functions&oldid=1391592887)                           | 1391592887 (2026-12-15) | 작은 회전, 센서 각도            |
| [Differential equation](https://en.wikipedia.org/w/index.php?title=Differential_equation&oldid=1392862986)                                                                     | 1392862986 (2026-12-22) | 이웃 평균 지도, 진동, 열과 파동 |
| [Elliptic partial differential equation](https://en.wikipedia.org/w/index.php?title=Elliptic_partial_differential_equation&oldid=1338226017)                                   | 1338226017 (2026-02-13) | 이웃 평균 지도, 열과 파동       |
| [Spherical trigonometry](https://en.wikipedia.org/w/index.php?title=Spherical_trigonometry&oldid=1392510009)                                                                   | 1392510009 (2026-12-20) | 대원                            |
| [Spherical law of cosines](https://en.wikipedia.org/w/index.php?title=Spherical_law_of_cosines&oldid=1381118142)                                                               | 1381118142 (2026-10-20) | 대원                            |
| [Half-side formula](https://en.wikipedia.org/w/index.php?title=Half-side_formula&oldid=1363251009)                                                                             | 1363251009 (2026-07-09) | 대원                            |
| [Inverse trigonometric functions](https://en.wikipedia.org/w/index.php?title=Inverse_trigonometric_functions&oldid=1392812986)                                                 | 1392812986 (2026-12-22) | 센서 각도                       |
| [Trigonometric integral](https://en.wikipedia.org/w/index.php?title=Trigonometric_integral&oldid=1389058006)                                                                   | 1389058006 (2026-12-01) | 진동                            |
| [Sine and cosine transforms](https://en.wikipedia.org/w/index.php?title=Sine_and_cosine_transforms&oldid=1381117536)                                                           | 1381117536 (2026-10-20) | 진동                            |
| [Input shaping](https://en.wikipedia.org/w/index.php?title=Input_shaping&oldid=1326696659)                                                                                     | 1326696659 (2025-12-10) | 진동                            |
| [Parabolic partial differential equation](https://en.wikipedia.org/w/index.php?title=Parabolic_partial_differential_equation&oldid=1375373907)                                 | 1375373907 (2026-09-17) | 열과 파동                       |
| [Hyperbolic partial differential equation](https://en.wikipedia.org/w/index.php?title=Hyperbolic_partial_differential_equation&oldid=1386255177)                               | 1386255177 (2026-11-17) | 열과 파동                       |
| [Fisheye lens](https://en.wikipedia.org/w/index.php?title=Fisheye_lens&oldid=1386674936)                                                                                       | 1386674936 (2026-11-19) | 어안렌즈                        |
| [Snell's window](https://en.wikipedia.org/w/index.php?title=Snell%27s_window&oldid=1354659429)                                                                                 | 1354659429 (2026-05-17) | 어안렌즈                        |
| [Reward hacking](https://en.wikipedia.org/w/index.php?title=Reward_hacking&oldid=1381164044)                                                                                   | 1381164044 (2026-10-20) | 보상                            |
| [Goodhart's law](https://en.wikipedia.org/w/index.php?title=Goodhart%27s_law&oldid=1391210554)                                                                                 | 1391210554 (2026-12-13) | 보상                            |

- [MuJoCo 실습](/lessons/mujoco-wasm)의 _MuJoCo_ 문서는 2026년 12월 18일에 curl로 본문과 참고문헌을 끝까지 확인했습니다. [구조](https://en.wikipedia.org/w/index.php?title=MuJoCo&oldid=1391433616#Architecture)와 [수치 적분](https://en.wikipedia.org/w/index.php?title=MuJoCo&oldid=1391433616#Numerical_integration)을 참고했습니다. 요약 상자의 안정판 3.14.0은 이전 버전입니다. 실습은 공식 npm 배포본 4.2.0을 씁니다.
- [극좌표 실습](/lessons/polar-coordinates)의 _Polar coordinate system_ 문서는 2026년 12월 18일에 curl로 받아 본문과 TeX 수식을 끝까지 검토했습니다. [변환 절](https://en.wikipedia.org/w/index.php?title=Polar_coordinate_system&oldid=1382008000#Converting_between_polar_and_Cartesian_coordinates)의 첫 문장에서 사인과 코사인의 순서가 바뀌었습니다. 바로 아래 식 $x=r\cos\varphi$, $y=r\sin\varphi$가 맞습니다. 면적 배율은 부호 있는 반지름까지 허용할 경우 $|r|$입니다. 미분기하 절의 $\cos\delta\approx1-\delta^2/2$는 2차 근사입니다. 속도와 반지름 방향의 단위 벡터를 외적하면 두 방향이 직교할 때만 크기가 1입니다.
  - [Examples of Polar Coordinates](https://commons.wikimedia.org/wiki/File:Examples_of_Polar_Coordinates.svg)는 Pbroks13의 그림을 Monsterman222와 Д.Ильин이 수정한 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 자료입니다. [원본 SVG](https://upload.wikimedia.org/wikipedia/commons/d/d3/Examples_of_Polar_Coordinates.svg)의 내용을 그대로 사용했습니다.
- [원통좌표 실습](/lessons/cylindrical-coordinates)에서는 [Cylindrical coordinate system](https://en.wikipedia.org/wiki/Cylindrical_coordinate_system)의 정의, 세 좌표면과 [속도 식](https://en.wikipedia.org/w/index.php?title=Cylindrical_coordinate_system&oldid=1370094845#Kinematics)을 대조했습니다. 2026년 12월 19일에 curl로 읽었습니다. 원문의 각도 범위 $[-180^\circ,180^\circ]$는 양 끝이 같은 방향입니다. 수업에서는 $r>0$일 때 역변환의 결과를 $-180^\circ<\theta\le180^\circ$로 통일합니다. $r=0$이면 위치만으로 각도를 정할 수 없습니다.
- [구면좌표 실습](/lessons/spherical-coordinates)에서는 [Spherical coordinate system](https://en.wikipedia.org/wiki/Spherical_coordinate_system)의 [각도 표기](https://en.wikipedia.org/w/index.php?title=Spherical_coordinate_system&oldid=1383917922#Conventions)와 [역변환](https://en.wikipedia.org/w/index.php?title=Spherical_coordinate_system&oldid=1383917922#Cartesian_coordinates)을 비교했습니다. 2026년 12월 19일에 curl로 읽었습니다. 원문의 [원통좌표 변환](https://en.wikipedia.org/w/index.php?title=Spherical_coordinate_system&oldid=1383917922#Cylindrical_coordinates)에서 $\arctan(\rho/z)$는 $\rho>0$, $z<0$일 때 음수입니다. 수업에서는 수평 거리를 $r$로 쓰고 극각(polar angle)을 $\operatorname{atan2}(r,z)$로 구합니다. 원점에서는 두 각을 모두 정할 수 없습니다.

- [마할라노비스 거리 실습](/lessons/mahalanobis)을 위해 2026년 12월 18일에 curl로 _Mahalanobis distance_ 본문을 끝까지 읽고 수식 원문과 대조했습니다. Definition 절에서 양의 준정부호만으로는 역행렬을 보장할 수 없습니다. 또 $\Sigma=S^{\mathsf T}S$로 분해했다면 백색화에는 $S^{-\mathsf T}r$을 씁니다. 원문의 $S^{-1}r$은 대칭인 제곱근을 쓰면 성립합니다. 수업에서는 아래삼각행렬로 분해했습니다. Applications 절에서 거리가 가장 작은 집단을 고르는 설명은 정규 분포의 공분산과 사전 확률이 집단마다 같은 경우에 적용할 수 있습니다. 공분산이 다르면 밀도의 정규화 계수도 달라집니다.

- [비유클리드 기하 실습](/lessons/non-euclidean)에 사용한 _Non-Euclidean geometry_ 문서는 2026년 12월 17일(UTC)에 curl로 받아 Chromium에서 본문을 추출한 뒤 끝까지 읽었습니다. Principles 절은 주어진 직선 밖의 한 점을 지나는 직선들을 비교합니다. 이 가운데 주어진 직선과 만나지 않는 것은 유클리드 평면에 하나, 쌍곡평면에 무한히 많고 타원평면에는 없습니다. Models 절에서 구의 대척점을 하나로 취급한 타원평면과 두 점을 그대로 구별하는 수업의 구면을 구분했습니다.
  - Planar algebras 절에서는 복소수와 그 켤레복소수의 곱 $z\bar{z}$를 절댓값이라고 불렀습니다. 복소수 $z=x+iy$이면 $z\bar{z}=x^2+y^2$은 절댓값의 제곱입니다.
- 2026년 12월 17일(UTC)에 두 문서의 HTML을 curl로 받았습니다. lxml로 본문과 수식의 TeX 원문을 추출해 끝까지 읽었습니다. 두 변의 길이를 $a=b=r$, 그 사이의 각을 $C=\pi/2$, 맞은편 변의 길이를 $c$로 놓습니다. 두 밑각은 $A=B$입니다.
  - _Spherical trigonometry_ 문서의 [직각 구면삼각형에 대한 네이피어 법칙](https://en.wikipedia.org/w/index.php?title=Spherical_trigonometry&oldid=1388600249#Napier%27s_rules_for_right_spherical_triangles) (R1)과 (R8)은 단위 구면에서 $\cos c=\cos^2r$과 $\cos A=\sin A\cos r$을 줍니다. 따라서 $\cot A=\cos r$입니다. [Area and spherical excess](https://en.wikipedia.org/w/index.php?title=Spherical_trigonometry&oldid=1388600249#Area_and_spherical_excess)의 지라르 정리에 따라 넓이는 $A+B+C-\pi$입니다. Cosine rules 절에서 평면의 식에 가까워지는 조건을 “small interior angles”라고 썼습니다. 실제 조건은 같은 절의 바로 다음 식처럼 구의 반지름에 비해 세 변이 짧은 것입니다. 세 내각이 모두 0에 가까워질 수는 없습니다.
  - _Hyperbolic triangle_ 문서의 [Trigonometry of right triangles](https://en.wikipedia.org/w/index.php?title=Hyperbolic_triangle&oldid=1390067861#Trigonometry_of_right_triangles)에서 곡률 $-1$일 때 $\cosh c=\cosh^2r$, $\tan A=\tanh r/\sinh r$입니다. 쌍곡탄젠트의 정의를 대입하면 $\tan A=1/\cosh r$입니다. [Area](https://en.wikipedia.org/w/index.php?title=Hyperbolic_triangle&oldid=1390067861#Area) 절에서 넓이는 $\pi-A-B-C$입니다. 두 공간 모두 넓이를 구할 때 각은 라디안으로 나타냅니다. 이 절의 식과 별도로 [Standardized Gaussian curvature](https://en.wikipedia.org/w/index.php?title=Hyperbolic_triangle&oldid=1390067861#Standardized_Gaussian_curvature) 절에서 $R=1/\sqrt{-K}$를 대입해 넓이를 확인했습니다. O의 각이 직각이 아닐 때의 식은 [General trigonometry](https://en.wikipedia.org/w/index.php?title=Hyperbolic_triangle&oldid=1390067861#General_trigonometry) 절의 코사인 법칙입니다. 쌍곡면 위의 두 점으로 거리와 각을 따로 계산해 확인했습니다.
  - _Poincaré disk model_ 문서는 2026년 12월 22일에 curl로 받아 끝까지 읽었습니다. [Relation to the Klein disk model](https://en.wikipedia.org/w/index.php?title=Poincar%C3%A9_disk_model&oldid=1334133907#Relation_to_the_Klein_disk_model) 절에 따르면 클라인 원판의 측지선은 곧은 현이고, 두 원판의 측지선은 경계의 같은 두 점을 지납니다. `HyperbolicDisks`가 이 절의 식을 씁니다.

- Robotics 문서는 학습자가 2026년 12월 5일에 보충 자료로 추가했습니다. 로봇공학 전체를 개관하는 문서입니다. 로봇 설계의 네 요소(power source, mechanical construction, control system, software), 응용 분야, 고용 문제, 연구 분야를 다룹니다. 수업 1의 더 읽을거리에 넣었습니다. 수업 2(행렬 지수)와 직접 이어지는 내용은 없습니다.
- 틀린 곳: Robotics 문서의 Research 절은 기구학과 동역학의 용어를 교재와 다르게 설명합니다. 이 문단은 수업에 옮기지 않습니다.
  - 정기구학(forward kinematics)을 joint를 손으로 조종해 End-effector를 움직이는 일(manual control of joints)로 설명합니다. 교재는 joint 좌표로 End-effector 좌표계의 위치와 방향을 구하는 계산으로 정의합니다(4장 도입부, 137쪽). 위키백과의 Forward kinematics 문서도 교재와 같습니다.
  - 동역학(dynamics)을 기구학의 운동에 자연의 힘(natural forces)의 효과를 더하는 분야로 설명합니다. 교재의 동역학은 움직임을 일으키는 힘과 토크를 다룹니다(1장 6쪽). 8장 첫 식 (8.1)의 $\tau$는 joint의 힘과 토크입니다(271쪽).
  - inverse dynamics를 원하는 End-effector 가속도를 내는 액추에이터(actuator)의 힘을 구하는 계산으로 설명합니다. 교재는 원하는 joint 위치, 속도, 가속도에 필요한 joint의 힘과 토크를 구하는 문제로 정의합니다(1장 6\~7쪽, 8.3절 291쪽). 이 문장이 인용한 Modern Robotics 강의 사이트의 [8.3절 영상 페이지](https://modernrobotics.northwestern.edu/nu-gm-book-resource/8-3-newton-euler-inverse-dynamics/)도 joint 가속도에서 출발합니다.
- 컴퓨터 비전(computer vision) 문서 네 편은 학습자가 2026년 12월 5일에 학습 자료로 추가했습니다. Outline of computer vision, Pose (computer vision), Fundamental matrix (computer vision), Feature (computer vision)입니다. 지금은 수업 1, 2의 더 읽을거리에 넣었고, 다음 주제인 로봇 비전(robot vision)의 바탕으로 씁니다. Essential matrix 문서는 네 편에 없습니다. Pose 문서의 See also와 Fundamental matrix 문서가 이 문서를 가리키고, 수업 2의 반대칭 행렬이 나오는 식 $E = [\mathbf{t}]_\times R$이 이 문서에 있어서 함께 읽었습니다.
- Outline of computer vision: 하위 주제의 이름만 모은 목록 문서(outline)입니다. 컴퓨터 비전을 사람의 시각 시스템이 하는 일을 자동화하려는 분야로 정의합니다. 하위 주제를 image enhancement, transformations, feature extraction, pose estimation, registration, visual recognition 등으로 나눕니다. Pose estimation 묶음에 pinhole camera model, epipolar geometry, fundamental matrix, bundle adjustment가 있습니다. 로봇 비전 주제의 차례를 정할 때 씁니다.
  - 틀린 곳: Persons influential in computer vision 절은 제목만 있고 비어 있습니다. RANSAC을 Feature extraction 묶음에 넣었습니다. RANSAC은 이상치(outlier)가 섞인 관측값에 모델을 맞추는 방법입니다. 원 논문의 부제도 "a paradigm for model fitting with applications to image analysis and automated cartography"입니다(Fischler, Bolles, Communications of the ACM 24(6), 1981, [doi:10.1145/358669.358692](https://doi.org/10.1145/358669.358692)).
- Pose (computer vision): 자세(pose)를 물체의 위치와 방향으로 정의하고, 보통 [변환행렬로 저장](/lessons/homogeneous-transforms#se3)한다고 씁니다. transform은 scale을 포함할 수 있고 pose는 포함하지 않는다고 구분합니다. 교재의 동차변환행렬 $T = (R, p) \in SE(3)$(정의 3.13, 89쪽)가 이 뜻의 자세입니다. 교재 3.3.1.2절(91쪽)도 $T$의 첫째 쓰임으로 강체의 위치와 방향을 나타내는 일을 듭니다. 수업 1의 $T_{04}$가 그 예입니다. Pose estimation 절은 이미지(image)에서 물체의 자세를 구하는 방법을 analytic or geometric, genetic algorithm, learning-based의 세 가지로 나눕니다.
  - Camera pose 절은 Camera resectioning 문서의 첫 부분을 옮겨 와 보여 줍니다(excerpt). 읽은 시점의 판은 [1370686483](https://en.wikipedia.org/w/index.php?title=Camera_resectioning&oldid=1370686483)(2026-08-22)입니다. 카메라의 값을 3×4 카메라 행렬(camera matrix)로 나타내고, 외부 파라미터(extrinsic parameters)가 카메라의 자세를, 내부 파라미터(intrinsic parameters)가 초점거리(focal length), 픽셀(pixel)의 크기, 이미지의 원점을 정한다고 씁니다. 원문의 excerpt는 그 문서가 고쳐지면 함께 바뀌므로 판 번호를 따로 적었습니다.
  - 틀린 곳은 찾지 못했습니다.
- Fundamental matrix (computer vision): 같은 Scene을 찍은 이미지 두 장에서 서로 대응하는 점(corresponding points)의 [동차좌표](/lessons/homogeneous-transforms#scale)(homogeneous coordinates) $\mathbf{x}$, $\mathbf{x}'$이 $\mathbf{x}'^{\mathsf T}F\mathbf{x} = 0$을 만족하는 3×3 행렬 $F$입니다. $F\mathbf{x}$는 둘째 이미지에서 $\mathbf{x}'$이 놓이는 에피폴라 선(epipolar line)입니다. 랭크(rank)가 2이고 상수배를 정할 수 없으므로 대응하는 점 7쌍 이상으로 추정할 수 있고, kernel은 에피폴(epipole)이라고 씁니다. 본질행렬(essential matrix)과는 $E = K'^{\mathsf T}FK$로 이어집니다. $K$, $K'$은 두 카메라의 내부 행렬(intrinsic calibration matrix)입니다.
  - 확인: 2026년 12월 5일에 임의로 만든 카메라 200쌍으로 계산했습니다. $\mathbf{x}'$과 $F\mathbf{x}$ 사이의 거리는 $10^{-12}$ 픽셀 이하였습니다. 크기를 1로 맞춘 $F$의 가장 작은 특이값(singular value)은 $10^{-16}$ 이하였습니다. $Fe = 0$, $F^{\mathsf T}e' = 0$, $E = K'^{\mathsf T}FK$도 반올림 오차 안에서 맞았습니다.
  - 틀린 곳: 문서 맨 위의 짧은 설명(short description)이 "Matrix in computer version"입니다. computer vision이 맞습니다.
  - 틀린 곳: "Derivation of the fundamental matrix using coplanarity condition" 절은 유도 없이 참고 문헌 하나(Ohio State University 학위 논문, 2011)만 가리킵니다.
  - 틀린 곳: Projective reconstruction theorem 절의 Proof는 한쪽 방향만 보입니다. 공간을 homography $H$로 바꾸고 카메라 행렬을 $PH^{-1}$, $P'H^{-1}$로 바꿔도 같은 이미지 점이 나온다는 것입니다. 정리의 내용인 반대 방향, 곧 같은 $F$에서 얻은 reconstruction은 모두 실제 Scene과 projective transformation만큼만 다르다는 것은 증명하지 않습니다.
- Feature (computer vision): 이미지의 내용에 관한 정보 조각을 특징(feature)이라고 하고, 정확한 정의는 문제마다 다르다고 씁니다. 종류로 edge, corner(interest point), blob, ridge를 들고, 특징을 찾는 방법("feature detector": Canny, Sobel, Harris, Shi-Tomasi, FAST, LoG, DoG, MSER 등)마다 어떤 종류를 찾는지 표로 정리합니다. 특징 주변을 나타내는 값을 "feature descriptor"나 "feature vector"라고 하고, 여러 이미지의 descriptor를 맞춰 서로 대응하는 점을 찾습니다(Matching 절). Fundamental matrix 문서가 쓰는 점의 짝이 이 단계에서 나옵니다.
  - 참고서 《Deep Learning》과 이어지는 곳: 그림 1.2(웹판 6쪽)는 딥러닝(deep learning) 모델의 첫 은닉층(hidden layer)이 edge를, 둘째가 corner와 contour를, 셋째가 물체의 부분을 찾는 모습으로 그립니다. 9.1절(328쪽)은 컨볼루션(convolution)의 출력을 피처 맵(feature map)이라고 부릅니다. 이 문서의 특징 이미지(feature image)와 비슷한 개념입니다.

    ![세 개의 은닉층이 짧은 선, 모서리와 윤곽, 바퀴와 창문 같은 부분을 차례로 찾습니다. 출력층은 그림 속 물체를 트럭으로 분류합니다.](../../packages/widgets/src/diagrams/dl-1-2.svg "figure:dl-1.2")

  - Modern Robotics와 이어지는 곳: Representation 절의 averageability는 edge의 방향을 각도 하나로 나타내면 최댓값에서 최솟값으로 넘어가는 곳에서 값이 끊긴다고 씁니다. 그래서 비슷한 두 방향의 평균이 두 방향 어디에도 가깝지 않을 수 있습니다. 교재 2.3.2절(27\~28쪽)은 위도와 경도 같은 명시적 매개변수화(explicit parametrization)에서 작은 이동이 좌표의 큰 변화가 되는 특이점(singularity)이 생긴다고 설명합니다. 경도의 범위를 [−180°, 180°)로 두는 예도 같은 쪽에 있습니다. 교재는 회전행렬처럼 제약을 둔 암시적 표현으로 이 문제를 피합니다. 수업 1의 End-effector 방향 $\phi$도 각도 하나입니다.
  - 틀린 곳은 찾지 못했습니다. Corners 절과 Averageability 절에 citation needed 표시가 하나씩 있습니다.
- Essential matrix: 내부 파라미터를 아는(calibrated) 카메라 두 대의 정규화 이미지 좌표(normalized image coordinates) $\mathbf{y}$, $\mathbf{y}'$이 $\mathbf{y}'^{\mathsf T}E\mathbf{y} = 0$을 만족하는 3×3 행렬입니다. 회전행렬과 반대칭 행렬의 곱이므로 특이값 두 개가 같고 하나는 0입니다. 서로 대응하는 점에서 $E$를 추정한 뒤 SVD로 두 카메라의 상대적인 회전과 평행이동(translation)을 구하는 방법도 있습니다.
  - 수업 2와 이어지는 곳: [두 카메라 좌표계의 관계](/lessons/homogeneous-transforms#three-frames)를 교재 기호로 $T_{c_2c_1} = (R, p)$라고 하면, 같은 점의 좌표는 $x_{c_2} = Rx_{c_1} + p$입니다(식 (3.65), 90쪽과 93쪽의 $T_{ab}v_b = v_a$). 이때 $E = [p]R$이고, $[p]$는 식 (3.30)(77쪽)의 반대칭 행렬입니다. $p \ne 0$이면 $[p]y = p \times y$가 0이 되는 $y$는 $p$와 평행한 벡터뿐이므로 $[p]$의 랭크는 2입니다. 회전행렬 $R$이나 $K$, $K'$처럼 역행렬이 있는 행렬을 곱해도 랭크는 그대로입니다. 그래서 $E = [p]R$과 $F = K'^{-\mathsf T}EK^{-1}$의 랭크도 2입니다.
  - 틀린 곳: Derivation and definition 절은 두 좌표의 관계를 $\tilde{\mathbf{x}}' = R(\tilde{\mathbf{x}} - \mathbf{t})$로 두고 $E = [\mathbf{t}]_\times R$로 정의합니다. 이 두 식을 함께 쓰면 $\tilde{\mathbf{x}}'^{\mathsf T}E\tilde{\mathbf{x}} = 0$이 일반적으로 성립하지 않습니다. 바로 아래 식의 첫 단계와 Finding all solutions 절의 $E\mathbf{t} = R[\mathbf{t}]_\times\mathbf{t} = 0$은 $E = R[\mathbf{t}]_\times$를 씁니다. 그 관계식에는 $E = R[\mathbf{t}]_\times$가 맞습니다. 관계식을 $\tilde{\mathbf{x}}' = R\tilde{\mathbf{x}} + \mathbf{t}$로 두면 $E = [\mathbf{t}]_\times R$이 맞고, 이때 $\mathbf{t}$는 $E$의 왼쪽 영공간(left null space)에 있습니다. SVD로는 $U$의 셋째 열(왼쪽 특이벡터, left singular vector)입니다. 문서는 오른쪽 특이벡터(right singular vector)라고 적었습니다. 2026년 12월 5일에 임의의 $R$, $\mathbf{t}$, 점으로 500번 비교했습니다. 문서의 관계식과 정의를 함께 쓴 잔차(residual)는 최대 2.0이었고, 나머지 두 조합은 $10^{-15}$ 이하였습니다.
  - 틀린 곳이 생긴 판: 2024년 5월 16일 판(1224144340)이 상자 안의 정의만 $R[\mathbf{t}]_\times$에서 $[\mathbf{t}]_\times R$로 바꿨습니다. 관계식과 유도는 그대로 두었습니다. 2026년 12월 5일에 앞 판(1172590598)과의 차이(diff)를 받아 확인했습니다.
  - 틀린 곳: Extracting rotation and translation 절 안에서도 $\mathbf{t}$가 두 벡터를 가리킵니다. Finding one solution이 놓는 $[\mathbf{t}]_\times = UW\Sigma U^{\mathsf T}$의 $\mathbf{t}$는 $U$의 셋째 열과 평행해서, 문서의 관계식으로는 $R\mathbf{t}$ 방향입니다. Finding all solutions가 오른쪽 특이벡터로 고르는 $\hat{\mathbf{t}}$는 $\mathbf{t}$ 방향입니다. 두 벡터는 $R\mathbf{t}$가 $\mathbf{t}$와 평행할 때만 같습니다. 같은 날 수치로 확인했습니다.
- Fundamental matrix (computer vision)의 덧붙인 메모(2026년 12월 5일, 수업 3): "Its kernel defines the epipole"은 어느 이미지의 에피폴인지 밝히지 않습니다. $F\mathbf{e} = 0$의 $\mathbf{e}$는 첫째 이미지의 에피폴이고, 둘째 이미지의 에피폴은 $F^{\mathsf T}\mathbf{e}' = 0$의 해입니다. 수업 3은 두 식을 모두 적었습니다. 같은 논문(Tatar, 2019)을 이 문서는 20호 1\~19쪽으로, Epipolar geometry 문서는 23호 8879\~8898쪽으로 인용합니다.
- 로봇 비전 문서 여섯 편은 2026년 12월 5일에 수업 3을 만들며 처음부터 끝까지 읽었습니다. Pinhole camera model, Camera matrix, Camera resectioning, Epipolar geometry, Perspective-n-Point, Eight-point algorithm입니다. 인용한 문장은 받은 wikitext에 그대로 있는지 스크립트로 확인했습니다. 여섯 편 모두 다른 문서의 일부를 옮겨 오지 않습니다(excerpt 없음).
- Pinhole camera model: 광축(optical axis)을 X3 축으로 두고, 실제 이미지 평면(image plane)은 원점 뒤 거리 $f$에 있다고 씁니다. 그때의 사상은 $y = -(f/x_3)(x_1, x_2)$이고, perspective projection 뒤에 이미지 평면 안에서 180° 회전한 것과 같습니다. 원점 앞 거리 $f$에 둔 가상 이미지 평면(virtual image plane)에서는 부호가 없는 $y = (f/x_3)(x_1, x_2)$를 얻습니다. 수업 3의 핀홀 카메라 모델(pinhole camera model) 절이 이 설명을 따릅니다. 내부 행렬(intrinsic matrix), 외부 파라미터, 렌즈 왜곡의 모델은 다루지 않습니다.
  - 그림의 축은 왼손 좌표계를 이룹니다. 수업 3은 [KYN과 N3bulous의 그림](https://commons.wikimedia.org/wiki/File:Pinhole.svg)에서 핀홀과 실제 이미지 평면의 위치를 비교합니다. 투영식은 수업의 오른손 좌표계로 계산합니다.

    ![오른쪽 위의 점 P에서 나온 빛이 핀홀 O를 지나 왼쪽 아래의 실제 이미지 평면 위 점 Q에 닿습니다.](../../packages/widgets/src/reference-figures/wiki-pinhole.webp "figure:wiki-pinhole")

  - 틀린 곳: 주점(principal point)을 "image center"라고도 부릅니다. Camera resectioning 문서가 쓰듯이 주점은 이미지의 가운데에 있는 것이 이상적일 뿐이고, 실제 카메라에서는 가운데와 다를 수 있습니다. 동차좌표가 유도를 간단하게 한다는 문장에는 2007년부터 citation needed 표시가 있습니다. [자세에서 역변환 구하기](/lessons/homogeneous-transforms#inverse)에서 이동 열의 부호와 방향을 확인합니다.
- Camera matrix: 3×4 카메라 행렬은 0이 아닌 수를 곱해도 같은 카메라 행렬이므로 자유도가 11이라고 씁니다. 카메라 좌표 $x = Rx' + t$의 $R$, $t$는 월드 좌표를 카메라 좌표로 바꿉니다. 카메라의 원점은 카메라 행렬의 영공간에 있고, 그 위치는 $-R^{-1}t$입니다. 2026년 12월 5일에 수치로 확인했습니다. 수업 3의 카메라 행렬 절과 확인 문제 4가 이 문서를 인용합니다.
  - 틀린 곳: 내부 행렬 $K$가 나오지 않습니다. 일반 카메라 행렬을 임의의 2차원 homography $H$로 $C = H[R \mid t]$라고 써서, 자유도가 11인 대상에 변수 14개를 씁니다. 카메라의 원점이 이미지의 모든 점으로 간다는 문장은 부정확합니다. $Cn = 0$은 이미지의 점을 나타내지 못하므로 카메라의 원점은 이미지에 찍히지 않습니다. 같은 절에서 축 이름이 X3과 z axis로 섞입니다.
- Camera resectioning: $[wu\ wv\ w]^{\mathsf T} = K[R\ T][x_w\ y_w\ z_w\ 1]^{\mathsf T}$를 [$w$로 나눠](/lessons/homogeneous-transforms#scale) 픽셀 좌표를 얻습니다. $K$의 내부 파라미터 다섯 개($\alpha_x$, $\alpha_y$, $\gamma$, $u_0$, $v_0$)를 설명하고, $\alpha_x = f m_x$에서 $m_x$는 픽셀 폭의 역수라고 씁니다. $T$는 월드 좌표계의 원점을 카메라 좌표계에서 본 좌표이고 카메라의 위치는 $-R^{\mathsf T}T$인데, $T$를 카메라의 위치로 잘못 아는 경우가 많다고 경고합니다. 렌즈 왜곡은 선형 모델에 넣을 수 없다고 쓰고, Zhang의 방법은 무늬를 찍은 이미지가 적어도 세 장(내부 파라미터 일부를 알면 두 장) 필요하다고 씁니다. 수업 3의 캘리브레이션(calibration) 문단이 이 문서를 따릅니다. $w$가 카메라 좌표계의 깊이와 같다는 것은 문서에 없어서 수치로 확인했습니다. 수업 1의 Pose (computer vision) 메모는 이 문서의 첫 부분만 다뤘고, 이번에 전체를 읽었습니다.
  - 틀린 곳: Zhang's method의 Derivation 절은 $(h_1 + jh_2)^{\mathsf T}\omega(h_1 + jh_2)$를 $h_1^{\mathsf T}\omega h_1 + j\,h_2^{\mathsf T}\omega h_2$로 전개합니다. $\omega$가 대칭이고 $j^2 = -1$이므로 바른 전개는 $(h_1^{\mathsf T}\omega h_1 - h_2^{\mathsf T}\omega h_2) + 2j\,h_1^{\mathsf T}\omega h_2$입니다. 그래서 이미지 한 장이 주는 두 조건은 $h_1^{\mathsf T}\omega h_2 = 0$과 $h_1^{\mathsf T}\omega h_1 = h_2^{\mathsf T}\omega h_2$입니다. 실제 $H = K[r_1\ r_2\ t]$와 $\omega = K^{-\mathsf T}K^{-1}$을 넣으면 문서의 식은 $1 + j$, 바른 식은 0이 됩니다.
  - 부정확한 곳: 첫 문단은 이 과정이 기본적으로(basically) 카메라의 자세를 정한다고 쓰지만, 바로 뒤 문장과 본문은 내부 파라미터도 정한다고 씁니다.
- Epipolar geometry: 두 카메라의 원점을 잇는 직선이 각 이미지 평면과 만나는 점이 에피폴이고, 한 이미지의 에피폴라 선은 모두 그 이미지의 에피폴을 지난다고 씁니다. 대응하는 점은 알려진 에피폴라 선 위에 있어야 하므로 찾는 범위가 직선 하나로 줄어듭니다. 두 이미지 평면이 한 평면에 있으면 에피폴라 선이 두 원점을 잇는 직선과 평행하고, 이미지의 가로줄과 맞출 수 있다고 씁니다(image rectification). 수업 3의 실습 2가 이 배치에서 시작합니다. 식은 없고 Fundamental matrix와 Essential matrix 문서로 넘깁니다. [Arne Nordmann의 그림](https://commons.wikimedia.org/wiki/File:Epipolar_geometry.svg)에서 오른쪽의 빨간 직선이 그 예입니다.

  ![왼쪽 카메라에서 한 점으로 보이는 X, X₁, X₂, X₃가 오른쪽 가상 이미지 평면에서는 에피폴을 지나는 빨간 직선 위의 서로 다른 네 점으로 보입니다.](../../packages/widgets/src/reference-figures/wiki-epipolar.webp "figure:wiki-epipolar")

  - 틀린 곳: 에피폴라 제약(epipolar constraint)으로 두 점이 같은 3차원 점에 대응하는지 시험할 수 있다고 씁니다. 같은 에피폴라 선 위의 점은 모두 이 조건을 통과하므로 이 조건은 필요조건입니다. Essential matrix 문서는 이 관계가 if and only if가 되지 못한다고 적습니다.
  - 틀린 곳: "O_L–X_L line"은 3차원 점 X를 지나는 O_L–X여야 합니다. "e_L–X_L = e_R–X_R"은 바로 앞에서 소문자 x_L, x_R로 쓴 이미지의 점을 대문자로 적었습니다. 두 projection line이 X에서 정확히 만난다는 문장은 잡음이 없을 때만 성립합니다.

- Perspective-n-Point: $K$를 알 때 3차원 점 $n$개와 그 이미지 점의 짝에서 카메라의 자세(6 자유도)를 구하는 문제입니다. 식은 $s\,p_c = K[R \mid T]\,p_w$이고, $s$가 그 점의 깊이라는 것은 수치로 확인했습니다. 점 3개(P3P)가 가장 적은 경우이고 답이 최대 4개이며, 잡음이 작으면 넷째 점으로 고른다고 씁니다. 점들은 한 직선 위에 있으면 안 되고, 이상치에는 RANSAC을 함께 쓴다고 씁니다. 2026년 12월 5일에 P3P의 연립방정식을 코사인 법칙과 맞춰 보고, 양의 해가 정확히 4개인 배치를 찾았습니다. 수업 3의 자세 추정 절이 이 문서를 따릅니다.
  - 틀린 곳: $R$과 $T$를 카메라의 회전과 평행이동이라고 부르지만, 식에서는 월드 좌표를 카메라 좌표로 바꿉니다. 카메라의 위치는 $-R^{\mathsf T}T$입니다. Camera resectioning 문서가 경고하는 혼동과 같아서 수업 3의 본문에 바른 뜻을 적었습니다.
  - 틀린 곳: EPnP 절은 카메라 좌표계의 3차원 점 $p^c_i$, $c^c_j$를 이미지의 점이라고 부릅니다. 두 선형 방정식은 같은 문서의 $K$에 있는 skew $\gamma$를 빠뜨려서 $\gamma \ne 0$이면 성립하지 않습니다($\gamma = 15$ 픽셀일 때 잔차 18.4). "N can range from 0 to 4"에서 $N = 0$은 나올 수 없습니다. 실제 control point가 언제나 그 영공간에 있기 때문입니다. EPnP 논문을 2008년 논문이라고 쓰지만 인용한 판은 2009년(IJCV 81권)입니다. "planar and non-planar control points"의 control points는 reference points여야 합니다. control point는 가상의 점입니다.
  - 확인하지 못한 곳: UPnP가 내부 파라미터를 추정한다고 쓰지만, 인용한 논문의 제목은 초점거리만 적습니다. Lambda Twist의 "50 fold", "400 fold"는 확인하지 못했고, EPnP가 RANSAC P3P보다 못하다는 문장에는 citation needed 표시가 있습니다.
- Eight-point algorithm: Longuet-Higgins(1981)의 관계 $X_R = R(X_L - T)$에서 $E = R[T]_\times$이고 $y'^{\mathsf T}Ey = 0$입니다. 이 문서의 정의는 그 관계식과 맞습니다. 점의 짝 하나가 $E$의 성분 9개에 대한 선형 방정식 하나를 주므로, 8쌍 이상에서 SVD로 $E$를 구하고 셋째 특이값을 0으로 바꿉니다. 픽셀 좌표로 $F$를 구할 때는 Hartley의 정규화(점의 무게중심을 원점으로 옮기고 원점까지의 평균 거리를 $\sqrt{2}$로 맞춤)를 먼저 하라고 씁니다. 문서는 이 정규화가 정규화 이미지 좌표와 다르다고 직접 밝힙니다. 2026년 12월 5일에 한곳에 모인 점으로 비교했습니다. 점과 에피폴라 선 사이의 평균 거리는 정규화하지 않은 추정에서 275.9 픽셀, 정규화한 추정에서 0.50 픽셀이었습니다.
  - 틀린 곳: Step 2는 $\mathbf{e}$가 $Y$의 오른쪽 특이벡터라고 쓰고, 바로 뒤에서 왼쪽 특이벡터를 고르라고 씁니다. $Y$의 열이 점의 짝마다 하나인 $9 \times N$ 행렬이므로 $\mathbf{e}^{\mathsf T}Y = 0$을 만족하는 $\mathbf{e}$는 왼쪽 특이벡터입니다.
  - 틀린 곳: Step 3은 두 특이값이 같고 하나가 0이라는 조건을 맞춘다고 하면서 $\mathrm{diag}(s_1, s_2, 0)$을 씁니다. 이것은 랭크만 2로 맞추고, $F$에 맞는 단계입니다. $E$에 가장 가까운 본질행렬은 $\mathrm{diag}((s_1+s_2)/2, (s_1+s_2)/2, 0)$으로 만듭니다.
  - 틀린 곳: 점 5쌍으로 충분하다고 쓰면서 그때 답이 최대 10개라는 것을 빠뜨렸습니다. "Hartley et al."은 인용한 논문의 저자(Li, Hartley)와 다릅니다. Nistér(2004)의 쪽 번호가 이 문서(756\~770)와 Essential matrix 문서(756\~777)에서 다릅니다.
- 문서끼리 다른 곳: Camera matrix, Camera resectioning, Perspective-n-Point는 $x_c = Rx_w + t$로 써서 $t$가 [카메라에서 본 월드 좌표계](/lessons/homogeneous-transforms#inverse)의 원점입니다. Essential matrix와 Eight-point algorithm은 $x' = R(x - t)$로 써서 $t$가 첫째 카메라에서 본 둘째 카메라의 원점입니다. 카메라 행렬을 $C$, $M$, $P$로, 이미지의 점을 $y$, $x$, $p_c$로 쓰는 등 기호도 다릅니다. 픽셀 좌표의 원점과 $v$의 방향은 어느 문서에도 없습니다.
- 수업 4의 문서 세 편은 2026년 12월 6일에 처음부터 끝까지 읽었습니다. Object detection, You Only Look Once, Inverse kinematics입니다. 세 편 모두 수업 4의 더 읽을거리에 넣었고, 아래 논문이나 교재와 다른 곳은 더 읽을거리에도 적었습니다.
- Object detection: 정의, 쓰임, Benchmarks 절, Methods 절로 이루어져 있습니다. Benchmarks 절은 IoU가 0.5를 넘는 예측을 true positive로 치고, AP를 정밀도-재현율(precision-recall) 곡선 아래 넓이로, mAP를 클래스마다 구한 AP의 평균으로 설명합니다. Methods 절은 신경망을 쓰지 않는 방법(Viola-Jones, SIFT, HOG)과 신경망을 쓰는 방법(R-CNN 계열, YOLO, SSD, RetinaNet, DETR 등)을 나눕니다. 첫 그림의 설명은 COCO로 학습한 YOLOv3가 80개 클래스를 검출한다고 씁니다.
  - 틀린 곳: Benchmarks 절은 "The prediction with the highest IoU is a true positive if it is above threshold, else it is a false positive."라고 씁니다. 아래 CS 444 12강(슬라이드 21\~28)과 Foundations of Computer Vision 50.4.3절은 신뢰도(confidence)가 큰 검출부터 차례로 정답 상자와 맞추고, 맞춘 정답 상자는 목록에서 지웁니다.
  - 부정확한 곳: Methods 절은 신경망 방법이 특징을 따로 정하지 않고 end-to-end로 검출한다고 쓰면서 R-CNN을 그 목록에 넣었습니다. YOLO v1 논문(5쪽)은 R-CNN을 selective search, 컨볼루션 신경망(convolutional network), SVM, linear model, NMS가 이어진 여러 단계의 파이프라인으로 설명하고, 단계마다 따로 맞춰야 한다고 씁니다.
  - 부정확한 곳: true positive의 조건을 IoU가 0.5 "above"라고 씁니다. COCO 논문(9쪽)은 "at least 0.5", YOLO v1 논문(6쪽)은 "IOU > .5"로 씁니다. 경계에서만 다릅니다. 이 문서의 mAP는 IoU 임계값(threshold) 하나로 구하므로, Ultralytics가 쓰는 mAP50-95(임계값 0.50\~0.95의 평균)는 이 문서만으로 설명되지 않습니다. 수업 4는 CS 444 12강의 슬라이드 37로 설명했습니다.
  - 빠진 곳: 첫 문단의 정의는 물체의 위치를 찾는 일을 말하지 않습니다. COCO 논문(2쪽)은 검출이 어떤 클래스의 물체가 있다고 말하는 일과 이미지에서 그 위치를 찾는 일을 함께 뜻하고, 위치는 보통 경계 상자(bounding box)로 나타낸다고 씁니다.
  - 깨진 링크: 문서의 COCO (dataset) 링크는 List of datasets for machine-learning research 문서의 COCO 위치로 넘어가지만, 그 문서(판 1388386094, 2026-11-27)에는 지금 COCO 항목이 없습니다. COCO 행은 List of datasets in computer vision and image processing 문서(판 1388439296, 2026-11-28)에 있습니다. 그 목록은 COCO 행만 읽었으므로 수업에 인용하지 않습니다. 그 행의 Created 2015는 COCO 논문(6쪽)이 적은 2014년 공개와 다릅니다.
- You Only Look Once: YOLO 계열의 이름의 뜻, 개요, 버전별 변화(YOLOv1, YOLOv2와 YOLO9000, YOLOv3, YOLOv4 이후)를 다룹니다. "As of 2026, versions up to YOLO26 have been released"라고 쓰고 Ultralytics 문서를 인용합니다. 아래 YOLO v1 논문(arXiv:1506.02640v5)과 대조했습니다.
  - 틀린 곳: YOLOv1 절은 network가 $S^2$개의 조각(patch)에 같은 컨볼루션을 따로 적용한다고 씁니다. 논문의 7×7×30 출력은 24개의 컨볼루션층(convolutional layer) 뒤에 있는 두 완전연결층(fully connected layer)에서 나오고, 논문은 상자마다 이미지 전체의 특징을 쓴다고 씁니다(2쪽). 같은 절도 바로 뒤에서 "24 convolutional layers followed by 2 fully connected layers"라고 씁니다.
  - 틀린 곳: 신뢰도 $c_j$를 예측한 상자와 정답 상자의 IoU라고 설명합니다. 논문(2쪽)은 신뢰도를 $\Pr(\text{Object}) \cdot \text{IOU}^{\text{truth}}_{\text{pred}}$로 정의하므로 물체가 없는 칸(cell)에서는 0입니다. 시험할 때 쓰는 클래스별 점수(식 (1)), 7×7×30 출력, NMS도 이 절에 없습니다.
  - 부정확한 곳: $x_j, y_j, w_j, h_j$를 상자의 중심 좌표와 폭, 높이라고만 씁니다. 논문(2\~3쪽)에서 $x, y$는 격자 칸(grid cell) 안에서 잰 중심이고, $w, h$는 이미지 전체에 대한 비율이며, 넷 다 0과 1 사이의 값입니다. 손실 함수(loss function)는 $\sqrt{w}$, $\sqrt{h}$를 씁니다.
  - 부정확한 곳: 학습 문단은 정답 상자를 맡은 예측 상자에서 $x_j, y_j, w_j, h_j$와 클래스 확률 $p_i$만 학습한다고 씁니다. 논문의 손실 함수(식 (3), 4쪽)는 그 상자의 신뢰도도 학습하고, $\lambda_{\text{coord}} = 5$, $\lambda_{\text{noobj}} = 0.5$로 항의 무게를 정합니다. 가는 물체와 뭉툭한 물체를 $j = 2$와 $j = 1$이 나눠 맡는 예는 문서가 만든 설명이고, 논문(3쪽)은 예측 상자마다 특정한 크기, 비율, 클래스를 더 잘 맞히게 된다고만 씁니다.
  - 틀린 곳: 정보 상자는 programming language를 Python으로 적었지만, 논문은 C로 쓴 Darknet을 썼습니다(3쪽, 참고 문헌 [26]). 정보 상자의 latest release는 YOLOv12(2025-02-20)여서 본문의 "versions up to YOLO26"과 맞지 않습니다.
  - 확인하지 못한 곳: OverFeat의 설명, YOLOv2의 "over 9000", Apache 2.0 라이선스 문장은 인용한 자료를 읽지 않아서 확인하지 못했습니다.
- Inverse kinematics: Generic solutions 절(analytic solution), Ortho-parallel basis and a spherical wrist 절, Numerical solutions 절(Jacobian inverse technique, heuristic methods)로 이루어져 있습니다. Jacobian inverse technique 절은 자코비안의 무어-펜로즈 의사역행렬(Moore-Penrose pseudoinverse)로 $\Delta x \approx J_p^+(x_0)\Delta p$를 반복합니다. 교재 6.2절의 식 (6.6)(230쪽)과 같은 생각입니다. Ortho-parallel basis 절은 이런 산업용 로봇이 한 자세에 대해 해를 최대 8개 가질 수 있다고 씁니다.
  - 틀린 곳: Generic solutions 절은 "If the DOF of the robot equals or exceeds that of the end effector, for example with a 7-DoF robot with 7 revolute joints, then there exist infinitely many solutions to the IK problem and an analytical solution does not exist."라고 씁니다. 같은 문단은 바로 앞에서 6자유도 로봇을 해석해(analytic solution)가 있는 예로 들고, 다음 문단은 해석해를 구하는 솔버(analytic solver)가 주는 해가 유한하다고 씁니다. 해가 무수히 많아지는 대표적인 경우는 로봇의 자유도가 End-effector의 자유도보다 클 때이고, 교재는 이런 로봇 팔을 kinematically redundant하다고 부릅니다(221쪽). 이 문단 끝에는 2026년 2월에 붙은 출처 요청 표시(citation needed)가 있습니다.
- 수업 5, 6의 문서 여덟 편은 2026년 12월 7일에 MediaWiki API로 받아 읽었습니다. 표의 날짜는 API가 돌려준 그 판의 저장 시각(UTC)입니다. Heuristic (computer science)(판 1356039027, 2026-05-25)도 읽었지만 수업에 링크하지 않았습니다.
- Configuration space (physics): 강체의 C-Space를 $\mathbb{R}^3 \times SO(3)$로 씁니다. 수업 5가 교재 25쪽의 $\mathbb{R}^3 \times S^2 \times S^1$을 고치는 근거의 하나입니다.
  - 틀린 곳: Robotic arm 문단은 End-effector가 닿을 수 있는 위치의 집합도 C-Space라고 부를 수 있다고 씁니다("the set of reachable positions by a robot's end-effector"). 교재 2.5절(33쪽)은 이 집합을 workspace라고 부르고 C-Space와 구별합니다. 같은 문단의 holonomy라는 말도 이 뜻과 맞지 않게 쓰였다고 판단합니다. 수업 5의 더 읽을거리에 이 차이를 적었습니다.
- 3D rotation group: $SO(3)$가 3차원 실사영공간과 위상이 같고 기본군의 원소가 2개라는 것을 확인하는 데 썼습니다.
- Metric space: Definition 절의 네 조건, 맨해튼, 유클리드, 체비쇼프 거리, 평면에서의 부등식 $d_\infty \le d_2 \le d_1 \le 2d_\infty$, 그래프의 shortest-path distance를 수업 6에 썼습니다.
  - 문서 안에서 다른 곳: Pseudometrics 절은 둘째 조건을 identity of indiscernibles라고 부르고, Definition 절은 Positivity라고 부릅니다. 이 문서의 topologically equivalent는 두 메트릭에 관한 말이고, 교재 2.3.1절의 topologically equivalent는 두 공간에 관한 말입니다.
  - 가져오는 방법의 주의: API의 explaintext 출력은 유클리드 거리 식의 근호를 빠뜨리므로 식은 wikitext에서 확인했습니다.
- Distance transform: 정의, 메트릭에 따른 이름, 쓰임, 격자에서 정확한 유클리드 거리 변환을 구하는 어려움을 수업 6에 썼습니다. 2014년 8월부터 more footnotes 표시가 붙어 있고, "A most common type"은 어색한 표현입니다. 이 문서의 거리 변환은 장애물이 길을 막지 않는 거리라서, 수업 6은 자유 격자점만 지나는 wavefront와 구별해서 씁니다.
- Heuristic: 일반적인 정의만 있고, 탐색에서 쓰는 뜻은 Artificial intelligence 절의 한 문장뿐입니다.
  - 틀린 곳: 첫 문단은 휴리스틱이 최적이라는 보장 없이 쓸 만한 방법이라고 쓰지만, 다른 문단은 "Heuristics are strategies based on rules to generate optimal decisions, like the anchoring effect"라고 써서 서로 맞지 않습니다.
- A* search algorithm: 의사 코드 아래의 문장(허용적이지만 일관적이지 않은 휴리스틱에서는 다시 여는 것이 가장 짧은 경로를 보장하는 데 꼭 필요하다는 것)을 수업 6의 반례 절에 인용했습니다. 교재 366쪽의 문장과 다른 곳은 위 교재 절에 적었습니다.
- Admissible heuristic, Consistent heuristic: 두 정의와 "While all consistent heuristics are admissible, not all admissible heuristics are consistent."를 수업 6에 썼습니다. Consistent heuristic 문서는 $h(G) = 0$도 조건에 넣습니다.
- [가상 포텐셜 필드 실습](/lessons/virtual-potential-fields)에서는 Motion planning 문서를 고정 링크로 받아 끝까지 읽었습니다. Artificial potential fields 절에서 목표 바깥의 국소 최소점과 최단 경로를 보장하지 못하는 한계를 확인했습니다. Free space 절과 Obstacle space 절의 장애물 영역 설명이 서로 맞지 않습니다. C-Space에서 자유 공간의 여집합이 장애물 영역입니다.
- [Riccati 방정식 수업](/lessons/riccati)을 위해 두 문서를 curl로 받아 끝까지 읽고 수식을 원문 TeX와 대조했습니다. Riccati equation의 Conversion to a second order linear equation 절에서는 $q_2 u$가 0이 아닌 구간에서 치환합니다. Obtaining solutions by quadrature 절의 $y=y_1+1/z$는 $y_1$ 자체를 별도로 둡니다.
- Algebraic Riccati equation의 도입부와 Origin of the name 절에서 연속시간과 이산시간의 식을 대조했습니다. 이산시간 문제에서 $Q$가 양의 준정부호일 때 $P_T=Q$가 항상 양의 정부호인 것은 아닙니다. $Q=0$이면 $P_T=0$입니다. 수업에서는 끝 비용의 가중치를 따로 정합니다.
- [Inverted pendulum](https://en.wikipedia.org/w/index.php?title=Inverted_pendulum&oldid=1381754437#Inverted_pendulum_on_a_cart)은 2026년 12월 18일에 고정판을 curl로 받아 읽었습니다. 쓰러지는 쪽으로 받침점을 옮기는 설명을 도립진자 실습에 활용했습니다. 각도 기준과 부호는 자료마다 달라 수업에서는 수직에서 오른쪽으로 기운 각을 양수로 정했습니다.
- [Linear-quadratic-Gaussian control](https://en.wikipedia.org/w/index.php?title=Linear%E2%80%93quadratic%E2%80%93Gaussian_control&oldid=1337444202)의 고정판을 curl로 받아 읽었습니다. 도입부의 선형 모델, 가우스 잡음과 기대 비용을 실습 6에 썼습니다. 이산시간 절은 현재 관측으로 다음 상태를 예측합니다. 실습에서는 이번 측정을 반영하고 바로 명령을 내리는 Stanford 10강의 순서를 따릅니다.
- [Riccati equation](https://en.wikipedia.org/w/index.php?title=Riccati_equation&oldid=1391088489)과 [Algebraic Riccati equation](https://en.wikipedia.org/w/index.php?title=Algebraic_Riccati_equation&oldid=1388308743)의 고정판을 curl로 받아 수식까지 읽었습니다. [LQR 실습 7](/lessons/lqr-mpc#riccati-solutions)에서는 미분방정식의 상수해와 제어에 쓰는 해를 구별합니다. 연속시간은 폐루프 고유값의 실수부가 음수인지, 이산시간은 절댓값이 1보다 작은지 확인합니다.
- [LQR과 MPC 보충 수업](/lessons/lqr-mpc)을 위해 두 문서의 HTML과 수식을 끝까지 읽고 판 번호와 절의 링크를 대조했습니다.
  - Linear-quadratic regulator의 Model predictive control 절은 유한 구간 LQR에서 첫 입력만 실행하고 구간을 옮겨 다시 푸는 방법을 MPC의 한 형태로 설명합니다. 유한 구간에서는 남은 구간 수에 따라 피드백 이득을 바꿀 수 있습니다.
  - Model predictive control의 MPC vs. LQR 절은 LQR이 입력 주파수와 오차 사이의 균형을 잡는다고 적습니다. 표준 LQR의 $u^{\mathsf T}Ru$는 입력의 크기에 주는 비용입니다. 입력 변화량에 주는 비용은 별도로 정합니다. 안정성과 최적성은 모델, 비용, 제약과 예측 길이를 확인한 뒤 비교해야 합니다.
- Friction: 2026년 12월 15일에 끝까지 읽었습니다. 고착 상태의 마찰력이 움직임을 막는 데 꼭 필요한 만큼만 생긴다는 설명, Amontons의 두 법칙과 Coulomb's law of friction, Role of the normal force 절의 풀이 순서, Role of angle 절의 angle of friction, 마찰 계수의 범위(마른 재료 대부분 0.3\~0.6, 테플론 0.04까지, 고무 1\~2, $\mu > 1$의 뜻)를 수업 7에 썼습니다. 교재 484쪽은 마찰 계수가 보통 0.1\~1이라고 써서 범위가 다르므로, 수업은 두 범위를 함께 적었습니다. 재료별 마찰 계수 표(Approximate coefficients of friction)의 값은 옮기지 않았습니다. 마찰 계수가 재료보다 계(system)의 성질이라는 문단의 구리 핀 예에는 출처가 필요하다는 표시(2008년 12월)가 붙어 있습니다.
- 기호가 교재와 다릅니다. 예를 들어 위키백과는 $[\hat{\omega}]$를 $\mathbf{K}$나 $\hat{\omega}$로, 홈 자세의 $M$을 $g_{st}(0)$으로 씁니다. 컴퓨터 비전 문서는 $[p]$를 $[\mathbf{t}]_\times$로 씁니다. 수업에는 교재 기호로 옮깁니다.
- Ackermann steering geometry: 2026년 12월 22일에 끝까지 읽었습니다. 안쪽 앞바퀴를 더 많이 돌려 네 바퀴의 축을 한 점에서 만나게 하는 까닭과, 요즘 차가 이 각도를 그대로 쓰지 않는다는 설명을 [Autoware 수업](/lessons/autoware#ackermann)에 썼습니다.
- Particle filter 문서와 고정 링크의 HTML을 2026년 12월 17일에 curl로 받아 끝까지 읽었습니다. [식 (1)](https://en.wikipedia.org/w/index.php?title=Particle_filter&oldid=1388833893#The_nonlinear_filtering_equation)은 지금까지의 관측으로 현재 상태의 분포를 갱신한 뒤 다음 상태의 분포를 예측합니다. [Applications 절](https://en.wikipedia.org/w/index.php?title=Particle_filter&oldid=1388833893#Applications)은 이동 로봇의 위치 추정(Monte Carlo localization)과 영상에서 물체를 추적하는 일을 예로 듭니다.
  - [Sequential Importance Resampling(SIR)의 1단계부터 5단계](https://en.wikipedia.org/w/index.php?title=Particle_filter&oldid=1388833893#Monte_Carlo_filter_and_bootstrap_filter)를 확인했습니다. 전이 분포에서 다음 상태를 뽑는 bootstrap filter는 이전 가중치에 관측 우도(likelihood)를 곱합니다. 합이 1이 되도록 정규화한 가중치 $w_i$로 $\widehat N_{\mathrm{eff}}=1/\sum_{i=1}^{N} w_i^2$를 구합니다. 이 값이 미리 정한 기준보다 작으면 가중치에 따라 $N$개를 다시 뽑고(resampling) 가중치를 모두 $1/N$로 바꿉니다. 문서는 기준값을 따로 정하지 않습니다.
  - 도입부에서는 가중치가 큰 파티클 근처에 새 파티클을 만든다고 설명합니다. SIR의 5단계에서는 기존 파티클을 그대로 뽑습니다. 같은 위치가 여러 번 뽑혀도 가중치를 고르게 바꾸면 $\widehat N_{\mathrm{eff}}$는 $N$입니다.
  - [A Genetic type particle algorithm 절](https://en.wikipedia.org/w/index.php?title=Particle_filter&oldid=1388833893#A_Genetic_type_particle_algorithm)의 사후 분포 근사식에서 분모의 합 기호 아래에 $i$를 썼습니다. 같은 절의 첫 번째 가중치 식처럼 $\sum_{j=1}^{N}p(y_k\mid\xi_k^j)$로 써야 합니다.
  - SIR 절은 층화 추출(stratified sampling)의 분산이 가장 작다고 단정합니다. 어떤 값을 추정하느냐에 따라 달라집니다. 예를 들어 가중치가 $(1/2,1/3,1/6)$인 세 파티클에서 세 번 뽑을 때, 두 번째 파티클의 누적 확률 구간은 $[1/2,5/6)$입니다. $[0,1)$을 삼등분해 각 구간에서 독립적으로 하나씩 뽑으면 두 번째 파티클이 0번이나 2번 뽑힐 수도 있습니다. 첫 점만 $[0,1/3)$에서 무작위로 뽑고 $1/3$ 간격으로 두 점을 더 찍으면 항상 1번 뽑힙니다.
- Kalman filter 문서를 2026년 12월 17일에 curl로 받아 끝까지 읽었습니다. 일반 링크와 고정 링크에서 읽은 본문과 수식 347개가 일치합니다. [상태와 관측 모델](https://en.wikipedia.org/w/index.php?title=Kalman_filter&oldid=1389837966#Underlying_dynamic_system_model)은 초기 상태와 각 시점의 잡음이 서로 독립이라고 가정합니다. [예측](https://en.wikipedia.org/w/index.php?title=Kalman_filter&oldid=1389837966#Predict)에서는 이동 과정의 잡음 공분산 $Q$를 예측 오차 공분산에 더합니다. [보정](https://en.wikipedia.org/w/index.php?title=Kalman_filter&oldid=1389837966#Update)에서는 측정 잡음 공분산 $R$을 더해 $S=HP^-H^{\mathsf{T}}+R$을 구합니다. 위치를 직접 재는 1차원 예에서는 $H=1$이어서 $K=P^-/(P^-+R)$입니다.
  - [EKF](https://en.wikipedia.org/w/index.php?title=Kalman_filter&oldid=1389837966#Extended_Kalman_filter)는 현재 추정값 근처에서 함수의 기울기를 씁니다. [UKF](https://en.wikipedia.org/w/index.php?title=Kalman_filter&oldid=1389837966#Unscented_Kalman_filter)는 평균 주위에 정해진 규칙으로 점을 놓고 각 점을 함수에 넣습니다. [보정 절](https://en.wikipedia.org/w/index.php?title=Kalman_filter&oldid=1389837966#Update_2)은 $Q$까지 반영한 예측 공분산으로 점 $s_j$를 다시 만듭니다. 이때 교차 공분산 식의 $x_j$에는 새 점 $s_j$를 써야 $z_j=h(s_j)$와 짝이 맞습니다.
  - [Sigma points 절](https://en.wikipedia.org/w/index.php?title=Kalman_filter&oldid=1389837966#Sigma_points)의 두 번째 방식은 점 사이의 간격을 정할 때 $\alpha^2\kappa$를 씁니다. 상태 차원이 $L$이고 $\alpha^2(L+\kappa)$를 쓰는 자료와 비교할 때는 기호를 구별해야 합니다. 이 절 앞부분에서는 공분산 가중치의 합을 1로 두지만 두 번째 방식에서는 그 합이 $2-\alpha^2+\beta$입니다. $\alpha=1$, $\beta=2$이면 평균 가중치의 합은 1이고 공분산 가중치의 합은 3입니다.
- Simultaneous localization and mapping 문서를 2026년 12월 17일에 curl로 받아 끝까지 읽었습니다. 일반 링크와 고정 링크에서 읽은 본문과 수식 15개가 일치합니다. [Algorithms 절](https://en.wikipedia.org/w/index.php?title=Simultaneous_localization_and_mapping&oldid=1391420222#Algorithms)은 로봇의 위치와 지도를 함께 추정하는 방법으로 칼만 필터와 파티클 필터, 사후확률밀도를 최대화하는 방법을 소개합니다. [GraphSLAM 절](https://en.wikipedia.org/w/index.php?title=Simultaneous_localization_and_mapping&oldid=1391420222#GraphSLAM)은 서로 다른 위치에서 같은 랜드마크를 관측하면 두 관측이 연결된다고 설명합니다. [Loop closure 절](https://en.wikipedia.org/w/index.php?title=Simultaneous_localization_and_mapping&oldid=1391420222#Loop_closure)은 전에 방문한 장소를 알아보고 추정 결과를 갱신하는 문제를 다룹니다.
  - [수학적 설명](https://en.wikipedia.org/w/index.php?title=Simultaneous_localization_and_mapping&oldid=1391420222#Mathematical_description_of_the_problem)의 위치 갱신 식은 합을 구하는 항에 이전 지도 $m_{t-1}$이 없습니다. 지도 갱신 식은 구하려는 지도 $m_t$와 조건으로 고정한 위치 $x_t$까지 합산합니다. 지도가 변하지 않는다고 가정하면 이전 위치에 대해 합이나 적분을 구하고 현재 위치와 지도는 함께 남겨야 합니다.
  - [Sensing 절](https://en.wikipedia.org/w/index.php?title=Simultaneous_localization_and_mapping&oldid=1391420222#Sensing)은 여러 종류의 센서와 통계적 독립이 필수라고 단정합니다. 카메라 한 대로도 SLAM을 수행할 수 있습니다. 이때 실제 거리를 미터 단위로 정하려면 길이를 아는 물체 같은 추가 정보가 필요합니다. 측정 오차 사이에 상관관계가 있으면 공분산에 반영할 수 있습니다.
- [라그랑주 역학 수업](/lessons/lagrangian-mechanics)은 이 문서의 Introduction, Equations of motion, Pendulum on a movable support를 읽을거리로 권합니다. 받은 HTML을 각주까지 끝까지 읽었습니다. 라이선스는 CC BY-SA 4.0입니다.
  - Introduction은 작용을 가능한 모든 길에 대해 더한 값이라고 설명하고, 실제로 가는 길에서 최소라고 씁니다. 작용은 길 하나를 따라 Lagrangian을 시간으로 적분한 값이고, 실제 길에서는 정류값입니다. 같은 문서의 Mathematical formulation은 최소가 아닐 때도 있는 critical point라고 바르게 씁니다.
  - 첫머리는 정류값이 최대일 때도 있다고 씁니다. 운동에너지에서 위치에너지를 뺀 Lagrangian의 작용은 최대가 되지 않습니다. 짧게 떨면서 가는 길은 작용이 언제나 더 큽니다.
  - 운동에너지가 속도로만 정해진다는 문장은 직교좌표에서 맞습니다. joint 각도로 쓰면 팔꿈치 각도가 들어가고, 속도 항이 여기에서 나옵니다.
  - 구속 조건이 모두 holonomic일 때만 쓸 수 있다는 문장은 너무 강합니다. 속도에 대해 일차인 조건은 라그랑주 곱수로 다룹니다(교재 8.7절 301\~302쪽).
  - 구속력이 입자마다 움직이는 방향과 수직이라 일을 하지 않는다는 설명은, 서로 연결된 추에는 맞지 않습니다. 링크의 힘은 추마다 일을 하고, 모두 더했을 때 0입니다.
  - Bernoulli가 1708년에 원리를 소개했다는 문장도 틀렸습니다. Jacob Bernoulli는 1705년 8월 16일에 세상을 떠났습니다.
- [해밀턴 역학 수업](/lessons/hamiltonian-mechanics)은 Hamiltonian mechanics 문서의 Overview, Deriving Hamilton's equations, Hamiltonian as the total system energy와 [구면 진자 예](https://en.wikipedia.org/w/index.php?title=Hamiltonian_mechanics&oldid=1389596760#Example)를 사용합니다. Conservation of energy 절의 마지막 문단은 마찰을 포텐셜에 넣어 설명합니다. joint의 점성 마찰은 포텐셜로 나타낼 수 없습니다. 마찰이 있어도 Hamiltonian은 에너지 $\mathcal K+\mathcal P$와 같고, 그 값이 $\dot{\mathcal H}=-b\dot\theta^2$으로 줄어듭니다.
- Liouville's theorem 문서의 Poisson bracket 절에 적힌 $D\rho/Dt=\{H,\rho\}$는 $\partial\rho/\partial t=\{H,\rho\}$로 읽어야 합니다. 정리에 따르면 움직이는 점을 따라 잰 $D\rho/Dt$는 0입니다. Damped harmonic oscillator 절의 풀이는 원래 방정식을 만족하지 않습니다. $B_i$의 괄호 안은 $P_i/m+\alpha Q_i$이고, $p_i$의 식에서도 $2\alpha B_i$ 자리에 $\alpha B_i$가 와야 합니다. 두 식은 수업에 쓰지 않았습니다.
- Pendulum 문서의 Compound pendulum 절에서 각가속도의 첫 식에는 앞의 음의 부호가 빠져 있습니다. 두 줄 위의 토크 식에는 있습니다. 같은 절의 큰 진폭 주기는 $\operatorname K(\sin^2(\theta_{\max}/2))$로 적혀 있습니다. 문서가 정한 $\operatorname K(k)$, $k=\sin(\theta_0/2)$에 맞추면 제곱이 없어야 합니다. GNU Octave의 `ellipke`는 $k^2$을 받으므로 제곱한 값을 넣습니다.
- Semi-implicit Euler method 문서의 안정 조건 가운데 실근의 첫 경우는 부등호 방향이 반대입니다. 수업에는 스프링에서 정확히 지켜지는 식만 소개했습니다.
- Separatrix 문서는 출처를 더 달아 달라는 안내가 붙은 짧은 문서입니다. 단어의 뜻을 확인하는 데만 썼습니다.
- [순찰 길 수업](/lessons/eulerian-path)은 Eulerian path 문서의 Properties 절에서 판정 규칙을, Fleury's algorithm 절과 Hierholzer's algorithm 절에서 길을 만드는 방법을 확인했습니다. 다리가 8개인 지도에서는 Fleury의 규칙을 지키는 모든 선택을 따져 한 번도 막히지 않음을 확인했습니다.
- Seven Bridges of Königsberg와 Eulerian path 문서의 첫머리는 Euler가 문제를 1736년에 풀었다고 합니다. 앞 문서의 본문에는 1735년 8월 26일에 발표하고 1741년에 출판했다고 적혀 있습니다. 수업에는 본문의 두 해를 적었습니다.
- Chinese postman problem 문서의 Undirected solution and T-joins 절에서 홀수인 노드를 짝짓는 풀이를, 첫머리에서 이름의 유래를 가져왔습니다.
- Hamiltonian path 문서는 Bondy-Chvátal 정리의 해를 본문에 1972년, 정리의 제목에 1976년으로 적습니다. 수업에는 같은 절에 있는 1952년의 Dirac 정리만 쓰고 해는 적지 않았습니다.
- Rotary encoder 문서의 Standard binary encoding 절에서 경계에 걸린 엔코더와 로봇 팔의 예를 가져왔습니다. 각도는 반시계 방향으로 재고 가장 안쪽 고리가 가장 큰 자리입니다. 수업도 이 약속을 따릅니다. Gray code 문서는 본문을 끝까지 읽고 참고 문헌 목록은 읽지 않았습니다.
- [흐름 읽기 수업](/lessons/flow-descriptions)에 쓴 곳: 강에 띄운 보트와 강둑에 앉은 사람의 비유, 오일러가 두 방법을 1755년과 1759년에 모두 소개했다는 History 절, 물질 도함수의 정의, 세 줄이 갈라지는 움직이는 그림, Horn-Schunck 방법과 오일러-라그랑주 방정식의 관계입니다.
- 틀린 곳: Streamlines, streaklines, and pathlines의 그림 설명은 유선을 속도장의 등고선(contours of the velocity field)이라고 씁니다. 2차원 비압축성 흐름에서 유선은 흐름 함수(stream function)의 등고선입니다. 같은 문서는 유선이 서로 만나지 않는다고 쓰는데, 속도가 0인 점에서는 만날 수 있습니다. 첫째 내용은 수업의 참고 자료에 적었습니다.
- [물건을 쥐지 않고 옮기는 수업](/lessons/manipulation)은 Stick–slip phenomenon 문서에서 현상의 이름과 분필, 농구화의 예를 가져왔습니다. 관성력과 아치, 그리퍼의 설명은 나머지 여덟 문서와 대조했습니다. 2026년 12월 23일에 API로 받아 끝까지 읽었고, Linear programming 문서는 표준형과 이론, 풀이 방법까지 읽었습니다.
  - Stick–slip phenomenon의 Details 절은 구동부가 일정한 힘을 준다고 씁니다. 힘이 일정하면 물체는 끝까지 붙어 있거나 계속 미끄러집니다. 구동부의 속도가 일정해야 붙기와 미끄러지기가 번갈아 나타납니다.
  - Arch의 Funicular shapes 절은 힘의 선이 돌 안에 있으면 아치가 안전하다고 하면서 마찰을 빠뜨립니다. 힘의 선은 돌이 맞닿는 면마다 마찰 원뿔 안도 지나야 합니다. 수업의 아치는 마찰 계수가 0.309보다 작으면 무너집니다.
  - Keystone은 가운데 돌을 놓기 전에는 아치가 혼자 서지 못한다고 씁니다. 수업의 아래 돌 두 개는 가운데 돌이 없어도 서 있습니다. 무게중심이 바닥 위에 있기 때문입니다.
  - Friction 문서는 모든 정역학 문제에서 물체가 붙어 있다고 놓고 마찰력을 계산하라고 합니다. 아치처럼 모르는 힘이 식보다 많으면 이 방법으로 마찰력을 정할 수 없습니다.
  - Robot end effector의 첫 번째 쥐는 힘 식에는 무게가 없습니다. 손이 멈춰 있을 때 0이 나오므로 물체를 떨어뜨립니다.
- 학습자가 2026년 12월 23일에 삼각법과 미분방정식 문서 스물네 편을 보냈습니다. 그날 위키텍스트를 받아 모두 끝까지 읽고 식을 계산으로 확인했습니다. 모두 수업에서 한 번 이상 씁니다. Input shaping은 진동 수업을 만들며 더 읽은 문서입니다. 라이선스는 CC BY-SA 4.0입니다.
- [삼각형으로 joint 각도 구하기 수업](/lessons/arm-triangles)은 Law of cosines, Law of sines, Law of tangents, Law of cotangents, Solution of triangles에서 두 링크 팔을 푸는 식을, 나머지 네 문서에서 $a\cos q+b\sin q=c$를 푸는 식을 가져왔습니다. [삼각측량 수업](/lessons/triangulation)은 앞의 다섯 문서를 각도나 거리로 위치를 구하는 데 씁니다.
  - Law of cosines의 "Another proof in the acute case" 절은 $\tan\alpha$ 식의 분모가 음수가 되는 경우를 "β is obtuse"라고 적었습니다. 둔각이 되는 것은 α입니다. $a=5$, $b=2$, $\gamma=30°$이면 α는 132.99°, β는 17.01°입니다. "Version suited to small angles" 절은 각이 작으면 $c$가 $a\gamma$에 가까워진다고 적었는데 $a=b$일 때만 맞습니다.
  - Solution of triangles의 SSA 절은 답이 둘인 경우에 아는 각이 예각이어야 한다는 조건을 다시 적지 않았습니다. 첫 항목의 끝 문장에만 있습니다. Triangulation 절의 끝 문장은 두 각을 배에서 본 랜드마크로 정한다고 적어서 같은 절의 정의와 어긋납니다. 식에 들어가는 각은 해안의 두 지점에서 잰 각입니다.
  - Tangent half-angle formula는 $t=\tan(\varphi/2)$가 180°에서 없다는 것을 적지 않았습니다. "This point crosses the y-axis"의 point는 line으로 읽습니다.
  - Pythagorean trigonometric identity에는 $y=\sin\theta$를 "y sin θ"로 적은 곳이 하나 있습니다.
- [작은 걸음으로 돌리기 수업](/lessons/small-rotations)은 Small-angle approximation의 "Angle sum and difference" 절에서 실습 1의 걸음을, "Error of the approximations" 절에서 오차가 1 %가 되는 네 각도를 가져왔습니다. 계산한 값은 8.07°, 9.91°, 13.99°, 37.93°입니다. Piloting 절은 1 rad를 약 60°로 적습니다. 57.30°가 맞습니다.
  - List of trigonometric identities에서 등차수열로 늘어나는 각의 합을 적은 "Sine formulation 1, 2"는 왼쪽이 $\cos$으로 잘못 적혀 있습니다. 표 아래의 삼차식은 $4x^3-3x-d=0$이 맞습니다. arcsin, arccos, arctan의 합 공식에는 성립하는 범위가 없습니다. 수업은 이 절들로 보내지 않습니다.
  - Proofs of trigonometric identities의 마지막 식 $\arccos x=\arctan(\sqrt{1-x^2}/x)$는 $x<0$에서 틀립니다. 덧셈정리의 기하 증명은 각이 1사분면에 있을 때의 것입니다.
- [행렬 지수 수업](/lessons/matrix-exponential)은 Trigonometric functions of matrices에서 행렬의 코사인과 사인을 정하는 급수와 오일러 공식을 가져왔습니다. Properties 절은 덧셈 공식이 $XY=YX$일 때만 성립한다고 적었습니다. $XY=YX$이면 성립하는 것은 맞습니다. 거꾸로 $X=\begin{bmatrix}0&0\\0&2\pi\end{bmatrix}$, $Y=\begin{bmatrix}0&1\\0&4\pi\end{bmatrix}$처럼 $XY\ne YX$인데 네 공식이 모두 성립하는 짝도 있습니다.
- [국소 최소점이 없는 지도 수업](/lessons/harmonic-potential)은 Differential equation의 Types 절과 Elliptic partial differential equation의 첫 문단을 씁니다. Differential equation의 "Initial conditions and boundary conditions" 절은 조건의 개수가 방정식의 차수와 같아야 한다고 적었는데 상미분방정식에만 맞습니다. 수업에 주의 상자로 적었습니다.
- [센서 각도 수업](/lessons/sensor-angles)은 Inverse trigonometric functions에서 함수마다 답의 범위를 적은 표와 도함수의 표, atan2의 설명, Numerical accuracy 절을, Differentiation of trigonometric functions에서 arcsin의 미분을 가져왔습니다.
  - Inverse trigonometric functions의 $\arccos x=\arctan(\sqrt{1-x^2}/x)$에는 $x>0$이라는 조건이 빠졌습니다. $x=-0.5$이면 왼쪽은 120°, 오른쪽은 −60°입니다. Logarithmic forms 절의 arccot 식은 음수에서 같은 문서의 표와 180° 다릅니다. 표로는 $\operatorname{arccot}(-1)=135°$인데 식의 값은 −45°입니다.
  - 같은 문서는 $\operatorname{atan2}(0,0)$을 정하지 않습니다. NumPy, Octave, Scilab은 0을 돌려줍니다. 수업 본문에 적었습니다.
  - Differentiation of trigonometric functions는 arcsin의 미분이 $x=\pm1$에서 없다는 것과, 부채꼴의 넓이 $\theta/2$가 라디안에서만 맞는다는 것을 말하지 않습니다. 수업 본문에 적었습니다.
- [대원 수업](/lessons/great-circle)은 Spherical trigonometry, Spherical law of cosines, Solution of triangles에서 구면 삼각형을 푸는 식을, Half-side formula와 Hyperbolic triangle에서 접힌 글의 식을 가져왔습니다. 기하 실습이 인용한 판과 이번에 읽은 판에서 Cosine rules 절의 "small interior angles"는 그대로입니다. 작아야 하는 것은 변입니다.
  - Spherical trigonometry의 Area and spherical excess 절은 한 변이 21.3 km인 정삼각형의 넓이를 393 km²로 적었습니다. 196 km²가 맞습니다. 같은 절은 각의 합이 $3\pi$에 닿을 수 있다고 적었는데 $3\pi$보다 작습니다. Oblique triangles 절의 일곱째 경우에서 네이피어의 식으로 구하는 것은 $c$와 $C$입니다.
  - Spherical law of cosines의 셋째 증명은 쿼터니언(quaternion)을 씁니다. 회전각의 순서와 곱의 벡터 부분에 오식이 하나씩 있습니다. 결론은 맞습니다.
  - Solution of triangles의 구면 SAS와 ASA 절에서 Napier's analogies로 적은 두 각의 식은 arctan으로 끝나고 사분면을 말하지 않습니다. 그대로 쓰면 서울에서 부산으로 가는 방위각이 145.38° 대신 −34.62°가 됩니다. SAS 절에서 그 아래에 있는 식에는 분자와 분모의 부호로 사분면을 정하라는 말이 있고, 수업은 이 식을 씁니다. 구면 SSA와 AAS 절은 답이 있는 조건과 답이 둘인 조건을 평면에서처럼 적었습니다. 구면에서는 맞지 않습니다. 예를 들어 $b=170°$, $c=30°$, $\beta=90°$는 적힌 조건을 만족하지만 삼각형이 없습니다.
  - Half-side formula와 Hyperbolic triangle의 식은 계산으로 확인했고 모두 맞습니다.
- [진동 수업](/lessons/vibration)은 Differential equation의 조화 진동자, List of trigonometric identities의 위상을 옮기는 식, Trigonometric functions of matrices의 행렬 코사인, Sine and cosine transforms의 주파수 분해, Trigonometric integral의 사인 적분, Input shaping의 예를 가져왔습니다.
  - Input shaping의 Example 절은 감쇠를 말한 뒤에 명령을 절반씩 나누면 떨림이 완전히 지워진다고 적었습니다. 감쇠가 없을 때만 맞습니다. 감쇠비가 0.2이면 23.7 %가 남습니다. 수업 본문에 적었습니다.
  - Trigonometric integral의 Auxiliary functions 절에서 $\operatorname{Si}(x)=\pi/2-f(x)\cos x+g(x)\sin x$의 마지막 부호는 빼기입니다. 같은 문서의 뒷부분과 [DLMF 6.2(iii)](https://dlmf.nist.gov/6.2#iii)에는 바르게 적혀 있습니다.
  - Trigonometric functions of matrices는 덧셈정리가 $XY=YX$일 때 그리고 그때만 맞는다고 적었습니다. 순서를 바꿀 수 없는데도 덧셈정리가 맞는 두 행렬이 있으므로 "그때만"은 틀립니다.
  - Sine and cosine transforms의 Other conventions 절은 앞의 계수 $\sqrt{2/\pi}$를 $\cos(2\pi\xi t)$와 함께 적었습니다. 이 계수는 $\cos(\omega t)$와 짝입니다. 첫머리는 두 변환을 integral equation이라고 부르는데 적분 변환입니다.
  - List of trigonometric identities는 두 사인의 합의 위상을 tan으로만 적습니다. 사분면을 정하려면 atan2가 필요합니다.
- [열과 파동 수업](/lessons/heat-and-waves)은 Parabolic partial differential equation과 Hyperbolic partial differential equation의 정의와 보기, Elliptic partial differential equation의 정의, Differential equation의 차분 방정식 설명을 가져왔습니다.
  - Parabolic partial differential equation은 $B^2-AC=0$만 조건으로 적었습니다. 이 조건만으로는 상미분방정식 $u_{xx}+u_x=0$도 들어갑니다. 다른 변수의 1차 미분이 하나 있어야 합니다.
  - Hyperbolic partial differential equation의 첫머리는 타원형과 포물형에서 처음 값이나 경계 값의 변화가 모든 점에 "at once" 느껴진다고 적었습니다. 타원형 방정식에는 시간이 없습니다. 경계 값을 바꾸면 답 전체가 바뀐다는 뜻으로 읽습니다. 보존 법칙 절에서 바깥쪽 법선으로 적은 식은 밖으로 나간 양만큼 줄어든다는 뜻입니다. 본문의 문장에는 부호가 빠졌습니다.
  - Differential equation의 History 절이 Newton's law of cooling이라고 부른 법칙은 오늘날 푸리에의 열전도 법칙입니다. 뉴턴의 냉각 법칙은 표면과 주변 사이의 열을 다룹니다. Applications 절은 연못의 물결도 파동 방정식으로 적을 수 있다고 하지만 확인할 자료를 찾지 못해서 수업에 쓰지 않았습니다.
- 가져오는 방법: MediaWiki API(`https://en.wikipedia.org/w/api.php?action=query&prop=extracts|revisions&rvprop=ids|timestamp&explaintext=1&titles=<문서>&format=json&formatversion=2`)를 연락처를 적은 User-Agent로 부르면 본문과 판 번호를 함께 받습니다. curl로 바로 받을 수 있습니다. 2026년 12월 5일에 연락처를 적지 않은 일반 User-Agent로 부를 때 HTTP 429(요청 한도 초과)를 몇 번 받았습니다. 응답의 Retry-After 시간만큼 기다린 뒤 다시 부르면 받습니다. Wikimedia API의 요청 한도는 2026년에 새로 생겼고 바뀔 수 있다고 안내되어 있습니다.

### digitalcommons.unl.edu

- Alisa Favinger, [The Polar Coordinate System](https://digitalcommons.unl.edu/mathmidexppap/12/), University of Nebraska-Lincoln, MAT Exam Expository Papers 12, 2008년 7월. 지도교수는 Jim Lewis입니다. 학위 과정의 해설 자료로 DOI나 arXiv 번호는 기재되어 있지 않습니다. 2026년 12월 18일에 curl로 받아 pdftotext와 pdftoppm으로 [원문 30쪽](https://digitalcommons.unl.edu/cgi/viewcontent.cgi?article=1011&context=mathmidexppap)을 확인했습니다. 인쇄 쪽 번호가 도중에 4로 돌아가므로 뷰어 쪽을 씁니다. 그림 전재 허락을 확인할 수 없어 좌표와 벽을 직접 계산해 SVG와 3D 모형으로 그렸습니다. 2026년 12월 22일에는 항법 예의 규칙에 맞춰 방위각을 월드 각도로 바꾸는 그림을 계산해 추가했습니다. 이날 클라우드에서는 Cloudflare 확인 화면(HTTP 403)이 나와 원문을 다시 열지 못했습니다.
- [극좌표 실습](/lessons/polar-coordinates)에 5쪽과 6쪽의 같은 점, 11쪽의 직선과 사분면, 27쪽과 28쪽의 항법 예를 반영했습니다. 웹 초록의 각도 환산식에는 분수선이 빠져 있습니다. 7쪽의 음의 반지름 표기에서 각도는 $\theta+(2n+1)\pi$이며 $n=0$도 허용합니다. 12쪽과 13쪽에서 $r\ge0$으로 제한하고 각도를 고정하면 반직선입니다.
- 17쪽과 18쪽의 $\tan76^\circ$는 약 4.01078입니다. 20쪽 렘니스케이트 식은 $\cos(2\theta)$를 써야 합니다. 23쪽과 24쪽에서 코사인 항의 부호를 바꾸면 좌우가, 사인 항의 부호를 바꾸면 위아래가 바뀝니다. 26쪽에서 $r=a\cos\theta$와 $r=a\sin\theta$인 원의 중심은 각각 $(a/2,0)$과 $(0,a/2)$입니다.

### tutorial.math.lamar.edu

- Paul Dawkins, [Calculus II 9.6절 Polar Coordinates](https://tutorial.math.lamar.edu/Classes/CalcII/PolarCoordinates.aspx), Lamar University. 학기 표기가 없는 온라인 강의 노트로 2026년 7월 31일에 수정했습니다. 2026년 12월 18일에 curl로 받아 예제 1부터 5까지 풀이를 포함해 읽었습니다. 예제 1(b)의 $(-1,-1)$과 직선 $r\cos\theta=a$를 [극좌표 실습](/lessons/polar-coordinates)에서 사용했습니다.
- 직선 $\theta=\beta$를 기울기로 바꿀 때 수직선은 따로 다뤄야 합니다. 원의 식 $r=2a\cos\theta+2b\sin\theta$는 중심 $(a,b)$, 반지름 $\sqrt{a^2+b^2}$로 원점을 지나는 경우에 해당합니다. 중심이 원점 밖에 있는 모든 원으로 일반화할 수 없습니다.
- Paul Dawkins, [Calculus III 12.12절 Cylindrical Coordinates](https://tutorial.math.lamar.edu/Classes/CalcIII/CylindricalCoords.aspx), Lamar University. 학기 표기가 없는 2026년 9월 17일판을 2026년 12월 19일에 curl로 읽었습니다. 역변환에서 $\arctan(y/x)$만으로는 사분면을 구별할 수 없어 수업에서는 두 인수를 받는 atan2를 씁니다. [예제 1(c)](https://tutorial.math.lamar.edu/Classes/CalcIII/CylindricalCoords.aspx#ThreeD_Cyl_Ex1)의 $z=r$을 제곱해 $z^2=x^2+y^2$로 바꿀 때는 $r\ge0$이므로 $z\ge0$도 함께 남깁니다. 그래야 원뿔의 윗부분만 얻습니다.
- Paul Dawkins, [Calculus III 12.13절 Spherical Coordinates](https://tutorial.math.lamar.edu/classes/calciii/sphericalcoords.aspx), Lamar University. 학기 표기가 없는 2026년 9월 17일판을 2026년 12월 19일에 curl로 읽었습니다. [예제 1(b)](https://tutorial.math.lamar.edu/classes/calciii/sphericalcoords.aspx#ThreeD_Sph_Ex1)의 $(-1,1,-\sqrt2)$는 방위각(azimuth)과 극각이 모두 $3\pi/4$입니다. [예제 2(c)](https://tutorial.math.lamar.edu/classes/calciii/sphericalcoords.aspx#ThreeD_Sph_Ex2)의 $\theta=2\pi/3$에서는 수평 거리 $r\ge0$이므로 $z$축을 경계로 한 수직 반평면을 얻습니다.

- Paul Dawkins, [Calculus I 3.5절 Derivatives of Trig Functions](https://tutorial.math.lamar.edu/Classes/CalcI/DiffTrigFcns.aspx), Lamar University. 학기 표기가 없는 온라인 강의 노트입니다. 2026년 12월 23일에 curl로 받아 끝까지 읽었습니다. [센서 각도 수업](/lessons/sensor-angles)이 미분할 때 라디안을 쓰는 까닭을 설명하면서 가리킵니다. 틀린 곳은 찾지 못했습니다.

### math.libretexts.org

학습자가 보낸 두 교재는 학기 표시가 없습니다. 2026년 12월 18일에 curl로 두 절을 받고 본문, 풀이, 그림, 이용 조건을 끝까지 확인했습니다. 아래의 PNG는 원본 그대로 [극좌표 실습](/lessons/polar-coordinates)에 사용했습니다.

- Ted Sundstrom, Steven Schlicker, [Trigonometry 5.4절 The Polar Coordinate System](<https://math.libretexts.org/Bookshelves/Precalculus/Book%3A_Trigonometry_(Sundstrom_and_Schlicker)/05%3A_Complex_Numbers_and_Polar_Coordinates/5.04%3A_The_Polar_Coordinate_System>), Grand Valley State University, 2024년 8월 6일판. [같은 점을 나타내는 두 극좌표](https://math.libretexts.org/@api/deki/files/13100/5.6.png?revision=1)는 [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/)입니다.
  - $110^\circ$와 같은 방향을 가리키는 각도 목록에서 $-510^\circ$는 $-610^\circ$로 고쳐야 합니다. 예제 5.4.1의 기울기는 $2/(-2)$입니다. 연습 5.4.4의 $(-4,5)$는 거리가 $\sqrt{41}$입니다. 5.4.5의 둘째 표 마지막 각도는 $2\pi$입니다. 5.4.6에서 이항한 항은 $-4y$입니다. 5.4.7은 $r^2=6r\cos\theta$에서 시작하며 원래 식은 $r=6\cos\theta$입니다.
- Gregory Hartman, Troy Siemers, Dimplekumar Chalishajar, Brian Heinold, [APEX Calculus 3e 9.4절 Introduction to Polar Coordinates](https://math.libretexts.org/Bookshelves/Calculus/Calculus_3e_%28Apex%29/09%3A_Curves_in_the_Plane/9.04%3A_Introduction_to_Polar_Coordinates), 2021년 1월 2일판. [직교좌표 변환의 직각삼각형](https://math.libretexts.org/@api/deki/files/8138/9.38.PNG?revision=1)은 [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/)입니다.
  - 예제 9.4.2의 $(-1,1)$을 atan2로 다시 계산했습니다. 9.4.4에서 $\theta=0$일 때의 극좌표는 $(2,0)$입니다. 9.4.6의 $\sin\theta/\cos^2\theta$는 $\theta=\pi/2+k\pi$인 곳에서 정의되지 않습니다. 9.4.7에서 $(-1/2,4\pi/3)$의 직교좌표는 $(1/4,\sqrt3/4)$입니다.
- Ken Kuttler, [A First Course in Linear Algebra 8.2절 Spherical and Cylindrical Coordinates](<https://math.libretexts.org/Bookshelves/Linear_Algebra/A_First_Course_in_Linear_Algebra_(Kuttler)/08:_Some_Curvilinear_Coordinate_Systems/8.02:_Spherical_and_Cylindrical_Coordinates>), Lyryx. 학기 표기가 없는 2022년 9월 17일판을 2026년 12월 19일에 curl로 읽었습니다. 이 책의 좌표 순서는 $(\rho,\phi,\theta)$입니다. 수업과 기호의 뜻은 같고 두 각의 순서가 바뀝니다. 예제 8.2.1의 $z=\sqrt{x^2+y^2}/\sqrt3$은 위로 열린 원뿔입니다. 예제 8.2.2의 $y=x$에서 $z$축을 벗어난 점은 $\theta=\pi/4$ 또는 $5\pi/4$입니다. $z$축 위에서는 방위각을 정할 수 없습니다.
- Al Doerr, Ken Levasseur, [Applied Discrete Structures 9.4절 Traversals: Eulerian and Hamiltonian Graphs](<https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/Applied_Discrete_Structures_(Doerr_and_Levasseur)/09%3A_Graph_Theory/9.04%3A_Traversals-_Eulerian_and_Hamiltonian_Graphs>), University of Massachusetts Lowell. 학기 표기가 없는 2026년 9월 1일판을 2026년 12월 22일에 curl로 받아 본문, 그림 13개, 연습문제 11개를 끝까지 읽었습니다. 라이선스는 CC BY-NC-SA 3.0입니다. [순찰 길 수업](/lessons/eulerian-path)에서 오일러 정리의 증명과 그레이 코드 다이얼을 참고했습니다. 연필을 떼지 않고 그리는 연습문제 2는 오일러 경로를 한붓그리기로 소개할 때 썼습니다. 다이얼 그림은 옮기지 않고 수업의 각도와 자리 순서로 새로 그렸습니다.
  - 연습문제 9(b)는 리그전 그래프에 언제나 해밀턴 회로가 있음을 보이라고 합니다. 언제나 있는 것은 해밀턴 경로입니다. 팀이 셋이면 여덟 가지 결과 가운데 여섯 가지에 회로가 없습니다. 같은 쪽의 답은 경로만 증명합니다.
  - 정리 9.4.2는 그래프 전체가 이어져 있어야 한다고 합니다. 엣지가 없는 노드가 따로 떨어져 있어도 오일러 경로는 있을 수 있습니다.
  - 정리의 증명에서 남은 엣지를 아무거나 골라 새 길을 시작하라는 말은 그대로 따르면 지금 길과 만나지 않는 고리가 나올 수 있습니다. 수업에서는 지금 길 위에 있고 엣지가 남은 노드에서 고리를 시작합니다.
  - 다이얼의 구간은 시계 방향으로 세고 가장 안쪽 고리가 가장 작은 자리입니다. 수업과 반대입니다.

- Jay Abramson 외, [Algebra and Trigonometry 1e 9.3절 Double-Angle, Half-Angle, and Reduction Formulas](<https://math.libretexts.org/Bookshelves/Algebra/Algebra_and_Trigonometry_1e_(OpenStax)/09%3A_Trigonometric_Identities_and_Equations/9.03%3A_Double-Angle_Half-Angle_and_Reduction_Formulas>), OpenStax 교재의 LibreTexts판. 학습자가 2026년 12월 23일에 보냈고, 같은 날 curl로 받아 끝까지 읽었습니다. 마지막 수정일은 2024년 12월 26일, 라이선스는 CC BY 4.0입니다. [작은 걸음으로 돌리기 수업](/lessons/small-rotations)이 배각 공식과 반각 공식의 연습 문제로 소개합니다.
  - 예제 4는 $\tan 2\theta=2\cot\theta-\tan\theta$를 증명하라고 합니다. 풀이의 마지막 줄 $2/(\cot\theta-\tan\theta)$가 맞습니다. 수업 본문에 적었습니다.
  - 예제 5의 넷째 줄과 연습 4의 답에 있는 $(1+\cos^2 2x)/2$는 $(1+\cos 4x)/2$여야 합니다. 예제 1과 9에서는 분수가 35, −45, 53으로 깨져 있습니다. 예제 9의 답 29.7°는 중간에 반올림한 값이고 29.52°가 맞습니다.

### openstax.org, math.libretexts.org

Gilbert Strang과 Edwin Herman의 _Calculus Volume 3_에서 원통좌표와 구면좌표를 설명하는 절입니다. 학기 표기가 없는 두 온라인판을 2026년 12월 19일에 curl로 받아 비교했습니다.

- [OpenStax 2.7절 Cylindrical and Spherical Coordinates](https://openstax.org/books/calculus-volume-3/pages/2-7-cylindrical-and-spherical-coordinates)의 정리 2.15와 예제 2.60부터 2.62까지를 확인했습니다. [한 좌표를 고정한 세 곡면](https://openstax.org/books/calculus-volume-3/pages/2-7-cylindrical-and-spherical-coordinates#CNX_Calc_Figure_12_07_004)을 [원통좌표 실습](/lessons/cylindrical-coordinates)의 3D 모형에서 비교합니다.
- [Mathematics LibreTexts 12.7절](https://math.libretexts.org/Bookshelves/Calculus/Calculus_%28OpenStax%29/12%3A_Vectors_in_Space/12.07%3A_Cylindrical_and_Spherical_Coordinates)은 2025년 1월 17일판입니다. 예제 12.7.2의 $(1,-3,5)$에서 $\arctan(-3)$은 약 $-1.25$ 라디안입니다. [OpenStax 예제 2.61](https://openstax.org/books/calculus-volume-3/pages/2-7-cylindrical-and-spherical-coordinates#fs-id1163723335773)처럼 $2\pi$를 더해야 약 $5.03$ 라디안이 됩니다.
- OpenStax 예제 2.64와 LibreTexts 예제 12.7.5에서 $(-1,1)$의 방향은 $3\pi/4$입니다. $\arctan(-1)$의 값은 $-\pi/4$이므로 둘째 사분면으로 옮기려면 $\pi$를 더합니다.
- [LibreTexts 12.7절의 구면좌표](<https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/12:_Vectors_in_Space/12.07:_Cylindrical_and_Spherical_Coordinates#Spherical_Coordinates>)에서 예제 12.7.4의 $(8,\pi/3,\pi/6)$을 직교좌표로 옮기면 $(2,2\sqrt3,4\sqrt3)$입니다. 예제 12.7.6(b)에서 극각은 $5\pi/6$입니다. 식을 제곱해 $z^2=3(x^2+y^2)$를 얻은 뒤에도 $z\le0$ 조건을 남겨야 아래쪽 원뿔만 얻습니다.

### phys.libretexts.org, eng.libretexts.org

- Steven W. Ellingson, [Electromagnetics I 4.3절 Cylindrical Coordinates](<https://phys.libretexts.org/Bookshelves/Electricity_and_Magnetism/Electromagnetics_I_(Ellingson)/04%3A_Vector_Analysis/4.03%3A_Cylindrical_Coordinates>), Virginia Tech, Physics LibreTexts. 학기 표기가 없는 2020년 4월 2일판을 2026년 12월 19일에 curl로 읽고 각 그림의 이용 조건을 확인했습니다.
- 이 교재의 $\rho$와 $\phi$는 수업의 $r$과 $\theta$입니다. [길이 적분](<https://phys.libretexts.org/Bookshelves/Electricity_and_Magnetism/Electromagnetics_I_(Ellingson)/04%3A_Vector_Analysis/4.03%3A_Cylindrical_Coordinates#Integration_Over_Length>)에서 원을 따라 움직일 때의 길이 $\rho\,d\phi$를 이용해 회전 속도와 이동 속도를 연결합니다. 교재는 $x$축 위에서 반지름 방향이 $+x$ 방향과 같다고 설명합니다. 이는 $x>0$일 때 성립합니다. $x<0$이면 바깥쪽은 $-x$ 방향입니다.
- Steven W. Ellingson, _Electromagnetics I_ 4.4절 Spherical Coordinates, Virginia Tech. 학기 표시가 없는 [Engineering LibreTexts 2022년 9월 12일판](<https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electro-Optics/Book:_Electromagnetics_I_(Ellingson)/04:_Vector_Analysis/4.04:_Spherical_Coordinates>)과 [Physics LibreTexts 2020년 4월 2일판](<https://phys.libretexts.org/Bookshelves/Electricity_and_Magnetism/Electromagnetics_I_(Ellingson)/04%3A_Vector_Analysis/4.04%3A_Spherical_Coordinates>)을 2026년 12월 19일에 curl로 비교했습니다. 두 판은 본문과 그림이 같습니다. 이 절의 $r,\theta,\phi$는 각각 수업의 $\rho,\phi,\theta$입니다.
  - 두 판의 예제 4.4.1은 $y\ne0$인 곳에서 $\hat{\mathbf x}\,xz/y$를 구면좌표로 표현합니다. 바로 앞의 내적 표에 따르면 풀이에서 $\cos\theta\cot\phi$ 앞에 올 단위 벡터는 $\hat{\boldsymbol\theta}$입니다.
  - [넓이](<https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electro-Optics/Book:_Electromagnetics_I_(Ellingson)/04:_Vector_Analysis/4.04:_Spherical_Coordinates#Integration_Over_Area>)와 [부피](<https://phys.libretexts.org/Bookshelves/Electricity_and_Magnetism/Electromagnetics_I_(Ellingson)/04%3A_Vector_Analysis/4.04%3A_Spherical_Coordinates#Integration_Over_Volume>)를 구하는 첫 줄에서 적분 구간과 미분 기호의 순서가 어긋납니다. 다음 줄에서 분리한 식처럼 반지름 $r$은 $0$부터 $a$까지, 극각 $\theta$는 $0$부터 $\pi$까지, 방위각 $\phi$는 $0$부터 $2\pi$까지 적분합니다. 구의 겉넓이를 구할 때는 $r=a$로 고정합니다.
- Jeremy Tatum, [Classical Mechanics 13장 Lagrangian Mechanics](<https://phys.libretexts.org/Bookshelves/Classical_Mechanics/Classical_Mechanics_(Tatum)/13%3A_Lagrangian_Mechanics>), Physics LibreTexts. 학기 표시가 없습니다. 13.1절부터 13.9절까지 2026년 12월 22일에 curl로 받아 끝까지 읽었습니다. 절마다 마지막으로 고친 날은 2022년 3월 5일에서 2026년 1월 18일 사이입니다. 라이선스는 CC BY-NC 4.0입니다.
- [라그랑주 역학 수업](/lessons/lagrangian-mechanics)은 뉴턴의 운동 법칙에서 오일러-라그랑주 방정식을 유도하는 13.4절을 안내합니다.
- 화면에 표시되는 식 번호가 본문이 부르는 번호와 다릅니다. 본문의 13.4.12, 13.4.13, 13.4.14는 화면에서 (13.4.14), (13.4.15), (13.4.16)입니다. 13.8절과 13.9절의 뒷부분도 그렇습니다. 수업에는 화면의 번호를 적었습니다.
  - 13.9절은 작용이 최대일 때도 있다고 씁니다. $T-V$의 작용은 최소이거나 안장점입니다.
  - 13.6절은 원뿔 안을 도는 비누의 길을 타원이라고 적었습니다. 계산하면 닫히지 않는 장미꽃 모양입니다. 같은 절의 운동량 $mr^2\dot\phi$는 $mr^2\sin^2\alpha\,\dot\phi$로 고쳐 읽습니다.
  - 13.7절의 식 (13.7.2)부터 (13.7.4)까지는 부호와 인수가 틀렸습니다. (13.7.5)부터는 맞습니다.
- 빅토리아 대학교 Jeremy Tatum의 _Classical Mechanics_ [14장 Hamiltonian Mechanics](<https://phys.libretexts.org/Bookshelves/Classical_Mechanics/Classical_Mechanics_(Tatum)/14%3A_Hamiltonian_Mechanics>), Physics LibreTexts. 14.1절부터 14.5절까지를 2026년 12월 22일에 curl로 읽었습니다. 절마다 마지막 수정일이 2022년 3월 5일부터 2025년 6월 1일까지 다릅니다. 라이선스는 CC BY-NC 4.0입니다.
- [해밀턴 역학 수업](/lessons/hamiltonian-mechanics)은 [14.1절](<https://phys.libretexts.org/Bookshelves/Classical_Mechanics/Classical_Mechanics_(Tatum)/14%3A_Hamiltonian_Mechanics/14.01%3A_Introduction_to_Hamiltonian_Mechanics>)에서 라그랑주 역학과 비교한 문장을 소개합니다.
  - 14.3절 식 (14.3.6) 앞에서 새 변수로 적은 $\dot p_i$는 $p_i$입니다. 14.4절 식 (14.4.7)의 $\dot p_\varphi=\partial H/\partial\varphi$ 앞에는 음의 부호가 있어야 합니다. 값이 0이어서 결과는 달라지지 않습니다.

### vkorotkine.github.io

- 학습자가 보낸 Vassili Korotkine의 [Getting things straight with Mahalanobis distance](https://vkorotkine.github.io/assets/pdf/notes/mahalanobis_doc.pdf)는 2023년 8월 17일에 작성한 개인 노트입니다. 저자는 McGill 대학교 기계공학과 소속으로 MECH600 슬라이드와 Bar-Shalom 등의 책을 바탕으로 정리했습니다. 강의 학기, DOI, arXiv 번호는 적혀 있지 않습니다. 2026년 12월 18일에 curl로 받고 pdftotext로 다섯 쪽 전체를 읽었습니다.
- 1쪽 식 (3)은 $P=LL^{\mathsf T}$일 때 $Lu=e$로 풀어야 2쪽 식 (4), (7)과 일치합니다. 3쪽 1.3절에서 카이제곱 분포를 따르는 양은 평균 0인 정규 오차와 정확한 공분산을 가정한 **제곱 거리**입니다. 식 (23)의 역누적분포함수에는 확률 $p$를 넣습니다. 5쪽 식 (26)은 합의 시작을 0으로 적었는데 식 (27)처럼 1부터 $N$까지 더해야 $N$회입니다.
- 별도 전재 허락을 확인할 수 없어 [4쪽 그림 1과 그림 2](https://vkorotkine.github.io/assets/pdf/notes/mahalanobis_doc.pdf#page=4)의 두 검정을 자유도 10인 카이제곱 분포로 계산해 그렸습니다.

![자유도가 10일 때 제곱 거리의 위쪽 5%는 18.3070을 넘습니다. 양쪽에서 2.5%씩 빼면 가운데 95%는 3.2470부터 20.4832까지입니다.](../../packages/widgets/src/diagrams/mahalanobis-bounds.svg "figure:mahalanobis-bounds")

- [5쪽 그림 3](https://vkorotkine.github.io/assets/pdf/notes/mahalanobis_doc.pdf#page=5)은 거리 측정을 쓰는 추정 실험입니다. 수업에서는 2차원 표준정규 오차를 GNU Octave 9.4에서 새로 생성했습니다. 난수 시드는 20261218입니다. 시점마다 200회의 제곱 거리를 평균하고 자유도 400인 카이제곱 분포의 양쪽 경계를 200으로 나눴습니다.

![시점마다 2차원 오차 200개의 NEES를 평균합니다. 시점 1에서만 평균이 2.3097로 시점별 95% 구간인 1.7324부터 2.2865까지의 범위를 벗어납니다.](../../packages/widgets/src/diagrams/mahalanobis-mean.svg "figure:mahalanobis-mean")

### www.mathjax.org, github.com

- [MathJax 공식 사이트](https://www.mathjax.org/)에서 수식 확대와 원문 복사 예제를 확인했습니다. MathJax는 TeX로 쓴 수식을 웹에 표시합니다. SVG로 그리면 확대해도 기호의 윤곽이 선명합니다.
- [MathJax 배포 저장소](https://github.com/mathjax/MathJax)의 README는 브라우저와 Node.js에서 MathJax를 쓰는 방법을 설명합니다. 개발용 소스는 MathJax-src 저장소에서 관리합니다.
- [영문 위키백과의 MathJax 문서](https://en.wikipedia.org/w/index.php?title=MathJax&oldid=1388563732)와 위 두 자료를 curl로 받아 끝까지 읽었습니다. 위키백과에서 설명하는 오른쪽 클릭 메뉴는 브라우저에서 MathJax를 실행할 때 쓸 수 있습니다.
- 공식 사이트의 웹 예제는 MathJax 4를 불러옵니다. 이 수업에서는 두 사이트를 빌드할 때 `rehype-mathjax` 7.1.0이 `mathjax-full` 3.2.1로 수식을 SVG로 변환합니다. [학습 안내](/lessons/)의 식 (4.3)처럼 따로 한 줄을 차지하는 수식은 눌러서 확대하고 원문을 복사할 수 있습니다.

### tanstack.com, www.ag-grid.com, www.npmjs.com, registry.npmjs.org

- 2026년 12월 19일 [TanStack Table의 에이전트 스킬](https://tanstack.com/table/latest/docs/agent-skills)과 [TanStack Charts의 그래프 작성 지침](https://tanstack.com/charts/latest/docs/guides/ai-authoring)을 curl로 읽고 설치된 패키지와 대조했습니다. [LQR과 MPC](/lessons/lqr-mpc), [Riccati 방정식](/lessons/riccati)에서 Table 9.3.1은 주요 시점을 정렬하고 Charts 1.5.1은 모든 시점을 시간순으로 그립니다. 두 모델의 차이는 반올림하기 전에 구합니다.
- 같은 날 [AG Grid의 React 스킬 안내](https://www.ag-grid.com/react-data-grid/skills/)와 [Community 패키지](https://www.npmjs.com/package/ag-grid-community)를 확인했습니다. npm 소개 페이지는 자동 요청을 차단해 [공식 배포 기록](https://registry.npmjs.org/ag-grid-community/37.0.0)과 배포 파일로 버전과 라이선스를 확인했습니다. 전체 표에는 MIT 라이선스로 제공되는 AG Grid Community 37.0.0을 사용합니다. 첫 열의 검색은 전체 표에만 적용됩니다.

- 각 수업의 실습에서는 현재 조건에서 계산한 값을 같은 표와 그래프로 비교합니다. 학습 안내와 용어집, 이 페이지에서는 본문의 표에서 값을 가져옵니다.

### floating-ui.com

- [Floating UI의 React 문서](https://floating-ui.com/docs/react)를 curl로 받아 끝까지 읽었습니다. 링크와 그림의 미리보기에 `useFloating`을 씁니다. 터치 화면에서는 링크를 길게 누르거나 링크가 없는 그림을 누르면 열립니다. 미리보기가 열린 동안에는 `autoUpdate`로 화면 크기와 스크롤 위치의 변화를 반영합니다.
- 미리보기의 제목과 설명은 수업과 이 명단의 내용을 사용합니다. 그림 아래의 출처에는 해당 그림을 표시합니다. 본문에서 PDF 쪽을 가리키는 링크에는 그 쪽의 그림이 페이지에 하나만 있을 때 그림을 표시합니다.

### Babylon.js와 CesiumJS

- [영문 위키백과의 Digital twin](https://en.wikipedia.org/w/index.php?title=Digital_twin&oldid=1391567383)의 첫머리와 History 절은 실제 대상의 관측값으로 모형을 갱신하는 과정을 설명합니다. [점검 로봇의 디지털 트윈 실습](/lessons/robot-digital-twin)에서는 모의 주행으로 얻은 같은 위치를 작업장과 지구 위에 표시합니다.
- Modern Robotics 3.3.1절의 [공식 영상과 대본](https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-3-1-homogeneous-transformation-matrices/)을 참고했습니다. 2017년 5월판과 2019년 12월판 PDF를 `pdftotext`로 대조했습니다. 2017년판 [89쪽 식 (3.62)](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=107)는 회전과 평행이동을 한 행렬에 담습니다. [90쪽 식 (3.65)](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=108)와 [93쪽](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=111)에서는 이 행렬로 같은 점을 다른 좌표계에 나타냅니다. 개정판에서는 각각 87쪽, 88쪽, 91쪽입니다. [왼쪽 곱과 오른쪽 곱](/lessons/homogeneous-transforms#left-right)을 비교합니다.
- 2026년 12월 19일에 위키백과, 영상 대본과 아래 웹 자료를 curl로 확인했습니다. 공식 제품 문서에는 학기 구분이 없습니다.
- [Babylon.js](https://www.babylonjs.com/)의 [공식 저장소](https://github.com/BabylonJS/Babylon.js)에서 [기본 예제](https://github.com/BabylonJS/Babylon.js#usage)를 읽었습니다. 카메라, 광원, 물체를 하나의 Scene에 넣고 화면을 갱신합니다. [기본 좌표계](https://doc.babylonjs.com/features/featuresDeepDive/mesh/transforms/coordinateSystems/#babylonjs-and-gltf-conventions)는 왼손 좌표계이며 위쪽은 양의 y축입니다. 실습에는 [Babylon.js Core 9.40.0](https://registry.npmjs.org/@babylonjs%2fcore/9.40.0)을 씁니다.
- [Cesium의 Digital Twins](https://cesium.com/use-cases/digital-twins/)는 가상 모델과 센서 데이터를 지구 위에 함께 표시하는 사례를 소개합니다. [CesiumJS의 오프라인 설정 예제](https://github.com/CesiumGS/cesium/blob/04544f78de646f72e4c1420523e7d79d7a8888fa/Documentation/OfflineGuide/README.md#example)처럼 외부 지도 서비스 없이도 위치를 표시할 수 있습니다.
- [CesiumJS의 npm 소개 페이지](https://www.npmjs.com/package/cesium)는 확인 화면(HTTP 403)을 돌려주었습니다. [공식 배포 기록](https://registry.npmjs.org/cesium/1.148.1)에서 버전 1.148.1과 Apache 2.0 라이선스를 확인했습니다. [npm 레지스트리](https://registry.npmjs.org/cesium)의 README는 [해당 버전의 원문](https://github.com/CesiumGS/cesium/blob/04544f78de646f72e4c1420523e7d79d7a8888fa/README.md)과 일치했습니다.
- [Cartesian3.fromDegrees](https://cesium.com/learn/cesiumjs/ref-doc/Cartesian3.html#.fromDegrees)는 경도와 위도를 도 단위로, [WGS84 타원체](https://cesium.com/learn/cesiumjs/ref-doc/Ellipsoid.html#.WGS84) 표면에서 잰 높이를 미터 단위로 받습니다. [eastNorthUpToFixedFrame](https://cesium.com/learn/cesiumjs/ref-doc/Transforms.html#.eastNorthUpToFixedFrame)은 동쪽, 북쪽, 위쪽을 세 축으로 삼은 현장 좌표를 지구 고정 좌표로 바꾸는 행렬을 만듭니다. 위쪽은 타원체 표면에 수직인 방향입니다.

- [대원 경로](/lessons/great-circle#spatial)에서 CesiumJS로 지구 위의 두 경로를 비교합니다. [점검 로봇](/lessons/robot-digital-twin#views)은 동경 127°, 북위 37°, WGS84 타원체 높이 0 m를 가상 작업장의 원점으로 정했습니다. **지구 전체**에서 이 원점을 볼 수 있습니다.

### pmndrs.github.io, rapier.rs, r3f.docs.pmnd.rs

- [react-three-rapier](https://pmndrs.github.io/react-three-rapier/)는 물리 엔진 Rapier를 React Three Fiber에서 쓰게 해 주는 라이브러리입니다. 학습자가 2026년 12월 23일에 [문서](https://pmndrs.github.io/react-three-rapier/), [저장소](https://github.com/pmndrs/react-three-rapier), [npm 소개 페이지](https://www.npmjs.com/package/@react-three/rapier)를 추가했습니다. [물건을 쥐지 않고 옮기는 수업](/lessons/manipulation)의 막대와 아치 실험에 2.2.0판(2025년 11월 3일)을 씁니다.
- [회전하는 센서](/lessons/vector-fields#spatial)와 [3R 팔](/lessons/forward-kinematics-3r#spatial) 등 작업장 실습 62개에서는 같은 판의 `RigidBody`로 수업에서 계산한 점을 옮깁니다. **기준점 찍기**를 누르면 `BallCollider`로 구 모양의 감지 구역을 만듭니다. 강체의 중심이 안에 있는지는 Rapier의 `containsPoint`로 검사합니다. 반지름을 격자 한 칸으로 정한 것은 이 실습에서 선택한 기준입니다.
- 읽은 방법: 저장소를 커밋 `ae5c3fe`로 받아 안내문과 소스 코드를 끝까지 읽고, 안내문의 코드를 하나씩 실행했습니다. 문서 사이트의 첫 쪽은 안내문과 같습니다. npm 소개 페이지는 curl에 HTTP 403을 돌려주어, 버전과 날짜는 [배포 기록](https://registry.npmjs.org/@react-three%2Frapier/2.2.0)에서 확인했습니다.
- 틀린 곳: `interpolation={false}`는 `interpolate`, `<BoxCollider>`와 `<SphereCollider>`는 `<CuboidCollider>`와 `<BallCollider>`, `<boxBufferGeometry />`는 `<boxGeometry />`입니다. `maxForceDirection`과 `maxForceMagnitude`의 설명은 서로 바뀌었습니다. 직접 시간을 보내는 예제에는 `paused`가 빠져 있고, 한 번에 0.5초까지만 계산한다는 제한도 적혀 있지 않습니다. `<RigidBody>`에 적은 `mass`는 적용되지 않고, `friction`은 처음 값만 읽습니다.
- [Rapier 안내서](https://rapier.rs/docs/user_guides/javascript/getting_started_js)는 2026년 12월 22일에 curl로 열두 쪽을 받아 읽었습니다. 판과 날짜가 없습니다. 0.19.2와 비교하면 안내서의 기본값 가운데 허용 오차와 예측 거리가 다르고, 안내서가 설명하는 마찰의 결합 규칙 두 가지는 0.19.2에 없습니다. 수업의 표에는 react-three-rapier 2.2.0의 기본값을 적었습니다.
- [React Three Fiber의 소개](https://r3f.docs.pmnd.rs/getting-started/introduction)는 같은 날 curl로 읽었습니다. 9판이 React 19와 짝을 이룹니다. 10판은 시험판이므로 수업의 명령은 `@react-three/fiber@9`로 고정했습니다.
- 이용 조건: react-three-rapier는 MIT, Rapier는 Apache-2.0입니다. 두 사이트는 실험 아래의 **Rapier의 라이선스 및 고지**에서 전문을 제공합니다.

### manipulation.csail.mit.edu

- Russ Tedrake, [Robotic Manipulation: Perception, Planning, and Control](https://manipulation.csail.mit.edu/), MIT 6.4210/6.4212의 강의 노트입니다. 2026년 가을 학기판이 가장 최근이고 진도가 모두 올라와 있습니다. 2026년 12월 23일에 curl로 받아 1, 2, 5, 6, 7, 8, 11, 12장과 문제지 4, 7의 풀이를 끝까지 읽었습니다.
- [물건을 쥐지 않고 옮기는 수업](/lessons/manipulation)에서는 [5장의 마찰 원뿔과 평형](https://manipulation.csail.mit.edu/clutter.html#section2)을 읽을거리로 권합니다. 컵이 미끄러지는 조건과 넘어지는 조건, 접촉 힘이 여러 가지로 나올 수 있다는 설명을 [문제지 4의 풀이](https://manipulation.csail.mit.edu/Fall2026/ps4.pdf#page=5)와 대조했습니다.
- 틀린 곳: 문제 5.1(a)의 "coefficient of box µ in between the sphere and the ramp"는 상자와 비탈 사이의 마찰 계수입니다. 8장은 앞부분에서 $g$를 숫자로, 힘 제어기에서는 아래를 향하는 벡터로 씁니다. 6장의 속도 제한 $v_\min^2\le r'^2b\le v_\max^2$은 제한이 −1과 1이면 정지 상태도 막습니다. 수업에는 쓰지 않았습니다.
- 이용 조건을 적은 문장은 없습니다. 링크하고 짧게 인용하며, 그림은 값에서 다시 그립니다.

### www.exploratorium.edu

- 샌프란시스코의 과학관 Exploratorium의 [Center of Gravity](https://www.exploratorium.edu/snacks/center-gravity)입니다. 막대를 두 손가락에 얹고 손가락을 모으는 실험을 사진으로 안내합니다. 이용 조건은 CC BY-NC-SA 4.0입니다. 학기 구분은 없습니다. 2026년 12월 23일에 curl로 받아 끝까지 읽었습니다.
- 틀린 곳: 미끄러지는 손가락이 바뀌는 때를 두 거리가 같아질 때라고 설명합니다. 두 거리의 비가 운동 마찰 계수와 정지 마찰 계수의 비가 될 때 바뀝니다. 마지막에 두 손가락이 무게를 똑같이 받친다는 설명은 두 손가락의 마찰이 같을 때만 맞습니다.

### RViz와 Gazebo

2026년 12월 19일에 [RViz 공식 저장소](https://github.com/ros2/rviz), [Gazebo 공식 사이트](https://gazebosim.org/)와 아래 자료를 curl로 확인했습니다. 공식 문서에는 학기 구분이 없습니다. [라이다(LiDAR) 실습](/lessons/rviz-gazebo)에서는 Gazebo가 계산한 벽까지의 거리를 ROS 2로 보내 RViz에서 점으로 표시합니다.

- [Gazebo의 호환표](https://gazebosim.org/docs/jetty/ros_installation/)가 권장하는 조합은 Ubuntu 26.04, ROS 2 Lyrical Luth, Gazebo Jetty입니다. [Lyrical 설치 안내](https://docs.ros.org/en/lyrical/Get-Started/Installation/Ubuntu-Install-Debs.html)에서 RViz가 포함된 `ros-lyrical-desktop`을 확인했습니다. Gazebo 연동 패키지는 `ros-lyrical-ros-gz`입니다.
- [Jetty의 라이다 설명](https://gazebosim.org/docs/jetty/sensors/#lidar-sensor)에서 `<sensor>` 시작 태그 뒤에 큰따옴표가 하나 더 있습니다. [Gazebo Sim 10의 예제](https://github.com/gazebosim/gz-sim/blob/7f3d65130c637ec4361608643071ed616dc30c4b/examples/worlds/gpu_lidar_sensor.sdf)와 [SDFormat 1.12 센서 명세](https://sdformat.org/spec/1.12/sensor/)를 대조했습니다. 실습에서는 수평 광선 5개를 한 줄로 쏩니다. [Gazebo Sensors 10](https://github.com/gazebosim/gz-sensors/blob/d286aeceeaa935bb46dcfd51b4a8d6bcecaa7b7f/src/Sensor.cc#L181-L197)은 `<frame_id>`에서 센서 좌표계 이름을 읽습니다. 실습에서는 이 값을 `laser`로 정했습니다.
- [LaserScan 메시지 정의](https://docs.ros.org/en/lyrical/p/sensor_msgs/msg/LaserScan.html)에 따르면 센서의 정면인 +x축이 각도 0입니다. +z축이 위를 향할 때 위에서 본 반시계 방향으로 각도가 증가합니다. 각도는 라디안, 거리는 미터이며, `header.stamp`는 첫 광선의 측정 시각입니다.
- [Gazebo와 ROS 2 연결 예제](https://gazebosim.org/docs/jetty/ros2_integration/#launching-the-bridge-manually)와 [ros_gz_bridge 문서](https://docs.ros.org/en/lyrical/p/ros_gz_bridge/)에서 전송 방향을 확인했습니다. `/scan`의 방향을 `GZ_TO_ROS`로 설정하면 브리지가 `gz.msgs.LaserScan`을 `sensor_msgs/msg/LaserScan`으로 바꿉니다. [Gazebo가 기록한 좌표계 이름](https://github.com/gazebosim/gz-sensors/blob/d286aeceeaa935bb46dcfd51b4a8d6bcecaa7b7f/src/Lidar.cc#L256-L266)은 [Lyrical 변환 코드](https://github.com/gazebosim/ros_gz/blob/825bc72e32fad1621959077e09d71842066ad540/ros_gz_bridge/src/convert/sensor_msgs.cpp#L484-L507)를 거쳐 ROS의 `header.frame_id`에 들어갑니다. 이 코드는 `time_increment`와 `scan_time`에 0을 넣습니다. 두 스캔 사이의 시간은 연속한 `header.stamp`의 차이로 확인합니다.
- [RViz의 Fixed Frame](https://docs.ros.org/en/lyrical/Developer-Tools/Visualization/RViz/RViz-User-Guide/RViz-User-Guide.html#the-fixed-frame)은 관측값을 모아 표시할 고정 좌표계입니다. 실습에서는 움직이지 않는 로봇의 위치와 센서의 장착 위치를 `static_transform_publisher`로 알립니다. [tf2 명령 안내](https://docs.ros.org/en/lyrical/p/tf2_ros/doc/cli_tools.html#static-transform-publisher)의 `--frame_id`와 `--child_frame_id`에는 오기가 있습니다. [정적 변환 실습](https://docs.ros.org/en/lyrical/ROS-Framework/client-libraries/Working-with-Client-Libraries/Tf2/Writing-A-Tf2-Static-Broadcaster-Py.html#the-proper-way-to-publish-static-transforms)과 [Lyrical의 명령 처리 코드](https://github.com/ros2/geometry2/blob/c2041aad30417c67142005e38ce5197d0cb81501/tf2_ros/src/static_transform_broadcaster_program.cpp#L217-L218)에 맞춰 `--frame-id`와 `--child-frame-id`를 씁니다. 메시지 필드 `frame_id`에는 밑줄을 씁니다. [세 좌표계의 변환 순서](/lessons/homogeneous-transforms#compose)를 TF에도 적용합니다.
- [ROS 2의 서비스 품질(QoS) 호환표](https://docs.ros.org/en/lyrical/ROS-Framework/interfaces/topics/About-Quality-of-Service-Settings.html#qos-compatibilities)에 따르면 발행자가 `Best Effort`를 제공할 때 구독자가 `Reliable`을 요구하면 연결되지 않습니다. 브리지에서 `/scan`에 `SENSOR_DATA`를 사용한다면 [RViz의 Reliability Policy](https://github.com/ros2/rviz/blob/fd3d8d44b03785e01d6d028219323b41c90b7420/rviz_common/src/rviz_common/properties/qos_profile_property.cpp#L88-L96)를 **Best Effort**로 맞춥니다.
- [Clock 메시지](https://docs.ros.org/en/lyrical/p/rosgraph_msgs/msg/Clock.html)와 [ROS 시간 설계 문서](https://design.ros2.org/articles/clock_and_time.html#ros-time)를 참고했습니다. Gazebo에서 ROS 2로 `/clock`을 한 방향으로 전달하고 RViz에 `use_sim_time:=true`를 설정하면 RViz가 시뮬레이션 시각을 사용합니다.
- 영문 위키백과의 [Robot Operating System 중 rviz](https://en.wikipedia.org/w/index.php?title=Robot_Operating_System&oldid=1388558977#rviz)와 [Gazebo 중 Integration with ROS](https://en.wikipedia.org/w/index.php?title=Gazebo_%28simulator%29&oldid=1389726443#Integration_with_ROS)를 읽었습니다. 앞 문서에는 ROS 1과 ROS 2의 설명이 섞여 있습니다. 설치와 실행 명령은 Lyrical과 Jetty 공식 문서를 따랐습니다.
- [ROS 1 Melodic의 CHOMP 문서](https://docs.ros.org/en/melodic/api/moveit_tutorials/html/doc/chomp_planner/chomp_planner_tutorial.html)는 MoveIt 1의 옛 문서입니다. 저자와 날짜는 없습니다. 2026년 12월 22일에 curl로 받아 끝까지 읽었습니다. 원본 저장소의 `package.xml`에는 BSD로 적혀 있습니다. `roslaunch`로 시작하는 명령은 ROS 2에서 실행되지 않습니다. OMPL이 찾은 경로를 CHOMP로 다듬는 `chomp/OptimizerAdapter`는 이 문서에만 있습니다. [CHOMP 수업](/lessons/chomp)에서는 옛 문서라는 점만 알립니다. 설정 이름이 틀린 곳은 위의 MoveIt 2 문서와 같습니다.

### MuJoCo MPC와 Predictive Sampling

- Taylor Howell, Nimrod Gileadi, Saran Tunyasuvunakool, Kevin Zakka, Tom Erez, Yuval Tassa, [Predictive Sampling: Real-time Behaviour Synthesis with MuJoCo](https://arxiv.org/abs/2212.00541), 2022년. [v2](https://arxiv.org/pdf/2212.00541v2)의 알고리즘 1, 4, 5를 대조했습니다. [위험 민감도 그래프](https://arxiv.org/pdf/2212.00541v2#page=4), [보간 그래프](/lessons/mujoco-mpc#interpolation), [Walker 화면](/lessons/mujoco-mpc#mjpc-gui), [세 가지 동작](/lessons/mujoco-mpc#quadruped)은 © 2022 DeepMind, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)입니다. 각각 PDF 4쪽, 5쪽, 8쪽, 9쪽에서 해당 부분을 PNG로 발췌했습니다.
- [Google DeepMind의 MuJoCo MPC](https://github.com/google-deepmind/mujoco_mpc) 중 [ParticleFixed 설정](https://github.com/google-deepmind/mujoco_mpc/blob/ff572a21e7c2bf9fda62e1862a758da7e9a8719b/mjpc/tasks/particle/task.xml)과 [샘플링 코드](https://github.com/google-deepmind/mujoco_mpc/blob/ff572a21e7c2bf9fda62e1862a758da7e9a8719b/mjpc/planners/sampling/planner.cc)를 참고했습니다. [실습](/lessons/mujoco-mpc#push)은 직선 레일과 고정된 난수열로 새로 계산했습니다. 공식 프로그램과 시간 간격, 비용을 계산하는 시점, 위험 민감도가 다릅니다.

### MIT Cheetah 3와 접촉 힘

Jared Di Carlo, Patrick M. Wensing, Benjamin Katz, Gerardo Bledt, Sangbae Kim. _Dynamic Locomotion in the MIT Cheetah 3 Through Convex Model-Predictive Control_, IROS 2018, DOI `10.1109/IROS.2018.8594448`. 2026년 12월 21일에 [LQR과 MPC 실습 9](/lessons/lqr-mpc#cheetah-contact)의 자료를 대조했습니다.

- [MIT Biomimetic Robotics Lab의 발표 목록](https://biomimetics.mit.edu/publications/e9ca891c-35de-4be5-896c-780feae67fd4)과 [MIT DSpace](https://dspace.mit.edu/entities/publication/bc8c7e1e-5830-443f-a879-787947111fcf)에서 제목과 발표 시기를 확인했습니다. DSpace는 `convex_mpc_2fix.pdf`를 저자 최종 원고로 소개하고 [새 항목](https://dspace.mit.edu/entities/publication/96d12c0a-997a-4e3f-a3e8-75a9c8072231)으로 안내합니다. 새 항목과 [다운로드](https://dspace.mit.edu/bitstreams/474e8173-7b22-46e6-a51b-3d8e8a383357/download)에서는 사람인지 확인하는 화면이 나왔습니다. [IEEE Xplore 인용 목록](https://ieeexplore.ieee.org/document/8594448/citations)과 [ACM 서지 페이지](https://dl.acm.org/doi/10.1109/IROS.2018.8594448)도 직접 확인하지 못했습니다. 인용 횟수는 사용하지 않았습니다.
- [ResearchGate 330591547](https://www.researchgate.net/publication/330591547_Dynamic_Locomotion_in_the_MIT_Cheetah_3_Through_Convex_Model-Predictive_Control)에 공동 저자 Patrick Wensing이 2020년 2월 11일에 올린 [8쪽 PDF](https://www.researchgate.net/profile/Patrick-Wensing/publication/330591547_Dynamic_Locomotion_in_the_MIT_Cheetah_3_Through_Convex_Model-Predictive_Control/links/5e422789458515072d91a9c8/Dynamic-Locomotion-in-the-MIT-Cheetah-3-Through-Convex-Model-Predictive-Control.pdf)를 pdftotext로 읽고 식과 표를 쪽 이미지에서 확인했습니다. [ResearchGate 356295502](https://www.researchgate.net/publication/356295502_Dynamic_Locomotion_in_the_MIT_Cheetah_3_Through_Convex_Model-Predictive_Control)는 제목과 초록이 같고 원문은 요청해야 합니다. [Crossref의 출판 기록](https://api.crossref.org/works/10.1109/IROS.2018.8594448)은 1\~9쪽입니다. 수업 쪽수는 모두 Wensing 공개본 기준입니다.

  ![상태 추정값을 두 경로에서 사용합니다. 땅에 닿은 발은 MPC가 정한 힘을, 공중에 있는 발은 다음 착지까지의 발 궤적을 따릅니다.](../../packages/widgets/src/diagrams/cheetah-2.svg "figure:cheetah-2")

- 3쪽 식 (4)의 힘과 토크를 [Modern Robotics 5.2절 영상과 대본](https://modernrobotics.northwestern.edu/nu-gm-book-resource/5-2-statics-of-open-chains/)과 대조했습니다. 땅이 발에 가하는 힘을 기준으로 외력 토크를 구합니다. 다른 부하가 없을 때 정적 평형을 유지하는 모터 토크는 이와 부호가 반대입니다.
- 2쪽의 로봇 설명은 45 kg, 5쪽 표 I은 43 kg입니다. 두 값이 다른 이유는 명시하지 않습니다. 실습에서는 표 I의 값을 씁니다. 3쪽 식 (5)는 중력 벡터를 빼고 4쪽 식 (16)은 더합니다. 표 I의 $g_z=-9.8\ \mathrm{m/s^2}$에 맞춰 위쪽을 양으로 정하고 중력의 크기 $9.8$을 한 번 뺍니다.
- 1쪽 초록의 20\~30 Hz, 2쪽 그림 2의 MPC 블록에 표시한 30 Hz, 5쪽 V.A절의 보행별 25\~50 Hz를 구분합니다. 6쪽 V.D절의 제자리 점프와 7쪽 V.E절의 트레드밀 달리기는 서로 다른 실험입니다. 6쪽의 풀이 도구는 qpOASES입니다.
- [Modern Robotics 12.2.1절 영상과 대본](https://modernrobotics.northwestern.edu/nu-gm-book-resource/12-2-1-friction/)과 보관한 [2017년 5월판 484쪽 식 (12.16)](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=502)을 대조했습니다. 교재 485쪽의 내접 사각뿔과 논문 4쪽 식 (23), (24)의 외접 사각뿔은 허용하는 힘의 범위가 다릅니다.

### MuJoCo와 Predictive Sampling

Taylor Howell, Nimrod Gileadi, Saran Tunyasuvunakool, Kevin Zakka, Tom Erez, Yuval Tassa. _Predictive Sampling: Real-time Behaviour Synthesis with MuJoCo_. DOI `10.48550/arXiv.2212.00541`. 2026년 12월 21일에 [ResearchGate에 실린 초판](https://www.researchgate.net/publication/365943391_Predictive_Sampling_Real-time_Behaviour_Synthesis_with_MuJoCo)과 [arXiv의 제출 이력](https://arxiv.org/abs/2212.00541)을 확인했습니다. [2022년 12월 1일 초판](https://arxiv.org/pdf/2212.00541v1)과 [12월 24일 개정판](https://arxiv.org/pdf/2212.00541v2)은 각각 14쪽입니다. 두 PDF를 pdftotext로 대조하고 알고리즘과 표의 행과 열은 원본 쪽에서 확인했습니다. [LQR과 MPC 실습 2](/lessons/lqr-mpc#predictive-sampling)는 개정판을 따릅니다.

- [6쪽 알고리즘 4](https://arxiv.org/pdf/2212.00541v2#page=6)는 기존 계획 하나와 새 계획 $N-1$개를 시험합니다. 두 판 모두 [14쪽 알고리즘 5](https://arxiv.org/pdf/2212.00541v2#page=14)의 반복 범위는 0부터 $N$까지입니다. 양 끝을 포함하면 한 개가 더 생깁니다. 실습에서는 알고리즘 4에 맞춰 0부터 $N-1$까지 번호를 붙였습니다.
- [7쪽 4.2절](https://arxiv.org/pdf/2212.00541v2#page=7)과 [9쪽 시뮬레이션](https://arxiv.org/pdf/2212.00541v2#page=9)에서 휴머노이드와 사족보행 로봇이 일어서고 로봇 손이 정육면체를 돌립니다. 저자들이 보고한 계획 갱신 시간은 한 번에 1\~20 ms입니다. 브라우저 실습의 속도와 구분합니다. [14쪽 표 1](https://arxiv.org/pdf/2212.00541v2#page=14)의 $(P,N,T,\sigma)$는 차례로 $(3,10,23,0.125)$, $(3,10,35,0.25)$, $(6,10,25,0.1)$입니다. 초판에서는 $T$ 열에 $H$를 썼습니다. 실습의 회전 joint와 비용, 두 구간의 명령, 고정한 표본은 수업용입니다.
- [8쪽의 MPPI 비교](https://arxiv.org/pdf/2212.00541v2#page=8)에서 온도를 무한대로 보낸다는 표현에 주의합니다. [Williams 외의 알고리즘 2](https://arxiv.org/pdf/1707.02342v1#page=8)처럼 $\lambda$를 지수의 분모에 두면 $\lambda$가 커질수록 가중치가 균등해집니다. 최저 비용 후보가 하나일 때 그 후보로 집중하는 극한은 $\lambda\to0^+$입니다. 역수 $1/\lambda$로 쓰면 무한대로 갑니다. 최저 비용이 같으면 가중치는 여러 후보에 나뉩니다.

### AutoRally와 MPPI

2026년 12월 21일에 [LQR과 MPC 실습 8](/lessons/lqr-mpc#mppi-corner)의 자료를 확인했습니다. 아래 네 곳의 논문 기록은 같은 학회 논문을 가리킵니다.

- Grady Williams, Paul Drews, Brian Goldfain, James M. Rehg, Evangelos A. Theodorou. _Aggressive driving with model predictive path integral control_, ICRA 2016, 1433\~1440쪽. DOI `10.1109/ICRA.2016.7487277`. [일리노이대학교의 공개 초록](https://experts.illinois.edu/en/publications/aggressive-driving-with-model-predictive-path-integral-control/)과 [ResearchGate 서지 정보](https://www.researchgate.net/publication/303885795_Aggressive_driving_with_model_predictive_path_integral_control)를 대조했습니다. ResearchGate에서는 저자에게 원문을 요청해야 합니다. [ACM](https://dl.acm.org/doi/10.1109/ICRA.2016.7487277)과 [IEEE Xplore](https://ieeexplore.ieee.org/document/7487277)에서는 원문을 확인하지 못했습니다. 이 학회 논문의 식 번호나 실험 표를 인용하지 않았습니다.
- Evan Ackerman, [IEEE Spectrum 기사](https://spectrum.ieee.org/autonomous-mini-rally-car-teaches-itself-to-powerslide), 2016년 5월 18일. 본문을 읽고 [조지아 공대의 실험 설명](https://news.gatech.edu/news/2016/05/23/new-technique-controls-autonomous-vehicles-extreme-conditions)(5월 23일)과 대조했습니다. 학교는 2,500개가 넘는 후보를 1/60초 미만에 계산한다고 설명합니다. 기사에 적힌 8 m/s는 목표 속도입니다. 학교가 소개한 실물 크기 환산 속도와 구분합니다.
- [조지아 공대 ACDS 연구실](https://sites.gatech.edu/acds/mppi/)에서 ICRA 2016의 위치와 주행 영상을 확인할 수 있습니다. ICRA 2017과 TRO 2018에 붙은 두 링크는 같은 문서 번호 `8558663`으로 연결됩니다. 두 논문을 구분할 때는 이 링크를 쓰지 않았습니다.
- 같은 다섯 저자, [Information Theoretic Model Predictive Control: Theory and Applications to Autonomous Driving](https://arxiv.org/abs/1707.02342v1), arXiv:1707.02342v1. [2쪽](https://arxiv.org/pdf/1707.02342v1#page=2)과 [20쪽 문헌 19](https://arxiv.org/pdf/1707.02342v1#page=20)에서 앞선 학회 논문과의 관계를 확인했습니다. [8쪽 알고리즘 1과 2](https://arxiv.org/pdf/1707.02342v1#page=8)는 pdftotext와 Ghostscript로 추출하고 PDFium으로 그린 쪽에서 가중치와 첫 입력을 확인했습니다. 실습에서는 가중치를 구한 뒤 입력을 합치는 부분만 사용합니다.
- [Modern Robotics 2017년판 526쪽 식 (13.18)](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=544)과 [13.3.1절 영상 및 대본](https://modernrobotics.northwestern.edu/nu-gm-book-resource/13-3-1-modeling-of-nonholonomic-wheeled-mobile-robots/)입니다. 원본 서버가 응답하지 않아 보관한 2017년 5월 3일 판을 두 운영체제에서 대조했습니다. 이 모델로 만든 코너의 위치와 비용은 수업에서 계산한 값입니다.

후속 연구의 [12쪽 주행 자료](https://arxiv.org/pdf/1707.02342v1#page=12)에는 사람이 차를 미끄러뜨린 기록도 있습니다. 이 연구의 30분과 2016년 기사의 초기 학습 시간을 구분했습니다. [17쪽 VII.B절과 그림 9](https://arxiv.org/pdf/1707.02342v1#page=17)의 목표 속도는 11 m/s입니다. 차체 방향을 나타내는 기호는 실제 차 크기와 비례하지 않습니다.

![오른쪽에서 왼쪽으로 달리며 코너를 도는 차입니다. 이동 방향은 궤적의 접선을 따릅니다. 차의 앞부분은 그보다 코너 안쪽을 향합니다.](../../packages/widgets/src/diagrams/autorally-9.svg "figure:autorally-9")

### Gymnasium

학습자가 2026년 12월 22일에 [저장소](https://github.com/Farama-Foundation/Gymnasium)와 [PyPI](https://pypi.org/project/gymnasium/)의 주소를, 다음 날 [설치 안내](https://github.com/Farama-Foundation/Gymnasium#installation)의 주소를 보냈습니다. 강화학습 환경을 같은 함수로 다루는 Python 라이브러리입니다. 판은 1.4.0이고 MIT License입니다. Python 3.10 이상이 필요합니다. [MPPI 수업](/lessons/mppi-rollout)의 실습 1과 설치 안내에 썼습니다.

- gymnasium.farama.org: [InvertedPendulum](https://gymnasium.farama.org/environments/mujoco/inverted_pendulum/), [기본 사용법](https://gymnasium.farama.org/introduction/basic_usage/), [시간 제한 다루기](https://gymnasium.farama.org/tutorials/gymnasium_basics/handling_time_limits/) 문서를 curl로 받아 끝까지 읽고, 1.4.0의 환경 코드와 MJCF 파일을 대조했습니다.
- 문서와 모델이 다른 곳: InvertedPendulum 문서의 표는 행동을 −3에서 3까지의 힘(N)으로 적습니다. 모델 파일은 모터의 `gear`가 100이므로 실제 힘은 −300 N에서 300 N까지입니다.
- 실행: Windows 11에서 Python 3.13, MuJoCo 3.17.0으로 네 가지 방법의 에피소드를 [기록](https://github.com/Kwangseok-Won/ai-robotics-study/blob/main/tools/rollout/record_env.py)했습니다. 브라우저 실습은 이 기록과 자동 테스트로 비교합니다.

### MPPI와 rollout

학습자가 2026년 12월 22일에 보낸 자료입니다. [MPPI 수업](/lessons/mppi-rollout)에 썼습니다. 세 논문에는 그림을 다시 실을 수 있다는 허락이 없습니다. 수업의 그림은 본문의 식과 숫자로 계산해 새로 그렸습니다. PDF는 pdftotext와 PDFium으로 읽고, 식과 표는 쪽 그림에서 다시 확인했습니다.

- Juan Alvarez-Padilla, John Z. Zhang, Sofia Kwok, John M. Dolan, Zachary Manchester, [Real-Time Whole-Body Control of Legged Robots with Model-Predictive Path Integral Control](https://arxiv.org/abs/2409.10469v1), arXiv:2409.10469v1, 2024년 9월 16일. 7쪽을 끝까지 읽었습니다. [ADS의 항목](https://ui.adsabs.harvard.edu/abs/2024arXiv240910469A/abstract)도 같은 논문입니다.
  - 수업에 쓴 곳: 2쪽 식 (1)과 (2), 4쪽의 설정(1초에 100번, 0.01초씩 40칸, 후보 30개)과 상자 오르기, 5쪽의 온도와 보간 방법 비교, 6쪽의 후보 수 비교입니다.
  - 서로 다른 곳: 2쪽 그림의 설명은 비용이 가장 낮은 후보의 첫 명령을 로봇에 보낸다고 적었습니다. 식 (2)와 [저자들의 코드](https://github.com/jrapudg/RTWholeBodyMPPI/blob/55e6dc35d042ed5f175ad6ae312c886282f32529/legged_mppi/whole_body_mppi/control/controllers/mppi_locomotion.py#L173-L186)는 후보를 모두 가중 평균합니다. 코드는 가장 낮은 비용을 0, 가장 높은 비용을 1로 맞춘 뒤 온도로 나눕니다. 이 단계는 식 (1)에 없습니다. 수업은 식 (2)와 코드를 따릅니다.
- Sihao Sun, Angel Romero, Philipp Foehn, Elia Kaufmann, Davide Scaramuzza, [A Comparative Study of Nonlinear MPC and Differential-Flatness-Based Control for Quadrotor Agile Flight](https://arxiv.org/abs/2109.01365v6), arXiv:2109.01365v6. IEEE Transactions on Robotics 38(6), 2022년, 3357\~3373쪽, DOI `10.1109/TRO.2022.3177279`. arXiv PDF 17쪽을 끝까지 읽었습니다. [IEEE Xplore](https://ieeexplore.ieee.org/abstract/document/9794477)에서는 서지 정보만 확인했습니다.
  - 수업에 쓴 곳: 7쪽 표 II의 질량과 로터의 최대 추력, 7쪽의 계산 주기, 9쪽의 실험 조건과 추락을 5 m로 세는 규칙, 표 V의 평균과 추락률, 13쪽 표 VI과 VII의 속력, 13쪽과 15쪽의 계산 시간과 결론입니다.
  - 서로 다른 곳: 표 V의 설명은 궤적이 76개라고 적었습니다. 표의 추락률 68.0%, 26.7%, 9.3%는 76번으로는 나오지 않고 75번이면 모두 나옵니다. 수업은 75번으로 계산했습니다.
- S. Joe Qin, Thomas A. Badgwell, [A survey of industrial model predictive control technology](https://utw10249.utweb.utexas.edu/edgar_group/che391/Lecture%20Notes/qinbadgwellMPC.pdf), Control Engineering Practice 11(7), 2003년, 733\~764쪽, DOI `10.1016/S0967-0661(02)00186-7`. 텍사스 대학교 오스틴의 CHE 391 강의 노트(utw10249.utweb.utexas.edu)에 올라온 출판본 32쪽을 끝까지 읽었습니다. PDF의 쪽에 732를 더하면 인쇄된 쪽입니다. 같은 논문의 [ScienceDirect](https://www.sciencedirect.com/science/article/pii/S0967066102001867), [Academia](https://www.academia.edu/20079441/A_survey_of_industrial_model_predictive_control_technology), [ResearchGate](https://www.researchgate.net/publication/215530758_A_Survey_of_Industrial_Model_Predictive_Control_Technology) 주소는 PC의 curl에 HTTP 403으로 답했습니다.
  - 수업에 쓴 곳: 733쪽의 MPC 정의와 유래, 736쪽의 계산 간격 네 가지, 753쪽의 입력을 잘라 내는 방법, 754\~755쪽의 세 가지 제약, 758쪽의 적용 사례 수입니다. 사례 수는 1999년까지의 집계입니다.
- MuJoCo의 [rollout.py](https://github.com/google-deepmind/mujoco/blob/main/python/mujoco/rollout.py)와 노트북 [rollout.ipynb](https://github.com/google-deepmind/mujoco/blob/main/python/rollout.ipynb), [Python 문서의 rollout 절](https://mujoco.readthedocs.io/en/stable/python.html#rollout)을 끝까지 읽었습니다. 코드는 Apache-2.0입니다. 노트북은 [Colab](https://colab.research.google.com/github/google-deepmind/mujoco/blob/main/python/rollout.ipynb)(colab.research.google.com)에서 실행할 수 있습니다. 실행 결과는 저장되어 있지 않으므로, 수업의 시간은 PC에서 [직접 쟀습니다](https://github.com/Kwangseok-Won/ai-robotics-study/blob/main/tools/rollout/speed.py).
- woolimi.github.io: 학습자가 참고 자료로 보낸 [로봇공학 로드맵](https://woolimi.github.io/robotics-roadmap/)입니다. [저장소](https://github.com/woolimi/robotics-roadmap/tree/5dc3c0816296d9c54d680346a69c386b79006c5f)의 경로 추종 수업에 MPC와 MPPI가 있습니다. 코드는 MIT, 글과 그림은 CC BY-NC-SA 4.0입니다. 수업에는 링크만 실었습니다.

### ROS 2의 이름과 통신

학습자가 2026년 12월 22일에 보낸 자료입니다. [ROS 2 이름 수업](/lessons/ros2-names)에 썼습니다. 이름의 규칙은 문서만 믿지 않고 ROS 2 Lyrical에서 실행해 [기록](https://github.com/Kwangseok-Won/ai-robotics-study/blob/main/tools/ros/record_names.py)했습니다. 브라우저 실습은 이 기록과 자동 테스트로 비교합니다.

- design.ros2.org: ROS 2를 만들면서 쓴 설계 문서입니다. [토픽과 서비스의 이름](https://design.ros2.org/articles/topic_and_service_names.html)(William Woodall, 2016년 10월 작성, 2018년 6월 수정), [이름 바꾸기](https://design.ros2.org/articles/static_remapping.html)(Shane Loretz, 2017년 3월 작성, 2020년 3월 수정), [패키지별 설명서](https://design.ros2.org/articles/per_package_documentation.html)(Marya Belanger, 2020년 10월)를 curl로 받아 끝까지 읽었습니다. CC BY 3.0입니다.
  - Lyrical과 다른 곳: 문서는 `foo__bar`를 잘못된 이름으로 적지만 토픽이 만들어집니다. 이름 바꾸기 규칙에 쓰면 읽지 못합니다. 문서가 설명하는 `*`, `**`, `\1`은 "not implemented" 오류를 냅니다. `foo//bar`는 처음 검사를 통과하고 토픽을 만들기 직전에 거절됩니다. 원본 코드는 [rcl](https://github.com/ros2/rcl/tree/lyrical/rcl/src/rcl)과 [rmw](https://github.com/ros2/rmw/tree/lyrical/rmw/src)의 lyrical 가지에서 읽었습니다. Apache-2.0입니다.
- reps.openrobotics.org: [REP 144, ROS Package Naming](https://reps.openrobotics.org/rep-0144/)(Vincent Rabaud, 2015년 1월 28일 게시, 2025년 10월 17일 갱신)을 끝까지 읽었습니다. 문서는 퍼블릭 도메인입니다. 학습자가 함께 보낸 같은 문서의 옛 주소 `https://www.ros.org/reps/rep-0144.html`은 PC의 curl에 봇 확인 화면을 돌려주어 쓰지 않았습니다. 이미 쓰는 이름은 이 문서가 안내하는 [ROS Index](https://index.ros.org/packages/)(index.ros.org)에서 찾습니다.
  - 도구와 다른 곳: ROS 2 Lyrical의 도구는 필수 규칙을 모두 검사하지 않습니다. 규칙을 어긴 `wander__bot`은 말없이 실행되고, 규칙에 맞는 `wander_`는 Python 패키지로 빌드되지 않습니다. 이름 열한 개를 두 종류의 패키지로 만들어 확인했습니다.
- w3.cs.jmu.edu: 제임스 매디슨 대학교 CS 354 Autonomous Robotics(Nathan Sprague)의 [ROS 2 Packaging 실습](https://w3.cs.jmu.edu/spragunr/CS354_F23/labs/ros_packages/packaging.shtml)입니다. 학습자가 보낸 [2022년 가을 학기판](https://w3.cs.jmu.edu/spragunr/CS354_F22/labs/ros_packages/packaging.shtml)과 2023년 가을 학기판을 비교했습니다. 패키지를 만드는 순서는 같고 스타일 검사와 GitHub 로그인 설명이 다릅니다. 2023년 봄과 2024년 봄 이후의 주소는 HTTP 404입니다. CC BY-NC 4.0입니다.
- José-Borja Castillo-Sánchez, Eva González-Parada, José-Manuel Cano-García, [Swarm Robot Communications in ROS 2: An Experimental Study](https://doi.org/10.1109/ACCESS.2024.3470254), IEEE Access 12, 2024년, 142930\~142943쪽, CC BY 4.0. 아래 조사 논문의 참고 문헌에서 찾았습니다. IEEE Xplore의 PDF 14쪽을 끝까지 읽었습니다. [말라가 대학교 저장소](https://hdl.handle.net/10630/38979)에도 같은 논문이 있습니다.
  - 수업에 쓴 곳: 142938쪽의 메시지 조건, 표 4, 5, 6에서 로봇끼리 주고받은 메시지의 지연과 유실, 142941쪽의 전파 횟수, 142942쪽의 권고입니다.
  - 해석한 곳: 논문은 공유기의 기본 설정을 CCK1이라고만 적고 속도를 밝히지 않았습니다. OFDM54가 54 Mbit/s이므로 CCK1을 1 Mbit/s로 읽었습니다. 정확히는 CCK가 5.5와 11 Mbit/s에 쓰는 방식이고 그보다 느린 속도에는 Barker 부호를 씁니다([위키백과](https://en.wikipedia.org/w/index.php?title=Complementary_code_keying&oldid=1220805514)).
- Sanghoon Lee, Taehun Kim, Angelo Corsaro, Kyung-Joon Park, [The Three Dimensions of ROS 2 Middleware](https://arxiv.org/abs/2607.01304v1), arXiv:2607.01304v1, 2026년 7월 1일. 31쪽 가운데 참고 문헌 앞의 26쪽을 끝까지 읽었습니다. 그림을 다시 실을 수 있다는 허락이 없어 본문의 내용만 썼습니다.
  - 수업에 쓴 곳: 3쪽의 연결 조건, 12쪽의 무선랜 multicast, 17쪽의 로봇별 토픽 이름입니다.
  - 함께 볼 곳: 12쪽은 로봇이 20대 이상이면 무선랜에서 multicast를 전혀 쓸 수 없다고 적었습니다. 위의 실험에서는 공유기의 속도를 바꾸면 20대에서 1.6%만 사라졌습니다. 기본 설정에서는 88.9%가 사라졌습니다.
- [robot_state_publisher 문서](https://docs.ros.org/en/lyrical/p/robot_state_publisher/)의 `frame_prefix`는 Lyrical에서 실행해 `robot_b/base_link`가 나오는 것을 확인했습니다.

### 어안렌즈와 화성의 카메라

학습자가 보낸 영문 위키백과의 [Fisheye lens](https://en.wikipedia.org/wiki/Fisheye_lens)에서 시작해 찾은 자료입니다. [어안렌즈 수업](/lessons/fisheye-lens)에 썼습니다. 2026년 12월 23일에 curl로 받았습니다. PDF의 글은 PDFium과 pdftotext로 뽑았습니다.

- 영문 위키백과의 Fisheye lens와 Snell's window를 끝까지 읽었습니다. 읽은 판은 위의 표에 있습니다. 투영식의 이름, 어안렌즈의 역사, 물속에서 보이는 범위에 썼습니다.
  - 부정확한 곳: Fisheye lens의 표는 equidistant가 각거리를 지킨다고 적었습니다. 사진의 가운데에서 잰 각도에만 맞습니다. Snell's window는 창의 폭을 첫머리에서 약 96°, 본문에서 97°로 적었습니다. 굴절률 1.333으로 계산하면 97.2°입니다.
- science.nasa.gov, assets.science.nasa.gov: NASA/JPL-Caltech의 [PIA24430](https://science.nasa.gov/photojournal/perseverances-first-full-color-look-at-mars/)(2021년 2월 19일) 설명과 [원본 JPEG](https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia24/pia24430/PIA24430.jpg)(1280×960)를 받았습니다. 화성의 반지름은 [Mars: Facts](https://science.nasa.gov/mars/facts/)에서 확인했습니다.
  - 해석한 곳: 사진의 설명에는 렌즈의 식이 없습니다. 수업의 $r=f\theta$는 사진 속 지평선에 다섯 식을 맞춰 보고 고른 것입니다. 땅은 평평하다고 보았고, 먼 언덕이 솟은 오른쪽은 뺐습니다.
- J. N. Maki 외, [The Mars 2020 Engineering Cameras and Microphone on the Perseverance Rover](https://doi.org/10.1007/s11214-020-00765-9), Space Science Reviews 216, 137, 2020년, CC BY 4.0. [PDF](https://link.springer.com/content/pdf/10.1007/s11214-020-00765-9.pdf) 48쪽 가운데 착륙용 카메라와 마이크의 부품을 다룬 25\~35쪽과 참고 문헌을 뺀 나머지를 읽었습니다.
  - 수업에 쓴 곳: 17쪽 표 2의 화각, 픽셀 수, 픽셀 간격, 높이, 설치 각도입니다.
  - 빠진 곳: 41쪽은 카메라의 캘리브레이션 결과를 CAHVORE 모델로 기록했다고만 적습니다. 렌즈의 식과 계수는 없습니다.
  - 서로 다른 곳: Hazcam의 대각선 화각은 17쪽 표 2에서 172°, 19쪽 본문에서 173°입니다. 11쪽은 Hazcam의 픽셀 간격을 0.4 mrad 이하로 요구했다고 적었지만 표 2의 값은 0.46 mrad입니다.
- an.rsl.wustl.edu: 워싱턴 대학교 세인트루이스가 운영하는 Analyst's Notebook의 [MER Hazcam](https://an.rsl.wustl.edu/help/Content/About%20the%20mission/MER/Instruments/MER%20Hazcam.htm) 설명을 끝까지 읽었습니다. Spirit과 Opportunity의 Hazcam이 f-theta 어안렌즈라는 근거입니다.
  - 틀린 곳: Hazcam과 Navcam의 광학 설계가 똑같다고 적었습니다. 위 논문 3쪽은 전자 장치와 검출기가 같고 렌즈가 다르다고 설명합니다. 7쪽의 화각도 124°와 45°로 다릅니다.
- Varun Ravi Kumar, Ciarán Eising, Christian Witt, Senthil Yogamani, [Surround-view Fisheye Camera Perception for Automated Driving](https://arxiv.org/abs/2205.13281v2), arXiv:2205.13281v2. 21쪽 가운데 1\~5쪽과 11쪽을 읽었습니다.
  - 수업에 쓴 곳: 1쪽의 이름 이야기, 4쪽의 핀홀 모델의 한계와 식 (4), (7), (10), 11쪽의 사진 펴기입니다. 5쪽 그림 5는 식으로 새로 그렸습니다.
  - 틀린 곳: 1쪽은 우드(Wood)가 fisheye라는 말을 1908년에 만들었다고 적었습니다. 위키백과가 인용한 우드의 논문은 1906년 8월호에 실렸습니다. 4쪽 식 (13)의 분자에 있는 $\lVert\mathbf u_d\rVert$는 $\lVert\mathbf u_u\rVert$의 오타입니다. 식 (12)를 거꾸로 풀어 확인했습니다.
- Vladyslav Usenko, Nikolaus Demmel, Daniel Cremers, [The Double Sphere Camera Model](https://arxiv.org/abs/1807.08957v2), arXiv:1807.08957v2, 2018년 10월 29일. 9쪽을 끝까지 읽었습니다. 4쪽의 식 (26), (27)과 $z$로 먼저 나눌 때의 문제, 8쪽 표 3의 계수를 썼습니다.
- Cheng Chi 외, [Universal Manipulation Interface](https://arxiv.org/abs/2402.10329v3), arXiv:2402.10329v3. 18쪽 가운데 2\~4쪽과 7\~9쪽에서 카메라를 다룬 부분을 읽었습니다. 어안 사진을 펴지 않는 이유(3, 4쪽)와 20번씩 시험한 결과(7쪽)를 썼습니다. 3쪽 그림 3은 복도의 예로 새로 그렸습니다.
- 위의 arXiv 논문 세 편은 arXiv에 배포할 권리만 부여합니다. 그림을 다시 싣지 않고 식으로 계산해 그렸습니다.
- [MuJoCo의 변경 기록](https://mujoco.readthedocs.io/en/stable/changelog.html): 4.1.0(2026년 12월 1일)에 어안 카메라가 들어왔습니다. [camera 요소의 설명](https://mujoco.readthedocs.io/en/stable/XMLreference.html#body-camera)은 계수가 모두 0이면 equidistant라고 적습니다. `camprojection` 센서가 어안 카메라를 받지 않는 것은 4.2.0에서 모델을 불러올 때 나오는 오류로 확인했습니다.

### 보상을 잘못 정한 로봇

학습자가 보낸 OpenAI의 글과 Hacker News의 토론에서 시작해 찾은 자료입니다. [보상 수업](/lessons/reward-design)에 썼습니다. 2026년 12월 23일에 curl로 받았습니다. PDF의 글은 PDFium으로 뽑았습니다.

- openai.com: Jack Clark, Dario Amodei, [Faulty reward functions in the wild](https://openai.com/index/faulty-reward-functions/), 2016년 12월 21일. 끝까지 읽었습니다. 보트가 점수를 모은 방법과 보상을 고치는 세 가지 방향을 썼습니다. 게임의 화면과 영상은 싣지 않았습니다. 물길의 길이와 표적의 자리를 수업에서 정해 점수를 계산했습니다.
- openai.com: Dario Amodei, Paul Christiano, Alex Ray, [Learning from human preferences](https://openai.com/index/learning-from-human-preferences/), 2017년 6월 13일. 끝까지 읽었습니다. 카메라와 물건 사이에 손을 둔 로봇의 사례를 썼습니다. 같은 연구의 논문 [arXiv:1706.03741](https://arxiv.org/abs/1706.03741)은 초록만 읽었습니다.
- news.ycombinator.com: [Faulty Reward Functions in the Wild의 토론](https://news.ycombinator.com/item?id=13233864), 2016년 12월 22일. [댓글을 돌려주는 API](https://hn.algolia.com/api/v1/items/13233864)로 댓글을 모두 읽었습니다. 같은 길로 얻는 점수를 점점 줄이자는 제안(armada651)을 실습 1의 선택지로 만들었습니다. 이 방법의 한계는 수업에서 계산했습니다.
- Andrew Y. Ng, Daishi Harada, Stuart Russell, [Policy invariance under reward transformations](https://people.eecs.berkeley.edu/~russell/papers/icml99-shaping.pdf), ICML 1999. UC Berkeley의 PDF 10쪽을 부록까지 읽었습니다. Stanford 대학교에 있는 [같은 논문](https://ai.stanford.edu/~ang/papers/shaping-icml99.pdf)은 글꼴에 글자 대응표가 없어 글을 뽑을 수 없습니다.
  - 수업에 쓴 곳: 2쪽의 자전거와 축구 로봇, 4쪽의 식 (2)와 정리 1, 5쪽 증명에서 끝난 상태의 포텐셜을 0으로 두는 조건, 6쪽의 격자 바닥, 7쪽 각주 4의 학습률과 탐험 비율, 8쪽의 할인하지 않은 꼴에 관한 설명입니다. 논문은 제한 시간을 다루지 않습니다. 5쪽의 조건을 제한 시간이 있는 경주에 적용한 것은 이 수업입니다. 6쪽 그림 1(a)는 같은 설정으로 다시 학습해 그렸습니다.
  - 수업에서 정한 값: 연습 한 번을 1,000걸음에서 멈춥니다. 논문은 한도를 적지 않았습니다. "가까워질 때만 더하기"의 3점과 학습률 0.2도 수업의 값입니다. 3점은 한 번 오갈 때 잃는 2점보다 크게 골랐습니다. 논문의 학습률 0.02에서는 연습 500번 안에 맴돌기가 드러나지 않습니다.
  - 서로 다른 곳: 2쪽은 자전거가 아주 작은 원(tiny circles)을 그렸다고 적었습니다. 위키백과가 인용한 원래 논문은 반지름을 20\~50 m로 적었습니다. 수업에는 반지름을 적었습니다.
- Richard S. Sutton, Andrew G. Barto, [Reinforcement Learning: An Introduction](https://web.archive.org/web/20250106205433if_/https://www.andrew.cmu.edu/course/10-703/textbook/BartoSutton.pdf) 2판, MIT Press, 2018년, CC BY-NC-ND 2.0. 카네기 멜런 대학교 10-703 강의가 공개한 548쪽 PDF입니다. 3.2절(53, 54쪽), 3.3절의 식 (3.8)(55쪽), 17.4절(469\~472쪽)을 읽었습니다. PDF 쪽은 책의 쪽에 22를 더합니다.
  - 접속: 2026년 12월 23일에 www.andrew.cmu.edu가 학습자 PC에서 연결되지 않았습니다. 웹 보관소(web.archive.org)가 2025년 1월 6일에 저장한 같은 파일을 받았고, 수업의 링크도 보관본을 가리킵니다.
  - 대조: 저자의 사이트(incompleteideas.net)가 공개한 548쪽 판도 54, 55, 470쪽의 쪽 번호와 내용이 같습니다.
  - 쓰지 않은 판: Stanford 대학교 PSYCH 209의 [읽기 자료](https://web.stanford.edu/class/psych209/Readings/SuttonBartoIPRLBook2ndEd.pdf)는 2판의 2014, 2015년 초고입니다. 쪽 번호가 다르고 17.4절이 없습니다.
  - 이름이 다른 곳: 470쪽의 shaping은 쉬운 문제에서 어려운 문제로 보상을 차례로 바꾸는 방법입니다. Ng 외의 reward shaping은 처음부터 끝까지 같은 점수를 더하는 방법입니다.
- Dario Amodei 외, [Concrete Problems in AI Safety](https://arxiv.org/abs/1606.06565v2), arXiv:1606.06565v2. 29쪽 가운데 2\~4쪽과 4절(7\~11쪽)을 읽었습니다. 7쪽의 청소 로봇과 10쪽의 여러 보상 함께 쓰기를 썼습니다.
  - 표현의 출처: 8쪽이 굿하트의 법칙으로 인용한 문장은 굿하트가 1975년에 쓴 문장이 아닙니다. 위키백과에 따르면 널리 알려진 표현은 1997년에 Marilyn Strathern이 Keith Hoskin의 글을 인용하며 정리한 문장입니다.
- Ivaylo Popov 외, [Data-efficient Deep Reinforcement Learning for Dexterous Manipulation](https://arxiv.org/abs/1704.03073v1), arXiv:1704.03073v1. 12쪽 가운데 1, 6, 7쪽을 읽었습니다. 7쪽의 표 1과 보상을 정하다 겪은 실패를 썼습니다. [보상 설계 수업](/lessons/reward-design)에서는 표에서 다가가기, 들어 올리기, 쌓기의 보상을 따로 뽑아 그렸습니다.
- OpenAI 외, [Solving Rubik's Cube with a Robot Hand](https://arxiv.org/abs/1910.07113v1), arXiv:1910.07113v1. LaTeX 원본으로 51쪽을 부록까지 읽었습니다. 이 수업에는 14쪽의 보상 세 가지와 44쪽 표 14의 할인율 0.998을 썼습니다.
- 영문 위키백과의 Reward hacking과 Goodhart's law를 끝까지 읽었습니다. 읽은 판은 위의 표에 있습니다. 자전거가 그린 원의 반지름과 법칙의 이름에 썼습니다.
- [TT Lab 블로그의 글](https://ttlab.hopto.org/blog/ai-papers/2026-06-29-imitation-vs-reinforcement-learning-robots): 로봇의 모방학습과 강화학습을 다룬 2026년 6월 29일 글을 끝까지 읽었습니다. 희소 보상과 보상 해킹의 한국어 표기, 희소 보상으로 배우기 어려운 까닭에 썼습니다.
- Modern Robotics에는 강화학습이 나오지 않습니다. 10.7절의 식 (10.7)과 10.8절의 비용 함수를 보상과 이어 설명했습니다. Modern Robotics PDF의 410, 412쪽입니다.

### OSQP와 이차계획법

2026년 12월 21일에 [OSQP 수업](/lessons/osqp)의 식과 실험을 두 판에서 대조했습니다.

- [MIT DSpace](https://dspace.mit.edu/handle/1721.1/131868)와 [Princeton 연구 목록](https://collaborate.princeton.edu/en/publications/osqp-an-operator-splitting-solver-for-quadratic-programs/)은 같은 논문을 가리킵니다. DOI는 `10.1007/s12532-020-00179-2`입니다. 두 주소는 직접 요청했을 때 각각 HTTP 405와 403을 반환했습니다. 검색 결과의 서지 정보와 아래 저자 공개본을 대조했습니다.
- [출판본 663쪽 표 7](https://web.stanford.edu/~boyd/papers/pdf/osqp.pdf#page=27)과 [arXiv v4 23쪽 표 7](https://arxiv.org/pdf/1711.08013v4#page=23)의 12개 행을 대조했습니다. Windows에서 pdftotext로 추출했을 때 MPC와 Portfolio의 행이 섞였습니다. PDFium으로 그린 원본 표와 Ghostscript의 텍스트에서 열과 행을 확인했습니다. [재사용 실습](/lessons/osqp#warm-start)은 MPC 네 행의 시간을 밀리초로 환산하고 개선 배수는 표에서 따로 읽었습니다. [8.4절](https://web.stanford.edu/~boyd/papers/pdf/osqp.pdf#page=24)의 실험은 직전 해와 행렬 분해 결과를 함께 사용합니다. 이 표만으로 두 방법이 각각 몇 초씩 줄였는지는 알 수 없습니다.
- Bartolomeo Stellato, Goran Banjac, Paul Goulart, Alberto Bemporad, Stephen Boyd, [OSQP: an operator splitting solver for quadratic programs](https://web.stanford.edu/~boyd/papers/osqp.html), Mathematical Programming Computation 12, 637쪽부터 672쪽, 2020년. [최종본](https://web.stanford.edu/~boyd/papers/pdf/osqp.pdf) 638쪽 식 (2), 641쪽 식 (7)과 (8), 642쪽 식 (12), 645쪽 알고리즘 1, 646쪽 식 (26), 652쪽 6절, 663쪽 표 7, 665쪽 식 (36)을 참고했습니다. 두 이동량과 비용 곡면은 [LQR과 MPC 실습](/lessons/lqr-mpc#mpc-constraints)에서 출발해 직접 계산했습니다.
- [arXiv:1711.08013](https://arxiv.org/abs/1711.08013)의 [v4 PDF 29쪽부터 33쪽](https://arxiv.org/pdf/1711.08013v4#page=29)은 최종본 656, 657, 658, 659, 661쪽에 실린 다섯 성능 그래프에 해당합니다. PDFium, pdftotext, Ghostscript로 두 판의 수식과 표를 대조했습니다. [그래프 추출 코드](https://github.com/Kwangseok-Won/ai-robotics-study/blob/main/tools/osqp/figures.py)로 v4의 점과 곡선에서 구간별 대표값을 구했습니다. [실습의 SVG](/lessons/osqp#benchmarks)에 표시한 값은 추정치입니다.
- Kevin M. Lynch와 Frank C. Park의 [Modern Robotics 2017년 5월 공개본 414쪽 식 (11.12)](https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=432)과 [11.3절 첫 영상 대본](https://modernrobotics.northwestern.edu/nu-gm-book-resource/11-3-motion-control-with-velocity-inputs-part-1-of-3/)에서 속도 명령과 오차의 부호를 확인했습니다. 교재 서버가 HTTP 503을 반환해 보관해 둔 공개본에서 확인했습니다.
- 영어 위키백과 [Quadratic programming, 2026년 11월 19일 판](https://en.wikipedia.org/w/index.php?title=Quadratic_programming&oldid=1386663066)의 용어를 확인했습니다. 볼록성 조건은 논문 1.1절을 따릅니다. 대칭행렬이 양의 준정부호이면 충분합니다. 예를 들어 첫 변수의 제곱만 있는 비용은 둘째 방향으로 평평해도 볼록합니다.

### 가우시안 블러와 영상 미분

[카메라 영상 수업](/lessons/gaussian-vision)과 [벡터장 수업](/lessons/vector-fields)의 자료입니다. 2026년 12월 26일에 공개 HTML과 PDF를 읽고 영문 위키백과는 확인한 판의 링크를 기록했습니다.

- Deep Learning의 [3.9.3절 식 (3.21)](https://www.deeplearningbook.org/contents/prob.html#pfb)과 [9.1절 식 (9.5)](https://www.deeplearningbook.org/contents/convnets.html#pf3), [식 (9.6)](https://www.deeplearningbook.org/contents/convnets.html#pf4)을 [2017년 PDF](https://github.com/janishar/mit-deep-learning-book-pdf/tree/c505d561d8e5a359ff2230baf5558ad0e231e825)와 대조했습니다. 웹판 61, 328, 329쪽은 PDF 인쇄면 63, 332, 333쪽이고 뷰어 78, 347, 348쪽입니다. 세 식의 계산은 일치합니다. 커널을 뒤집는 식 (9.5)와 그대로 쓰는 식 (9.6)은 중심 대칭인 이 수업의 커널에서 같은 값을 냅니다.
- [Normal distribution의 General normal distribution 절](https://en.wikipedia.org/w/index.php?title=Normal_distribution&oldid=1390759372#General_normal_distribution)에서 평균과 표준편차, 밀도를 확인했습니다. 도입부의 중심극한정리 설명은 표준화가 빠져 있습니다. 독립이고 같은 분포를 따르며 분산이 양의 유한한 값이면 표본평균 자체는 모평균에 가까워집니다. 모평균을 빼고 표본평균의 표준편차로 나눈 값이 표준 정규 분포로 수렴합니다.
- [Gaussian blur의 Mathematics 절](https://en.wikipedia.org/w/index.php?title=Gaussian_blur&oldid=1386076028#Mathematics)과 [Implementation 절](https://en.wikipedia.org/w/index.php?title=Gaussian_blur&oldid=1386076028#Implementation)은 축별 계산과 가중치 정규화를 설명합니다. 원문의 커널 폭 $\lceil 6\sigma\rceil$은 짝수가 될 수 있습니다. 픽셀 하나를 중심으로 양쪽에 각각 $R$칸씩 포함하면 폭은 $2R+1$입니다. 수업에서는 손으로 계산하려고 $R=1$로 고정했습니다. 잡음을 줄이는 모든 필터가 LoG에 해당하지는 않습니다. [Edge detection 절](https://en.wikipedia.org/w/index.php?title=Gaussian_blur&oldid=1386076028#Edge_detection)의 LoG는 가우시안 함수에 라플라스 연산자를 적용한 경우입니다.
- [Pyramid의 Gaussian pyramid 절](<https://en.wikipedia.org/w/index.php?title=Pyramid_(image_processing)&oldid=1387400781#Gaussian_pyramid>)과 [Pyramid generation kernels 절](<https://en.wikipedia.org/w/index.php?title=Pyramid_(image_processing)&oldid=1387400781#Pyramid_generation_kernels>)에서 축소 순서와 이항 계수로 만든 필터를 확인했습니다. 원문은 한 단계에서 축마다 두 번 이상 적용하는 예를 듭니다. [가우시안 피라미드 실습](/lessons/gaussian-vision#gaussian-pyramid)에서는 이웃 한 칸의 영향을 보려고 한 번씩 적용했습니다.
- [하버드 여름학기 2024 Math S-21A, Oliver Knill의 9강 PDF](https://abel.math.harvard.edu/~knill/teaching/summer2024/handouts/lecture09.pdf#page=1)는 abel.math.harvard.edu에서 받아 pdftotext로 네 쪽을 확인했습니다. 9.1절부터 9.5절까지의 단면과 혼합 편미분, 9.7절의 라플라시안을 참고했습니다. 9.2절의 혼합 편미분은 연산자와 아래첨자의 적용 순서를 구분해야 합니다. 이 수업은 $B_{xy}=\partial_y(\partial_x B)$로 정의합니다.
  - [3쪽 9.8절](https://abel.math.harvard.edu/~knill/teaching/summer2024/handouts/lecture09.pdf#page=3)에서 $f=\cos x+\sin y$를 $f_x^2+f_y^2=1$의 해로 제시합니다. 좌변은 $\sin^2x+\cos^2y$입니다. $(0,\pi/2)$에서 0이므로 모든 점에서 성립하지 않습니다. 예를 들어 $f=x$는 모든 점에서 식을 만족합니다.
- [Guichard의 미적분학 14.3절](<https://math.libretexts.org/Bookshelves/Calculus/Calculus_(Guichard)/14%3A_Partial_Differentiation/14.03%3A_Partial_Differentiation>)은 LibreTexts의 공개 HTML에서 단면과 접평면을 확인했습니다. $x^2+y^2$를 $y=2$에서 자르면 $x=-1$에서 높이 5, 기울기 $-2$입니다. [가로 단면 실습](/lessons/gaussian-vision#partial-derivative)에서는 같은 절차를 가우시안 함수에 적용합니다.
- [Deep Learning의 헤시안 식 (4.6)](https://www.deeplearningbook.org/contents/numerical.html#pf8)은 웹판 85쪽, 2017년 PDF 인쇄면 87쪽과 뷰어 102쪽에서 대조했습니다. [Hessian matrix의 이계 미분 판정법](https://en.wikipedia.org/w/index.php?title=Hessian_matrix&oldid=1389209328#Second-derivative_test)은 그레이디언트가 0인 점에서 적용했습니다. 대각합의 부호만으로 극값을 판정할 수 없습니다.
- [Partial derivative의 Higher order partial derivatives 절](https://en.wikipedia.org/w/index.php?title=Partial_derivative&oldid=1392368002#Higher_order_partial_derivatives)과 [Notation for differentiation의 Partial derivatives 절](https://en.wikipedia.org/w/index.php?title=Notation_for_differentiation&oldid=1367632262#Partial_derivatives)에서 미분 순서와 표기법을 확인했습니다. [Table of derivatives의 지수 함수와 로그](https://en.wikipedia.org/w/index.php?title=Table_of_derivatives&oldid=1386307402#Derivatives_of_exponential_and_logarithmic_functions)에서 실수 로그의 밑은 $c>0$, $c\ne1$입니다. 표의 $c>1$보다 넓고 모든 밑에 적용된다는 설명에는 제한이 필요합니다.
- [Multivariable calculus의 Directional derivative 절](https://en.wikipedia.org/w/index.php?title=Multivariable_calculus&oldid=1372169504#Directional_derivative)에서 식 (10)은 거리를 분모로 사용하므로 양방향 극한에 주의합니다. 직선 $s(t)=(t,0)$과 함수 $f(x,y)=x$를 넣으면 $h/|h|$가 되어 양쪽 극한이 다릅니다. 수업에는 부호가 있는 변수를 분모로 쓰는 식 (14)를 적용했습니다.

### 속도장과 텐서

- [속도장 실습](/lessons/vector-fields)은 [Modern Robotics 10.6절 영상 대본](https://modernrobotics.northwestern.edu/nu-gm-book-resource/10-6-virtual-potential-fields/)에서 목표로 가는 속도를 직접 주는 경우를 다룹니다. HTML로 대본을 다시 읽고, 목표를 향할 때의 음수 부호를 확인했습니다. 원점을 도는 항은 이번 실습에서 더했습니다.
- 영어 위키백과의 다음 다섯 글은 고정판 HTML을 읽었습니다. [Nabla symbol의 Modern uses 절](https://en.wikipedia.org/w/index.php?title=Nabla_symbol&oldid=1391288216#Modern_uses)과 [Gradient의 Cartesian coordinates 절](https://en.wikipedia.org/w/index.php?title=Gradient&oldid=1390347399#Cartesian_coordinates)을 참고했습니다. 단위 길이인 두 축이 서로 수직일 때 편미분 두 개를 그레이디언트 성분으로 씁니다. [Relationship with total derivative 절](https://en.wikipedia.org/w/index.php?title=Gradient&oldid=1390347399#Relationship_with_total_derivative)은 미분과 그레이디언트가 같은 성분을 가져도 역할이 다름을 설명합니다.
- [Divergence의 Definition 절](https://en.wikipedia.org/w/index.php?title=Divergence&oldid=1382719366#Definition)은 영역의 부피만 0으로 가면 어떤 수열에서도 같은 극한을 얻는다고 씁니다. 영역도 그 점으로 줄어야 합니다. 가령 $(x^2,0)$의 발산은 $2x$입니다. 가로 구간을 $[-1,2]$로 두고 원점을 중심으로 세로 폭만 줄이면 단위 넓이당 순유출량은 1로 남습니다. 원점의 발산은 0입니다.
- [Curl 예제 2](<https://en.wikipedia.org/w/index.php?title=Curl_(mathematics)&oldid=1377736611#Example_2>)의 $(y,-x,0)$은 위치에 따라 달라지고 curl이 $(0,0,-2)$로 일정합니다. [Curl geometrically 절](<https://en.wikipedia.org/w/index.php?title=Curl_(mathematics)&oldid=1377736611#Curl_geometrically>)은 $x,y$에만 의존하는 3차원 벡터장의 curl이 수직이라고 설명합니다. $(0,0,x)$의 curl은 $(0,-1,0)$이므로 이 조건만으로는 부족합니다. 실습에서는 속도장의 $z$ 성분을 0으로 두었습니다.
- [Laplace operator의 Definition 절 식 (1), (2)](https://en.wikipedia.org/w/index.php?title=Laplace_operator&oldid=1388653428#Definition)과 [Sign conventions 절](https://en.wikipedia.org/w/index.php?title=Laplace_operator&oldid=1388653428#Sign_conventions)을 대조했습니다. 여기서는 직교좌표의 이계 편미분 합 앞에 양의 부호를 씁니다.
- [Vector space](https://en.wikipedia.org/w/index.php?title=Vector_space&oldid=1386235292#Definition_and_basic_properties)의 여덟 공리와 [기저 및 좌표](https://en.wikipedia.org/w/index.php?title=Vector_space&oldid=1386235292#Bases,_vector_coordinates,_and_subspaces)를 평면 변위에 적용했습니다. 공리 표 아래의 짧은 정의는 주어를 vector field로 잘못 적었습니다. 거기서 정의하는 대상은 vector space입니다.
- [Covariance and contravariance of vectors](https://en.wikipedia.org/w/index.php?title=Covariance_and_contravariance_of_vectors&oldid=1386442413#Definition)의 식 (1)부터 (3)까지와 그 사이의 변환 규칙을 썼습니다. 기저를 오른쪽에서 행렬 $A$로 바꾸면 이동의 열에는 왼쪽에서 $A^{-1}$을, 미분의 행에는 오른쪽에서 $A$를 곱합니다. 가로 한 칸을 2 m로 늘려도 이 둘의 곱은 4 °C입니다.
- [Tensor의 다차원 배열 정의](https://en.wikipedia.org/w/index.php?title=Tensor&oldid=1392211614#As_multidimensional_arrays)와 [다중선형 함수 정의](https://en.wikipedia.org/w/index.php?title=Tensor&oldid=1392211614#As_multilinear_maps)를 같은 공분산으로 설명했습니다. [머신 러닝 절](https://en.wikipedia.org/w/index.php?title=Tensor&oldid=1392211614#Machine_learning)의 배열은 각 축의 기저를 고정합니다.
- [Covariance의 이산 확률 변수](https://en.wikipedia.org/w/index.php?title=Covariance&oldid=1386634285#Discrete_random_variables)와 [행렬 변환](https://en.wikipedia.org/w/index.php?title=Covariance&oldid=1386634285#Auto-covariance_matrix_of_real_random_vectors)을 [Deep Learning 3.8절 식 (3.14), (3.15)](https://www.deeplearningbook.org/contents/prob.html#pfa)(웹판 60쪽, 2017년 PDF 62쪽, 뷰어 77쪽)와 대조했습니다. 도입부의 공분산 크기와 의존성에 관한 문장은 단위와 분산의 영향을 함께 봐야 합니다. 가로 눈금만 바꿔도 같은 오차의 공분산 값이 달라집니다.

### 자코비안과 역기구학, Gimbal lock과 역동역학

[로봇 팔 수업](/lessons/jacobian-lab)의 자료입니다. 2026년 12월 26일에 curl로 본문과 PDF를 가져왔습니다. PDF는 pdftotext로 읽고 수식과 그림을 해당 페이지에서 대조했습니다. 위키백과는 영문판의 고정된 판을 연결했습니다.

- [Modern Robotics 5.3절](https://modernrobotics.northwestern.edu/nu-gm-book-resource/5-3-singularities/)의 평면 2R 팔에서 두 열이 나란해지는 자세를 골랐습니다. [6.2절 첫 영상](https://modernrobotics.northwestern.edu/nu-gm-book-resource/6-2-numerical-inverse-kinematics-part-1-of-2/)의 위치 보정을 0.1 m 목표로 계산했습니다.
- [Inverse function theorem 다변수 정리](https://en.wikipedia.org/w/index.php?title=Inverse_function_theorem&oldid=1393275948#Several_variables)와 [지수함수 예제](https://en.wikipedia.org/w/index.php?title=Inverse_function_theorem&oldid=1393275948#Example)는 한 점 주변의 유일성과 전체의 유일성을 구분합니다. [Wiggins의 미분방정식 부록 A](<https://math.libretexts.org/Bookshelves/Differential_Equations/Ordinary_Differential_Equations_(Wiggins)/11%3A_Appendices/11.01%3A_A-_Jacobians_Inverses_of_Matrices_and_Eigenvalues>) 식 (A.4), (A.5), (A.7)에서 1차 근사와 2행 2열 역행렬을 확인했습니다. (A.7)은 행렬식이 0이 아닐 때 씁니다.
- Monroe Community College MTH 212 [14.7절](<https://math.libretexts.org/Courses/Monroe_Community_College/MTH_212_Calculus_III/Chapter_14%3A_Multiple_Integration/14.7%3A_Change_of_Variables_in_Multiple_Integrals_(Jacobians)>) 첫 예제의 극좌표 변환은 반지름 0에서 각도가 달라도 원점으로 갑니다. 일대일 조건은 내부에서 확인했습니다. 작은 직사각형 그림 아래 두 식에서 함수 $h$의 첨자가 바뀌어 있습니다. 올바른 두 접선 벡터는 $(g_u,h_u)$와 $(g_v,h_v)$입니다.
- Larry Green의 [3.8절 Jacobians](<https://math.libretexts.org/Bookshelves/Calculus/Supplemental_Modules_(Calculus)/Vector_Calculus/3%3A_Multiple_Integrals/3.8%3A_Jacobians>)에서 극좌표 예제와 평면 변수변환 정리를 참고했습니다. 증명의 외적에서 둘째 벡터의 세로 성분은 $y_v\Delta v$입니다. 역변환의 행렬식에는 부호를 유지하고 넓이에만 절댓값을 씁니다. 구면좌표의 변수 순서가 $(\rho,\theta,\phi)$이고 $\phi$가 극각이면 부호 있는 행렬식은 $-\rho^2\sin\phi$입니다.
- Samuel R. Buss, UC San Diego, [Introduction to Inverse Kinematics with Jacobian Transpose, Pseudoinverse and Damped Least Squares methods](https://mathweb.ucsd.edu/~sbuss/ResearchWeb/ikmethods/iksurvey.pdf), 2009년 10월 7일 공개 보고서입니다. 원문에 DOI나 arXiv 번호는 없습니다. 4쪽 식 (2) 앞의 forward dynamics는 이 문맥에서 속도 기구학입니다. 7쪽의 전치 방법은 $J^\mathsf{T}e=0$이면 갱신량이 0입니다. 8쪽 식 (6), 10쪽 식 (10)을 속도에 적용했습니다. 12쪽 식 (14)의 행렬에 목표 벡터를 곱해 해를 얻습니다.
- 영문 위키백과 [Kinematic chain의 Mobility formula 절](https://en.wikipedia.org/w/index.php?title=Kinematic_chain&oldid=1362648205#Mobility_formula)과 [Six degrees of freedom의 Robotics 절](https://en.wikipedia.org/w/index.php?title=Six_degrees_of_freedom&oldid=1392583979#Robotics)을 비교했습니다. 평면 2R 팔에서는 독립인 제약을 세고 공간의 자유 강체에서는 위치와 회전의 자유도를 따로 셌습니다.
- [Gimbal lock의 In three dimensions 절](https://en.wikipedia.org/w/index.php?title=Gimbal_lock&oldid=1392926170#In_three_dimensions)은 두 축이 나란해지는 예를 설명합니다. 같은 문서의 [행렬 예제](https://en.wikipedia.org/w/index.php?title=Gimbal_lock&oldid=1392926170#Loss_of_a_degree_of_freedom_with_Euler_angles)는 $R_xR_yR_z$ 순서입니다. 수업은 $R_zR_yR_x$ 순서로 축을 다시 계산했습니다. [Charts on SO(3)의 Parametrizations 절](https://en.wikipedia.org/w/index.php?title=Charts_on_SO%283%29&oldid=1334498739#Parametrizations)에 적힌 두 번째 회전각 식은 단위 쿼터니언 $(1,0,0,0)$에서 회전각이 $\pi$로 나오는 오류가 있습니다. 회전각이 $0$부터 $\pi$ 사이이면 벡터 성분의 크기 $\sqrt{x^2+y^2+z^2}$가 반각의 사인입니다. [국소 좌표의 한계](https://en.wikipedia.org/w/index.php?title=Charts_on_SO%283%29&oldid=1334498739#Problems_of_the_parametrizations)를 설명에 사용했습니다.
- 펜실베이니아주립대 ME 481 [Two-Dimensional Inverse Dynamics 1쪽](https://www.me.psu.edu/sommer/me481/notes_08_11.pdf#page=1)은 질량중심을 기준으로 질량행렬을 씁니다. [6쪽](https://www.me.psu.edu/sommer/me481/notes_08_11.pdf#page=6)과 [8쪽](https://www.me.psu.edu/sommer/me481/notes_08_11.pdf#page=8)에서 이상적인 회전 joint의 반력과 상대각을 바꾸는 구동 토크를 구분했습니다. 2018년 1월에 만든 PDF이며 학기 표기는 없습니다. curl로 받아 pdftotext로 읽고 기호와 부호를 페이지 그림에서 확인했습니다.
- [Modern Robotics 8.3절 영상과 대본](https://modernrobotics.northwestern.edu/nu-gm-book-resource/8-3-newton-euler-inverse-dynamics/)에서는 속도와 가속도를 베이스에서 End-effector까지 전달한 뒤 손끝에서 돌아오면서 각 joint의 힘과 토크를 계산합니다.
- 일리노이대 ECE 470, 2026년 가을 학기 [강의 15, Newton-Euler Inverse Dynamics](https://publish.illinois.edu/ece470-intro-robotics/files/2026/11/ECE470FA26Lec15_new.pdf#page=5). PDF 5쪽의 두 번째 링크, 8쪽의 역동역학과 정동역학, 23쪽의 중력 보상을 연결했습니다. PDF 쪽수는 슬라이드 아래의 번호와 다릅니다. 실습은 첫 번째 링크를 고정하고 두 번째 링크의 길이와 질량을 1 m, 3 kg으로 정했습니다.
- 매사추세츠대에 공개된 Saunders N. Whittlesey와 D. Gordon E. Robertson의 《Research Methods in Biomechanics》(2004) [5장, Two-Dimensional Inverse Dynamics](https://people.umass.edu/~gc/protected/Robertson_InverseDynamics2D.pdf)는 책 103쪽부터 124쪽까지입니다. [111쪽 식 (5.1)](https://people.umass.edu/~gc/protected/Robertson_InverseDynamics2D.pdf#page=9)과 [113쪽 예제 5.6](https://people.umass.edu/~gc/protected/Robertson_InverseDynamics2D.pdf#page=11)을 확인했습니다. 예제에서 kg으로 표시한 값은 질량으로 읽고 중력가속도를 곱해 힘을 구했습니다. [114쪽의 발 분석](https://people.umass.edu/~gc/protected/Robertson_InverseDynamics2D.pdf#page=12)에서 알려진 지면반력 성분을 가로 성분으로 두 번 적었습니다. 화살표와 본문을 대조하면 두 번째는 세로 성분입니다.
- 영문 위키백과 [Inverse dynamics](https://en.wikipedia.org/w/index.php?title=Inverse_dynamics&oldid=1381498680#Applications)는 로봇의 모터 토크와 생체역학의 순토크를 비교합니다. 외력과 운동을 지정한 계산에서 힘을 최소화한다는 보장은 없어서 도입부의 ‘최소’라는 표현은 쓰지 않았습니다.

### 단위벡터와 방향 미분

[방향 미분 수업](/lessons/directional-derivative)에 쓴 자료입니다. 2026년 12월 26일에 curl로 본문을 읽고 영문 위키백과 두 문서의 판 번호를 영구 링크와 대조했습니다. 퍼듀대 PDF는 pdftotext로 본문을 추출하고 수식과 손글씨 풀이를 쪽별 이미지로 확인했습니다. 조지아공대 자료에만 학기가 표시돼 있습니다.

- 영문 위키백과 [Vector의 유클리드 기하 절](https://en.wikipedia.org/w/index.php?title=Vector_%28mathematics_and_physics%29&oldid=1387411641#Vectors_in_Euclidean_geometry)과 조지아공대 [Vectors의 위치와 변위 절](https://physicsbook.gatech.edu/Vectors#Position_and_Displacement)(2026년 가을)에서 두 점을 잇는 화살표의 뜻을 확인했습니다. 원점을 옮기면 두 점의 위치가 함께 바뀌므로 도착 위치에서 출발 위치를 뺀 변위는 그대로입니다.
- 오리건주립대 [Unit Vectors 1.5절의 속도 예제](https://books.physics.oregonstate.edu/GVC/unit.html#VectorC)에서 속도의 동쪽 성분은 시속 3마일, 북쪽 성분은 시속 4마일입니다. 두 성분을 속력인 시속 5마일로 나누면 단위가 사라지고 방향 $(3/5,4/5)$만 남습니다. 오하이오주립대 [Ximera의 단위벡터 정리와 연습 문제](https://ximera.osu.edu/corela/LinearAlgebraInteractiveIntro/VEC-0036/main)는 영벡터를 제외합니다. 길이가 0이면 나눌 수 없습니다.
- 퍼듀대 정역학 ME 270 [PDF 2쪽](https://www.purdue.edu/freeform/statics/wp-content/uploads/sites/13/2018/10/LectureNotes_Period_2-Posted.pdf#page=2)은 두 점 사이의 변위에서 힘의 방향을 구합니다. [5쪽 (ii)](https://www.purdue.edu/freeform/statics/wp-content/uploads/sites/13/2018/10/LectureNotes_Period_2-Posted.pdf#page=5)의 첫 줄에는 $A_y\mathbf i$로 인쇄돼 있습니다. 3쪽의 식과 5쪽의 다음 줄을 보면 $y$축에 해당하는 항은 $A_y\mathbf j$입니다. [6쪽 예제 1](https://www.purdue.edu/freeform/statics/wp-content/uploads/sites/13/2018/10/LectureNotes_Period_2-Posted.pdf#page=6)에서 변위 $(4,-7,-4)$의 길이는 9피트입니다. 각 성분을 9로 나눈 뒤 힘의 크기 81파운드를 곱하면 힘의 세 성분은 $(36,-63,-36)$파운드입니다.
- 영문 위키백과 [Directional derivative](https://en.wikipedia.org/w/index.php?title=Directional_derivative&oldid=1390484273#Using_only_direction_of_vector)는 벡터의 크기까지 반영하는 정의와 단위벡터를 쓰는 정의를 구분합니다. 같은 지점에서 같은 방향으로 두 배 빠르게 이동하면 시간당 변화율은 두 배가 되지만 거리당 변화율은 같습니다.
- LibreTexts [편미분 14장](<https://math.libretexts.org/Bookshelves/Calculus/Map:_Calculus__Early_Transcendentals_(Stewart)/14:_Partial_Derivatives>)의 [14.6절 예제 1과 2](<https://math.libretexts.org/Bookshelves/Calculus/Map:_Calculus__Early_Transcendentals_(Stewart)/14:_Partial_Derivatives/14.06:_Directional_Derivatives_and_the_Gradient_Vector>)에서는 같은 방향 미분을 극한과 내적으로 구하면 모두 8이 됩니다. 정리 1에 적힌 편미분의 존재만으로는 내적 공식을 쓸 수 없어 그 점에서 미분 가능하다는 조건을 붙였습니다. Gradient 절 직전 계산에서 $y$의 계수는 $(5+12\times6)/13=77/13$입니다. 원문에는 $17/13$으로 나옵니다. 맨 끝 Key Equations의 3차원 식은 정리 4에 따라 마지막 항을 $f_z\cos\gamma$로 읽습니다.

- 2026년 12월 27일 curl로 두 판과 그림 파일을 확인했습니다. Stewart 목차에 맞춰 배치한 14.6절은 이용 조건을 따로 밝히지 않았지만 위 OpenStax판과 같은 파일을 사용합니다. 도입부에서 축에 평행하다고 설명한 것은 접선을 바닥에 투영한 방향입니다. 높이가 변할 때 공간의 접선 자체는 수평인 좌표축과 평행하지 않습니다.

### D3.js로 보는 정책 경사와 PPO

[정책 경사와 PPO 수업](/lessons/policy-gradient)의 자료입니다. 2026년 12월 26일에 curl로 웹 문서와 PDF를 받았습니다. 영문 위키백과는 본문과 영구 링크의 판 번호를 대조했습니다. PDF는 pdftotext로 읽고, 지수가 헷갈리는 식은 해당 쪽을 확대해 확인했습니다. 학기 구분이 없는 문서와 교재, 논문입니다.

- [D3 공식 저장소](https://github.com/d3/d3), [공식 사이트](https://d3js.org/), 영문 위키백과 [D3.js](https://en.wikipedia.org/w/index.php?title=D3.js&oldid=1388570772#Technical_principles)에서 수치와 도형을 연결하는 원리를 확인했습니다. [선형 눈금](https://d3js.org/d3-scale/linear#scaleLinear)은 값의 범위를 화면 좌표의 범위로 바꿉니다. [선 생성기](https://d3js.org/d3-shape/line#line)는 좌표를 차례로 이어 SVG 경로를 만듭니다.
- 영문 위키백과 [Model-free](https://en.wikipedia.org/w/index.php?title=Model-free_%28reinforcement_learning%29&oldid=1378653993)와 [Temporal difference learning](https://en.wikipedia.org/w/index.php?title=Temporal_difference_learning&oldid=1388737963#Mathematical_formulation)에서 전이 확률을 몰라도 한 걸음의 보상과 다음 상태의 추정값으로 현재 상태의 가치를 갱신하는 과정을 확인했습니다.
- [Policy gradient method](https://en.wikipedia.org/w/index.php?title=Policy_gradient_method&oldid=1390804798#Actor-critic_methods)에서 같은 상태의 행동 가치와 상태 가치의 차이를 확인했습니다. [Proximal policy optimization](https://en.wikipedia.org/w/index.php?title=Proximal_policy_optimization&oldid=1390804792#PPO_objective_function)의 History 절은 정책 경사를 잘라 낸다고 설명합니다. 원 논문 식 (7)에서는 확률비를 제한한 항과 원래 항 중 작은 값을 택합니다. 새 행동 확률이 정해진 범위에 머문다는 보장은 없습니다.
- Sutton과 Barto, _Reinforcement Learning: An Introduction_, MIT Press, 2018년 2판입니다. 카네기 멜런 대학교의 원본 주소가 HTTP 503을 반환해 [보상 수업](/lessons/reward-design)과 같은 웹 보관소의 PDF를 읽었습니다. [120쪽 식 (6.2)와 121쪽 식 (6.5)](https://web.archive.org/web/20250106205433if_/https://www.andrew.cmu.edu/course/10-703/textbook/BartoSutton.pdf#page=142)는 TD(0)와 TD 오차를 설명합니다. [329쪽 식 (13.9)부터 (13.11)과 330쪽의 절차](https://web.archive.org/web/20250106205433if_/https://www.andrew.cmu.edu/course/10-703/textbook/BartoSutton.pdf#page=351)는 행동과 무관한 기준선을 빼도 갱신량의 기댓값이 같은 이유를 보여 줍니다.
- Schulman 외, [Proximal Policy Optimization Algorithms](https://arxiv.org/abs/1707.06347), arXiv:1707.06347v2, 2017년입니다. [2쪽 식 (1)](https://arxiv.org/pdf/1707.06347v2#page=2)의 정책 경사와 [3쪽 식 (7)과 확률비 그래프](https://arxiv.org/pdf/1707.06347v2#page=3)의 확률비를 갈림길 예로 다시 계산했습니다. [4쪽의 목적함수 비교](https://arxiv.org/pdf/1707.06347v2#page=4)도 같은 두 배송 기록으로 계산했습니다. [6쪽 표 1](https://arxiv.org/pdf/1707.06347v2#page=6)의 첫 네 행은 원래 실험의 평균 점수로 막대그래프를 그렸습니다. [5쪽 알고리즘 1](https://arxiv.org/pdf/1707.06347v2#page=5)은 한 번 모은 자료로 여러 차례 학습한 뒤 기준 정책을 바꿉니다. 같은 쪽 식 (10), (11)에서 마지막 보상과 마지막 TD 오차에 붙은 지수는 $T-t+1$로 인쇄돼 있습니다. $t$부터 $T-1$까지 각 항의 지수를 0부터 세면 마지막은 $T-1-t$입니다.

### ORB-SLAM의 세대별 차이와 영상 대응

[ORB-SLAM 수업](/lessons/orb-slam)에 쓴 자료입니다. 2026년 12월 26일에 curl로 공개 페이지를 읽고 pdftotext로 PDF 본문을 추출했습니다. 논문의 도판 대신 직접 만든 표식과 시선, 좌표로 실습을 구성했습니다.

- [워싱턴대학교 CSEP 576, 2021년 가을에 배포한 PDF](https://courses.cs.washington.edu/courses/csep576/21au/resources/ORB-SLAM_A_Versatile_and_Accurate_Monocular_SLAM_System.pdf)와 [arXiv:1502.00956](https://arxiv.org/abs/1502.00956)은 Mur-Artal, Montiel, Tardós의 같은 2015년 논문입니다. DOI 10.1109/TRO.2015.2463671. PDF 4쪽의 병렬 처리, 6쪽의 식 (3), 8쪽의 루프, 15쪽의 재투영은 [arXiv v2](https://arxiv.org/pdf/1502.00956v2)에서 각각 5, 7, 9, 16쪽입니다. 식 (6) 설명의 principle point는 주점(principal point)입니다.
- 논문의 초기화 기준은 0.45 초과입니다. [초판의 조건문](https://github.com/raulmur/ORB_SLAM/blob/ce199650a25653808f96b83557333bce3461d29f/src/Initializer.cc#L110-L113)은 0.40 초과입니다. [ORB-SLAM3의 조건문](https://github.com/UZ-SLAMLab/ORB_SLAM3/blob/4452a3c4ab75b1cde34e5505a36ec3f9edcdc4c4/src/TwoViewReconstruction.cc#L113-L119)은 주석에 적힌 범위와 달리 0.50 초과입니다.
- Mur-Artal과 Tardós, [ORB-SLAM2, arXiv:1610.06475](https://arxiv.org/abs/1610.06475), 2017년, DOI 10.1109/TRO.2017.2705103. [PDF 4쪽 식 (1)](https://arxiv.org/pdf/1610.06475#page=4)의 $d$는 깊이입니다. 5쪽의 가까운 점 기준과 6쪽의 그림 3, KITTI 01 결과를 대조했습니다.
- [OpenSLAM의 ORB-SLAM 소개](https://openslam-org.github.io/orbslam.html)는 키프레임과 희소 지도, 재위치 추정을 설명합니다. 심사 중이라는 표기와 Ubuntu 12.04 및 ROS 시험 환경은 초판 당시의 정보입니다.
- 영문 위키백과 [ORB](https://en.wikipedia.org/w/index.php?title=Oriented_FAST_and_rotated_BRIEF&oldid=1378946018)에서 FAST와 BRIEF의 역할을 확인했습니다. [SLAM](https://en.wikipedia.org/w/index.php?title=Simultaneous_localization_and_mapping&oldid=1391420222)의 Sensing 절에서 여러 센서를 항상 함께 쓴다는 설명은 단안 ORB-SLAM에는 맞지 않습니다. 두 문서와 OpenSLAM 소개는 학기 구분이 없습니다.

### ORB-SLAM과 Nav2의 공식 구현

2026년 12월 26일에 Git으로 세 저장소의 커밋을 확인하고 curl로 README와 아래 소스 코드를 읽었습니다. 학기 구분이 없는 공개 소프트웨어입니다.

- [ORB-SLAM](https://github.com/raulmur/ORB_SLAM) 1.0.1은 카메라 한 대로 위치와 방향을 추정합니다. [루프를 닫는 순서](https://github.com/raulmur/ORB_SLAM/blob/ce199650a25653808f96b83557333bce3461d29f/src/LoopClosing.cc#L61-L75)는 후보 찾기, 크기까지 포함한 좌표 변환 추정, 지도 보정입니다. ROS 1용 [지도 발행 코드](https://github.com/raulmur/ORB_SLAM/blob/ce199650a25653808f96b83557333bce3461d29f/src/MapPublisher.cc#L100-L116)는 `ORB_SLAM/Map`에 RViz 표시용 `Marker`를 보냅니다. [카메라 자세를 발행하는 부분](https://github.com/raulmur/ORB_SLAM/blob/ce199650a25653808f96b83557333bce3461d29f/src/Tracking.cc#L303-L315)에서 월드 좌표를 카메라 좌표로 바꾸는 변환의 역변환을 확인했습니다.
- [ORB-SLAM3](https://github.com/UZ-SLAMLab/ORB_SLAM3)의 [Atlas](https://github.com/UZ-SLAMLab/ORB_SLAM3/blob/4452a3c4ab75b1cde34e5505a36ec3f9edcdc4c4/src/Atlas.cc#L58-L88)는 기존 지도를 보관하고 새 지도를 만들 수 있습니다. [루프와 지도 병합 후보](https://github.com/UZ-SLAMLab/ORB_SLAM3/blob/4452a3c4ab75b1cde34e5505a36ec3f9edcdc4c4/src/LoopClosing.cc#L483-L513)를 따로 검사합니다. [README 7절](https://github.com/UZ-SLAMLab/ORB_SLAM3/blob/4452a3c4ab75b1cde34e5505a36ec3f9edcdc4c4/README.md#L154-L166)은 ROS Melodic용 예제를 `Examples/ROS`로 안내합니다. 확인한 커밋의 [스테레오 예제](https://github.com/UZ-SLAMLab/ORB_SLAM3/blob/4452a3c4ab75b1cde34e5505a36ec3f9edcdc4c4/Examples_old/ROS/ORB_SLAM3/src/ros_stereo.cc#L108-L165)는 `Examples_old/ROS`에 있습니다. 좌우 영상을 받아 추적하고 종료할 때 궤적을 파일에 저장합니다. ROS 2에서 Nav2에 좌표 변환을 보내려면 별도 연결 코드가 필요합니다.
- [Nav2](https://github.com/ros-navigation/navigation2)의 [설정 예시](https://github.com/ros-navigation/navigation2/blob/b0008676498551f7c02bc8c195349b437e5a0323/nav2_bringup/params/nav2_params.yaml#L243-L309)는 로컬 비용 지도에 `odom`, 전역 비용 지도에 `map`을 씁니다. [AMCL](https://github.com/ros-navigation/navigation2/blob/b0008676498551f7c02bc8c195349b437e5a0323/nav2_amcl/src/amcl_node.cpp#L890-L931)이 `map`에서 본 `odom`의 자세를 계산하는 과정과 [정적 지도 레이어](https://github.com/ros-navigation/navigation2/blob/b0008676498551f7c02bc8c195349b437e5a0323/nav2_costmap_2d/plugins/static_layer.cpp#L96-L105)가 받는 `OccupancyGrid`를 확인했습니다. [장애물 레이어](https://github.com/ros-navigation/navigation2/blob/b0008676498551f7c02bc8c195349b437e5a0323/nav2_costmap_2d/plugins/obstacle_layer.cpp#L143-L165)는 `LaserScan` 또는 `PointCloud2`를 받습니다.

### Open Navigation과 Nav2

2026년 12월 19일에 [Open Navigation의 프로젝트 목록](https://opennav.org/about/), [Nav2 저장소](https://github.com/ros-navigation/navigation2)와 아래 자료를 curl로 확인했습니다. 학기 구분이 없는 개발 문서와 소스 코드입니다. [창고 실습](/lessons/opennav)에서는 목록의 12개 항목이 어떤 일을 하는지 살펴봅니다. Nav2 문서의 옛 주소는 HTTP 404와 함께 이동 안내를 반환해 [ROS 2 Lyrical용 문서](https://docs.nav2.org/lyrical/)를 사용했습니다.

- [Map Server](https://docs.nav2.org/lyrical/configuration_and_development/configuration_guide/core_servers/map_server/configuring_map_server/)는 YAML 파일에서 지도의 설정을 읽고 `map` 토픽에 [OccupancyGrid](https://docs.ros.org/en/lyrical/p/nav_msgs/msg/OccupancyGrid.html)를 발행합니다. [PGM 형식](https://netpbm.sourceforge.net/doc/pgm.html)은 픽셀을 영상의 맨 윗줄부터 저장합니다. [지도의 원점](https://docs.ros.org/en/lyrical/p/nav_msgs/msg/MapMetaData.html)은 (0, 0) 칸의 왼쪽 아래 모서리입니다. [지도 읽기 코드](https://github.com/ros-navigation/navigation2/blob/f59cf36c42b804cf53faa6233fb27ab0905c7f75/nav2_map_server/src/map_io.cpp#L256-L301)는 위아래를 뒤집습니다. 실습의 `trinary` 모드에서 [칸의 값](https://github.com/ros-navigation/navigation2/blob/f59cf36c42b804cf53faa6233fb27ab0905c7f75/nav2_util/include/nav2_util/occ_grid_values.hpp#L44-L46)은 빈 곳 0, 장애물 100, 미확인 −1입니다.
- [정적 지도 레이어](https://docs.nav2.org/lyrical/configuration_and_development/configuration_guide/core_servers/costmap_2d/costmap_plugins/static/)는 지도를 받아 장애물을 표시합니다. [Inflation Layer](https://docs.nav2.org/lyrical/configuration_and_development/configuration_guide/core_servers/costmap_2d/costmap_plugins/inflation/)는 장애물 주변을 지나는 비용도 높입니다. [Planner Server](https://docs.nav2.org/lyrical/configuration_and_development/configuration_guide/core_servers/configuring_planner_server/)가 사용하는 [NavFn](https://docs.nav2.org/lyrical/configuration_and_development/configuration_guide/planners_plugins/configuring_navfn/)은 `use_astar`가 참이면 A*로, 기본값인 거짓이면 다익스트라 방식으로 탐색합니다.
- [Simple Commander](https://docs.nav2.org/lyrical/configuration_and_development/simple_commander_api/simple_commander_api/)의 [getPath](https://github.com/ros-navigation/navigation2/blob/f59cf36c42b804cf53faa6233fb27ab0905c7f75/nav2_simple_commander/nav2_simple_commander/robot_navigator.py#L775-L790)는 성공하면 경로를 반환합니다. [시작점 선택 코드](https://github.com/ros-navigation/navigation2/blob/f59cf36c42b804cf53faa6233fb27ab0905c7f75/nav2_planner/src/planner_server.cpp#L293-L304)에 따르면 기본값 `use_start=False`에서는 로봇의 현재 위치와 방향을 사용합니다. 호출할 때 지정한 시작점을 쓰려면 `use_start=True`로 바꿉니다.
- [SLAM Toolbox](https://docs.ros.org/en/lyrical/p/slam_toolbox/)는 레이저 스캔과 이동 기록으로 평면 지도를 만들고 위치를 추정합니다. [Robot Localization](https://docs.ros.org/en/lyrical/p/robot_localization/)은 [설정 파일](https://github.com/cra-ros-pkg/robot_localization/blob/lyrical-devel/params/ekf.yaml)에서 지정한 센서값을 합쳐 위치와 속도 등을 추정합니다. Lyrical의 [ekf_node](https://github.com/cra-ros-pkg/robot_localization/blob/lyrical-devel/src/ekf_node.cpp#L44-L55)는 실행한 뒤 `configure`, `activate` 순으로 상태를 바꿉니다. [rclcpp](https://docs.ros.org/en/lyrical/p/rclcpp/)는 ROS 2의 C++ 라이브러리입니다. [발행 예제](https://github.com/ros2/examples/blob/lyrical/rclcpp/topics/minimal_publisher/member_function.cpp)에서 메시지를 주기적으로 보내는 방법을 확인했습니다.
- [OpenNav Coverage](https://github.com/open-navigation/opennav_coverage)는 Nav2와 함께 쓸 수 있는 별도 프로젝트입니다. [Coverage Server](https://docs.nav2.org/lyrical/configuration_and_development/configuration_guide/others/configuring_coverage_server/)는 [ComputeCoveragePath](https://github.com/open-navigation/opennav_coverage/blob/main/opennav_coverage_msgs/action/ComputeCoveragePath.action) 요청을 받아 주어진 구역을 고루 지나는 경로를 계산합니다.
- [Spatio-Temporal Voxel Layer](https://docs.nav2.org/lyrical/tutorials/general_tutorials/navigation2_with_stvl/)는 [시간에 따라](https://github.com/SteveMacenski/spatio_temporal_voxel_layer/blob/lyrical/spatio_temporal_voxel_layer/src/spatio_temporal_voxel_grid.cpp#L346-L351) 장애물 표시를 지울 수 있습니다. [Non-Persistent Voxel Layer](https://docs.ros.org/en/lyrical/p/nonpersistent_voxel_layer/)는 갱신할 때마다 관측으로 장애물을 다시 표시합니다. 이때 [관측 버퍼](https://github.com/ros-navigation/navigation2/blob/f59cf36c42b804cf53faa6233fb27ab0905c7f75/nav2_costmap_2d/src/observation_buffer.cpp#L181-L193)의 보관 시간이 0이어도 최근 관측 하나는 남습니다.
- Non-Persistent Voxel Layer의 README에는 ROS 2 Eloquent용 설치 명령과 예전 설정 `plugin_names`가 남아 있습니다. Lyrical에서는 [Costmap 2D](https://docs.nav2.org/lyrical/configuration_and_development/configuration_guide/core_servers/costmap_2d/)의 `plugins`를 사용합니다. 두 플러그인의 이름은 각각 [STVL 등록 파일](https://github.com/SteveMacenski/spatio_temporal_voxel_layer/blob/lyrical/spatio_temporal_voxel_layer/costmap_plugins.xml)과 [NPVL 등록 파일](https://github.com/SteveMacenski/nonpersistent_voxel_layer/blob/lyrical/costmap_plugins.xml)에서 확인했습니다.
- [Vision Msgs](https://docs.ros.org/en/lyrical/p/vision_msgs/)의 [Detection2D](https://docs.ros.org/en/lyrical/p/vision_msgs/msg/Detection2D.html)는 물체의 분류 결과와 [경계 상자](https://docs.ros.org/en/lyrical/p/vision_msgs/msg/BoundingBox2D.html)를 함께 담습니다. 상자의 중심과 크기는 픽셀 단위입니다. Radar Msgs는 Lyrical의 자동 생성 문서가 HTTP 404를 반환해 배포한 메시지 정의를 확인했습니다. [RadarScan](https://github.com/ros2-gbp/radar_msgs-release/blob/release/lyrical/radar_msgs/0.2.2-5/msg/RadarScan.msg)은 [RadarReturn](https://github.com/ros2-gbp/radar_msgs-release/blob/release/lyrical/radar_msgs/0.2.2-5/msg/RadarReturn.msg)을 배열로 담습니다. 각 관측에는 거리(m), 방위각과 고도각(rad), 도플러 속도(m/s), 신호 세기(dB)가 있습니다.
- [Perception PCL](https://github.com/ros-perception/perception_pcl)의 [pcl::toROSMsg](https://github.com/ros2-gbp/perception_pcl-release/blob/release/lyrical/pcl_conversions/2.11.0-1/include/pcl_conversions/pcl_conversions.h#L565)로 PCL의 Point Cloud를 ROS 2의 `PointCloud2` 메시지로 바꿉니다. [Perception Open3D](https://github.com/ros-perception/perception_open3d)의 [rosToOpen3d](https://github.com/ros-perception/perception_open3d/blob/ros2/open3d_conversions/include/open3d_conversions/open3d_conversions.hpp#L85)는 ROS 2의 메시지를 Open3D 형식으로 변환합니다.
- [Lyrical 배포 목록](https://github.com/ros/rosdistro/blob/d75a336a1d7c88b4a841ebdaa5bb440ecb0f761a/lyrical/distribution.yaml)과 [Ubuntu 26.04용 amd64 패키지 색인](https://packages.ros.org/ros2/ubuntu/dists/resolute/main/binary-amd64/Packages)을 대조했습니다. 확인한 날에는 색인에 `opennav_coverage`와 `open3d_conversions`의 설치 패키지가 없었습니다.
- CloudCompare에서 [Z 좌표를 스칼라 필드로 내보낸 뒤](<https://www.cloudcompare.org/doc/wiki/index.php/Scalar_fields%5CExport_coordinate(s)_to_SF(s)>) [값의 범위로 거르면](https://www.cloudcompare.org/doc/wiki/index.php/Scalar_fields%5CFilter_by_Value) 해당 범위의 점으로 새 Point Cloud를 만듭니다. 이번 실습은 0.2 m부터 1.5 m까지 선택합니다.
- [CloudCompare](https://github.com/CloudCompare/CloudCompare)는 3차원 점들의 모음인 Point Cloud와 삼각형 메시를 처리합니다. [지원 형식표](https://www.cloudcompare.org/doc/wiki/index.php/FILE_I/O)에서 PLY는 텍스트와 바이너리, PCD는 바이너리로 표시됩니다. 실습에서는 [PLY](https://www.loc.gov/preservation/digital/formats/fdd/fdd000501.shtml)에 점의 좌표만 텍스트로 담아 CloudCompare에서 엽니다. 같은 점들을 [PCD 0.7](https://pointclouds.org/documentation/tutorials/pcd_file_format.html)의 `DATA ascii`로도 저장합니다. [Open3D](https://www.open3d.org/docs/release/tutorial/geometry/file_io.html)는 두 형식을 모두 읽습니다.
- [CVAT](https://cvat.ai)의 [CVAT for images 1.1](https://docs.cvat.ai/docs/dataset_management/formats/)은 이미지 주석을 내보내는 형식입니다. [XML 명세](https://docs.cvat.ai/docs/dataset_management/formats/format-cvat/#annotation)에서 `box`의 `xtl`, `ytl`은 왼쪽 위 모서리, `xbr`, `ybr`은 오른쪽 아래 모서리의 픽셀 좌표입니다. [가져오기 형식](https://github.com/cvat-ai/cvat/blob/f67217a14ef65066571221f6edca8d69f80382f2/cvat/apps/dataset_manager/formats/cvat.py#L1648-L1669)은 **CVAT 1.1**입니다. [Upload annotations](https://docs.cvat.ai/docs/dataset_management/import-datasets/#uploading-annotations-to-tasks-and-jobs)는 기존 주석을 지우므로 연습용 작업을 새로 만듭니다.
- 영문 위키백과의 [Robot navigation](https://en.wikipedia.org/w/index.php?title=Robot_navigation&oldid=1267450465)에서 위치 추정, 지도 작성과 해석, 경로계획을 구분했습니다. [Point cloud](https://en.wikipedia.org/w/index.php?title=Point_cloud&oldid=1388476981)에서 각 점에 좌표 외에 색이나 측정 시각도 기록할 수 있음을 확인했습니다.

### docs.autoware.org, autowarefoundation.github.io

오픈 소스 자율주행 소프트웨어 Autoware의 공식 문서와 패키지 문서입니다. 학습자가 2026년 12월 22일에 [문서의 첫 주소](https://docs.autoware.org/)를 보내 추가했습니다. [Autoware 수업](/lessons/autoware)의 뼈대로 썼습니다. 학기 구분은 없습니다.

- 판: 2026년 10월에 나온 2.0.0의 문서입니다. 2.0.0에 묶인 `autoware_universe` 0.53.1, `autoware_launch` 0.53.0, `autoware_msgs` 1.13.0의 설정 파일과 코드를 대조했습니다. 공식 지원 환경은 Ubuntu 22.04와 ROS 2 Humble, Ubuntu 24.04와 ROS 2 Jazzy입니다. ROS 2 Lyrical은 [늦어도 2027년 1월 1일부터 정식으로 지원할 계획](https://docs.autoware.org/main/home/roadmap/timelines/ros-2-distributions/)이라고 적혀 있습니다.
- 라이선스: 문서와 코드 모두 [Apache License 2.0](https://github.com/autowarefoundation/autoware-documentation/blob/main/LICENSE)입니다. 저작권 표시는 "Copyright 2021 The Autoware Foundation"입니다. 출처와 라이선스, 바꾼 내용을 적으면 그림도 옮길 수 있습니다. 이름과 로고, 예제 지도(Copyright 2020 TIER IV, Inc.)는 따로 확인해야 합니다. 수업의 그림은 새로 그렸습니다.
- 읽은 곳: [구성 요소 설계](https://docs.autoware.org/main/design/autoware-architecture-v1/)와 [인터페이스](https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/)의 센서 처리, 지도, 위치 추정, 인식, 계획, 제어, 차량 인터페이스, [좌표계](https://docs.autoware.org/main/contributing/coding-guidelines/ros-nodes/coordinate-system/), [Ackermann 모델](https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-interface-package/ackermann-kinematic-model/), [계획 시뮬레이션](https://docs.autoware.org/main/simulation/planning-simulation/), 설치 문서, 패키지 문서 중 [MPC](https://autowarefoundation.github.io/autoware_universe/main/control/autoware_mpc_lateral_controller/), [Pure Pursuit](https://autowarefoundation.github.io/autoware_universe/main/control/autoware_pure_pursuit/), [EKF](https://autowarefoundation.github.io/autoware_core/main/localization/autoware_ekf_localizer/), [NDT](https://autowarefoundation.github.io/autoware_core/main/localization/autoware_ndt_scan_matcher/)입니다. AD API의 세부 목록과 `system` 패키지는 읽지 않았습니다.
- Pure Pursuit 패키지 문서에는 매개변수 표만 있습니다. 전방주시거리를 정하는 규칙은 [제어기 코드](https://github.com/autowarefoundation/autoware_universe/blob/0.53.1/control/autoware_pure_pursuit/src/autoware_pure_pursuit/autoware_pure_pursuit_lateral_controller.cpp)에서, MPC의 지연 보상은 [mpc.cpp](https://github.com/autowarefoundation/autoware_universe/blob/0.53.1/control/autoware_mpc_lateral_controller/src/mpc.cpp)의 `updateStateForDelayCompensation`에서 확인했습니다.
- 틀리거나 서로 다른 곳:
  - 좌표계 문서는 `base_link`의 원점을 뒷바퀴 축의 가운데라고 적습니다. [차량 치수 문서](https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/vehicle-dimensions/)와 위치 추정 문서는 그 점을 바닥에 내린 점이라고 정합니다. 수업은 뒤의 정의를 따릅니다.
  - [MPC 유도 문서](https://autowarefoundation.github.io/autoware_universe/main/control/autoware_mpc_lateral_controller/model_predictive_control_algorithm/)에서 방향각 식을 다시 쓴 줄의 $\kappa_r v\cos\delta_k$는 앞 식과 같이 $\kappa_r v\cos\theta_k$여야 합니다. 시간에 따라 변하는 경우의 행렬에서 첫 블록 $A_1$은 $A_0$, 마지막 줄의 $A_{n-1}B_{n-1}$은 $A_{n-1}B_{n-2}$가 맞습니다.
  - [칼만 필터 문서](https://autowarefoundation.github.io/autoware_core/main/common/autoware_kalman_filter/)의 관측 모델은 $y_k=Cx_{k-1}$로 적혀 있습니다. 아래의 갱신 식처럼 $y_k=Cx_k$가 맞습니다.
  - EKF 문서는 카이제곱 분포로 정한 한계 49.5와 46.1을 마할라노비스 거리에 적용한다고 설명합니다. 이 값은 거리의 제곱에 쓰는 한계입니다. 코드도 제곱하지 않은 거리와 비교하므로 실제로는 훨씬 먼 관측까지 받아들입니다. 표준편차가 0.1 m일 때 한 방향의 한계는 0.70 m여야 하지만 코드에서는 4.95 m입니다.
  - [차량 정보 문서](https://autowarefoundation.github.io/autoware_core/main/common/autoware_vehicle_info_utils/)의 최소 회전 반지름 예 3.253 m와 4.253 m는 앞뒤 바퀴 축 사이의 거리가 2.74 m일 때의 값입니다. 기본 차량의 2.79 m로 계산하면 3.312 m와 4.331 m입니다.
  - Core의 [simple_pure_pursuit 코드](https://github.com/autowarefoundation/autoware_core/blob/main/control/autoware_simple_pure_pursuit/src/simple_pure_pursuit.cpp)는 `base_link`에서 축간거리의 절반만큼 뒤로 물러난 점을 뒷바퀴 축으로 씁니다. `base_link`가 이미 뒷바퀴 축에 있으므로 기준점이 어긋납니다. 수업은 Universe의 `autoware_pure_pursuit`를 따릅니다.
- 가져오는 방법: 2026년 12월 22일 클라우드 세션에서 curl로 받았습니다. 첫 주소는 `main/home/`으로 이동합니다. 모든 페이지는 주소 뒤에 `index.md`를 붙이면 Markdown으로도 받을 수 있지만 그림이 빠집니다. 코드와 설정 파일은 raw.githubusercontent.com에서, 예제 지도는 autoware-files.s3.us-west-2.amazonaws.com에서 받았습니다. 지도의 SHA-256 값은 [설치 스크립트](https://github.com/autowarefoundation/autoware/blob/2.0.0/ansible/roles/demo_artifacts/tasks/main.yaml)에 적힌 값과 같았습니다.
- 실행한 것: 2026년 12월 22일에 공식 이미지 `universe-jazzy-2.0.0`으로 계획 시뮬레이션을 켜고 수업의 명령을 처음부터 끝까지 따라 했습니다. Ubuntu 24.04 클라우드 컨테이너에서 가상 화면으로 실행했습니다. 공식 설정의 `privileged: true`로도 컨테이너 안에서는 수신 버퍼의 한도(`net.core.rmem_max`)를 올리지 못했습니다. PC에서 한도를 올리면 `NET_ADMIN` 권한만으로 끝까지 달립니다. 수업의 명령은 이 순서를 따릅니다. 실습 1의 토픽 15개 중 12개가 같은 이름과 형식으로 나오는 것도 확인했습니다. 카메라 영상과 `/sensing/vehicle_velocity_converter/twist_with_covariance`는 실제 센서가 없는 계획 시뮬레이션에는 나오지 않습니다. `/sensing/lidar/concatenated/pointcloud`는 받으려는 프로그램만 있고 보내는 프로그램은 없습니다.
- 주행 기록: [기록 프로그램](https://github.com/Kwangseok-Won/ai-robotics-study/blob/main/tools/autoware/README.md)으로 MPC와 Pure Pursuit를 다섯 번씩 달렸고, 그중 속력이 비슷한 두 주행을 실습 4에 썼습니다. 가장 큰 조향 명령은 MPC가 15.9\~16.0°, Pure Pursuit가 19.3\~19.7°였습니다. 기록에는 차의 위치와 각도, 제어기가 따라가던 길만 담았습니다. 지도의 차선은 옮기지 않았습니다.

### www.ri.cmu.edu

Carnegie Mellon University의 Robotics Institute입니다. 두 보고서를 2026년 12월 22일에 curl로 받아 읽었습니다. 추종 경로는 수업의 좌표와 길이로 다시 그렸습니다. PDF의 쪽 번호는 Coulter가 인쇄된 쪽보다 6쪽, Snider가 7쪽 많습니다.

- R. Craig Coulter, [Implementation of the Pure Pursuit Path Tracking Algorithm](https://www.ri.cmu.edu/pub_files/pub3/coulter_r_craig_1992_1/coulter_r_craig_1992_1.pdf), CMU-RI-TR-92-01, 1992. 끝까지 읽었습니다. [Autoware 수업](/lessons/autoware)에서 원의 반지름을 구하는 과정(4\~6쪽)과 전방주시거리의 영향(8쪽), 미끄러짐과 조향 지연이라는 두 한계(9쪽)를 썼습니다. 보고서의 좌표는 옆이 $x$, 앞이 $y$입니다.
- Jarrod M. Snider, [Automatic Steering Methods for Autonomous Automobile Path Tracking](https://www.ri.cmu.edu/pub_files/2009/2/Automatic_Steering_Methods_for_Autonomous_Automobile_Path_Tracking.pdf), CMU-RI-TR-09-08, 2009. 자전거 모델과 Pure Pursuit(8\~13쪽), 다른 방법과의 비교(66쪽)를 읽었습니다. 식 (3)과 식 (4)를 이어 쓰면 수업의 조향각 식이 됩니다.
- Nathan Ratliff, Matt Zucker, J. Andrew Bagnell, Siddhartha Srinivasa, [CHOMP: Gradient Optimization Techniques for Efficient Motion Planning](https://www.ri.cmu.edu/pub_files/2009/5/icra09-chomp.pdf), ICRA 2009, 489\~494쪽, DOI 10.1109/ROBOT.2009.5152817. 올라온 파일은 8쪽짜리 원고("PREPRINT")라서 수업에는 PDF의 쪽 번호를 적었습니다. 2026년 12월 22일에 curl로 받아 끝까지 읽었습니다. [CHOMP 수업](/lessons/chomp)에서 CHOMP의 전체 이름(1쪽)과, 한 점의 기울기를 경로 전체에 퍼뜨린다는 설명(2쪽)을 썼습니다. [소개 쪽](https://www.ri.cmu.edu/publications/chomp-gradient-optimization-techniques-for-efficient-motion-planning/)은 저작권자의 허락 없이 다시 올리지 말라고 적으므로 그림은 옮기지 않았습니다. 틀린 곳은 두 군데입니다. 5쪽의 부드러움 비용에는 $\tfrac12$이 빠져 있고, 4쪽의 장애물 비용의 합에는 첫 구간($q_0$에서 $q_1$)이 빠져 있습니다.

### GeoLite와 MaxMind DB

- 2026년 12월 19일 GitHub API로 [wp-statistics/GeoLite2-Country](https://github.com/wp-statistics/GeoLite2-Country)의 README와 [NOTICE](https://github.com/wp-statistics/GeoLite2-Country/blob/master/NOTICE), [P3TERX/GeoLite.mmdb](https://github.com/P3TERX/GeoLite.mmdb)의 README와 파일 목록을 확인했습니다. 두 저장소는 제3자 배포처입니다. 전자는 국가 파일을 gzip으로 압축하고 후자는 국가, 도시, 자율 시스템 번호 파일을 따로 제공합니다.
- [조회 실습](/lessons/#geolite)은 [MaxMind](https://www.maxmind.com/)의 [공식 테스트용 파일 세 개](https://github.com/maxmind/MaxMind-DB/tree/a8e055abd49b91043f32f2494c39ebfbf0b54d08/test-data)를 MIT 라이선스로 사용합니다. 연습용 값은 가상입니다. 사이트는 실제 GeoLite 데이터베이스를 배포하지 않습니다.
- 같은 날 curl로 [GeoLite 안내](https://dev.maxmind.com/geoip/geolite2-free-geolocation-data/), [국가와 도시 필드](https://dev.maxmind.com/geoip/docs/databases/city-and-country/), [ASN 필드](https://dev.maxmind.com/geoip/docs/databases/asn/)와 [GeoLite 최종 사용자 라이선스 계약](https://www.maxmind.com/en/geolite/eula)을 확인했습니다. GeoLite 데이터의 출처는 MaxMind입니다. 계약은 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)을 포함합니다. 새 버전이 발표되면 신속히 갱신하고 발표 후 30일 이내에 구버전 사용을 중단하고 폐기해야 합니다. 화면의 제작일과 새 버전 발표일은 다릅니다.

### pyodide.org

- 2026년 12월 19일 [Pyodide 공식 문서](https://pyodide.org/en/stable/)와 [배포 방법](https://pyodide.org/en/stable/usage/downloading-and-deploying.html), [Web Worker 사용법](https://pyodide.org/en/stable/usage/webworker.html), [표준 입출력 설정](https://pyodide.org/en/stable/usage/streams.html)을 curl로 읽었습니다.
- 두 사이트는 Pyodide 314.0.8을 함께 배포합니다. [구면좌표 수업](/lessons/spherical-coordinates#python) 등에서 **실행**을 누르면 Web Worker가 Python 코드를 계산합니다. 화면과 별도로 실행하므로 계산이 오래 걸려도 **중지**를 누를 수 있습니다.

### numfocus.org

- 2026년 12월 19일 [NumFOCUS의 후원 프로젝트 목록](https://numfocus.org/sponsored-projects)에서 NumPy와 GNU Octave를 확인했습니다. [NumPy 소개](https://numfocus.org/project/numpy)에서 2015년부터 후원을 받았다는 기록과 다차원 배열의 계산 기능을 확인했습니다. 두 페이지는 curl로 읽었으며 학기 구분이 없습니다.
- 45개 수업의 Python 예제는 `import numpy as np`로 NumPy를 불러옵니다. [3R 팔](/lessons/forward-kinematics-3r#python)에서는 `np.cumsum`으로 joint 각도를 차례로 더해 각 링크의 방향을 구합니다. 같은 날 [Pyodide 314.0.8 배포본](https://registry.npmjs.org/pyodide/314.0.8)의 `pyodide-lock.json`에서 NumPy 2.4.6의 버전과 파일 검증값을 확인했습니다. 두 사이트 모두 [브라우저용 NumPy 파일](https://cdn.jsdelivr.net/pyodide/v314.0.8/full/numpy-2.4.6-cp314-cp314-pyemscripten_2026_0_wasm32.whl)을 함께 배포합니다.

### codemirror.net, code.haverbeke.berlin

- [CodeMirror 공식 사이트](https://codemirror.net/)와 [개발 저장소](https://code.haverbeke.berlin/codemirror), [영문 위키백과의 CodeMirror 문서](https://en.wikipedia.org/w/index.php?title=CodeMirror&oldid=1388572542)를 읽었습니다. CodeMirror는 브라우저에서 코드를 읽고 편집하는 도구입니다.
- 두 사이트는 CodeMirror 6의 편집 상태와 화면 모듈을 예제 코드를 펼치거나 실행 결과가 화면에 가까워질 때 불러옵니다. 실행 결과는 읽기 전용으로 표시합니다. GNU Octave에는 [Octave 모드](https://code.haverbeke.berlin/codemirror/legacy-modes#user-content-octave)를 씁니다. Scilab에서는 `//`로 시작하는 주석과 `%pi` 같은 상수를 수업 예제의 문법에 맞게 구분합니다.
- GNU Octave와 Scilab의 실행 결과는 원본 예제로 미리 계산했습니다. Python의 실행 결과는 편집한 코드를 다시 실행할 때마다 갱신합니다.

### ocw.mit.edu

MIT OpenCourseWare입니다.
기존 두 강의의 페이지와 자막 PDF는 브라우저 User-Agent를 붙인 curl로 받습니다. 강의 검색은 MIT Learn API(`https://api.learn.mit.edu/api/v1/learning_resources_search/?platform=ocw&resource_type=course&q=<검색어>`)를 씁니다. 결과에 강의 번호와 학기가 함께 나옵니다.

8.01SC Classical Mechanics는 수업 1에 썼습니다.

- 강의: [8.01SC Classical Mechanics](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/), 2016년 가을. 강사는 Deepto Chakrabarty, Peter Dourmashkin, Michelle Tomasik, Anna Frebel, Vladan Vuletic입니다.
- 고른 이유: 2026년 12월 4일 MIT Learn 검색 기준으로, OCW에 있는 MIT 1학기 역학(8.01 계열) 가운데 가장 최근 학기입니다. 다른 판은 8.012(2008년 가을), 8.01L(2005년 가을), 8.01X(2002년 가을)입니다. 강의 계획, 온라인 교재, 과제, Review: Vectors, 1\~12주 차 페이지가 모두 있습니다. 영상마다 자막(transcript) PDF가 있어서 영상의 말을 글로 확인할 수 있습니다.
- 수업 1에 쓴 곳: [Review: Vectors](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/review-vectors/)의 0.5절과 0.6절, [Week 1: Kinematics](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/week-1-kinematics/)의 3.1절입니다.

18.06 Linear Algebra는 선행지식을 보충할 후보입니다. 아직 쓴 수업은 없습니다.

- 강의: [18.06 Linear Algebra](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/), 2010년 봄. 강사는 Gilbert Strang입니다. 선수 과목은 다변수 미적분(18.02)입니다. 교재는 Strang의 Introduction to Linear Algebra 4판(2009)이고, 5판(2016)의 읽을 곳도 함께 적혀 있습니다. 숙제의 일부는 MATLAB을 씁니다. 이 저장소에서는 GNU Octave로 풉니다.
- 고른 이유: 학습자가 2026년 12월 4일에 선행 보충 자료 후보로 정했습니다. [강의 영상](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/video_galleries/video-lectures/) 35개(1\~34강과 24b강)는 1999년 가을에 녹화한 Strang의 강의입니다.
- 다른 판: 같은 날 MIT Learn 검색에서 18.06 계열은 [18.06SC](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/)(2011년 가을)와 18.06CI(2004년 봄)가 더 나옵니다. 찾는 순서 3의 기준으로는 18.06SC가 더 최근 학기입니다. 18.06SC는 혼자 공부하도록 만든 판입니다. Strang의 강의 영상 전체에 요약 노트, 조교의 문제 풀이 영상, 풀이가 있는 문제 세트, 시험과 풀이를 더했습니다. 학습자가 정한 2010년 봄 판을 기본으로 쓰고, 문제 풀이가 필요하면 18.06SC를 함께 봅니다.
- 쓸 곳 후보: Modern Robotics가 선형대수를 안다고 보고 지나가는 곳입니다. 쪽수는 2017년판입니다.
  - 17강 Orthogonal matrices and Gram-Schmidt, 18강 Properties of determinants: 3.2.1절의 $R^{\mathsf T}R = I$(식 (3.19))와 $\det R = 1$(식 (3.21)), 69쪽.
  - 21강 Eigenvalues and eigenvectors, 22강 Diagonalization and powers of A, 23강 Differential equations and exp(At): 3.2.3.1절의 식 (3.40)\~(3.45), 80\~81쪽. 수업 2의 행렬 지수가 이 절에서 시작합니다.
  - 25강 Symmetric matrices and positive definiteness, 27강 Positive definite matrices and minima: 5.4절 Manipulability에서 식 (5.27) 다음 문단, 197쪽. 교재는 선형대수 교재를 찾아보면 된다고 쓰고 결과만 가져옵니다.
  - 16강 Projection matrices and least squares, 33강 Left and right inverses; pseudoinverse: 6.2절 Numerical Inverse Kinematics의 Moore-Penrose pseudoinverse, 229쪽.
  - 《Deep Learning》 2장도 선형대수를 처음 배우면 선형대수만 다루는 자료를 함께 보라고 권합니다(웹판 29쪽). 2.7절 Eigendecomposition, 2.8절 Singular Value Decomposition(29강), 2.9절 The Moore-Penrose Pseudoinverse(33강)가 이어집니다.

6.801/6.866 Machine Vision은 수업 3을 준비하며 2026년 12월 5일에 대조했습니다. 수업에는 링크하지 않았습니다.

- 강의: [6.801 Machine Vision](https://ocw.mit.edu/courses/6-801-machine-vision-fall-2020/), 2020년 가을. 강사는 Berthold Horn이고, 강의 요약(lecture summaries)은 Ryan Sander와 Tadayuki Yoshitake가 썼습니다. 라이선스는 CC BY-NC-SA 4.0입니다. 2, 17, 21, 22강의 요약을 읽었습니다.
- 내용: photogrammetry의 관점에서 relative, interior, exterior orientation을 다룹니다. 21강은 Tsai 방식의 캘리브레이션입니다. 22강 1.1절은 interior orientation($x_0$, $y_0$, $f$)을 알 때 대응점 3개로 카메라의 위치와 방향을 구하는 exterior orientation이고, 수업 3의 P3P와 같은 문제입니다. 내부 행렬, 본질행렬, 기초행렬(fundamental matrix)을 행렬로 쓰지 않아서 수업 3의 기호와 맞추기 어렵습니다. 그래서 링크하지 않았습니다.
- 틀린 곳: 22강 1.1절은 구 세 개의 교점이 답 2개를 준다는 이유로 대응점 3개의 답이 2개라고 씁니다. 그 전에 세 광선(ray) 위의 거리를 푸는 단계에서 답이 여럿 나올 수 있어서, P3P의 답은 최대 4개입니다(영문 위키백과 Perspective-n-Point). 같은 강의의 "2D points in the image plane that correspond to points in the image"는 문장이 어긋났습니다.
- 가져오는 방법: 2026년 12월 5일 클라우드 세션에서 curl로 받았습니다.

16.30/31 [Feedback Control Systems](https://ocw.mit.edu/courses/16-30-feedback-control-systems-fall-2010/)는 Jonathan P. How와 Emilio Frazzoli의 2010년 가을 강의입니다. [18강 Deterministic LQR](https://ocw.mit.edu/courses/16-30-feedback-control-systems-fall-2010/55d0aa6e1e4631a0c3366fb68028ae50_MIT16_30F10_lec18.pdf)의 PDF 12쪽을 curl로 받아 pdftotext로 읽고 그림과 식을 원본에서 확인했습니다.

- [18-3\~18-4쪽](https://ocw.mit.edu/courses/16-30-feedback-control-systems-fall-2010/55d0aa6e1e4631a0c3366fb68028ae50_MIT16_30F10_lec18.pdf#page=3)은 $x+y=-2$ 위에서 $x^2+y^2$이 최소인 점을 찾습니다. [LQR과 MPC 수업](/lessons/lqr-mpc)에서 두 축을 두 입력으로 읽고, 중간 오차를 포함하면 최적점이 어떻게 옮겨가는지 비교합니다. 아래 그림은 [MIT OCW 이용 조건](https://ocw.mit.edu/terms/)에 따라 그림과 제목 부분을 PNG로 발췌했습니다. [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)을 적용합니다.

  ![원점에서 같은 거리의 점을 이은 동심원들 위로 대각선이 지나갑니다. 직선 x + y = −2에서 원점에 가장 가까운 점 (−1, −1)에 빨간 사각형이 있습니다.](../../packages/widgets/src/reference-figures/mit-lqr-18-1.png "figure:mit-lqr-18-1")

- [18-5\~18-6쪽](https://ocw.mit.edu/courses/16-30-feedback-control-systems-fall-2010/55d0aa6e1e4631a0c3366fb68028ae50_MIT16_30F10_lec18.pdf#page=5)에서 유한한 종료 시각의 조건 $P(t_f)=P_{t_f}$과 대수 Riccati 방정식을 구분합니다. 일반적인 유한 구간에서는 18-6쪽 방정식의 왼쪽에 $-\dot P$가 옵니다. $P$가 일정할 때 0으로 놓습니다. 18-7쪽 이후의 안정 여유는 연속시간 제어에 관한 결과입니다.

16.323 Principles of Optimal Control은 [LQR과 MPC 보충 수업](/lessons/lqr-mpc)에 썼습니다.

- Jonathan P. How의 2008년 봄 [16강 Model Predictive Control](https://ocw.mit.edu/courses/16-323-principles-of-optimal-control-spring-2008/resources/lec16/)에서 [강의 노트 PDF](https://ocw.mit.edu/courses/16-323-principles-of-optimal-control-spring-2008/d8ed0f43c8fbb7a6ee462942cd1fc511_lec16.pdf) 13쪽을 curl로 받아 pdftotext로 읽고 식을 원본과 대조했습니다.
- PDF 3쪽(16-1)은 모델 오차나 외란(disturbance)에 대응하려고 첫 입력을 적용한 뒤 새 상태에서 다시 계획합니다. 이 페이지 아래쪽의 입력과 출력 그래프는 MIT OpenCourseWare가 Bo Wahlberg의 설명을 바탕으로 그렸습니다. 수업에서는 이 그래프를 PNG로 발췌했습니다. [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)을 적용했습니다. 11쪽(16-9)은 예측과 실제가 일치하고 끝 상태와 끝 입력이 모두 0인 경우를 다룹니다. 남은 계획 뒤에 입력 0을 하나 붙이면 다음 시점에도 제약을 만족하는 계획이 생깁니다.
- PDF 5\~6쪽은 비용에 $j=N$의 입력까지 넣지만 7\~8쪽의 입력 벡터는 $j=N-1$에서 끝납니다. 수업은 입력을 $N$개 쓰고 끝 비용을 따로 더합니다.

- Alan H. Guth의 MIT 8.286 The Early Universe, 2013년 가을 [10강 Introduction to Non-Euclidean Spaces](https://ocw.mit.edu/courses/8-286-the-early-universe-fall-2013/resources/lecture-10-introduction-to-non-euclidean-spaces/)입니다. 2013년 10월 10일 강의입니다. 2026년 12월 17일(UTC)에 curl로 강의 페이지, [영어 대본](https://ocw.mit.edu/courses/8-286-the-early-universe-fall-2013/a5797d0353558704dd159fea99440aae_YfbXB_MSkSY.pdf) 30쪽, [슬라이드](https://ocw.mit.edu/courses/8-286-the-early-universe-fall-2013/2e8c1c73e91550dada56fff1f3c30e79_MIT8_286F13_lec10.pdf) 8쪽과 [자막](https://ocw.mit.edu/courses/8-286-the-early-universe-fall-2013/c79f1c6944e7520ebeed36be3a862582_YfbXB_MSkSY.vtt)을 받았습니다. pdftotext로 대본을 끝까지 읽고 pdftoppm으로 슬라이드의 그림과 식을 확인했습니다. 아래 번호는 슬라이드 오른쪽 아래의 빨간 번호입니다.
  - 14번(PDF 4쪽)은 점 하나를 지나는 평행선이 하나뿐이라고 적습니다. 영상 30분 12초처럼 그 점은 주어진 직선 밖에 있어야 합니다. 16번(PDF 5쪽)은 평행선 공준과 삼각형의 내각 합을 연결합니다.
  - [대본 17\~18쪽](https://ocw.mit.edu/courses/8-286-the-early-universe-fall-2013/a5797d0353558704dd159fea99440aae_YfbXB_MSkSY.pdf#page=17)과 영상 39분 33초부터 41분 25초까지는 대원과 구면삼각형을 설명합니다. 북극과 적도의 두 점을 대원의 짧은 호로 이으면 적도의 두 내각은 각각 직각입니다. 두 점의 경도가 90° 차이 나면 북극에서도 두 호가 직각으로 만나므로 내각 합은 270°입니다. 대본 18쪽의 “liver disease”는 문맥상 적도 위의 나머지 두 꼭짓점을 가리킵니다.
  - [19\~22번(PDF 6쪽)](https://ocw.mit.edu/courses/8-286-the-early-universe-fall-2013/2e8c1c73e91550dada56fff1f3c30e79_MIT8_286F13_lec10.pdf#page=6)은 쌍곡평면의 삼각형과 클라인 원판의 거리 공식을 다룹니다. 20번에는 두 점만 있고 원판의 테두리와 측지선은 없습니다. 클라인 원판의 측지선이 곧은 현이라는 설명은 위의 _Poincaré disk model_ 문서로 확인했습니다. 20번에서 한 점을 원점에 고정하고 다른 점을 $(r,0)$에 놓으면 거리는 $d=a\operatorname{arcosh}(1/\sqrt{1-r^2})$입니다. 이 식을 간단히 쓰면 $d=a\operatorname{artanh}r$입니다. 여기서 $a>0$, $0\le r<1$입니다. 영상 47분 20초와 대본 20쪽에서는 분모가 발산한다고 했습니다. 실제로 $r$이 1에 가까워지면 분모는 0에 가까워지고 분수의 값과 거리가 발산합니다.
  - 22\~24번(PDF 6\~7쪽)은 짧은 구간의 길이를 다음 식으로 계산합니다.

    $$
    \begin{aligned}
    ds^2={}&g_{xx}dx^2+2g_{xy}dx\,dy\\
    &+g_{yy}dy^2
    \end{aligned}
    $$

    **식 읽기** 두 좌표의 작은 변화량을 실제 거리로 바꾸는 식입니다. 좌표 방향이 서로 직각이면 가운데 곱의 계수가 0입니다.

    24번의 $g_{xx}g_{yy}-g_{xy}^2>0$에 $g_{xx}>0$도 필요합니다. 두 조건은 0이 아닌 방향에서 길이의 제곱이 양수임을 보장합니다. 곡률의 부호는 이 조건으로 정해지지 않습니다. 영상 59분 29초에서도 두 개념을 구분합니다.

  - 우주 팽창을 설명한 5번(PDF 2쪽)에서 $\sinh$와 $\cosh$를 “hypergeometric functions”라고 적었습니다. 표준 명칭은 쌍곡함수(hyperbolic functions)입니다.
- 강의: [8.223 Classical Mechanics II](https://ocw.mit.edu/courses/8-223-classical-mechanics-ii-january-iap-2017/), 2017년 1월(IAP). 강사는 Matthew Evans입니다. 수업을 들은 학생들이 강의 노트를 옮겨 적었습니다. [15강 Introduction to Hamiltonian Mechanics](https://ocw.mit.edu/courses/8-223-classical-mechanics-ii-january-iap-2017/09ab68ae8e7987debc025892e00c0f1f_MIT8_223IAP17_Lec15.pdf) PDF 11쪽을 2026년 12월 22일에 모두 읽고 쪽 그림과 대조했습니다. 라이선스는 CC BY-NC-SA 4.0입니다.
- [해밀턴 역학 수업](/lessons/hamiltonian-mechanics)에서는 4\~7쪽의 르장드르 변환과, Hamiltonian이 에너지와 달라지는 7쪽의 회전 좌표계를 사용합니다. 5쪽에서 접선의 절편을 구하는 그림을 PNG로 발췌했습니다.
  - 4쪽은 르장드르 변환이 $x$의 함수라고 적었습니다. 5, 6쪽처럼 기울기 $s$의 함수로 읽어야 합니다. 8쪽의 "The differential on the right is the Hamiltonian"은 바로 위 식의 왼쪽을 가리킵니다.
- 강의: [18.013A Calculus with Applications](https://ocw.mit.edu/courses/18-013a-calculus-with-applications-spring-2005/), 2005년 봄, Daniel Kleitman. 온라인 교재 [16.3절](https://ocw.mit.edu/ans7870/18/18.013a/textbook/HTML/chapter16/section03.html)과 앞뒤 절을 읽었습니다. 질점의 Hamiltonian을 짧게 정리한 글입니다. 16.2절 스프링 포텐셜의 둘째 식에는 필요 없는 음의 부호가 붙어 있습니다. 첫 식의 $k(x-x_e)^2/2$가 맞습니다. 강의 페이지의 라이선스는 CC BY-NC-SA 4.0입니다.
- 강의: [6.890 Algorithmic Lower Bounds: Fun with Hardness Proofs](https://ocw.mit.edu/courses/6-890-algorithmic-lower-bounds-fun-with-hardness-proofs-fall-2014/), 2014년 가을. 강사는 Erik Demaine입니다. [8강 필기 노트](https://ocw.mit.edu/courses/6-890-algorithmic-lower-bounds-fun-with-hardness-proofs-fall-2014/55dbe5108d9e5b469c85fac88eb27419_MIT6_890F14_Lec8.pdf) 10쪽을 2026년 12월 22일에 curl로 받아 끝까지 읽었습니다. [순찰 길 수업](/lessons/eulerian-path)의 MuJoCo 실습에서 9쪽의 꺾는 횟수가 가장 적은 길로 깎는 문제(minimum-turn milling)를 소개합니다. 라이선스는 CC BY-NC-SA 4.0입니다. 인용한 쪽에서는 틀린 곳을 찾지 못했습니다.
- 강의: [2.12 Introduction to Robotics](https://ocw.mit.edu/courses/2-12-introduction-to-robotics-fall-2005/), 2005년 가을. 강사는 H. Harry Asada와 John Leonard이고 노트는 Asada가 썼습니다. [2장](https://ocw.mit.edu/courses/2-12-introduction-to-robotics-fall-2005/9158f91fc935aae58345446fc110f6e7_chapter2.pdf) 가운데 2.5절과 2.6절(13\~18쪽)을 같은 날 읽었습니다. [순찰 길 수업](/lessons/eulerian-path)에서 14\~16쪽의 엔코더 구조와 절대형 엔코더가 필요한 까닭을 소개합니다. 라이선스는 CC BY-NC-SA 4.0입니다. 인용한 쪽에서는 틀린 곳을 찾지 못했습니다.

[흐름 읽기 수업](/lessons/flow-descriptions)에 두 강의의 자료를 썼습니다. 2026년 12월 22일에 curl로 받았습니다.

- RES.12-001 Topics in Fluid Dynamics, 2024년 가을. James F. Price(Woods Hole Oceanographic Institution)의 [Lagrangian and Eulerian Representations of Fluid Flow, Part 1](https://ocw.mit.edu/courses/res-12-001-topics-in-fluid-dynamics-fall-2024/mitres_12_001_f24_essay1_pt1.pdf)입니다. 2006년 6월에 쓰고 2023년 8월에 고친 글이고, 84쪽을 글과 쪽 그림으로 끝까지 읽었습니다.
  - 쓴 곳: 9\~12쪽의 두 관점, 11쪽 식 (4), 12쪽 각주 9(두 방법을 모두 오일러가 먼저 썼다는 설명), 27\~31쪽의 떠다니는 부표, 28쪽 각주 18(수심 15 m의 drogue), 36\~37쪽의 물질 도함수입니다.
  - 이용 조건: 17쪽은 CC BY-NC-SA라고 씁니다. 4쪽은 public domain이라는 말을 함께 써서 서로 맞지 않습니다. [MIT OCW 이용 조건](https://ocw.mit.edu/terms/)에 따라 [10쪽의 입자 49개와 고정된 상자](https://ocw.mit.edu/courses/res-12-001-topics-in-fluid-dynamics-fall-2024/mitres_12_001_f24_essay1_pt1.pdf#page=10)와 [31쪽의 북대서양 부표와 평균 해류 지도](https://ocw.mit.edu/courses/res-12-001-topics-in-fluid-dynamics-fall-2024/mitres_12_001_f24_essay1_pt1.pdf#page=31)를 PNG로 발췌하고 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)을 적용했습니다. 31쪽은 두 지도를 저자가 직접 그렸다고 밝힙니다.
  - 틀린 곳: 34쪽 식 (26)과 41쪽 식 (48)의 $u=U_o+x(1+2t)^{-1}$은 $U_o=0$일 때만 맞습니다. $U_o$가 있으면 $x$ 자리에 $x-U_ot$를 넣어야 합니다. 65쪽 식 (116), (117)의 $\exp(t)$는 $\exp(-t)$입니다. 53쪽 식 (85)의 열전도 항은 부호가 반대입니다. 52쪽은 물의 동점성계수를 $10^{-4}$ m²/s로 적었는데 73쪽 표의 값으로 계산하면 약 $10^{-6}$ m²/s입니다. 11쪽은 물질 도함수를 3.5절에서 다룬다고 쓰지만 3.2절에 있습니다. 수업에는 이 식들을 쓰지 않았습니다.
- 16.01 Unified Engineering, 2005년 가을. Mark Drela의 Fluids 강의 노트 [8](https://ocw.mit.edu/courses/16-01-unified-engineering-i-ii-iii-iv-fall-2005-spring-2006/c37f038e7f899163071e1b9914a66f8d_f08_new_fall.pdf)과 [10](https://ocw.mit.edu/courses/16-01-unified-engineering-i-ii-iii-iv-fall-2005-spring-2006/4151de0738c5f37b728c261a04fe743c_f10_fall.pdf)입니다. 각 3쪽이고 그림까지 끝까지 읽었습니다. 이용 조건은 CC BY-NC-SA 4.0입니다.
  - 쓴 곳: 강의 노트 8의 2쪽은 유적선을 연기 한 덩어리로, 유맥선을 굴뚝 연기로 설명합니다. 강의 노트 10은 움직이는 센서의 기록에서 물질 도함수를 유도합니다. 노트 8의 3쪽에서 굴뚝 연기와 유선을 비교하는 그림을, 노트 10의 1쪽에서 비행기와 지상 압력계의 기록을 비교하는 그림을 PNG로 발췌했습니다.
  - 틀린 곳: 강의 노트 8의 1쪽은 유선, 유적선, 유맥선을 모두 trajectory라고 부릅니다. 한 조각이 지나온 궤적은 유적선뿐입니다. 이 내용은 수업 본문에 적었습니다.

[진동 수업](/lessons/vibration)에 강의 하나를 썼습니다.

- RES.18-009 Learn Differential Equations: Up Close with Gilbert Strang and Cleve Moler, 2015년 가을. [Second Order Systems](https://ocw.mit.edu/courses/res-18-009-learn-differential-equations-up-close-with-gilbert-strang-and-cleve-moler-fall-2015/resources/second-order-systems/) 영상의 대본을 2026년 12월 23일에 끝까지 읽었습니다. 고유벡터로 여러 물체의 진동을 나누는 설명을 가져왔습니다.
  - 대본은 MATLAB 명령 `eig(K, M)`을 "i of K and M"으로 받아 적었습니다. 강의의 행렬은 용수철이 세 개인 $\begin{bmatrix}2&-1\\-1&2\end{bmatrix}$이고 수업의 행렬과 다릅니다.

### groups.csail.mit.edu

- MIT CSAIL에 올라온 Thomas Cohn, Mark Petersen, Max Simchowitz, Russ Tedrake의 [Non-Euclidean motion planning with graphs of geodesically convex sets](https://groups.csail.mit.edu/robotics-center/public_papers/Cohn24a.pdf)입니다. _The International Journal of Robotics Research_의 2024년 온라인 공개판입니다. [DOI 10.1177/02783649241302419](https://doi.org/10.1177/02783649241302419)입니다. [2쪽](https://groups.csail.mit.edu/robotics-center/public_papers/Cohn24a.pdf#page=2)에서 저자들은 [RSS 2023 학회판](https://doi.org/10.15607/RSS.2023.XIX.057)([arXiv:2305.06341v2](https://arxiv.org/abs/2305.06341v2))에 곡률이 있는 공간을 작은 평면 조각으로 근사하는 방법을 추가했다고 밝힙니다. 2026년 12월 17일에 curl로 PDF를 받고 pdftotext로 부록을 포함한 23쪽을 읽었습니다. pdftoppm으로 수식과 도식을 확인했습니다. 쪽수는 MIT의 PDF를 따릅니다.
- [3쪽 식 (3), (4)](https://groups.csail.mit.edu/robotics-center/public_papers/Cohn24a.pdf#page=3)는 경로의 길이와 두 점 사이의 거리를 구분합니다. 측지선(geodesic)을 짧게 잘라 보면 그 구간이 두 끝점을 잇는 최단 경로입니다. 길게 이어 가면 더 짧은 길이 있을 수 있습니다. [4쪽 3.2절](https://groups.csail.mit.edu/robotics-center/public_papers/Cohn24a.pdf#page=4)에서 쓰는 볼록 영역은 안의 두 점을 고르면 두 점을 잇는 최단 측지선이 하나뿐이고 그 선이 영역 안에 있어야 합니다.
- [6쪽 가정 1과 7쪽 가정 2, 식 (17)\~(19)](https://groups.csail.mit.edu/robotics-center/public_papers/Cohn24a.pdf#page=7)에서는 평평한 C-Space의 충돌 없는 부분을 이런 영역들로 덮고 각 영역에 길이를 보존하는 좌표를 씁니다. 그래프에서 노드 하나가 영역 하나입니다. 두 영역의 닫힘이 만나면 엣지로 잇습니다. 영역마다 직선 구간의 길이를 재고, 다음 영역으로 넘어갈 때 같은 형상을 두 좌표로 표시합니다. [9쪽 식 (23)](https://groups.csail.mit.edu/robotics-center/public_papers/Cohn24a.pdf#page=9)에서 회전 범위에 제한이 없는 joint의 각도에는 $2\pi$의 정수배를 더할 수 있습니다. 안전하다고 확인한 부분만 덮었다면 최적화 범위도 그 안으로 제한됩니다. 7쪽의 완화 문제를 풀고 후보를 뽑는 방법은 최적해를 보장하지 않습니다.
- [12쪽 7.1절과 7.2절](https://groups.csail.mit.edu/robotics-center/public_papers/Cohn24a.pdf#page=12)은 마주 보는 변을 이어 붙인 정사각형에서 움직이는 점 로봇과 회전 joint 다섯 개짜리 평면 로봇 팔을 다룹니다. [22쪽 부록 B.1](https://groups.csail.mit.edu/robotics-center/public_papers/Cohn24a.pdf#page=22)의 두 번째 동작에서는 시간과 경로 길이의 합을 최소화해도 가운데 joint가 한 바퀴 넘게 돕니다. 회전 범위를 임의로 한 바퀴로 제한하면 이런 경로를 놓칩니다.
- 원문을 확인할 때 주의할 곳입니다.
  - [7쪽 식 (20)](https://groups.csail.mit.edu/robotics-center/public_papers/Cohn24a.pdf#page=7)의 시작점과 도착점에는 역함수가 적혀 있습니다. 식 (21) 바로 아래처럼 형상을 좌표로 바꾸는 $\psi_{v_0}(p)$와 $\psi_{v_K}(q)$를 씁니다.
  - [8쪽 6.2절](https://groups.csail.mit.edu/robotics-center/public_papers/Cohn24a.pdf#page=8)이 적은 세 구간 $[x+\epsilon,x+\pi/3-\epsilon]$은 합친 길이가 $\pi$보다 작아 둘레가 $2\pi$인 원을 덮지 못합니다. 예를 들어 $0^\circ$, $120^\circ$, $240^\circ$에서 양쪽으로 각각 $75^\circ$씩 잡으면 이웃한 호끼리 $30^\circ$씩 겹치며 원을 덮습니다. 각 호는 반원보다 짧습니다.

    ![0°, 120°, 240°를 중심으로 각각 150°인 호를 그리면 이웃한 호가 30°씩 겹칩니다. B와 C가 겹치는 곳의 주황색 점은 B에서 190°, C에서 −170°입니다.](../../packages/widgets/src/diagrams/cohn-charts.svg "figure:cohn-charts")

  - [17쪽 7.6절](https://groups.csail.mit.edu/robotics-center/public_papers/Cohn24a.pdf#page=17)의 두 평균 계산 시간으로 구한 비율은 $46.71/354.98\approx 13.2\%$입니다. 본문에는 13.5%라고 적혀 있습니다.
  - [20쪽 부록 A.1](https://groups.csail.mit.edu/robotics-center/public_papers/Cohn24a.pdf#page=20)은 거리의 유한성만으로 완비성을 결론짓습니다. 열린 구간 $(0,1)$에서 $1/n$($n\ge2$)은 코시 수열이지만 극한인 0이 구간 밖에 있습니다. 두 점 사이의 거리가 유한해도 완비성은 따로 확인해야 합니다.
  - [21쪽 부록 A.3](https://groups.csail.mit.edu/robotics-center/public_papers/Cohn24a.pdf#page=21)에서 0일 때 $x_0$, 1일 때 $x_1$을 얻으려면 $\gamma(t)=(1-t)x_0+tx_1$로 씁니다. [22쪽 부록 A.4](https://groups.csail.mit.edu/robotics-center/public_papers/Cohn24a.pdf#page=22) 끝에서 가운데 거리가 양 끝 거리보다 크므로 가운데를 국소 최솟값이라고 적은 문구는 앞의 부등식과 맞지 않습니다.

### www.cs.unm.edu

- Joel Castellanos의 [NonEuclid, What is Non-Euclidean Geometry](https://www.cs.unm.edu/~joel/NonEuclid/noneuclidean.html) 1.1절부터 1.4절까지를 2026년 12월 17일에 curl로 받아 읽었습니다. 저작권 표시는 1994년부터 2007년까지이며, 서버의 마지막 수정일은 2007년 2월 16일입니다. 별도 강의 학기는 표시하지 않습니다.
- 1.2절에서 평행선의 개수를 비교할 때는 주어진 직선 **밖의** 점을 고릅니다. 그 점을 지나면서 주어진 직선과 만나지 않는 직선은 평면에서 하나, 구면에서 0개입니다. 쌍곡평면에서는 원문의 표현대로 적어도 두 개입니다. 만나지 않는 직선을 모두 세면 무한히 많습니다.
- 1.3절에서는 구면의 직선을 대원(great circle)으로 설명합니다. 적도는 대원입니다. 한쪽 자오선은 반원이고 반대쪽 자오선과 이으면 대원이 됩니다. 서로 다른 두 점이 정반대에 있지 않을 때 대원의 짧은 호가 최단 경로입니다. 두 점이 정반대에 있으면 두 점을 잇는 모든 대원 반원의 길이가 같습니다.
- 문서 제목의 번호는 1이고 본문 맨 위에는 3이라고 적혀 있어 소제목의 절 번호를 따랐습니다. 원문의 플로리다, 알래스카, 필리핀은 각 위치를 나타내는 좌표가 없어서 세 지점이 한 대원 위에 있는지 확인할 수 없습니다.

### www.cfm.brown.edu, web.archive.org

Brown 대학교 Vladimir Dobrushkin의 APMA 0330, Part 1.2 _Riccati Equations_ 두 판입니다. 특정 학기 표시는 없습니다. 2026년 12월 18일에 원본 두 주소에 curl로 여러 번 요청했으나 연결 시간이 초과됐습니다(HTTP 503). Internet Archive에서 같은 주소의 보관본을 받아 수식, 본문과 예제 코드를 읽었습니다. 보관일은 학기나 집필일과 다릅니다.

- [Mathematica 원본](https://www.cfm.brown.edu/people/dobrush/am33/Mathematica/ch2/riccati.html)과 [2025년 1월 24일 보관본](https://web.archive.org/web/20250124200707id_/https://www.cfm.brown.edu/people/dobrush/am33/Mathematica/ch2/riccati.html#plot)입니다. 예제 4 식 (4.1)의 방향장을 식에서 다시 그렸습니다. 설명에서는 $Y=x^2+1/v$를 쓰는데 코드에서는 `Function[t, t + t/v[t]]`를 넣었습니다. 설명에 맞춰 대입하면 $v'+(2/x+2x^2)v=-1$입니다.

  ![가로축 x가 양수인 곳에서 두 곡선이 짧은 선분과 같은 기울기로 지나갑니다. 파란 실선은 (1, 1)을, 주황 점선은 (1, −1)을 지납니다.](../../packages/widgets/src/diagrams/riccati-field.svg "figure:riccati-field")

- [Maple 원본](https://www.cfm.brown.edu/people/dobrush/am33/Maple/ch2/riccati.html)과 [2020년 2월 23일 보관본](https://web.archive.org/web/20200223132651id_/http://www.cfm.brown.edu/people/dobrush/am33/Maple/ch2/riccati.html#codeblock2)입니다. 두 번째 예제에서 같은 특수해를 사용합니다. 두 판 모두 역치환을 적은 곳에 적분 기호가 빠져 있습니다. $y=u'/u$이면 $u=C\exp(\int y\,dx)$입니다.
- [Mathematica 예제 1의 식 (1.2), (1.3)](https://web.archive.org/web/20250124200707id_/https://www.cfm.brown.edu/people/dobrush/am33/Mathematica/ch2/riccati.html#demo1)과 [Maple 첫 예제](https://web.archive.org/web/20200223132651id_/http://www.cfm.brown.edu/people/dobrush/am33/Maple/ch2/riccati.html#codeblock)는 $Y'=x^2+Y^2$을 다룹니다. 두 보관본에 인쇄된 베셀 함수(Bessel function) 분수식을 GNU Octave로 계산했습니다. 초기값이 1, −1일 때 $Y(0.1)$이 각각 약 −0.048543, −1.242725로 나옵니다. 둘 다 초기값보다 작으므로 $Y'\ge 0$과 맞지 않습니다. 원래 미분방정식을 직접 적분하면 각각 약 1.111463, −0.908772입니다.
- [분모 실습](/lessons/riccati#first-pole)에서는 $u''=-x^2u$, $u(0)=1$, $u'(0)=-Y(0)$을 풉니다. 세 초기값에서 급수 계산과 수치 적분, 독립적으로 구한 베셀 함수 해를 대조했습니다. $Y(0)=-1$이면 양의 영점이 2.223378, 3.344907, 4.178507 순으로 나옵니다. Mathematica의 `FindRoot` 코드는 인쇄된 분수식과 다른 식으로 4에서 탐색을 시작합니다. 두 판에 나온 4.1785는 올바른 분모의 세 번째 양의 영점입니다.

### www.math.brown.edu, vivo.brown.edu

- [Thomas F. Banchoff의 Brown 대학교 연구자 소개](https://vivo.brown.edu/display/tbanchof)에서 저서 _Beyond the Third Dimension_과 전자판 제작 계획을 확인했습니다. 2026년 12월 17일에 [9장 세 번째 페이지](https://www.math.brown.edu/tbanchof/Beyond3d/chapter9/section03.html)를 curl로 여러 번 요청했으나 서버 연결 시간이 초과됐습니다(HTTP 503). 해당 절의 본문과 삽화를 확인할 수 없어 수업의 근거에서 제외했습니다.

### lucasjanson.fas.harvard.edu

- Lucas Janson, Harvard CS/Stat 184(0) Introduction to Reinforcement Learning, 2024년 가을. [Optimal Control Theory and the Linear Quadratic Regulator](https://lucasjanson.fas.harvard.edu/courses/5.pdf) 31쪽을 curl로 받고 pdftotext와 원본 식을 대조했습니다.
- [18쪽](https://lucasjanson.fas.harvard.edu/courses/5.pdf#page=18)은 상태 전이에 더해지는 잡음을 평균 0, 공분산 $\Sigma$인 정규 분포로 둡니다. [26\~29쪽](https://lucasjanson.fas.harvard.edu/courses/5.pdf#page=26)의 $\Sigma=\sigma^2I$인 경우 다음 비용에 더해지는 기댓값은 $\operatorname{tr}(\sigma^2P_{h+1})$입니다. [LQR과 MPC 실습 4](/lessons/lqr-mpc#feedback-and-disturbances)에서는 평균과 분산이 같은 두 값으로 바꿔 모든 경로를 셉니다. 강의의 끝 가중치는 $Q$이고, 실습에서는 앞선 예제와 비교하도록 $p=2$를 씁니다.
- 23쪽과 26쪽은 $p_h$ 또는 $p_{h+1}$을 벡터로 표시했습니다. $V_h(x)=x^{\mathsf T}P_hx+p_h$에서 가치 함수와 이차항은 모두 실수이며 28쪽의 점화식도 상수항을 실수로 계산합니다. 21쪽에서 남은 비용을 계산하려면 정책에 $H-1$번째 입력까지 포함해야 합니다. 23쪽의 범위를 따릅니다.

### pages.github.berkeley.edu, people.eecs.berkeley.edu

- Shankar Sastry, Forrest Laine, Claire Tomlin, _Optimal control and the linear quadratic regulator_, 2021년 2월 3일. UC Berkeley EE290-005, 2021년 봄 [강의 사이트 PDF](https://pages.github.berkeley.edu/ee290-005/sp21-site/assets/lec/LQR_Tomlin.pdf)와 [Sastry 교수의 자료실 PDF](https://people.eecs.berkeley.edu/~sastry/pubs/Pdfs%20of%202021/SastryOptimal2021.pdf)를 curl로 받았습니다. 파일의 바이트는 다르지만 15쪽 모두 pdftotext로 추출한 내용과 144 dpi로 렌더링한 그림이 일치합니다.
- [구간별 적분 실습](/lessons/lqr-mpc#berkeley-discretization)은 10쪽 식 (30), (31)에서 끝 비용을 0으로 두고, 11쪽의 Euler 적분 설명을 한 구절 인용합니다. 1초 동안 같은 각속도를 유지하면서 구간 수만 바꿔 직사각형 합과 적분값을 비교합니다.
- [11\~12쪽 식 (44)\~(52)](https://people.eecs.berkeley.edu/~sastry/pubs/Pdfs%20of%202021/SastryOptimal2021.pdf#page=11)는 시간 간격 $h$로 연속 모델을 이산화합니다. 식 (48)\~(49)의 $u=Kx$는 음의 부호를 이득 안에 넣습니다. 수업에서는 $u=-Kx$로 씁니다.
- [13\~14쪽 식 (53)\~(62)](https://pages.github.berkeley.edu/ee290-005/sp21-site/assets/lec/LQR_Tomlin.pdf#page=13)는 동역학을 등식 제약으로 두고 이차 비용을 최소화합니다. 식 (61) 바로 아래의 설명에는 $Gz=g$라고 쓰였지만 식 (57), (59), (61), (62)에서 $Gz+g=0$이므로 $Gz=-g$입니다. [두 입력을 나누는 예제](/lessons/lqr-mpc#equal-input-split)에서는 $g=2$를 오른쪽으로 옮겨 $a+b=-2$를 얻습니다.
- [5쪽 1.2절](https://people.eecs.berkeley.edu/~sastry/pubs/Pdfs%20of%202021/SastryOptimal2021.pdf#page=5)의 보조 변수 $p$에 대한 전개식에서 상태에 대한 비용의 미분 앞에 음의 부호가 필요합니다. $\dot p=-\partial H/\partial x$에서 $H$에 포함된 비용도 함께 미분합니다. 10쪽 식 (35)에서 상태 비용에 해당하는 항은 $-Qx$입니다.

### groups.seas.harvard.edu

- Harvard CS 281에 올라온 Eric A. Wan과 Rudolph van der Merwe의 [The Unscented Kalman Filter for Nonlinear Estimation](https://groups.seas.harvard.edu/courses/cs281/papers/unscented.pdf)입니다. 2000년 IEEE Adaptive Systems for Signal Processing, Communications, and Control Symposium 논문집 153\~158쪽에 실렸습니다. DOI는 [10.1109/ASSPCC.2000.882463](https://doi.org/10.1109/ASSPCC.2000.882463)입니다. PDF에는 수업 학기가 적혀 있지 않습니다. 2026년 12월 17일에 curl로 받아 pdftotext로 6쪽을 끝까지 읽었습니다. 추출할 때 빠진 수식과 그림은 pdftoppm으로 각 쪽을 열어 확인했습니다. 아래 쪽수는 PDF 기준입니다.
- [2쪽 식 (8)\~(14)](https://groups.seas.harvard.edu/courses/cs281/papers/unscented.pdf#page=2)는 예측한 상태를 관측값과 예상 관측값의 차이로 보정하는 과정과 EKF의 1차 근사를 설명합니다. [3쪽 그림 1과 식 (15)\~(18)](https://groups.seas.harvard.edu/courses/cs281/papers/unscented.pdf#page=3)은 $L$차원에서 정한 $2L+1$개의 점(sigma points)을 비선형 함수에 넣고, 그 결과에 가중치를 적용해 평균과 공분산을 근사합니다. 그림 1은 2차원이므로 점이 5개입니다.

  ![서로 독립인 x와 y는 각각 평균 0, 분산 0.5인 정규 분포를 따릅니다. 다섯 점을 (x, y + x²)로 옮깁니다. 가로축 양 끝 두 점이 1만큼 올라갑니다. 출력의 세로 좌표 평균과 분산은 실제로 0.5와 1입니다. EKF는 0과 0.5, UKF는 0.5와 1.25로 예측합니다.](../../packages/widgets/src/diagrams/ukf-1.svg "figure:ukf-1")

- 식 (15)에서 $\lambda=\alpha^2(L+\kappa)-L$입니다. 논문은 $\alpha$에 작은 양수의 예로 $10^{-3}$을 들고, 보통 $\kappa=0$을 쓰며 정규 분포에는 $\beta=2$가 적합하다고 설명합니다. 가운데 점의 가중치는 평균을 구할 때와 공분산을 구할 때 다를 수 있습니다.
- [4쪽 알고리즘 3.1](https://groups.seas.harvard.edu/courses/cs281/papers/unscented.pdf#page=4)은 상태와 두 잡음을 한 벡터에 담습니다. 아래 설명에서 두 잡음의 공분산을 모두 $P_v$로 적었습니다. 1쪽 식 (1), (2)와 4쪽의 초기 공분산 행렬을 보면 측정 잡음의 공분산은 $P_n$입니다. 잡음을 이미 점에 포함했다면 그 분산을 다시 더하지 않습니다.

### people.eecs.berkeley.edu

- UC Berkeley [CS 287 Advanced Robotics](https://people.eecs.berkeley.edu/~pabbeel/cs287-fa19/)에서 Wolfram Burgard가 2019년 10월 17일에 강의한 [Introduction to Mobile Robotics, Bayes Filter, Particle Filter and Monte Carlo Localization](https://people.eecs.berkeley.edu/~pabbeel/cs287-fa19/slides/Lec14-particle-filters.pdf)입니다. curl로 PDF를 받아 pdftotext로 62쪽을 끝까지 읽고 pdftoppm으로 그림과 수식을 확인했습니다. 쪽수는 PDF 기준입니다.
- 3쪽과 7\~8쪽은 베이즈 필터의 사후분포를 가중치가 있는 표본들로 근사하는 과정을 설명합니다. 4쪽과 18\~22쪽의 복도에서 문을 한 번 감지하면 세 곳이 후보로 남습니다. 로봇이 오른쪽으로 첫째 문과 둘째 문 사이 거리만큼 이동해 다시 문을 감지하면 둘째 문 앞에 있을 가능성이 커집니다.
- 24쪽(슬라이드 25번)에서는 이전 가중치에 비례해 표본을 먼저 뽑고 운동 모델에 따라 옮깁니다. 이때 새 가중치는 관측 우도만으로 계산합니다. 33쪽처럼 관측을 반영한 뒤 다시 뽑는 순서라면 이 표본을 다음 단계 첫머리에서 또 뽑지 않습니다.
- 28쪽의 systematic resampling은 첫 점 하나를 $(0,1/N]$에서 균일하게 뽑고 $1/N$ 간격으로 총 $N$개 점을 놓습니다. 각 점에서 누적 가중치가 그 점의 값 이상이 되는 첫 표본을 고릅니다. 9행은 합집합 기호를 쓰지만 같은 표본이 여러 번 뽑히면 그 수만큼 보관합니다. 새 가중치는 각각 $1/N$입니다.
- 35\~51쪽은 지도의 여러 곳에 흩어진 표본이 한곳에 모이는 과정을, 53\~58쪽은 천장 조명으로 위치를 추정하는 예를 보여 줍니다. 34쪽은 다시 뽑으면 표본이 유력한 영역에 남는다고 설명합니다. 표본 수가 유한하면 다시 뽑는 과정에서 실제 위치 주변의 표본이 모두 사라질 수도 있습니다. 59\~60쪽은 로봇을 갑자기 다른 곳으로 옮겼을 때 임의의 위치와 방향을 가진 표본을 섞어 다시 위치를 찾는 방법을 소개합니다.
- [파티클 필터 수업](/lessons/particle-filter)의 `DoorCorridor`는 4쪽과 18\~22쪽의 복도를 후보 11개로 다시 계산합니다(2026년 12월 22일). 슬라이드에는 문의 간격과 센서의 확률이 숫자로 적혀 있지 않습니다. 문의 위치 2, 4, 8 m와 우도 0.9, 0.1은 수업에서 정했습니다.

- UC Berkeley CS 287의 Pieter Abbeel이 작성한 _EKF, UKF_입니다. [2012년 가을판](https://people.eecs.berkeley.edu/~pabbeel/cs287-fa12/slides/EKF_UKF.pdf)은 한 쪽에 슬라이드 두 장씩 17쪽이고 [2013년 가을판](https://people.eecs.berkeley.edu/~pabbeel/cs287-fa13/slides/EKF_UKF.pdf)은 한 장씩 35쪽입니다. 2026년 12월 17일에 두 PDF를 curl로 받고 pdftotext로 끝까지 읽었습니다. pdftoppm으로 모든 쪽의 수식과 그림을 대조했습니다. 아래 쪽수는 2013년판 PDF 기준입니다.
  - 2\~3쪽은 칼만 필터(Kalman filter)의 예측과 보정을 설명합니다. 7\~11쪽은 비선형 함수에서 입력의 분산이 커질 때 평균 근처의 접선으로 출력을 예측하면 생기는 오차를 보여 줍니다. 23쪽은 EKF의 식입니다. 3쪽과 23쪽은 초기 시점이 0이고 $t$에서 $t+1$로 예측하므로 첫 반복은 $t=0$에서 시작합니다. 슬라이드에는 1부터라고 적혀 있습니다.
  - [칼만 필터 수업](/lessons/kalman-filter)의 `RangeDistribution`은 7\~10쪽의 비교를 수업의 거리 함수로 다시 계산합니다(2026년 12월 22일). 슬라이드에는 함수의 식과 분산 값이 없어 수업에서 정했습니다.
  - 25\~28쪽은 같은 함수에 여러 점(sigma points)을 넣는 UKF와 EKF를 비교합니다. [30쪽](https://people.eecs.berkeley.edu/~pabbeel/cs287-fa13/slides/EKF_UKF.pdf#page=30)과 [2012년판 16쪽 위](https://people.eecs.berkeley.edu/~pabbeel/cs287-fa12/slides/EKF_UKF.pdf#page=16)는 원래의 unscented transform에서 정규 분포에 $n+\kappa=3$을 제안합니다. 1차원에서 평균이 $\mu$, 분산이 $P$이면 가운데 점 $\mu$의 가중치는 $2/3$, 양쪽 점 $\mu\pm\sqrt{3P}$의 가중치는 각각 $1/6$입니다. 32쪽의 퀴즈는 접선이 수평일 때 입력의 불확실성이 출력에 미치는 영향을 EKF가 놓치는 예입니다.
  - [34쪽](https://people.eecs.berkeley.edu/~pabbeel/cs287-fa13/slides/EKF_UKF.pdf#page=34)과 [2012년판 17쪽 위](https://people.eecs.berkeley.edu/~pabbeel/cs287-fa12/slides/EKF_UKF.pdf#page=17)는 _Probabilistic Robotics_ 표 3.4를 인용합니다. 2행의 운동 모델에 넣을 값은 아직 구하지 않은 평균 $\mu_t$ 대신 입력 $u_t$입니다. 4행에서 이동 오차의 공분산을 더하고 5행에서 그 결과로 점을 새로 정한 뒤 6행에서 관측 모델에 넣습니다. 이 표는 이동 오차와 관측 오차의 공분산을 각각 $R_t,Q_t$로 씁니다. 2\~3쪽과 23쪽은 각각 $Q_t,R_t$로 씁니다.

    ![3 m에서 1 m 전진합니다. 이동 오차 분산 Q를 더한 예측 분산 1 m²로 3, 4, 5 m에 세 점을 새로 잡습니다. 세 점에서 구한 거리의 분산에 측정 오차 분산 R을 더하고, 센서값 3 m로 위치를 약 2.806 m로 보정합니다.](../../packages/widgets/src/diagrams/ukf-3-4.svg "figure:ukf-3-4")

  - 17쪽에서 $n$차원 입력을 $p$차원 출력으로 보내는 행렬 $A$의 크기는 $p\times n$입니다. 19쪽 마지막의 잡음을 생략한 관측식은 4쪽처럼 $z_t=h_t(x_t)$입니다. 29쪽의 출력 평균 식에서 4차 미분 항의 계수는 바로 위 전개처럼 $1/4!$입니다. 같은 쪽의 분산 식에서 1차원 입력의 2차 미분 항을 제곱할 때는 계수가 $(1/2)^2$이고 입력 분산 $P_{xx}$를 씁니다. 예를 들어 평균 0인 1차원 정규 분포에서 $Y=X^2$이면 $\operatorname{Var}(Y)=E[X^4]-E[X^2]^2=2P_{xx}^2$입니다.

- UC Berkeley CS 287의 2009년 가을 [SLAM 튜토리얼 1부, The Essential Algorithms](https://people.eecs.berkeley.edu/~pabbeel/cs287-fa09/readings/Durrant-Whyte_Bailey_SLAM-tutorial-I.pdf)는 MIT 2.166에 실린 Durrant-Whyte와 Bailey의 [같은 논문](https://doi.org/10.1109/MRA.2006.1638022)을 다른 판형으로 편집한 자료입니다. 2026년 12월 17일에 curl로 받고 pdftotext로 9쪽을 끝까지 읽었습니다. pdftoppm으로 두 판의 그림과 수식을 대조했습니다. [5쪽 식 (10), (11)](https://people.eecs.berkeley.edu/~pabbeel/cs287-fa09/readings/Durrant-Whyte_Bailey_SLAM-tutorial-I.pdf#page=5)은 로봇과 지도의 추정값, 공분산을 함께 보정합니다.
  - [6쪽 식 (12)와 그림 4, 5](https://people.eecs.berkeley.edu/~pabbeel/cs287-fa09/readings/Durrant-Whyte_Bailey_SLAM-tutorial-I.pdf#page=6)는 FastSLAM의 파티클 하나가 로봇의 이동 경로 하나와 그 경로에서 추정한 지도를 갖는다고 설명합니다. 각 랜드마크의 사전분포와 관측 오차가 랜드마크별로 독립이고 어느 랜드마크를 관측했는지 안다고 가정합니다. 경로 전체를 고정하면 랜드마크별로 따로 추정할 수 있습니다. 파티클 안에서는 이번에 본 랜드마크만 EKF로 갱신합니다.

    ![파티클 하나의 출발, 전진, 복귀 위치를 정해 둡니다. A를 추정할 때는 출발과 복귀 때의 관측을, B를 추정할 때는 전진 후의 관측만 씁니다. A를 다시 봐도 이 파티클의 B는 그대로입니다.](../../packages/widgets/src/diagrams/slam-4.svg "figure:slam-4")

    ![B가 오른쪽 3 m에 보입니다. 그때 로봇 위치가 5 m이면 B는 8 m, 5.5 m이면 B는 8.5 m입니다. 복귀 후 A까지 잰 3 m는 두 번째 경로의 예측에 더 가깝습니다.](../../packages/widgets/src/diagrams/slam-5.svg "figure:slam-5")

  - [7쪽 식 (16)\~(19)](https://people.eecs.berkeley.edu/~pabbeel/cs287-fa09/readings/Durrant-Whyte_Bailey_SLAM-tutorial-I.pdf#page=7)에서 FastSLAM 1.0은 운동 모델을 따라 다음 위치와 방향을 뽑고, 2.0은 뽑을 때 새 관측도 반영합니다. 식 (19)는 MIT 사본 105쪽 식 (18) 아래의 번호 없는 식과 같습니다. 두 판 모두 PDF 6쪽에서 SIS를 sequential important sampling으로 풀었지만 정확한 이름은 sequential importance sampling입니다.

- UC Berkeley, W. Kahan, [Miscalculating Area and Angles of a Needle-like Triangle](https://people.eecs.berkeley.edu/~wkahan/Triangle.pdf), 2014년 9월 4일판. 작성 중(WORK IN PROGRESS)이라고 적힌 글이고 이용 조건 표시는 없습니다. 2026년 12월 23일에 curl로 받아 23쪽을 끝까지 읽었습니다. 표 2와 표 5의 참값, 본문의 식을 다시 계산했고 모두 맞습니다. 16쪽에 세 변이 a, a+c, b로 적힌 삼각형은 a, a+c, c로 읽습니다. [삼각측량 수업](/lessons/triangulation)의 실습 4가 7절(6쪽)의 식 $c=\sqrt{(a-b)^2+4ab\sin^2(C/2)}$를 씁니다. 실습의 숫자는 이 글에 없습니다. 단정밀도로 직접 계산하고 Octave의 `single`과 비트까지 맞췄습니다.

- UC Berkeley, W. Kahan, [How Futile are Mindless Assessments of Roundoff in Floating-Point Computation?](https://people.eecs.berkeley.edu/~wkahan/Mindless.pdf#page=42), 2006년 1월 11일판. 2026년 12월 23일에 curl로 받아 11절(PDF 42\~45쪽)을 읽었습니다. 이용 조건 표시는 없습니다. [대원 수업](/lessons/great-circle)이 두 점 사이의 각을 구하는 세 식의 비교로 안내합니다. 틀린 곳은 찾지 못했습니다.

### web.mit.edu

MIT 강의가 직접 운영하는 웹 페이지입니다.

- MIT 2.166의 읽기 자료 [Simultaneous Localization and Mapping, Part I](https://web.mit.edu/2.166/www/handouts/SLAM_tutorial1.pdf)는 Hugh Durrant-Whyte와 Tim Bailey가 _IEEE Robotics & Automation Magazine_ 13권 2호(2006년 6월)에 발표한 논문입니다. [DOI 10.1109/MRA.2006.1638022](https://doi.org/10.1109/MRA.2006.1638022)의 서지 정보는 99\~110쪽입니다. MIT의 PDF는 인쇄 99\~108쪽 10장입니다. 2026년 12월 17일에 curl로 받고 pdftotext로 끝까지 읽었습니다. pdftoppm으로 그림과 수식을 UC Berkeley 사본과 대조했습니다.
  - [100쪽 그림 1](https://web.mit.edu/2.166/www/handouts/SLAM_tutorial1.pdf#page=2)은 로봇이 랜드마크(landmark)의 상대 위치를 관측하는 과정을 보여 줍니다. [101쪽 식 (1)\~(5)](https://web.mit.edu/2.166/www/handouts/SLAM_tutorial1.pdf#page=3)는 로봇 상태와 지도의 결합분포를 예측하고 보정합니다. 지도가 고정돼 있으면 식 (4)에서 이전 로봇 상태에 대해서만 적분합니다. 식 (5)의 분모에서는 초기 상태 $x_0$를 조건에서 생략했습니다.

    ![출발할 때 2 m에서 오른쪽 4 m에 있는 A를, 전진한 뒤 5 m에서 오른쪽 3 m에 있는 B를 봅니다. 돌아와서 A까지 예상한 거리는 4 m인데 센서가 읽은 값은 3 m입니다.](../../packages/widgets/src/diagrams/slam-1.svg "figure:slam-1")

  - [102쪽 그림 2](https://web.mit.edu/2.166/www/handouts/SLAM_tutorial1.pdf#page=4)는 여러 랜드마크의 위치 오차가 서로 연관되는 이유를 설명합니다. 같은 위치에서 관측한 랜드마크에는 로봇의 위치 오차가 함께 들어갑니다. 한 랜드마크를 다시 보면 지금 보이지 않는 다른 랜드마크의 추정값도 바뀔 수 있습니다. 102쪽의 수렴 설명은 선형 가우스 모델에서 증명한 결과로 범위를 한정합니다.

    ![첫 이동 오차가 복귀한 로봇과 랜드마크 B의 위치에 함께 남습니다. A를 다시 보니 예상보다 1 m 가깝습니다. 로봇은 오른쪽으로 0.5 m, A는 왼쪽으로 0.25 m, B는 오른쪽으로 0.25 m 보정됩니다.](../../packages/widgets/src/diagrams/slam-2.svg "figure:slam-2")

  - [103쪽 식 (6)\~(11)](https://web.mit.edu/2.166/www/handouts/SLAM_tutorial1.pdf#page=5)은 EKF-SLAM의 이동 오차 공분산을 $Q_k$, 관측 오차 공분산을 $R_k$, Kalman gain을 $W_k$로 씁니다. 식 (9)는 로봇 부분만 나타냅니다. 랜드마크가 고정돼 있어도 로봇과 랜드마크 사이의 공분산은 $P_{xm}^-=(\nabla f)P_{xm}$으로 예측합니다. 식 (10) 우변 첫 항의 로봇과 지도 추정값은 UC Berkeley 사본 5쪽처럼 위아래로 쌓아 열벡터로 써야 합니다.

- MIT 16.412J Cognitive Robotics의 [Introduction to SLAM](https://web.mit.edu/16.412j/www/html/lectures/L3_Introduction%20to%20SLAM.pdf)은 Paul Robertson의 2005년 2월 9일 강의입니다. 2026년 12월 17일에 curl로 PDF를 받아 pdftotext로 38쪽까지 읽고 pdftoppm으로 그림과 수식을 확인했습니다.
  - 3쪽은 지도를 알 때의 위치 추정, 로봇 위치를 알 때의 지도 작성, 둘을 함께 하는 SLAM을 구분합니다. 11쪽과 [19쪽](https://web.mit.edu/16.412j/www/html/lectures/L3_Introduction%20to%20SLAM.pdf#page=19)은 로봇과 랜드마크의 위치를 한 상태 벡터에 담고 위치 오차 사이의 관계를 공분산 행렬에 기록합니다.
  - 12\~16쪽에서 로봇은 랜드마크 A를 관측하고 앞으로 이동해 C와 B를 차례로 관측한 뒤 돌아옵니다. [17쪽](https://web.mit.edu/16.412j/www/html/lectures/L3_Introduction%20to%20SLAM.pdf#page=17)에서 A만 다시 보는데도 로봇과 B, C의 위치 불확실성을 나타내는 타원이 함께 작아집니다. 18쪽에서 B를 다시 보면 C의 타원이 더 작아집니다. 수업에서는 이 과정을 직선 위의 랜드마크 A와 B로 단순화하고 이동 거리와 관측값을 새로 정했습니다.
  - 6쪽의 마지막 성분은 방향의 변화량이므로 직진하면 0이고 각속도가 일정하면 $\omega_t\Delta t$입니다. 20쪽은 이동할 때 위치 불확실성이 항상 증가한다고 설명합니다. 수업의 직선 이동 모델에서 이동 오차의 분산이 0이면 위치 분산은 그대로입니다.
  - 23쪽의 $G$는 다음 시점을 예측하는 이득입니다. 현재 위치를 보정할 때는 24쪽 코드의 $K$를 씁니다. 25쪽은 $\sigma_p,\sigma_v$를 분산으로 정의합니다. 26\~27쪽의 잡음 항에는 각 분산을 갖는 평균 0의 확률변수가 들어갑니다. 29쪽의 초기 행렬은 $P_{13}=\sigma_p$, $P_{31}=0$으로 대칭이 깨져 공분산 행렬로 쓸 수 없습니다.

- MIT 16.412J Cognitive Robotics의 [Particle Filters and Their Applications](https://web.mit.edu/16.412j/www/html/Advanced%20lectures/Slides/Hsaio_plinval_miller_ParticleFiltersPrint.pdf)는 Kaijen Hsiao, Henry de Plinval-Salgues, Jason Miller가 2005년 4월 11일에 발표한 자료입니다. PDF 99쪽의 슬라이드와 발표자 노트를 모두 읽었습니다.
- 파티클 필터 보충 수업에서 로봇의 위치를 추정할 때 씁니다. 5\~6쪽 발표자 노트와 12쪽 그림에서는 복도가 대칭이라 두 위치 후보가 남습니다. 로봇이 방에 들어가 주위를 관측하면 두 후보를 구별할 수 있습니다. 11쪽은 각 후보의 위치와 방향 $(x,y,\theta)$에서 지도로 예측한 거리와 레이저 센서가 잰 거리를 비교합니다.
- 17쪽 그림에서 파티클 10개 중 비가 온다고 보는 파티클은 처음에 8개이고 한 시간 뒤를 예측하면 6개입니다. 우산 없이 온 사람을 보고 가중치를 갱신한 뒤 다시 뽑으면 그림에는 2개가 남습니다. $2/10$은 한 번 뽑은 결과로 얻은 추정값입니다.
- 20\~24쪽은 이동 모델에서 다음 상태를 뽑고 관측 우도(likelihood)로 가중치를 갱신한 뒤 복원 추출하는 부트스트랩 파티클 필터(bootstrap particle filter)의 예입니다. 23쪽에서 사후분포와 예측분포의 비를 우도와 같다고 썼지만 21쪽의 정규화 상수 $\eta$를 넣으면 $p(x)/q(x)=\eta\,p(z_t\mid x_t)$입니다. 직전 가중치가 모두 같으면 각 우도를 우도의 합으로 나눕니다. 직전 단계에서 다시 뽑지 않았다면 기존 가중치에 우도를 곱한 뒤 정규화합니다.
- 18쪽은 소수의 파티클에 가중치가 쏠리는 현상을 설명합니다. 52쪽과 72쪽 발표자 노트에는 다시 뽑을 때 파티클 수가 줄어 0이 될 수 있다고 적혀 있습니다. 16쪽처럼 매번 $N$개를 복원 추출하면 총수는 $N$개로 유지됩니다. 같은 파티클을 여러 번 뽑을 수 있어서 서로 다른 위치 후보 수는 줄어들 수 있습니다.

학습자가 2026년 12월 5일에 8.286의 홈페이지와 2018년 강의 노트 디렉터리를 보충 자료로 추가했습니다.

- 강의: 8.286 The Early Universe입니다. 강사는 Alan H. Guth입니다. 초기 우주를 다루는 물리학 학부 강의입니다.
- 학기: [홈페이지](https://web.mit.edu/8.286/www/index.html)에는 2022년 학기 안내가 있습니다. 강의 노트 디렉터리는 2002년부터 2022년까지 11개(lecn02, 04, 05, 07, 09, 11, 13, 16, 18, 20, 22)입니다. 2026년 12월 5일에 모두 열어 보니 [lecn18](https://web.mit.edu/8.286/www/lecn18/)만 공개되어 있었습니다. 나머지 10개는 MIT 로그인(okta.mit.edu)으로 넘어갔습니다(HTTP 302). MIT 구성원 계정이 필요하므로 로그인은 시도하지 않았습니다. MIT OpenCourseWare에는 [2013년 가을 판](https://ocw.mit.edu/courses/8-286-the-early-universe-fall-2013/) 하나가 있습니다. 강의 영상, 슬라이드, 읽을거리, 문제, 시험은 있지만 강의 노트는 없습니다. 그래서 학습자가 고른 2018년 가을 노트를 씁니다. 노트 10편이 모두 올라와 있습니다.
- 자료: 2018년 가을 강의 노트 10편(2018년 9월 6일\~12월 6일, PDF)입니다. 제목은 1 The Doppler Effect and Special Relativity, 2 The Kinematics of a Homogeneously Expanding Universe, 3 The Dynamics of Newtonian Cosmology, 4 More Dynamics of Newtonian Cosmology, 5 Introduction to Non-Euclidean Spaces, 6 Black-Body Radiation and the Early History of the Universe, 7 The Cosmological Constant, 8 Problems of the Conventional (Non-Inflationary) Cosmological Model, 9 The Magnetic Monopole Problem, 10 The New Inflationary Universe입니다.
- 쓸 곳: 쪽수는 Modern Robotics 2017년판입니다.
  - 노트 2와 3: 같은 팽창을 노트 2는 기구학으로, 노트 3은 중력(gravity)이 정하는 동역학으로 다룹니다. 노트 2는 움직임을 배율(scale factor) $a(t)$ 하나로 기술합니다(14쪽). 노트 3은 첫 문장에서 큰 규모의 우주의 동역학은 중력이 정하는 것으로 보인다고 씁니다. 교재가 기구학(4\~6장)을 먼저 다루고 동역학(8장)을 뒤에서 다루는 구분과 같습니다. 수업 1의 더 읽을거리에 넣었습니다.
  - 노트 5의 18쪽: 좌표계 때문에 북극($\theta = 0$)이나 원점이 특별해 보일 뿐이고 공간 자체에는 특별한 점이 없다고 설명합니다. 교재 2.3.2절(27쪽)도 같은 설명을 합니다. 위도와 경도로 구를 나타내면 극점에 특이점(singularity)이 생깁니다. 이 특이점은 구 자체와 관계가 없고 표현 방법 때문에 생깁니다. 노트 5가 3차원 구를 4차원 유클리드 공간(Euclidean space)에 넣어 정의하는 방법은 교재 28쪽의 암시적 표현과 같은 생각입니다. 2장(Configuration Space)을 다룰 때 씁니다.
  - 노트 10의 식 (10.7), (10.8)(8쪽): 밀도가 일정하면 $\dot{a} = \chi a$가 되고 해는 $a(t) = \text{const} \times e^{\chi t}$입니다. 교재 식 (3.39)(80쪽)의 스칼라 미분방정식과 같은 꼴입니다. 수업 2의 첫 절과 이어집니다. 다만 이 식을 이해하려면 앞의 노트 9편이 필요하므로 수업에는 넣지 않았습니다.
  - 노트 1의 Doppler 효과와 노트 2의 comoving 좌표(14쪽)는 교재와 이어지는 곳이 약합니다. comoving 좌표에서는 팽창을 따라 움직이는 물체가 정지해 있습니다. 교재 3.1절(62쪽)의 "all frames are stationary"는 매 순간 물체와 겹치는 정지 좌표계를 쓴다는 뜻으로, 서로 다른 개념입니다. 수업에는 옮기지 않습니다.
- 틀린 곳:
  - 노트 2의 6쪽은 Hubble의 그래프 맨 위인 1000 km/s가 $z \approx 0.03$에 해당한다고 적었습니다. $z \approx v/c = 1000/299792 \approx 0.0033$입니다.
  - 노트 5의 식 (5.16)(13쪽)은 둘째 줄 끝의 $d\theta$가 빠졌습니다. 바로 위 식 (5.15)의 둘째 줄은 $d\psi$로 끝납니다.
  - 노트 5의 식 (5.17)(14쪽)은 괄호 안 첫 항을 $\sin\theta\cos\theta\cos^2\psi$로 적었습니다. 식 (5.15)와 (5.16)의 성분으로 내적(dot product)을 계산하면 $\sin\theta\cos\theta\cos^2\phi$입니다. 그래야 둘째 항 $\sin\theta\cos\theta\sin^2\phi$와 더해 셋째 항 $-\sin\theta\cos\theta$를 지우고 결과가 0이 됩니다.
  - 그 밖의 오류 후보(노트 5의 13쪽 문장과 식 (5.78) 등)는 그 부분을 수업에 쓸 때 다시 확인합니다.
- 가져오는 방법: 2026년 12월 5일 클라우드 세션에서 curl로 받았습니다. 홈페이지와 지난 학기 페이지에는 강사와 조교의 연락처가 있으므로 저장소에 옮기지 않습니다.

### visionbook.mit.edu

MIT에서 쓴 컴퓨터 비전 교재의 웹판입니다.
수업 3을 만들며 2026년 12월 5일에 추가했습니다.
`AGENTS.md`의 `.edu` 도메인 규칙에 해당합니다.

- 자료: Antonio Torralba, Phillip Isola, William T. Freeman의 [Foundations of Computer Vision](https://visionbook.mit.edu/)(MIT Press, 2024)입니다. 55장이 모두 웹에 있고, 절, 식, 그림에 번호가 있습니다. [저작권 페이지](https://visionbook.mit.edu/copyright.html)는 Creative Commons BY-NC-ND 4.0 라이선스와 ISBN 978-0-262-04897-2를 적습니다.
- 고른 이유: 수업 3의 주제를 다루는 `.edu` 자료 네 가지를 비교했습니다. 이 교재, 아래의 CMU 16-385(2020년 봄)와 Stanford CS231A(2025년 봄), 위 ocw.mit.edu의 6.801(2020년 가을)입니다. 이 교재가 가장 최근이고, 모든 장이 공개되어 있고, 라이선스가 있습니다. 핀홀 카메라(5.3절), 동차좌표(38장), 내부 파라미터, 외부 파라미터, 캘리브레이션(39장), 에피폴라 기하(40.3절), bundle adjustment(44장)를 한 교재에서 다룹니다.
- 다루지 않는 것: Perspective-n-Point와 eight-point algorithm은 이름으로 나오지 않고, 점의 정규화도 없습니다. 렌즈 왜곡은 39.3.4절에서 말로만 설명합니다. 이런 내용은 아래 CMU 16-385 슬라이드와 영문 위키백과로 보충합니다.
- 좌표계: 카메라 좌표계는 $X$가 왼쪽, $Y$가 위쪽, $Z$가 앞쪽입니다(그림 39.5). 39.3.1절은 이미지 배열처럼 원점을 왼쪽 위에 두면 $a$, $b$가 음수가 되고, Python과 OpenCV가 이렇게 둔다고 씁니다. 이 좌표계를 $Z$축으로 180° 돌리면 수업 3의 카메라 좌표계가 되고 $a$, $b$가 양수가 됩니다. 39.4절은 $P_C = R(P_W - T)$로 쓰고 $T$를 카메라의 위치라고 씁니다. Modern Robotics 기호로는 $R = R_{cs}$, $T = p_{sc}$, $p_{cs} = -RT$입니다. 40.3.4절의 $P_2 = RP_1 + T$, $E = T_\times R$, $p_2^{\mathsf T}Ep_1 = 0$(식 (40.3)\~(40.6))은 수업 3과 같은 방향입니다.
- 수업 3에 쓴 곳: 39.3.1절과 그림 39.5(축의 방향과 픽셀 좌표의 원점), 40.3.1절의 식 (40.1)(시차(disparity)와 깊이), 40.3.3절(에피폴의 정의), 40.3.4절의 식 (40.3)\~(40.6)(본질행렬)입니다. 더 읽을거리에 5.3절, 38장, 39장, 40.3절을 넣었습니다. `StereoTriangles`는 40.3.1절의 닮은 삼각형을 수업의 카메라 값으로 다시 계산합니다(2026년 12월 22일). 책의 그림에는 숫자가 없습니다.

  ![초점거리가 2인 카메라에서 점 P(6, 3, 6)을 이미지 평면에 투영합니다. 초록색 x축은 왼쪽, y축은 위를 향합니다. 7열 5행의 격자에서 0부터 세면 p의 열과 행은 왼쪽 아래가 원점일 때 (1, 3), 왼쪽 위가 원점일 때 (1, 1)입니다.](../../packages/widgets/src/diagrams/mit-39-5.svg "figure:mit-39.5")

- 틀린 곳: 2026년 12월 5일에 식과 숫자를 numpy로 다시 계산해 확인했습니다.
  - 40.3.4.1절의 $F = K^{-\mathsf T}EK^{\mathsf T}$는 틀렸습니다. 픽셀 좌표가 $c = Kp$이므로 $F = K^{-\mathsf T}EK^{-1}$이 맞고, 두 카메라의 $K$가 다르면 $K_2^{-\mathsf T}EK_1^{-1}$입니다. 임의의 카메라로 계산하면 바른 식의 상대 잔차는 $4 \times 10^{-20}$, 교재의 식은 $4.4 \times 10^{-3}$이었습니다. 수업 3은 $F$를 아래 CMU 16-385 12강 슬라이드로 확인했습니다.
  - 40.3.4.3절은 잡음이 있는 $E$에서 에피폴을 $E$와 $E^{\mathsf T}$의 가장 작은 고유값(eigenvalue)의 고유벡터(eigenvector)로 구한다고 씁니다. 잡음이 있으면 $\lVert Ee \rVert$를 가장 작게 하는 답은 SVD의 특이벡터입니다.
  - 40.3.1절의 그림은 두 카메라의 $x$축을 왼쪽으로 그렸습니다. 이 방향이면 식 (40.1)의 분모는 $x_R - x_L$이어야 합니다. 책의 분모 $x_L - x_R$은 $x$축이 오른쪽일 때 맞고, 수업 3은 오른쪽을 씁니다.
  - 40.3.2.1절은 $\lambda_{\min} > \lambda_c$로 corner를 고르는 기준을 Harris corner detector로 소개합니다. 이 기준은 Shi와 Tomasi의 기준입니다.
  - 40.4.1절은 시차가 카메라의 파라미터와 관계없다고 쓰지만, 식 (40.1)에 따라 시차는 $fT/Z$입니다. 이어서 깊이를 $z = 1/d$로 적었는데, $fT$가 빠졌습니다.
  - 39.6절은 $y_h = -798$에서 $\theta = \arctan(y_h/a) = 14.6°$로 적었습니다. $a \simeq 3103$으로 계산하면 $-14.4°$입니다. 같은 문단은 두 그림을 모두 "on the right"로 부릅니다.
  - 39.7.2절은 분해의 부호를 고칠 때 $K$의 열 $i$와 $R$의 열 $i$의 부호를 함께 바꾼다고 씁니다. $KR$이 그대로이려면 $K$의 열 $i$와 $R$의 행 $i$를 바꿔야 합니다.
  - 39.7.5절은 projection matrix를 구하는 데 대응점이 적어도 8개 필요하다고 쓰지만, 39.7.1절은 6개라고 씁니다. 같은 절이 구한 회전행렬은 행렬식이 $-1$입니다. $\arccos(-0.9368)$을 20.5°로 적었지만 이 값은 159.5°이고, 20.5°는 그 보각입니다.
  - 38.3.3절의 회전행렬 $\begin{bmatrix} \cos\theta & \sin\theta \\ -\sin\theta & \cos\theta \end{bmatrix}$는 $(1, 0)$을 $(\cos\theta, -\sin\theta)$로 보냅니다. $y$축이 위쪽이면 시계 방향의 회전이므로 그림 38.5의 설명(counterclockwise)과 맞지 않습니다.

    ![파란 점선 정사각형의 꼭짓점 A(1, 0)을 원점 둘레로 30° 돌립니다. y축이 위를 향할 때 반시계 방향이면 새 y좌표는 1/2이고 시계 방향이면 −1/2입니다. 두 경우 모두 새 x좌표는 √3/2입니다.](../../packages/widgets/src/diagrams/mit-38-5.svg "figure:mit-38.5")

  - 5.3.1절은 $m$이 픽셀의 열(column), $n$이 행(row)을 가리킨다고 씁니다. 바로 아래 식 $n = -ax + n_0$, $m = ay + m_0$과 그림 39.5에서는 $n$이 가로, $m$이 세로입니다.
  - 그 밖에 오타와 깨진 참조가 많습니다. 예를 들어 38.2절 제목의 "Heteregenous", 39장의 "intrisic"입니다.
- 수업 4에 쓴 곳: 2026년 12월 6일에 [50장 Object Recognition](https://visionbook.mit.edu/object_recognition_v3.html)과 [24장 Convolutional Neural Nets](https://visionbook.mit.edu/convolutional_neural_nets.html)을 참고 문헌까지 끝까지 읽었습니다. 50.4.1절(상자를 두 모서리나 중심, 폭, 높이로 나타내는 두 표기), 50.4.1.2절(NMS의 순서), 50.4.2절(IoU), 50.4.4절(로봇 팔이 물체를 잡으려면 경계 상자보다 자세한 자세와 모양이 필요하다는 문장), 24.8절(위치마다 답을 내는 convolutional network)입니다. 더 읽을거리에 50.4절과 24장을 넣었습니다.
- 다루지 않는 것(수업 4): 책 전체의 검색 색인(`search.json`)으로 확인하면 YOLO는 50.4.1.4절의 한 문장에만 나옵니다. mAP, COCO의 AP@[.50:.05:.95], 앵커 상자(anchor box), DETR은 나오지 않습니다. 이런 내용은 아래 CS 444 슬라이드로 보충합니다.
- 맞는 것으로 확인한 곳(수업 4): 50.4.1.2절의 NMS 순서, 50.4.3절에서 검출과 정답 상자를 짝짓는 순서, 그림 50.18(IoU 손실과 L2 손실의 비교, 수치로 다시 계산)입니다.

  ![두 상자의 너비는 1이고 높이는 같습니다. 예측 상자를 오른쪽으로 0.5, 1, 1.5만큼 옮기면 1 − IoU는 2/3, 1, 1입니다. 두 모서리 좌표의 오차 제곱합은 0.5, 2, 4.5로 커집니다.](../../packages/widgets/src/diagrams/mit-50-18.svg "figure:mit-50.18")

- 틀린 곳(50장, 24장): 2026년 12월 6일에 찾았습니다.
  - 50.4.3절의 재현율(recall) 식은 $\sum_i \mathbb{1}(\hat{\mathbf{y}}_i > \beta)\,\mathbf{y}_i / \sum_i \mathbf{y}_i$입니다. 여기서 $i$는 검출을 세므로 분모는 맞은 검출의 수이고, 가장 낮은 임계값에서 재현율이 언제나 1이 됩니다. 본문의 정의("the proportion of ground truth instances that are detected")와 그림 50.19(재현율이 0.5 근처에서 멈춤)에 맞추려면 분모는 놓친 것까지 센 정답 상자의 수여야 합니다.

    ![높은 점수부터 네 검출의 결과는 맞음, 틀림, 틀림, 맞음입니다. 정답 네 개 중 두 개를 찾아 최대 재현율은 0.5입니다. 각 재현율 이상에서 가장 높은 정밀도를 택해 계단 모양으로 보간한 넓이 AP는 0.375입니다.](../../packages/widgets/src/diagrams/mit-50-19.svg "figure:mit-50.19")

  - 그림 50.12의 설명은 selective search 알고리즘인데, 그림은 알고리즘 50.1(scanning window)을 다시 보여 줍니다. 그림 50.15의 설명은 cascade of classifiers인데, 그림은 알고리즘 50.2(selective search)입니다. cascade의 의사 코드는 페이지 어디에도 없습니다. 알고리즘 50.2는 후보를 $B'$개 만들고 "for i = 1, …, B"로 돕니다. 알고리즘 50.1은 $B'$까지 돕니다.

    ![12 × 8 격자를 두 칸씩 이동하는 4 × 6 창 10개와 6 × 6 창 8개로 검사합니다. 예시에서 병 점수가 0.50을 넘긴 두 창의 IoU는 24/36이므로 NMS 기준 0.5를 적용하면 점수가 더 높은 A만 남습니다.](../../packages/widgets/src/diagrams/mit-50-12.svg "figure:mit-50.12")
    ![먼저 병 둘레에 A와 B를, 공 둘레에 C를 제안합니다. 세 후보를 분류하고 병의 위치에 맞춰 A와 B를 보정합니다. 병 점수가 낮은 C를 빼고, 겹친 A와 B 중 점수가 높은 A를 남깁니다.](../../packages/widgets/src/diagrams/mit-50-15.svg "figure:mit-50.15")

  - 50.3.1.1절에서 식 (50.2) 다음의 "where $0>\hat{y}_c>1$"은 성립할 수 없는 조건입니다. $0 \le \hat{y}_c \le 1$이 맞습니다.
  - 50.4.2절의 L2 상자 손실은 상자의 모서리를 $\hat{y}_1, y_1, \hat{y}_2, y_2$로 써서, 같은 절에서 클래스 벡터로 쓰는 $\hat{\mathbf{y}}_i$와 기호가 겹칩니다.
  - 50장 참고 문헌 [18]은 INRIA의 프로젝트 이름인 "P. Robotique, P. Syntim"을 저자로 적었고, "Intelligence Articielle"(Artificielle)의 철자가 틀렸습니다. [20]은 2015년의 SegNet 예비 논문(Badrinarayanan, Handa, Cipolla)과 TPAMI 39권 2481\~2495쪽의 논문(Badrinarayanan, Kendall, Cipolla, 2017)을 섞었습니다. [16]은 CVPR 2001을 "IEEE/CVF"라고 적었는데, 그때는 쓰지 않던 이름입니다.
  - 24.8절은 둘째 컨볼루션을 $\mathbf{w}_2 \star \mathbf{x}$로 적었습니다. 그 입력은 ReLU의 출력이므로 $\mathbf{w}_2 \star h$가 맞습니다.
  - softmax의 부호: 24장(24.4절, 24.8절)과 9.7.3절은 softmax를 $e^{-\tau z}$, $e^{-z_j}$처럼 음의 지수로 씁니다. 9.7.3절은 $z$를 "the unnormalized log probabilities of each class"라고 부르므로 $e^{+z}$여야 합니다. PyTorch도 $e^{+z}$를 씁니다. 9.7.3절의 합은 첨자 $i$와 $k$를 섞었습니다.
  - 오타: 50.4절의 "we apply an classifier the image patch", "does the predicted label matches", "might not appropriate", 그림 50.18 설명의 "the the", 24장의 "pointwies"(24.9절), "priniciple"(24.6절)입니다. 24.7절의 "(MLPs, Chapter 12,"는 괄호가 닫히지 않았습니다. 24장 참고 문헌 [5]는 Lamott의 Bird by Bird를 1980년 책으로 적었습니다. 이 책은 1994년에 나왔습니다.
- 가져오는 방법: 2026년 12월 5일 클라우드 세션에서 curl로 받았습니다. 그림은 HTML이 가리키는 PNG를 따로 받아 확인했습니다. 2026년 12월 6일에도 같은 방법으로 받았습니다.
- [흐름 읽기 수업](/lessons/flow-descriptions)의 실습 4에 [48장 Optical Flow Estimation](https://visionbook.mit.edu/optical_flow.html)을 썼습니다. 2026년 12월 22일에 이 장을 curl로 받아 끝까지 읽었습니다. 48.2.2절은 aperture problem과 이발소 회전 간판을, 48.3.2절은 창 안의 모든 픽셀로 식을 세우는 방법을 설명합니다.
- 틀린 곳: 48.3.3절의 한 줄은 두 사진의 이름을 서로 바꾸어 적었습니다. 식 (48.1)과 비교해 확인했습니다. 수업에는 이 절을 쓰지 않았습니다.

### www.cs.cmu.edu

Carnegie Mellon University입니다.
수업 3을 만들며 2026년 12월 5일에 추가했습니다.

- 강의: [16-385 Computer Vision](https://www.cs.cmu.edu/~16385/), 2020년 봄. 강사는 Ioannis Gkioulekas입니다. 강의 자료는 PDF와 PPTX 슬라이드이고, 라이선스는 적혀 있지 않습니다.
- 고른 이유: cmu.edu에 있는 이 강의 가운데 자료가 모두 올라온 가장 최근 학기입니다. 2025년 가을 학기의 페이지는 sites.google.com에, 슬라이드는 Dropbox에 있어서 `AGENTS.md`의 Sources 절이 허용하는 도메인이 아닙니다.
- 수업 3에 쓴 곳: [12강](https://www.cs.cmu.edu/~16385/lectures/lecture12.pdf)(114쪽) 85쪽의 $x'^{\mathsf T}Fx = 0$, $F = K'^{-\mathsf T}EK^{-1}$입니다. 위 Foundations of Computer Vision이 $F$를 틀리게 적었으므로 $F$는 이 슬라이드로 확인했습니다. 더 읽을거리에 [10강](https://www.cs.cmu.edu/~16385/lectures/lecture10.pdf)(174쪽, 카메라 행렬과 캘리브레이션)과 12강을 넣었습니다. 12강 104쪽은 eight-point algorithm의 단계(점의 정규화, $A$의 SVD, 랭크 2로 맞추기, 정규화 되돌리기)를 정리합니다.
- 방향: 12강은 $x' = R(x - t)$, $E = R[t_\times]$로 씁니다(66쪽, 76쪽). 수업 3의 $E = [p]R$과 부호가 반대이고, 같은 조건을 줍니다. $F$의 식은 수업 3과 같은 방향입니다.
- 틀린 곳:
  - 10강 153쪽은 $Pc = 0$의 $c$를 "Eigenvector corresponding to smallest Eigenvalue"라고 적었습니다. $3 \times 4$ 행렬 $P$에는 고유값이 없고, 가장 작은 특이값의 오른쪽 특이벡터가 맞습니다. 같은 쪽은 $M = KR$을 QR decomposition으로 구한다고 적었지만, 위 삼각행렬이 앞에 오는 RQ decomposition입니다.
  - 10강은 "Camera Calibration (a.k.a. Pose Estimation)"이라고 써서, $K$를 모를 때의 캘리브레이션과 $K$를 알 때의 자세 추정(PnP)을 한 이름으로 묶습니다.
  - 12강 85쪽 아래 상자의 첫 줄 $K'^{-\mathsf T}EK^{-1}x = 0$은 앞의 $x'^{\mathsf T}$가 빠졌습니다. 다음 줄 $x'^{\mathsf T}(K'^{-\mathsf T}EK^{-1})x = 0$이 바른 식입니다.
  - 강의 첫 페이지의 일정표는 3월 30일(W)을 "Bag of works"로 적었습니다. "Bag of words"가 맞고, 2020년 3월 30일은 월요일입니다.
- 가져오는 방법: 2026년 12월 5일 클라우드 세션에서 curl로 받았습니다. 수식은 슬라이드 그림에 있으므로 pdftotext로 뽑은 글과 함께 쪽 그림을 확인합니다.
- 수업 4: 16-385(2020년 봄)에는 객체 검출 강의가 없습니다. 이름에 detection이 들어간 강의는 "Feature and corner detection" 하나입니다.
- Yoav Gabriely, Elon Rimon, [Spanning-Tree Based Coverage of Continuous Areas by a Mobile Robot](https://www.cs.cmu.edu/~motionplanning/papers/sbp_papers/integrated4/gabriely_spanning.pdf), Technion, 1999년 12월 1일. Carnegie Mellon University의 motion planning 논문 모음에 있는 원고입니다. 2026년 12월 22일에 curl로 받아 PDF 20쪽을 끝까지 읽었습니다. PDF의 쪽 번호는 인쇄된 쪽에 1을 더한 수입니다. [순찰 길 수업](/lessons/eulerian-path)의 실습 5는 4쪽의 방법을 따릅니다. 어느 칸도 두 번 지나지 않음은 10쪽의 정리 1에서, 길의 길이 $4ND$는 같은 쪽의 정리 2에서 확인했습니다. 이용 조건이 적혀 있지 않아 그림은 옮기지 않고 방의 배치와 길을 새로 계산했습니다.
  - 같은 그림 9의 결과를 12쪽은 95%, 15쪽은 92%로 적습니다. 16쪽은 큰 칸의 지름을 $2R$라고 하지만, 한 변이 $2D$인 정사각형의 대각선은 $2\sqrt2D=R$입니다. 그림과 참고 문헌의 번호가 "??"로 남은 곳도 있습니다. 4쪽의 방법과 10쪽의 정리에는 영향이 없습니다.

- C. I. Connolly, R. A. Grupen, [Applications of Harmonic Functions to Robotics](https://www.cs.cmu.edu/~motionplanning/papers/sbp_papers/integrated1/connolly_harmonic_functions.pdf), University of Massachusetts Amherst, 1992년 5월 26일. 위와 같은 논문 모음에 있는 보고서이고, 1993년에 Journal of Robotic Systems 10권 7호에 실렸습니다. 2026년 12월 23일에 curl로 받아 31쪽을 끝까지 읽었습니다. 이용 조건 표시가 없어서 그림은 싣지 않았습니다. [국소 최소점이 없는 지도 수업](/lessons/harmonic-potential)이 3쪽(평평한 구역의 기울기와 정밀도)과 20쪽(이웃의 평균, 빈칸에 최솟값이 없음)을 인용합니다.

### slazebni.cs.illinois.edu

University of Illinois Urbana-Champaign의 Svetlana Lazebnik이 강의 자료를 올리는 페이지입니다.
수업 4를 만들며 2026년 12월 6일에 추가했습니다.
`AGENTS.md`의 `.edu` 도메인 규칙에 해당합니다.

- 강의: [CS 444/ECE 494 Deep Learning for Computer Vision](https://slazebni.cs.illinois.edu/spring26/), 2026년 봄. 강사는 Svetlana Lazebnik입니다. 일정표가 강의 슬라이드 20개(1\~20강)를 PDF와 PPTX로 링크합니다. 라이선스는 페이지와 슬라이드 어디에도 적혀 있지 않으므로 링크만 하고 그림은 옮기지 않습니다. 슬라이드 여러 장에 "Source: J. Johnson"이 적혀 있습니다. 강의 녹화는 illinois.edu 로그인이 필요해서 받지 않았습니다.
- 고른 이유: 검출기의 출력, IoU, NMS, 정밀도(precision)와 재현율, AP, mAP, COCO의 AP@[.50:.05:.95], two-stage와 single-stage 검출기, YOLO의 7×7×30 출력을 한 강의(12강)에서 모두 다루는 자료는 이것뿐이었습니다. 2026년 봄이 가장 최근 학기이고 20강이 모두 올라와 있습니다. 강사의 홈페이지는 이 학기를 이 강의의 페이지로 링크합니다. 앞선 학기의 페이지로 2024년 봄 판이 있습니다.
- 비교한 다른 자료: 2026년 12월 6일에 확인했습니다.
  - Stanford CS231n(cs231n.stanford.edu): 강의 18개의 슬라이드가 모두 올라온 가장 최근 학기는 2020년 봄입니다. 그 12강(Detection and Segmentation)은 IoU와 AP의 정의, NMS의 순서가 없습니다. single-stage 검출기 슬라이드는 SSD의 base 상자(앵커)를 YOLO에 섞어서, YOLO v1이 예측하지 않는 상자 보정값과 배경 클래스를 YOLO의 출력처럼 적었습니다. 2025년 봄과 2026년 봄의 9강도 같은 슬라이드를 씁니다.
  - CMU 16-824 Visual Learning and Recognition(2026년 가을): 검출 강의 슬라이드가 CMU 로그인이 필요한 canvas.cmu.edu에만 있어서 받지 않았습니다.
  - Michigan EECS 498/598(Justin Johnson): 강의 페이지와 슬라이드가 HTTP 404였습니다.
  - MIT OCW 6.8300 Advances in Computer Vision(2025년 봄): 강의 소개에 객체 검출이 없습니다. 위 Stanford CS231A(2025년 봄)와 CMU 16-385(2020년 봄)에도 객체 검출 강의가 없습니다.
- 수업 4에 쓴 곳: [12강 Object detection: Introduction](https://slazebni.cs.illinois.edu/spring26/lec12_detection_intro.pdf)(2026년 3월 24일, 슬라이드 47장)의 슬라이드 3(검출기의 출력은 경계 상자, 클래스 이름, 신뢰도), 5\~10(IoU), 11\~17(NMS), 20\~30(정밀도, 재현율, AP, mAP), 37(COCO의 AP@[.50:.05:.95])입니다. 더 읽을거리에 12강과 [13강 Object detection cont.](https://slazebni.cs.illinois.edu/spring26/lec13_detection.pdf)(2026년 3월 26일, 슬라이드 53장)을 넣었습니다. 13강은 앵커 상자, Faster R-CNN, 앵커를 쓰지 않는 검출기(FCOS, CornerNet, CenterNet)를 다룹니다. 두 강의를 끝까지 읽었고, 식, 표, 사진이 있는 슬라이드는 그림으로 확인했습니다. `IouGrades`는 슬라이드 5\~10의 등급을 정사각형 두 개로 다시 계산합니다(2026년 12월 22일).
- AP 예의 확인: 12강 슬라이드 21\~28은 점수가 0.99, 0.95, 0.90, 0.5, 0.10인 검출 5개와 정답 상자 3개로 정밀도-재현율 곡선을 한 점씩 그립니다. 맞은 검출은 0.99, 0.95, 0.10입니다. 다시 계산하면 (정밀도, 재현율) 점은 (1, 1/3), (1, 2/3), (2/3, 2/3), (1/2, 2/3), (3/5, 1)이고 슬라이드와 같습니다. AP는 모든 점을 쓰는 interpolation으로 13/15 = 0.8667, VOC 2007의 11점 방식으로 0.8545, COCO의 101점 방식으로 0.8653입니다.
- 틀린 곳:
  - 12강 슬라이드 8은 IoU를 0.51로 적었습니다. PDF에 있는 두 상자의 좌표로 계산하면 0.557입니다. 슬라이드 9와 10의 0.72와 0.91은 그림과 맞습니다.
  - 12강 슬라이드 21\~28의 재현율 식은 분모를 "true positive test instances"라고 적었습니다. 예는 정답 상자 전체(3개)로 나누므로 분모는 정답 상자의 수입니다.
  - 12강 슬라이드 29와 30의 "AP = 0.86"은 13/15 = 0.8667을 버림한 값입니다. 반올림하면 0.87입니다.
  - 12강 슬라이드 47의 "7x speedup over Faster R-CNN (45-155 FPS vs. 7-18 FPS)"은 대략의 값입니다. YOLO v1 논문의 숫자로는 45/7 ≈ 6.4, 155/18 ≈ 8.6입니다.
  - 12강 슬라이드 37은 COCO의 "AP"가 이미 80개 클래스에 대해 평균한 값, 곧 VOC의 mAP에 해당하는 값이라는 것을 적지 않았습니다. Ultralytics가 쓰는 mAP50-95도 이 값입니다.
  - 12강 슬라이드 44는 "Add two FC layers to predict, at each location"이라고 씁니다. YOLO v1의 두 완전연결층은 7×7×1024 피처 맵 전체를 받으므로 칸마다의 예측이 이미지 전체를 봅니다(arXiv:1506.02640v5 2.1절, 그림 3). 간단히 줄인 설명으로 볼 수 있습니다.

    ![YOLO v1은 448 × 448 RGB 입력에서 7 × 7 × 1024 피처 맵을 만듭니다. 두 완전연결층을 거친 PASCAL VOC 출력은 7 × 7 × 30입니다. 한 칸에 상자 두 개의 값 10개와 클래스별 확률 20개가 있습니다.](../../packages/widgets/src/diagrams/yolo-3.svg "figure:yolo-3")

  - 13강 슬라이드 45와 46은 FCOS가 정답 상자의 네 변까지의 거리를 L2 손실로 학습한다고 씁니다. FCOS 논문은 IoU 손실을 씁니다([arXiv:1904.01355v5](https://arxiv.org/abs/1904.01355v5) 3.1절, "Lreg is the IOU loss as in UnitBox").
  - 13강 슬라이드 15의 RPN 손실은 regression 항에서 positive 앵커일 때만 켜지는 계수 $p_i^*$를 빠뜨렸습니다(Faster R-CNN, [arXiv:1506.01497v3](https://arxiv.org/abs/1506.01497v3) 3.1.2절).
- 가져오는 방법: 2026년 12월 6일 클라우드 세션에서 curl로 받고 pdftotext로 글을 뽑았습니다. 이 호스트는 가끔 JavaScript로 접속자를 확인하는 화면("One moment, please...", HTTP 200)을 돌려줍니다. 2025년 봄 페이지, 13강의 첫 요청, 몇몇 강의의 HEAD 요청이 그랬습니다. 확인 화면을 우회하지 않았고, 13강은 나중에 한 번 더 요청해서 받았습니다. 학습자의 브라우저에서도 같은 화면이 잠깐 나올 수 있습니다.

### www.jpl.nasa.gov

- NASA Jet Propulsion Laboratory, [How to Make a Pinhole Camera](https://www.jpl.nasa.gov/edu/resources/project/how-to-make-a-pinhole-camera/). 2024년 10월 11일에 수정한 학생용 실습입니다. HTML에서 준비물과 1\~9단계를 끝까지 읽었습니다. [JPL 이미지 이용 조건](https://www.jpl.nasa.gov/jpl-image-use-policy/)에 따라 실습 사진 여덟 장에 Courtesy NASA/JPL-Caltech를 표시했습니다.
- [로봇 비전 수업](/lessons/robot-vision)에서 2\~4단계의 제작법, 5단계의 눈 보호 수칙, 6\~8단계의 거리와 구멍 수에 따른 관찰을 다룹니다. 태양을 등지고 아래쪽 종이에 맺힌 상만 봅니다.
- 9단계는 작은 구멍을 렌즈에 빗대어 초점을 맞춘다고 설명합니다. 이상적인 pinhole 모형에서는 빛이 구멍에서 굴절하지 않고 그대로 직진합니다. 각지름 0.5°와 구멍 간격 10 mm는 수업에서 계산을 위해 정한 값입니다.

### vnav.mit.edu

- MIT 16.485 Visual Navigation for Autonomous Vehicles, 2021년 가을. Luca Carlone의 [11강 노트](https://vnav.mit.edu/material/11-ImageFormation-notes.pdf) 4쪽을 읽었습니다.
- 수업 3에서 11-2쪽의 길이와 픽셀 사이의 단위 변환, 11-3쪽의 월드 좌표에서 픽셀까지의 변환을 다룹니다. 노트의 $\Pi$는 수업의 $P$입니다.

### www.cs.columbia.edu

- Columbia University COMS W4733, 2017년 가을. [강의 5](https://www.cs.columbia.edu/~allen/F17/NOTES/Lecture_5_rev_3.pdf)는 ETH Zürich ASL의 카메라와 스테레오 비전 자료입니다. PDF 93쪽을 읽었습니다.
- 수업 3에서 25쪽과 48쪽의 광선을 다룹니다. 33쪽의 $(u_0,v_0)$는 주점입니다. 카메라 중심은 3차원 공간의 점입니다. 39쪽의 배율은 카메라 좌표의 $Z_c$입니다. 월드 좌표의 $Z_w$는 카메라의 자세에 따라 이 값과 다를 수 있습니다.
- 같은 학기 [11월 28일 강의 23](https://www.cs.columbia.edu/~allen/F17/notes.html)의 [Potential Field Path Planning](https://www.cs.columbia.edu/~allen/F17/NOTES/potentialfield.pdf)을 curl로 받았습니다. pdftotext로 19쪽을 읽고, 그림과 이미지로 들어간 수식은 pdftoppm으로 확인했습니다.
- [가상 포텐셜 필드 실습](/lessons/virtual-potential-fields)에서 7쪽의 안장점, 13쪽의 합력, 15쪽의 경사하강법, 16\~17쪽의 U자 모양 장애물을 다룹니다. 4쪽과 9쪽에서 기울기로 힘과 속도를 설명할 때 음수가 빠져 있습니다. 5쪽, 13쪽, 15쪽의 부호를 씁니다. 목표까지의 거리를 그대로 포텐셜로 쓰면 목표 밖에서 기울기의 크기가 일정하고 방향은 위치에 따라 바뀝니다.
- 강의 자료에는 그림을 다시 실어도 된다는 이용 조건이 없습니다. 16\~17쪽의 U자 장애물은 설명에 맞춰 새로 놓고 움직임을 계산해 SVG로 그렸습니다(2026년 12월 22일). 슬라이드에 크기가 없어 U자의 크기와 위치는 수업에서 정했습니다.

  ![예시 함수의 등고선과 힘의 방향입니다. 최댓점에서는 화살표가 사방으로 퍼집니다. 안장점에서는 좌우에서 모이고 위아래로 퍼집니다. 최솟점에서는 사방에서 모입니다.](../../packages/widgets/src/diagrams/columbia-4-2.svg "figure:columbia-4.2")

### www.cs.mcgill.ca

- McGill University COMP 765 Spatial Representation and Mobile Robotics의 프로젝트 보고서입니다. Hani Safadi의 [Local Path Planning Using Virtual Potential Field](https://www.cs.mcgill.ca/~hsafad/robotics/)는 2007년 4월 18일 작성됐습니다. 학기는 따로 적혀 있지 않습니다. 끝에 슬래시를 붙인 주소에서 curl로 HTML을 받아 Windows-1252로 읽었습니다. 그림과 Java 부록도 확인했습니다.
- 2절의 장애물 포텐셜에는 목표까지 거리의 제곱이 곱해져 있습니다. [가상 포텐셜 필드 실습](/lessons/virtual-potential-fields)에는 3절의 보조 힘, 5절의 짧은 벽과 긴 벽 비교, 6절의 한계를 반영했습니다. 2절의 $F=-\nabla U$ 다음 성분 표기에는 음수가 빠져 있습니다. 부록의 `Robot.updatePosition`도 3절의 빈 공간 방향을 그대로 계산하지 않고 조건에 따라 속도 성분을 바꿉니다.
- 보고서에는 그림을 다시 실어도 된다는 이용 조건이 없습니다. 5절의 짧은 벽과 긴 벽은 보고서처럼 작은 원을 이어 붙여 새로 만들고 움직임을 계산했습니다(2026년 12월 22일). 벽의 크기, 보조 힘의 세기와 지속 시간, 빈 공간의 방향을 고르는 규칙은 수업에서 정했습니다. 2절에서 추가로 곱하는 목표 거리의 제곱은 넣지 않았습니다.

### www.cse.psu.edu

- Penn State, Robert Collins의 [Pinhole Camera Model 강의 자료](https://www.cse.psu.edu/~rtc12/CSE486/lecture14.pdf) 41쪽을 읽었습니다. [2024년 가을 강의](https://www.cse.psu.edu/~rtc12/CSE486/)의 과목명은 CMPEN/EE 454 Computer Vision I입니다.
- 수업 3에서 20\~22쪽과 28\~30쪽의 $t=-RC$와 35\~38쪽의 픽셀 폭을 다룹니다. 37쪽 왼쪽 아래에서 $v$를 구할 때 분자는 $v'$입니다.

### courses.grainger.illinois.edu

- University of Illinois Urbana-Champaign, Derek Hoiem의 CS 445 Computational Photography, 2025년 봄. [12강 슬라이드](https://courses.grainger.illinois.edu/cs445/sp2025/lectures/Lecture%2012%20-%20Pinhole%20Camera%20Model%20-%20Online.pdf) 51쪽을 읽었습니다.
- 27쪽의 투영식은 [동차좌표의 배율](/lessons/homogeneous-transforms#scale)을 생략합니다. 42쪽은 배율을 명시합니다. 수업 3에서는 44쪽의 소실점을 실습 1의 카메라 행렬로 구합니다. `VanishingPoint`는 17쪽의 철로 사진 대신 실습 1의 정육면체로 평행한 모서리가 모이는 점을 계산합니다(2026년 12월 22일).
- University of Illinois Urbana-Champaign, TAM 212 Introductory Dynamics, [Spherical coordinates](https://courses.grainger.illinois.edu/tam212/su2025/rvs.xhtml). 2026년 12월 19일에 curl로 읽었습니다. URL에는 2025년 여름을 뜻하는 su2025가 들어가고, 저작권 표시는 Matthew West, 2012년과 2013년입니다. [강의 안내](https://courses.grainger.illinois.edu/tam212/su2025/info.xhtml)의 시험 일정은 2013년 가을입니다.
  - [좌표 변환](https://courses.grainger.illinois.edu/tam212/su2025/rvs.xhtml#rvs-ec)과 [속도](https://courses.grainger.illinois.edu/tam212/su2025/rvs.xhtml#rvs-ep)에 쓰인 $\phi$는 수평면에서 위로 잰 고도각(elevation)입니다. 고도각은 $\pi/2$에서 수업의 극각을 뺀 값입니다. [각도 범위](https://courses.grainger.illinois.edu/tam212/su2025/rvs.xhtml#rvs-tc)에 빠진 남극의 고도각은 $-\pi/2$입니다.
  - [단위 벡터](https://courses.grainger.illinois.edu/tam212/su2025/rvs.xhtml#rvs-eb)의 유도 과정에서 마지막 등식의 $\sin^2\theta$에 곱할 벡터는 $\hat{\jmath}$입니다. [각속도](https://courses.grainger.illinois.edu/tam212/su2025/rvs.xhtml#rvs-ew) 첫 줄에서 고도각이 증가할 때의 회전축은 $-\hat{\mathbf e}_\theta$입니다. 둘째 줄과 같이 $-\dot\phi\,\hat{\mathbf e}_\theta$를 씁니다.

### web.stanford.edu

Stanford University입니다.
수업 3에서 [CS231A 노트 1](https://web.stanford.edu/class/cs231a/course_notes/01-camera-models.pdf) 8쪽 식 (7)과 9쪽 식 (10)을 대조해 $K$와 $P$를 구분합니다.
수업 7은 2026년 12월 15일에 읽은 CS237B를 링크합니다(아래 CS237B 항목).

- 강의: [CS231A Computer Vision, From 3D Perception to 3D Reconstruction and beyond](https://web.stanford.edu/class/cs231a/), 2025년 봄. 강사는 Silvio Savarese와 Jeannette Bohg입니다. 강의 슬라이드가 모두 올라와 있습니다. Kenji Hata와 Silvio Savarese가 쓴 [강의 노트](https://web.stanford.edu/class/cs231a/course_notes.html) 1(Camera Models)과 3(Epipolar Geometry), 2025년 2, 3, 5강 슬라이드를 읽었습니다. 노트 PDF는 2021년 2월에 만들어졌습니다. 라이선스는 적혀 있지 않습니다.
- 내용: skew가 있는 $K$, DLT와 closed-form 분해, 렌즈 왜곡의 모델, 본질행렬과 기초행렬, eight-point algorithm과 점의 정규화, rectification을 자세히 다룹니다.
- 노트 3을 링크하지 않은 이유: 노트 3은 $p^{\mathsf T}Fp' = 0$처럼 수업 3과 반대 방향으로 쓰고, 아래처럼 식의 오류가 여럿 있습니다.
- 용어가 다른 곳: 노트 1은 $K$를 카메라 행렬이라고 부릅니다. CMU 16-385와 영문 위키백과는 $3 \times 4$ 행렬 $P$를 카메라 행렬이라고 부르고, 수업 3도 그렇게 씁니다. 노트 1은 디지털 이미지 좌표의 원점을 보통 왼쪽 아래에 둔다고 씁니다. Foundations of Computer Vision 39.3.1절은 이미지 배열의 원점이 왼쪽 위에 있다고 씁니다.
- 틀린 곳: 2026년 12월 5일에 임의의 카메라와 점으로 다시 계산해 확인했습니다.
  - 노트 3에서 식 (9) 다음 문장의 $F = K'^{-\mathsf T}[T_\times]RK^{-1}$은 $K$와 $K'$이 바뀌었습니다. 노트의 방향으로는 $F = K^{-\mathsf T}[T_\times]RK'^{-1}$입니다. 두 카메라의 $K$가 다를 때 점과 에피폴라 선 사이의 평균 거리는 적힌 식에서 46.1 픽셀이었습니다.
  - 노트 3 식 (11)의 셋째 열은 $u'_i$로 적었지만 식 (10)처럼 $u_i$가 맞습니다.
  - 노트 3 식 (16)의 $F = T'^{\mathsf T}F_qT$는 $T^{\mathsf T}F_qT'$가 맞습니다. 2025년 5강 슬라이드 44쪽은 바르게 적었습니다. 점과 에피폴라 선 사이의 평균 거리는 적힌 식에서 49.3 픽셀, 바른 식에서 0.64 픽셀이었습니다.
  - 노트 3은 정규화한 점에서 원점까지의 평균 제곱 거리를 "2 pixels"라고 쓰지만, 정규화한 좌표에는 단위가 없습니다.
  - 노트 1의 1쪽은 투영을 일대일 대응이라고 설명합니다. 같은 광선 위의 점은 한 픽셀에 찍힙니다. 8쪽 식 (8)의 $3 \times 3$ 행렬과 $3 \times 1$ 열벡터 사이에는 등호를 쓸 수 없습니다.
  - 노트 1은 rigid transformation에 scaling을 넣었습니다. scaling은 거리를 바꾸므로 rigid transformation이 아닙니다. 식 (17)의 $\lambda$는 정의되지 않았습니다. closed-form 분해의 $\rho = \pm$는 부호를 정하지 않았는데, $T_z > 0$이 되도록 고르면 맞습니다.
- 가져오는 방법: 2026년 12월 5일 클라우드 세션에서 curl로 받았습니다.

CS237B 항목입니다.

- 강의: [AA 174B / AA 274B / CS 237B / EE 260B Principles of Robot Autonomy II](https://web.stanford.edu/class/cs237b/), 2025년 겨울. 강사는 Jeannette Bohg, Marco Pavone, Dorsa Sadigh입니다. 학습자가 2026년 12월 15일에 강의 노트 [lecture_5.pdf](https://web.stanford.edu/class/cs237b/pdfs/lecture/lecture_5.pdf)를 수업 7의 자료로 골랐습니다.
- 읽은 자료: lecture_5.pdf(7쪽, PDF의 작성일 2021년 1월 23일)는 2025년 일정표에 링크되어 있지 않은 이전 판입니다. 2025년 일정표는 1월 29일 강의(Fundamentals of grasping and manipulation I)에 같은 장(Fundamentals of Grasping)의 16쪽판 노트 [cs237b_lecture_7.pdf](https://web.stanford.edu/class/cs237b/pdfs/lecture/cs237b_lecture_7.pdf)(2021년 2월 13일)와 슬라이드 [lecture_7.pdf](https://web.stanford.edu/class/cs237b/pdfs/slide/lecture_7.pdf)(71쪽, 2025년 1월 29일)를 링크합니다. 2월 3일 강의의 슬라이드 [lecture_8.pdf](https://web.stanford.edu/class/cs237b/pdfs/slide/lecture_8.pdf)(60쪽)도 읽었습니다. 네 파일을 끝까지 읽었습니다. 16쪽판 노트가 7쪽판을 고치고 늘린 판이라서 수업 7은 16쪽판을 기준으로 삼습니다.
- 수업 7에 쓴 곳: 7쪽판 3쪽(피라미드 근사, soft-finger contact model), 4쪽(Definition 5.1.1, Example 5.1.1), 6쪽(방주 10). 16쪽판 4쪽(방주 7의 $\lambda$), 5쪽(Example 5.1.1의 $\sum_j \alpha_{i,j} \le 1$, 방주 9), 7쪽(Theorem 5.2.3, 방주 14), 8\~9쪽(Example 5.2.2), 9\~10쪽(5.2.2절 Grasp Wrench Hull), 10쪽(5.2.3절 Grasp Quality), 10\~11쪽(5.3절), 12\~13쪽(5.4절). 7강 슬라이드 PDF 65쪽($1/\epsilon$).
- 그림: 노트와 슬라이드에는 그림을 다시 실어도 된다는 이용 조건이 없습니다. 16쪽판 6쪽의 그림 하나, 9쪽의 그림 하나, 10쪽의 그림 세 개는 본문에 좌표도 없습니다. 수업 7의 실습 6은 이 그림들을 싣지 않습니다. 본문의 정의와 식으로 정사각형 예제를 계산해 SVG와 React Three Fiber로 새로 그렸습니다(2026년 12월 22일).
- 표기가 다른 곳: 렌치를 힘이 먼저 오는 $w = (f, \tau)$로 씁니다. 교재의 $\mathcal{F} = (m, f)$와 순서가 반대입니다.
- 부정확한 곳: 7쪽판 Example 5.1.1(4쪽)은 접촉 하나가 만드는 렌치의 집합을 모서리 렌치들의 convex hull이라고 씁니다. 힘의 크기에 상한이 없으면 이 집합은 positive span으로 만든 원뿔이고, convex hull은 그 일부입니다. 16쪽판(5쪽)은 $\sum_j \alpha_{i,j} \le 1$을 더해 마찰 원뿔을 모서리 힘들과 원점의 convex hull로 바꾸어 이 문제를 고쳤습니다.
- 틀린 곳: 16쪽판 5.5절 첫 문단(13쪽)의 "hitting a hammer with a nail"은 "hitting a nail with a hammer"가 맞습니다. 15쪽의 5.5.2절은 바르게 씁니다. 7강 슬라이드 PDF 33쪽의 "admissable"은 "admissible"의 오타입니다. 같은 슬라이드 PDF 64쪽은 바닥글에 "Lecture 8"이라고 적었습니다.
- 가져오는 방법: 2026년 12월 15일 클라우드 세션에서 curl로 받았습니다. 2025년 일정표가 2월 3일 강의에 링크한 노트 cs237b_lecture_8.pdf는 HTTP 404를 돌려주었습니다.

[LQR과 MPC 보충 수업](/lessons/lqr-mpc)에는 두 강의의 자료를 썼습니다. PDF를 curl로 받아 pdftotext로 읽고 식과 그래프는 원본과 대조했습니다.

Stephen Boyd의 [Model Predictive Control](https://web.stanford.edu/class/ee364b/lectures/mpc_slides.pdf)은 [Stanford EE364b 2026년 봄 강의 목록](https://web.stanford.edu/class/ee364b/lectures.html)에 있습니다. PDF는 2008년에 만든 25쪽짜리 자료입니다. 9쪽의 비용 그래프에 쓴 $A$와 $B$는 난수이고 값이 적혀 있지 않습니다. `MpcHorizonCost`는 같은 그래프를 수업의 joint로 다시 계산합니다(2026년 12월 22일).

- [4°에서 첫 명령 구하기](/lessons/lqr-mpc#lqr-half-error)에서는 PDF 2쪽부터 5쪽의 한 칸 비용과 Bellman 방정식을 거쳐 [PDF 6쪽의 이차 가치 함수](/lessons/lqr-mpc#stanford-bellman)를 설명합니다. 한 구절을 인용하고 같은 두 입력의 비용을 SVG와 React Three Fiber, Babylon.js로 다시 그렸습니다. 11쪽의 끝 조건과 15쪽의 끝 비용을 구분합니다.
- PDF 6쪽은 LQR의 남은 최소 비용 $V(x)=x^{\mathsf T}Px$와 상태 피드백을, 15쪽은 끝 비용과 $V$가 같을 때의 최적 입력을 설명합니다. 16쪽은 제어 법칙을 미리 계산하는 explicit MPC를 다룹니다.
- PDF 7\~9쪽은 끝 상태를 $x(T)=0$으로 정합니다. 상태 3개와 입력 2개를 각각 절댓값 1과 0.5 이하로 제한한 예입니다. 이 예에서는 $T\le 9$이면 조건을 만족하는 계획이 없습니다. 9쪽 점선 8.83은 무한 구간의 최소 비용입니다. 12쪽은 한 번 세운 계획과 매번 다시 세운 계획의 비용을 비교합니다.
- PDF 11쪽은 입력을 $t+T-1$까지 정하는데 단계 비용의 합에는 $t+T$의 입력까지 들어갑니다. 수업에서는 입력을 $T$개만 정합니다. 15쪽은 제약을 어긴 만큼 비용을 부과하는 방법을, 25쪽은 입력 변화량 자체에 한계를 두는 방법을 소개합니다.

Dimitry Gorinevsky의 [Stanford EE392m Control Engineering in Industry, 2005년 봄](https://web.stanford.edu/class/archive/ee/ee392m/ee392m.1056/) [14강 Model Predictive Control](https://web.stanford.edu/class/archive/ee/ee392m/ee392m.1056/Lecture14_MPC.pdf)은 26쪽입니다. PDF 3쪽이 슬라이드 14-3입니다.

- 14-3은 첫 입력을 적용하고 다음 상태에서 다시 계획하는 원리를 설명합니다. 14-14\~14-16은 계산에 한 구간을 씁니다. 지금 적용하는 $u(t)$는 직전에 구한 값이고 새 계획의 첫 입력은 $u(t+1)$입니다.
- 14-13은 입력 크기를 제한하고 입력 변화량의 제곱에 비용을 매깁니다. 14-16의 $DU$에는 첫 변화량 $u(t+1)-u(t)$이 빠져 있습니다. 14-17의 선형항이 $+f^{\mathsf T}U$이므로 제약이 비활성이고 $Q$가 양의 정부호일 때 14-18의 해에는 음의 부호가 필요합니다. $U^\star=-Q^{-1}f$입니다.
- 14-21\~14-25는 직선 차로에서 차의 방향각이 작다고 가정합니다. 시속 50마일로 달리며 0.2초씩 20구간, 곧 4초 앞을 내다봅니다. 약 2초에 횡방향 오차가 남아 있는데도 방향각의 변화율이 음수에서 양수로 바뀝니다. 14-25의 그래프는 방향각을 도(°), 변화율을 초당 도(°/s)로 표시합니다.
- 2026년 12월 22일에 14-22의 식으로 다시 계산했습니다. 14-24의 아래 그래프는 제목이 방향각이지만 막대의 높이가 $VT_s\approx4.47$입니다. 14-22의 식으로는 $T_s=0.2$입니다. 14-23의 비용으로 14-25의 조건을 계산하면 $r$을 0.01부터 3283까지 바꿔도 차가 중앙을 3\~5 cm 지나칩니다. 원본 그래프는 중앙을 지나치지 않습니다. 방향각에도 비용을 매기면 원본과 비슷해지므로 슬라이드에 적지 않은 항이 있는 것으로 보입니다. 이 부분은 추정입니다. 수업의 `LaneSteering`은 MPC를 쓰지 않고 14-22의 식으로 직접 조향합니다.

### sites.engineering.ucsb.edu

- James B. Rawlings, David Q. Mayne, Moritz M. Diehl의 [Model Predictive Control: Theory, Computation, and Design](https://sites.engineering.ucsb.edu/~jbraw/mpc/MPC-book-2nd-edition-4th-printing.pdf) 2판입니다. 판권면에는 2022년 4월 전자판 4차 배포본으로 적혀 있습니다. PDF를 curl로 받아 pdftotext로 1.3절과 2.2절을 읽고 식과 그림을 원본과 대조했습니다.
- [LQR과 MPC 보충 수업](/lessons/lqr-mpc)에서는 2.2절 96\~97쪽(PDF 146\~147쪽) 식 (2.3)\~(2.8)을 따라 끝 비용과 끝 상태의 제약을 구분합니다. 제약을 모두 만족하는 입력 계획이 하나라도 있는 초기 상태들의 집합이 $X_N$입니다.
- 예제 2.5와 2.6은 99\~104쪽(PDF 149\~154쪽)에 있습니다. 끝 상태에 제약이 없어 두 입력을 각각 $[-1,1]$에서 고를 수 있습니다. 102쪽 그림 2.2의 정사각형은 가능한 입력 쌍을, 타원은 비용이 같은 입력 쌍을 나타냅니다. 그림에 $x=4.5$로 표시한 예를 본문은 $x=5$로 적었습니다. 104쪽 제어 법칙의 첫 구간은 양 끝의 순서를 바꿔 $(-\infty,-5/3]$로 읽습니다.

  ![허용 영역은 두 입력이 각각 −1부터 1까지인 정사각형입니다. 비용이 같은 점을 이은 타원이 x = 2.25일 때 왼쪽 변의 (−1, −0.625)에, x = 3일 때 왼쪽 아래 꼭짓점 (−1, −1)에 닿습니다.](../../packages/widgets/src/diagrams/mpc-2-2.svg "figure:mpc-2.2")

### engineering.purdue.edu

- Purdue ECE 680, 2011년 가을. Stanislaw H. Żak의 [Model-based Predictive Control (MPC)](https://engineering.purdue.edu/~zak/Second_ed/MPC_handout.pdf) 26쪽을 curl로 받아 pdftotext로 읽고 식과 그래프를 원본과 대조했습니다. 저작권 표시는 2009년입니다.
- [LQR과 MPC 보충 수업](/lessons/lqr-mpc)에서는 9\~12쪽의 입력 $u(k)$와 변화량 $\Delta u(k)=u(k)-u(k-1)$의 제한을 구분합니다. 22\~24쪽 예제 1의 그림 7과 8은 $-0.3\le u(k)\le 0.5$를 첫 입력에만 적용한 경우와 세 입력 모두에 적용한 경우를 비교합니다. 아래 두 그래프는 예제의 상태 방정식에 따라 다시 계산했습니다. 시점은 0부터 셉니다.

  ![세 구간을 예측하고 첫 명령만 제한한 계산 예입니다. k = 5에서 입력은 약 0.215이고, k = 9에서 출력이 최대 1.160에 도달해 목표 1을 약 16.0% 넘습니다.](../../packages/widgets/src/diagrams/purdue-7.svg "figure:purdue-7")
  ![세 구간을 예측하고 세 명령을 모두 제한한 계산 예입니다. k = 5에서 입력은 약 0.093이고, k = 9에서 출력이 최대 1.121에 도달해 목표 1을 약 12.1% 넘습니다.](../../packages/widgets/src/diagrams/purdue-8.svg "figure:purdue-8")

- 12쪽 식 (32)는 첫 입력만 제한하면서 우변에 식 (31)의 전체 벡터를 그대로 씁니다. 입력 성분이 $m$개라면 하한과 상한 블록에서 각각 처음 $m$개씩만 써야 양변의 크기가 맞습니다. 22쪽 예제는 이렇게 계산합니다.

### stanford.edu, ee363.stanford.edu

- 학습자가 보낸 [EE363 강의 목록](https://stanford.edu/class/ee363/lectures.html)은 www.stanford.edu로 이동한 뒤 HTTP 403을 반환했습니다. [강의 공식 사이트](https://ee363.stanford.edu/lectures.html)에서 2026년 봄 목록을 확인했습니다. 아래 두 PDF는 curl과 pdftotext로 끝까지 읽고 수식의 부호를 대조했습니다.
- Sanjay Lall, [Linear Quadratic Stochastic Control](https://ee363.stanford.edu/lectures/019_stoch_lqr.pdf), 2\~9쪽. 실습 4처럼 상태를 알고 입력을 정한 뒤 독립적인 외란이 들어옵니다. 7쪽 $Q_N$은 4쪽에서 $Q_f$로 쓴 끝 가중치입니다. 8쪽의 “optimal $w$”는 최소화하는 변수인 입력 $v$를 가리킵니다. 외란 $w_t$는 선택할 수 없습니다.
- 이번 목록에 따로 없는 부분 관측 문제는 Stephen Boyd의 [2008학년도 겨울 강의](https://ee363.stanford.edu/archive/lectures.html)에서 [10강](https://ee363.stanford.edu/archive/lectures/lqg.pdf) 10-2\~10-8쪽을 확인했습니다. 현재 관측을 포함해 상태를 추정합니다. $K_t$에 음수를 포함하므로 실습 6의 $-K$에 해당합니다. 강의는 초기 평균 0과 끝 가중치 $Q$를 씁니다. 실습은 평균 4, 끝 가중치 2로 바꾸어 한 구간을 직접 풀었습니다.

- Gordon Wetzstein, [EE 267 Virtual Reality, Course Notes: 3-DOF Orientation Tracking with IMUs](https://stanford.edu/class/ee267/notes/ee267_notes_imu.pdf), 15쪽. 학기가 적혀 있지 않고 파일의 날짜는 2019년 4월 1일입니다. 2026년 12월 23일에 curl로 받아 끝까지 읽었습니다. 이용 조건 표시가 없어서 그림은 옮기지 않았습니다.
  - [센서 각도 수업](/lessons/sensor-angles)이 1쪽 식 (2)의 가속도계 모델, 5쪽 식 (8)과 (9), 6쪽 식 (10)을 씁니다. 이 노트는 위쪽 축을 $y$로 두어 식 (8)이 $\operatorname{atan2}(a_x,a_y)$입니다. 수업은 $z$를 위로 둡니다. 틀린 곳은 찾지 못했습니다.

### www.academia.edu

학습자가 보낸 [A Note on Linear Quadratic Regulator and Kalman Filter](https://www.academia.edu/176446648/A_Note_on_Linear_Quadratic_Regulator_and_Kalman_Filter)의 저자와 DOI `10.48550/arXiv.2308.15798`을 공개 페이지에서 확인했습니다. 아래 arXiv 원문과 같은 노트이므로 출처는 한 편으로 셉니다.

### www.sciencedirect.com

학습자가 보낸 Riccati 방정식 주제 모음 두 곳은 클라우드 프록시가 직접 연결을 거부했습니다. 웹 검색에 공개된 발췌에서 아래 절을 읽고 Crossref에서 각 장의 DOI를 확인했습니다. 책 전체는 확인하지 못했습니다.

- [수학](https://www.sciencedirect.com/topics/mathematics/riccati-equation): 《Table of Integrals, Series, and Products》 7판, [Ordinary Differential Equations](https://www.sciencedirect.com/science/article/pii/B9780080471112500236), 2007년, 1093\~1106쪽, DOI `10.1016/B978-0-08-047111-2.50023-6`. 16.514절 첫 식의 독립변수를 남은 시간으로 놓았습니다. 웹 발췌에서 바로 다음 치환식의 $u$는 앞 식의 $z$와 기호가 다릅니다. 16.515절의 분모가 $Au+Bv$라면 필요한 조건은 $Au+Bv\ne0$입니다. 웹 표시와 인쇄본의 차이는 확인하지 못했습니다.
- [컴퓨터과학](https://www.sciencedirect.com/topics/computer-science/riccati-equation): Giuseppe De Nicolao, Robert R. Bitmead, Michel Gevers, [Discrete-Time Fake Riccati Equations for Kalman Filtering and Receding-Horizon Control](https://www.sciencedirect.com/science/article/pii/S0090526796800168), 1996년, 79\~102쪽, DOI `10.1016/S0090-5267(96)80016-8`. III.A절 식 (8) 주변의 설명에서 상태 가중치를 바꾸어 재계획의 첫 이득을 해석합니다. 웹 발췌에는 일부 수식이 보이지 않습니다. 실습 7의 $\widetilde Q=1/3$은 수업의 이산시간 식으로 직접 구했습니다. 원문은 $A+BK$, 수업은 $A-BK$로 씁니다.

[학습자가 지정한 LQR 주제 모음](https://www.sciencedirect.com/topics/earth-and-planetary-sciences/linear-quadratic-regulator)은 여러 책의 발췌를 모은 페이지입니다. 클라우드에서 직접 요청하면 프록시가 연결을 거부했습니다. 웹 검색에서 열리는 공개 발췌 중 Abhinav Kumar Singh, Bikash C. Pal의 [Decentralized Linear Control Using DSE and ELQR](https://www.sciencedirect.com/science/article/pii/B9780128140055000194), 《Dynamic Estimation and Control of Power Systems》 8장, 141\~164쪽, 2019년, DOI `10.1016/B978-0-12-814005-5.00019-4`를 확인했습니다. 8.4.6절 표 8.4에서 지역 간 전력이 700 MW이고 53번과 54번 사이의 선로에 고장이 난 첫 행은 확장한 제어기(ELQR)로 전력망을 제어한 특정 사례입니다. 책 전체를 확인하지는 못했습니다. 이 사례의 수치를 일반적인 LQR의 성능으로 해석하지 않습니다.

![지역 간 전력 700 MW, 53번과 54번 사이 선로 고장 조건입니다. 측정 잡음과 이상치를 포함하면 상태 비용이 0.001, 입력 비용이 0.003 증가합니다. 전체 비용은 1.675에서 1.679로 증가합니다.](../../packages/widgets/src/diagrams/elqr-8-4.svg "figure:elqr-8.4")

### maeresearch.ucsd.edu

- Maurício de Oliveira, UC San Diego [MAE 280B, Linear Control Design](https://maeresearch.ucsd.edu/~mdeolive/mae280b/), 2010년 겨울. [The Linear Quadratic Regulator (LQR)](https://maeresearch.ucsd.edu/~mdeolive/mae280b/lecture/lecture2.pdf)의 PDF 10쪽을 curl로 받아 pdftotext와 원본을 대조했습니다. 인쇄 23쪽은 PDF 1쪽입니다.
- [23\~26쪽](https://maeresearch.ucsd.edu/~mdeolive/mae280b/lecture/lecture2.pdf#page=1)은 $u=Kx$로 써서 폐루프 행렬이 $A+BK$입니다. [실습 5](/lessons/lqr-mpc#cart-pole-motion)는 $u=-Kx$를 쓰므로 두 이득의 부호가 반대입니다. 이득을 고정한 뒤 비용을 구할 때는 Lyapunov 방정식을, 최적 이득을 구할 때는 Riccati 방정식을 씁니다.
- [27\~32쪽](https://maeresearch.ucsd.edu/~mdeolive/mae280b/lecture/lecture2.pdf#page=5)의 $Z$는 이 문제에서 $-BR^{-1}B^{\mathsf T}$입니다. 보조정리 2는 Hamiltonian 행렬에 실수부가 0인 고유값이 없다고 가정합니다. 23쪽의 두 조건만으로 이 가정이 따라오지는 않습니다. 예를 들어 $A=0$, $B=1$, $Q=0$, $R=1$이면 입력으로 안정하게 만들 수 있지만, 비용을 최소화하는 $u=0$은 처음 상태를 그대로 둡니다. 수레 예제는 $Q$의 대각 성분이 모두 양수입니다. 코드에서 폐루프의 고유값도 검사합니다.

### people.duke.edu

- H. P. Gavin, Duke, [Optimal Control and the Linear Quadratic Regulator](https://people.duke.edu/~hpgavin/MultivariableControl/HJB.pdf). [Multivariable Control 강의 목록](https://people.duke.edu/~hpgavin/MultivariableControl/)에는 2003년 가을, PDF 첫 쪽에는 2017년 가을로 적혀 있습니다. 학습자가 보낸 PDF 10쪽을 curl로 받아 pdftotext로 읽고 수식을 원본과 대조했습니다.
- 파일명은 `HJB.pdf`입니다. [3절 5\~6쪽](https://people.duke.edu/~hpgavin/MultivariableControl/HJB.pdf#page=5)의 유도는 Euler-Lagrange 방정식과 코스테이트를 사용합니다. 식 (9)의 $R_{12}=0$, $R_1=Q$, $R_2=R$일 때 식 (12)와 (13)을 수업에 옮겼습니다. 4절은 같은 문자를 다른 행렬에 씁니다. 수업의 HJB 풀이는 [MIT 8장 Basic Derivation](https://underactuated.mit.edu/lqr.html)을 따릅니다.

### lewisgroup.uta.edu

- F. L. Lewis, UT Arlington, [Linear Quadratic Regulator (LQR) State Feedback Design](https://lewisgroup.uta.edu/Lectures/lqr.pdf). 학기는 표시되지 않았습니다. 1998년 저작물의 2019년 9월 16일 개정본입니다. curl로 받은 PDF 10쪽을 pdftotext로 읽고, 그림은 PyMuPDF로 선과 눈금을 추출해 계산 결과와 대조했습니다. 실습의 수레 그림과 곡선은 직접 그렸습니다. `CartLoop`는 5쪽의 설계 단계와 제어 루프를 6\~7쪽의 수치로 다시 계산합니다(2026년 12월 22일).
- [2쪽 식 (5)](https://lewisgroup.uta.edu/Lectures/lqr.pdf#page=2)에서 고정한 이득 $K$가 비용 식에 직접 보이지 않아도 $P$는 그 이득에 따라 달라집니다. [3쪽 식 (6), (7)](https://lewisgroup.uta.edu/Lectures/lqr.pdf#page=3)로 최적 이득을 정한 뒤에는 초기 상태에 따라 비용이 달라집니다.
- [6쪽](https://lewisgroup.uta.edu/Lectures/lqr.pdf#page=6)의 출력 행렬은 $C=[0\;0\;1\;0]$입니다. [8쪽](https://lewisgroup.uta.edu/Lectures/lqr.pdf#page=8)의 `plot(t,y)`는 막대 각도만 그립니다. 수레 위치까지 보려면 `lsim`이 반환한 상태의 첫째 열과 셋째 열을 함께 그려야 합니다. 여기서 `lsim`에 넣은 0은 외부 명령입니다. 상태 피드백은 이미 `Ac`에 들어 있습니다.
- 7쪽의 초기 상태 $[0.1,0,0.1,0]^{\mathsf T}$와 달리 [8쪽](https://lewisgroup.uta.edu/Lectures/lqr.pdf#page=8)과 [10쪽](https://lewisgroup.uta.edu/Lectures/lqr.pdf#page=10) 그래프에서 각도는 0 근처에서 시작합니다. 초기 상태를 $[0.1,0,0,0.1]^{\mathsf T}$로 놓고 각 곡선의 샘플 401개를 대조했습니다. 그림의 세로 눈금에서 읽은 값과 계산값의 차이는 위치에서 0.00052 m, 각도에서 0.00052 rad보다 작았습니다. 원본 그림을 만든 초기 조건은 추정으로 표시했습니다.

### cyberlab.engr.uconn.edu

Krishna R. Pattipati, 코네티컷대학교 ECE 6435, Adv Numerical Methods in Sci Comp, 2008년 가을. 10월 29일 [14강 Riccati Equation: Solution for Optimal Control Problem](https://cyberlab.engr.uconn.edu/wp-content/uploads/sites/2576/2018/09/lecture14.pdf)을 curl로 받았습니다. PDF 28쪽의 텍스트를 추출하고 수식과 원본 화면을 대조했습니다. 아래 쪽수는 PDF 순서입니다. PDF 20쪽의 하단 번호는 18입니다.

- [3\~7쪽](https://cyberlab.engr.uconn.edu/wp-content/uploads/sites/2576/2018/09/lecture14.pdf#page=3)에서 안정한 폐루프를 만드는 이득을 고른 뒤 Lyapunov 방정식으로 비용을 구합니다. 5쪽 끝의 엄격한 부등호는 이미 최적일 때 등호가 성립하므로 $V_{k+1}\preceq V_k$로 읽습니다. 7쪽의 다음 폐루프 행렬은 매번 원래 $A$에서 출발하는 $A-BL_{k+1}$입니다. 이전 폐루프 행렬에서 다시 빼면 이득을 중복 적용합니다.
- 9쪽 마지막 식에서 $PA+AP$는 일반 행렬일 때 6쪽의 $PA+A^{\mathsf T}P$로 고칩니다. [16쪽](https://cyberlab.engr.uconn.edu/wp-content/uploads/sites/2576/2018/09/lecture14.pdf#page=16) 끝의 고정 이득 비용은 17쪽처럼 $V_k=\bar\Phi_k^{\mathsf T}V_k\bar\Phi_k+Q+L_k^{\mathsf T}RL_k$입니다. $V_k$ 다음에 전치행렬을 하나 더 곱하지 않습니다.
- [20\~27쪽](https://cyberlab.engr.uconn.edu/wp-content/uploads/sites/2576/2018/09/lecture14.pdf#page=20)의 Hamiltonian 행렬을 실습 7의 수로 구성했습니다. 20쪽에서 $p=Px$를 시간 $t$로 미분하면 $-\dot P=A^{\mathsf T}P+PA+Q-PSP$입니다. 여기서 $S=BR^{-1}B^{\mathsf T}$입니다. 남은 시간 $\tau=T-t$로 쓰면 좌변은 $dP/d\tau$입니다.
- 21쪽에서 대각합이 0이라는 사실만으로 고유값이 원점에 대칭인 쌍을 이룬다고 할 수 없습니다. 그 위의 $J^{\mathsf T}ZJ=-Z^{\mathsf T}$와 $J^{-1}=J^{\mathsf T}$를 함께 씁니다. 22쪽의 열벡터 $(-b,a)^{\mathsf T}$는 $Z^{\mathsf T}$의 고유벡터이고 대응하는 고유값이 $-\lambda_i$입니다.

### link.springer.com

- Sergio Bittanti, Alan J. Laub, Jan C. Willems 편, [The Riccati Equation](https://link.springer.com/book/10.1007/978-3-642-58223-3), 1991년. DOI `10.1007/978-3-642-58223-3`. 학습자가 지정한 출판사 페이지와 각 장의 HTML을 curl로 받았습니다. 목차와 다음 두 장의 공개 초록을 확인했습니다. 본문은 구독이 필요합니다.
  - Peter Lancaster, Leiba Rodman, [2장](https://link.springer.com/chapter/10.1007/978-3-642-58223-3_2), 11\~51쪽, DOI `10.1007/978-3-642-58223-3_2`. 공개된 식 (2.1)에 $X=P$, $A=0$, $D=-1/2$, $C=-1$을 넣습니다. 식 (2.2)에는 $A=B=Q=1$, $R=2$, $C=0$을 넣습니다. 같은 문자 $C$가 서로 다른 항에 쓰입니다.
  - Alan J. Laub, [7장](https://link.springer.com/chapter/10.1007/978-3-642-58223-3_7), 163\~196쪽, DOI `10.1007/978-3-642-58223-3_7`. 공개 초록에서 invariant subspace를 이용하는 방법의 범위를 확인했습니다. 고유벡터와 이득의 수치는 코네티컷대학교 강의의 행렬에 수업의 값을 넣어 계산했습니다.

- 학습자가 지정한 Van-Truong Nguyen, Harish Garg, [Linear Quadratic Regulators](https://link.springer.com/chapter/10.1007/978-3-032-23361-5_4), 《Underactuated Robot Control》 4장, 51\~56쪽, 2026년 6월 3일. DOI `10.1007/978-3-032-23361-5_4`.
- 출판사 HTML을 curl로 받아 공개 초록과 서지 정보를 확인했습니다. 초록에 나온 pendubot의 운전점 주변 선형화와 모델 정확도에 따른 한계를 설명했습니다. 구독이 필요한 본문의 식, 그림, 모의실험 수치는 확인하지 못했습니다.
- 학습자가 추가한 아래 네 자료는 출판사 HTML의 공개 초록과 서지 정보만 확인했습니다. 본문이 필요한 식이나 성능 비교는 인용하지 않았습니다.
  - Sudath Rohan Munasinghe, [Linear Quadratic Regulator](https://link.springer.com/chapter/10.1007/978-981-97-8167-6_7), 《Optimization and Optimal Control in a Nutshell》 7장, 53\~63쪽, 2024년. DOI `10.1007/978-981-97-8167-6_7`. 유한시간과 무한시간 제어, PID와의 비교가 주제입니다. 초록에 비교 결과는 없습니다.
  - Tomas Björk, Mariana Khapko, Agatha Murgoci, [The Linear Quadratic Regulator](https://link.springer.com/chapter/10.1007/978-3-030-81843-2_3), 《Time-Inconsistent Control Theory with Finance Applications》 3장, 23\~25쪽, 2021년. DOI `10.1007/978-3-030-81843-2_3`. 동적 계획법과 Bellman 방정식의 예로 LQR을 다룹니다.
  - Eugene Lavretsky, Kevin A. Wise, [Optimal Control and Linear Quadratic Regulators](https://link.springer.com/chapter/10.1007/978-3-031-38314-4_4), 《Robust and Adaptive Control》 4장, 177\~245쪽, 2024년. DOI `10.1007/978-3-031-38314-4_4`. 미지의 외란이 있을 때 명령을 따라가는 제어기를 다룹니다.
  - M. V. Khlebnikov, P. S. Shcherbakov, [Linear Quadratic Regulator: II. Robust Formulations](https://link.springer.com/article/10.1134/S0005117919100060), 《Automation and Remote Control》 80권, 1847\~1860쪽, 2019년. DOI `10.1134/S0005117919100060`. 모델 행렬이나 초기 조건이 불확실할 때 가장 불리한 경우의 이차 비용을 줄이는 문제입니다.

### underactuated.mit.edu

- MIT, Russ Tedrake의 Underactuated Robotics, 2024년 봄. [8장 Linear Quadratic Regulators](https://underactuated.mit.edu/lqr.html)의 HTML과 수식을 끝까지 읽었습니다.
- [LQR과 MPC 보충 수업](/lessons/lqr-mpc)에서는 Discrete-time Riccati Equations 절의 이산시간(discrete-time) LQR과 LQR with input and state constraints 절의 입력 제약을 다룹니다.
- 이산시간 Riccati 식에서 $S[n]$으로 $S[n-1]$을 구하면서 같은 $S[n]$으로 $u^\star[n]$을 구합니다. 뒤의 Finite-horizon LQR derivation (general form) 절과 시점을 맞추면 $u^\star[k]$의 이득 $K[k]$는 다음 시점의 $S[k+1]$로 구합니다.
- LQR via Fitted Value Iteration 예제는 최적해가 양의 정부호(positive definite)라고 씁니다. $Q\succeq 0$만으로는 보장되지 않습니다. 예를 들어 $A=1/2$, $B=1$, $Q=0$, $R=1$이면 입력을 늘 0으로 두어 비용이 0이 됩니다. 이때 $S=0$입니다.
- MIT, Russ Tedrake의 Underactuated Robotics [2장 The Simple Pendulum](https://underactuated.mit.edu/pend.html)을 2026년 12월 22일에 curl로 받아 끝까지 읽었습니다. 마지막 수정일은 2026년 10월 11일입니다. 공개 라이선스 표시는 없습니다. [해밀턴 역학 수업](/lessons/hamiltonian-mechanics)에서 약한 모터로 진자를 세우는 실습 다음에 읽을 글로 소개합니다. 에너지를 맞추는 제어(energy-shaping control)를 다음 장에서 소개한다고 쓴 문장이 있지만, 그 내용은 같은 장의 뒤쪽에 있습니다.

### introcontrol.mit.edu

- [MIT 6.3100 Dynamic System Modeling and Control Design, 2024년 가을](https://introcontrol.mit.edu/fall24). 11월 13일 Linear Quadratic Regulator [슬라이드](https://introcontrol.mit.edu/_static/fall24/lectures/Linear_Quadratic_Regulator.pdf) 46쪽과 [배포본](https://introcontrol.mit.edu/_static/fall24/lectures/Linear_Quadratic_Regulator-handout.pdf) 36쪽을 curl로 받아 pdftotext로 읽고 그래프를 PDF에서 확인했습니다.
- [스프링 실습](/lessons/lqr-mpc#mit-response)은 10쪽의 모델과 16쪽의 극점으로 두 위치 응답을 다시 계산했습니다. 17쪽의 제곱 오차 설명을 한 구절 인용하고 위치 비용의 누적값을 SVG로 그렸습니다. 16쪽부터 19쪽은 배포본 14쪽부터 17쪽과 대응합니다. 이 강의와 Berkeley, Stanford EE364b의 인용 구절을 pdftotext, PDFium, PDF.js와 Ghostscript로 대조했습니다.
- 슬라이드 18\~19쪽(배포본 16\~17쪽)은 연속시간(continuous-time) 비용을 적분합니다. 슬라이드 21쪽과 38\~39쪽(배포본 19쪽과 32쪽)은 스프링으로 연결한 두 물체의 움직임을 보여 줍니다. 입력 $u(t)=x_0(t)$는 위쪽 스프링을 매단 지지대의 위치입니다. $R=1$로 두고 $Q$를 $I_4$, $10I_4$, $100I_4$로 키울수록 초기 입력이 커집니다.
- 그래프마다 세로축 눈금이 다르고, 지지대의 그래프는 모델의 $x_0$보다 1만큼 높습니다. 27쪽의 $m=1$, $k=2$, $b=1.4$와 $R=1$로 39쪽과 40쪽의 여섯 실험을 계산하고 지지대의 위치에 1을 더하면 원본 곡선과 맞습니다(2026년 12월 22일). 16쪽의 입력 그래프도 1만큼 높습니다. 수업의 `LqrSpringInput`과 `LqrStateWeights`는 1을 더하지 않은 값을 그립니다. 16쪽에는 $k$, $m$, $b$의 값이 없어 27쪽의 값을 빌렸습니다.

### faculty.eng.ufl.edu

- Sean Meyn이 보관한 [Illinois ECE 555 Control of Stochastic Systems, 2011년 봄 강의 자료](https://faculty.eng.ufl.edu/meyn/wp-content/uploads/sites/671/archive/spm_files/Courses/ECE555-2011/555resources.html)에서 [Course Notes on Optimal Control](https://faculty.eng.ufl.edu/meyn/wp-content/uploads/sites/671/archive/spm_files/Courses/ECE555-2011/555media/PagesFrom515text.pdf) 11쪽을 curl로 받아 pdftotext로 읽었습니다. ECE 515 강의 노트 10장과 11장에서 발췌한 PDF로 저자와 작성일은 표시되어 있지 않습니다.
- 10.2절 식 (10.3)과 그림 10.1(인쇄본 146쪽, PDF 2쪽)은 최적성 원리(principle of optimality)를 설명합니다. 최적 경로의 중간 상태에서 출발해도 남은 경로가 최적입니다. 식 (10.3) 바로 위의 안쪽 최소화 범위는 남은 구간 $[t_m,t_1]$인데 $[t,t_1]$로 적혀 있습니다.

  ![끝 비용이 없는 수업 예입니다. 실선은 첫 입력으로 오차를 4°에서 8/3°로 줄입니다. 종료 시각을 k = 2로 고정하면 남은 한 구간의 최적 입력은 0°이므로 점선은 수평입니다.](../../packages/widgets/src/diagrams/ece515-10-1.svg "figure:ece515-10.1")

- 예제 10.2.1(PDF 4쪽)은 $\dot x=u$에 비용 $u^2+x^4$을 씁니다. 상태의 네제곱이 들어가므로 LQR의 이차 비용과 구분합니다.

### lall.stanford.edu

- Sanjay Lall의 [Stanford EE266 Stochastic Control, 2016년 봄 강의 목록](https://lall.stanford.edu/ee266/lectures.html)에서 [Linear Quadratic Regulator](https://lall.stanford.edu/ee266/lectures/lqr.pdf) 10쪽을 curl로 받아 pdftotext로 읽었습니다. PDF 표지에는 EE365라고 적혀 있습니다.
- 2\~5쪽은 끝 비용의 행렬 $P_T=Q_T$에서 출발해 앞 구간의 이득을 차례로 구합니다. $u_t=K_t x_t$로 쓰므로 $K_t$에 음의 부호가 들어갑니다. 비용 전체에 $1/2$을 곱해도 최적 입력은 같습니다.

### courses.cs.washington.edu

- Chris Mavrogiannis의 [University of Washington CSE 478 Autonomous Robotics, 2020년 겨울](https://courses.cs.washington.edu/courses/cse478/20wi/). 2월 10일 강의 [Linear Quadratic Regulator](https://courses.cs.washington.edu/courses/cse478/20wi/site/resources/lec15_lqr.pdf) 40쪽을 curl로 받아 pdftotext로 읽고 식을 PDF와 대조했습니다. `LqrCostParabola`는 20\~23쪽의 두 포물선을 수업의 joint 값($x_0=4°$, $Q=1$, $R=2$)으로 다시 계산합니다(2026년 12월 22일).
- 19\~25쪽은 끝 비용을 두지 않아 마지막 입력 $u_{T-1}$이 0입니다. 21쪽의 최소화 변수 $u_T$는 $u_{T-1}$이 맞습니다. 22쪽에서 Kalman Gain이라고 부른 $K_{T-2}$는 LQR의 상태 피드백 이득(state feedback gain)입니다. 24쪽도 $K_t$에 음의 부호를 포함합니다.
- 39쪽은 가우스 잡음(Gaussian noise)이 답을 바꾸지 않는다고 씁니다. Stanford EE266 자료 4\~5쪽처럼 상태를 모두 관측하고 매 구간 독립적으로 평균 0인 잡음이 더해지면 최적 이득은 같습니다. 기대 비용은 달라질 수 있습니다.

### www.cds.caltech.edu

- Caltech CDS 110b, 2006년 겨울. Richard M. Murray의 1월 11일 [2강 LQR Control](https://www.cds.caltech.edu/~murray/courses/cds110/wi06/lqr.pdf) 14쪽을 curl로 받아 pdftotext로 읽고 식을 PDF와 대조했습니다.
- 1\~2쪽은 끝 조건 $P(T)=P_1$에서 출발해 연속시간 Riccati 미분방정식을 풉니다. 1쪽의 비용과 미분 결과에 맞추려면 Hamiltonian의 이차항을 $\tfrac12(x^{\mathsf T}Qx+u^{\mathsf T}Ru)$로 써야 합니다.
- 3쪽 Choosing LQR weights의 위치 오차 예에서 $qe^2=1$이 되도록 가중치를 고릅니다. $1\,\mathrm{cm}=0.01\,\mathrm{m}$이므로 미터 단위로 계산하면 $q=1/(0.01)^2=10^4\,\mathrm{m}^{-2}$입니다. 원문은 $(1/100)^2$로 적었습니다.

### textbooks.math.gatech.edu

Georgia Institute of Technology의 공개 교재 사이트입니다.
학습자가 2026년 12월 5일에 보충 자료로 추가했습니다.

- 자료: Dan Margalit, Joseph Rabinoff의 [Interactive Linear Algebra](https://textbooks.math.gatech.edu/ila/)(ILA)입니다. 웹판과 PDF판(455쪽)이 있습니다. 2026년 12월 5일에 받은 PDF판의 날짜는 2019년 6월 3일입니다. 라이선스는 GNU Free Documentation License 1.2 이상입니다. 6장 32절이고, 장 제목은 Systems of Linear Equations: Algebra, Systems of Linear Equations: Geometry, Linear Transformations and Matrix Algebra, Determinants, Eigenvalues and Eigenvectors, Orthogonality입니다.
- 특징: 절마다 화면에서 벡터를 끌어 결과를 보는 데모가 있습니다. 2026년 12월 5일에 센 데모는 156개입니다. 웹판의 예제는 눌러야 펼쳐집니다. 부록 C(Hints and Solutions to Selected Exercises)는 제목만 있고 비어 있습니다.
- 다루지 않는 것: 회전행렬은 평면의 2×2 행렬만 다룹니다. 외적(cross product), 대칭행렬(symmetric matrix)의 성질, 행렬 지수, 미분방정식 $\dot{x} = Ax$는 다루지 않습니다. 이런 내용은 위의 MIT 18.06이나 아래 Erdman의 교재로 보충합니다.
- 쓸 곳: 쪽수는 Modern Robotics 2017년판입니다.
  - 3.1절 예제 3.1.21, 3.2절 예제 3.2.4와 3.2.18: joint가 3개인 평면 로봇 팔을 joint 각도 $(\theta, \phi, \psi)$에서 손의 위치 $(x, y)$로 가는 변환으로 봅니다. 같은 위치에 닿는 joint 각도가 여럿이고, 아주 먼 점에는 닿지 못합니다. 교재 6장 도입부(219쪽)의 해의 개수와 workspace입니다. 수업 1.
  - 3.3절 예제 3.3.8: 평행이동은 원점을 원점으로 보내지 않으므로 선형변환(linear transformation)이 될 수 없습니다. [동차변환행렬](/lessons/homogeneous-transforms#origin-test)(3.3.1절, 정의 3.13, 89쪽)이 성분을 하나 늘리는 이유입니다. 수업 1.
  - 3.4절 정의 3.4.1, 예제 3.4.13, 3.4.27: 합성(composition) $T \circ U$는 $U$를 먼저 적용하고, 순서를 바꾸면 결과가 달라집니다. 평면 회전 두 개의 합성은 각도를 더한 회전입니다. 수업 1의 식 (4.4)와 수업 2의 $e^{A}e^{B} \ne e^{B}e^{A}$.
  - 4.3절 정리 4.3.14와 Remark 4.3.12: $|\det A|$는 부피의 배율이고, 3×3 행렬식의 부호는 오른손 법칙(right-hand rule)으로 정해집니다. 교재 식 (3.20), (3.21)(69쪽). 수업 2.
  - 5.3절 Note 5.3.10, 5.3.11과 5.4절: $A = CBC^{-1}$이면 $A$와 $B$는 좌표계만 다른 같은 작용입니다. 교재 식 (3.45)(81쪽), 명제 3.10 (b)(82쪽), 식 (4.16) 아래의 $[\mathcal{B}_i] = M^{-1}[\mathcal{S}_i]M$(149쪽)의 바탕입니다. 수업 2.
  - 5.1\~5.2절: 고유값, 고유벡터, 특성다항식(characteristic polynomial)을 다룹니다. 교재 5.4절(197쪽)의 조작성 타원체(manipulability ellipsoid)를 읽기 전에 봅니다. 대칭행렬의 성질은 MIT 18.06의 25강, 27강이나 Erdman의 20장, 26장으로 보충합니다.
  - 5.5절 Note 5.5.13: 벡터의 회전각을 $\tan^{-1}(b/a)$로만 구하면 2사분면과 3사분면에서 틀린다고 경고합니다. 수업 1의 $(-3, 4)$ 예와 교재 219쪽의 atan2. 수업 1.
  - 6.1절과 6.4절: 내적을 $x^{\mathsf T}y$로 쓰고(6.1절), 정규직교 집합(orthonormal set)을 다룹니다(6.4절). $R^{\mathsf T}R$의 $(i, j)$ 성분은 $R$의 $i$열과 $j$열의 내적입니다. 그래서 교재 식 (3.17)\~(3.19)(69쪽)의 $R^{\mathsf T}R = I$는 $R$의 열이 정규직교 집합이라는 뜻입니다. 수업 2.
  - 6.3절 예제 6.3.16: 직선 위로의 정사영(orthogonal projection)입니다. 위키백과 Rodrigues' rotation formula 문서가 벡터를 축에 평행한 성분과 수직인 성분으로 나누는 단계입니다. 수업 2.
  - 6.5절 정리 6.5.11: $A$의 열이 선형독립(linearly independent)이면 최소제곱(least squares) 해는 $(A^{\mathsf T}A)^{-1}A^{\mathsf T}b$ 하나입니다. 교재 6.2절의 tall Jacobian에 쓰는 의사역행렬(pseudoinverse) $J^\dagger = (J^{\mathsf T}J)^{-1}J^{\mathsf T}$(229쪽)와 부록 D의 식 (D.1)(598쪽).
- 틀린 곳:
  - 5.3절 예제 5.3.3은 $\begin{pmatrix} -12 & 15 \\ -10 & 13 \end{pmatrix} = CDC^{-1}$이라고 적었습니다. 여기서 $C = \begin{pmatrix} -2 & 3 \\ 1 & -1 \end{pmatrix}$, $D = \begin{pmatrix} 3 & 0 \\ 0 & -2 \end{pmatrix}$입니다. 계산하면 $CDC^{-1} = \begin{pmatrix} -12 & -30 \\ 5 & 13 \end{pmatrix}$이고, 적힌 행렬은 $C^{-1}DC$와 같습니다. 두 행렬이 similar라는 결론은 맞습니다. 5.4절 예제 5.4.3도 같은 식을 다시 씁니다.
  - 6.3절 예제 6.3.31은 $x = (1, 0, 0)$일 때 $x_W = (2, 1, -1)$이라고 적었습니다(PDF판 367쪽). 바로 위의 식에 넣으면 $x_W = \frac{1}{3}(2, 1, -1)$입니다. $(2, 1, -1)$을 쓰면 $x - x_W$가 $W$에 수직이 되지 않습니다.
  - 그 밖의 오류 후보는 그 절을 수업에 쓸 때 다시 확인합니다.
- 가져오는 방법: 2026년 12월 5일 클라우드 세션에서 curl로 받았습니다. 펼쳐지는 예제와 풀이는 `knowl/` 아래의 HTML 조각으로 따로 받습니다. 웹판의 수식은 미리 그린 SVG라서, 글자로 옮길 때는 PDF판과 함께 확인합니다.

### web.pdx.edu

Portland State University의 개인 페이지 도메인입니다.
학습자가 2026년 12월 5일에 John M. Erdman의 [페이지](https://web.pdx.edu/~erdman/)를 보충 자료로 추가했습니다.

- 페이지: Erdman은 이 대학 Department of Mathematics and Statistics의 Emeritus Associate Professor이고, 전공은 Functional Analysis와 Operator Algebras입니다. 페이지에 적힌 마지막 갱신일은 2015년 10월 7일입니다. 연습문제 교재와 강의 노트를 공개합니다.
- 자료: 학부 수준의 세 권을 씁니다. 이 절에서는 각각 LA, CALC, PTAC로 줄여 씁니다.
  - LA: [Exercises and Problems in Linear Algebra](https://web.pdx.edu/~erdman/LINALG/Linalg_licensepage.html), 2014년 7월 13일 판, PDF 196쪽, CC BY-NC-SA 3.0 US. 장마다 Background, Exercises, Problems, 홀수 번 연습문제의 답이 있습니다.
  - CALC: [Exercises and Problems in Calculus](https://web.pdx.edu/~erdman/CALCULUS/CALCULUSlicensepage.html), 2013년 8월 1일 판, PDF 374쪽, CC BY-NC-SA 3.0 Unported.
  - PTAC: [A ProblemText in Advanced Calculus](https://web.pdx.edu/~erdman/PTAC/problemtext_pdf.pdf), 2014년 7월 1일 판, PDF 377쪽, CC BY 4.0.
  - 같은 페이지의 A Companion to Real Analysis와 Functional Analysis and Operator Algebras는 학부 고학년과 대학원 수준이어서 지금은 쓰지 않습니다. Elements of Linear and Multilinear Algebra의 PDF 링크는 2026년 12월 5일에 HTTP 404를 돌려주었습니다.
- 쓸 곳: 쪽수는 Modern Robotics 2017년판입니다.
  - LA 2.3절 Problem 6(13쪽): 평면 회전행렬 $A(\theta)$에 대해 $A(\theta_1)A(\theta_2) = A(\theta_1 + \theta_2)$를 확인합니다. 수업 1에서 링크의 각도가 joint 각도의 합이 되는 이유입니다. 수업 1.
  - LA 2.3절 Problem 7: 거듭제곱이 0이 되는 5×5 행렬로 $e^{A}$와 $\ln(I + A)$를 급수로 정의해 보고, $e^{A}e^{A} = e^{2A}$ 같은 성질이 성립하는지 묻습니다. 교재 식 (3.42)의 급수 정의를 손으로 계산해 보는 문제입니다. 수업 2.
  - LA 3장과 정의 24.1.1: 행렬식과 orthogonal matrix($T^{t} = T^{-1}$)입니다. 교재 식 (3.19)\~(3.21)(69\~70쪽).
  - LA 4장: 내적, 외적, 3차원의 직선과 평면입니다. 교재 식 (3.20)(69쪽)의 $\det M = a^{\mathsf T}(b \times c)$와 수업 2의 외적을 읽기 전에 봅니다. 수업 2.
  - LA 정리 15.1.1(97쪽): $A = S\Lambda S^{-1}$이면 $\dot{u} = Au$의 해는 $u(t) = e^{At}u_0 = Se^{\Lambda t}S^{-1}u_0$입니다. 교재 식 (3.41)과 (3.45)(80\~81쪽)를 합친 결과입니다. 수업 2.
  - LA 20장(Quadratic Forms)과 26장(Spectral Theorem for Real Inner Product Spaces): 교재 5.4절(197쪽)의 manipulability ellipsoid.
  - LA 23\~25장(The Four Fundamental Subspaces, Orthogonal Projections, Least Squares Approximation): 교재 6.2절의 의사역행렬(229쪽)과 부록 D의 식 (D.1)(598쪽).
  - PTAC 27.3절(The Jacobian Matrix), 27.4절(The Chain Rule)과 CALC 28\~29장: 교재 5장 도입부의 자코비안(Jacobian) $J(\theta)$와 식 (5.1), (5.2)(171\~172쪽).
  - CALC 12장(Newton's method 포함)과 PTAC 29장(The Inverse Function Theorem, The Implicit Function Theorem): 교재 6.2.1절의 Newton-Raphson 방법(226\~229쪽).
  - CALC 30.3절 Problems (3)\~(6): 라그랑주 곱수(Lagrange multiplier) 문제입니다. 교재 부록 D(597\~598쪽).
- 틀린 곳:
  - LA 정리 20.1.2(133쪽)는 "$A$가 $n \times n$ 행렬이면" 다섯 조건이 동치라고 씁니다. 바로 위 정의 20.1.1처럼 $A$가 대칭(symmetric)이어야 합니다. 예를 들어 $A = \begin{pmatrix} 1 & -3 \\ 0 & 1 \end{pmatrix}$의 고유값은 모두 1이지만, $x = (1, 1)$에서 $x^{\mathsf T}Ax = -1$입니다.
  - CALC 12.3절 Problem (9)(83쪽)는 $x_1$을 아무 값으로 두어도 $x_{n+1} = \frac{1}{2}(x_n + a/x_n)$이 $\sqrt{a}$로 수렴한다고 씁니다. $x_1 > 0$이어야 합니다. $x_1 < 0$이면 $-\sqrt{a}$로 수렴하고, $x_1 = 0$이면 다음 항을 계산할 수 없습니다.
  - 그 밖의 오류 후보는 그 부분을 수업에 쓸 때 다시 확인합니다.
- 가져오는 방법: 2026년 12월 5일 클라우드 세션에서 curl로 받았습니다. 교재 PDF의 링크는 각 라이선스 페이지에 있습니다. 페이지와 PDF에 적힌 연락처는 저장소에 옮기지 않습니다.

### www.uvm.edu

University of Vermont입니다.

- 자료: Physics 21(2020년 여름) 실험 과목의 [Kinematics 실험 매뉴얼](https://www.uvm.edu/~ldonfort/P21S20/2_Kinematics.pdf)입니다. 실험 담당은 Dr. Donforth입니다. 매뉴얼은 Carolina Biological Supply Company가 2019년에 만든 원격 실험 키트용 문서입니다.
- 고른 이유: [자료 디렉터리](https://www.uvm.edu/~ldonfort/)에서 가장 최근 학기이고, 강의 계획에 적힌 실험 6개의 매뉴얼이 모두 있습니다.
- 틀린 곳: 5쪽에 같은 벡터의 각도가 한 번 51.3°로 적혀 있습니다. 앞뒤 문장의 53.1°가 맞습니다. 11쪽은 가속도가 일정한 운동에서 시간에 따른 속도 그래프가 수평선이라고 적었습니다. 수평선은 속도가 일정한 운동의 그래프이고, 가속도가 일정하면 기울어진 직선입니다. 같은 매뉴얼 14쪽의 유도도 기울어진 직선입니다.
- 수업 1에 쓴 곳: 5쪽의 예입니다. 3 m를 0° 방향으로, 4 m를 90° 방향으로 가면 5 m, 53.1° 방향의 변위가 됩니다.
- 가져오는 방법: curl로 받습니다.

### home.fau.edu

Florida Atlantic University입니다.

- 자료: Yaouen Fily의 PHY2048 강의 노트 [Kinematics](https://home.fau.edu/yfily/web/teaching/General%20Physics/PHY2048%20Lecture%20Notes/PHY2048_2-Kinematics.pdf)입니다. 노트에 적힌 날짜는 2022년 10월 19일입니다.
- 고른 이유: [노트 디렉터리](https://home.fau.edu/yfily/web/teaching/General%20Physics/PHY2048%20Lecture%20Notes/)에 1장 Foundations(2022년 9월), 2장 Kinematics(2022년 10월), 3장 Mechanics(2022년 12월)가 모두 있습니다. 더 최근 판은 없습니다. 노트는 OpenStax University Physics 1권의 절 번호를 함께 적습니다.
- 수업 1에 쓴 곳: 1.1절(변위를 이어 붙이기), 2.1절(평면의 위치 벡터), 2.8절(원 위를 움직이는 점의 위치와 각속도)입니다.
- 가져오는 방법: 2026년 12월 4일에는 curl로 바로 받았습니다. 막히면 `AGENTS.md`의 Retrieval fallback 순서를 따릅니다.

### compmath.korea.ac.kr

고려대학교 도메인(korea.ac.kr)에 있는 강의 자료 사이트입니다.
학습자가 2026년 12월 4일에 학습 참고 자료로 추가했습니다.
`AGENTS.md`의 `.ac.kr` 도메인 규칙에 해당합니다.

- 구성: 첫 페이지가 사이트 맵입니다. 2018년부터 2026년까지 연도별 강의 자료와 프로그래밍 언어(파이썬, 자바스크립트, 리액트 네이티브) 자료를 링크합니다. 확인한 강의 자료의 저작권 표시는 Daeki Yoon입니다.
- [딥러닝 개론 및 연습](https://compmath.korea.ac.kr/deeplearning/index.html): 사이트 맵의 2023년과 2024년에 있습니다. 강의 목표는 파이썬 프로그래밍과 머신러닝에 필요한 수학적 배경 지식을 익히는 것입니다. 파이썬과 NumPy, 퍼셉트론(perceptron), 신경망, 경사하강법, 역전파, 컨볼루션 신경망을 다룹니다. 참고 문서로 "밑바닥부터 시작하는 딥러닝"과 오일석의 "기계학습"을 적었습니다. 사이트 맵에는 응용수학(딥러닝 기초) 2019년, 2021년, 2022년 자료도 있습니다. 2022년 자료의 목차는 딥러닝 개론 및 연습과 같습니다.
- [데이터과학](https://compmath.korea.ac.kr/data-science/index.html): 사이트 맵의 2025년과 2026년에 있습니다. 파이썬 기초, 함수, NumPy 배열 연산과 그래프 그리기, 무작위수를 다룹니다.
- 쓰는 곳: D2L의 기초 내용(파이썬, NumPy, 신경망 기초)을 준비할 때 찾아봅니다. 아직 쓴 수업은 없습니다.
- 가져오는 방법: 2026년 12월 4일 클라우드 세션에서 curl로 바로 받았습니다.

### jinyongjeong.github.io

Jinyong Jeong의 블로그입니다.
학습자가 2026년 12월 4일에 보충 자료이자 용어 규칙 사이트로 추가했습니다.
`AGENTS.md`의 Sources 절에 학습자가 이름으로 추가한 사이트로 적었습니다.

- 글쓴이: [About](https://jinyongjeong.github.io/about/) 페이지에 KAIST 석사 과정(2012\~2014)과 박사 과정(2016\~2020)이 적혀 있습니다. 관심 분야는 SLAM, Localization, Mapping, Place Recognition, Computer Vision, Sensor Fusion 등입니다. 논문 목록에는 Complex Urban Dataset(International Journal of Robotics Research, 2019)이 있습니다.
- 용어 집계에 쓴 글: SLAM 태그 21편, Math 태그 1편, Paper Review 태그 2편, 모두 24편입니다. 개발 환경 글(Ubuntu, Android, Jekyll 태그)은 세지 않았습니다. 수업에 쓸 글은 그때 끝까지 읽습니다.
- SLAM 강의 정리 15편(2017년 2\~3월): 글마다 첫머리에 University Freiburg의 Robot Mapping 강의를 바탕으로 정리했다고 적었습니다. 차례는 Bayes filter, Motion Model & Observation model, Kalman filter and EKF, EKF 예제, EKF SLAM, UKF, EIF, SEIF 2편, Occupancy Grid Maps, Particle Filter and Monte Carlo Localization, Least Squares, Graph-based SLAM 2편, Robust Graph SLAM입니다.
- [SE(3) and SO(3) transformation](https://jinyongjeong.github.io/2016/06/07/se3_so3_transformation/)(Math 태그, 2016년 6월): $GL(3, \mathbb{R})$, $O(3)$, $SO(3)$, [$SE(3)$](/lessons/homogeneous-transforms#se3)의 포함 관계를 짧게 정리합니다.
- 그 밖의 SLAM 글: "Bundle Adjustment의 Jacobian 계산", "Camera Models and distortion", "Opencv Camera model 정리", "IMU Filter (AHRS)", KAIST Urban 데이터셋으로 한 Visual SLAM 비교, Ceres Solver 튜토리얼입니다. IMU Filter와 Ceres Solver 글은 슬라이드와 외부 자료를 가리키는 짧은 글입니다.
- 용어: 글 대부분이 용어를 영어 그대로 씁니다. 대소문자를 가리지 않고 세면 24편에서 Kalman은 69회, 칼만은 0회입니다. Jacobian은 78회, 자코비안은 0회입니다. landmark는 145회, 랜드마크는 0회입니다. 한국어 표기 후보와 맞은 횟수는 [용어집](/lessons/glossary)에 더했습니다.
- 쓸 곳 후보: Modern Robotics 13.4절(Odometry, 2017년판 546쪽)은 오도메트리 추정값을 다른 센서와 함께 칼만 필터(Kalman filter)나 파티클 필터(particle filter) 같은 추정 틀에서 다루는 편이 낫다고만 쓰고, 필터는 설명하지 않습니다. 칼만 필터, 파티클 필터, SLAM 주제에서 이 빈 곳을 강의 정리 글로 채웁니다. SE(3) 글은 교재 3.2.1절(식 (3.19)\~(3.21), 69쪽)과 3.3.1절의 정의 3.13(89쪽) 앞에 놓을 선행지식입니다.
- 수업 3에 쓴 글: 2026년 12월 5일에 SLAM 태그의 두 편을 끝까지 읽었습니다. 교재 예제 3.19(2017년판 95\~97쪽)는 카메라가 자세를 잰다고 가정만 하고 카메라의 모델은 다루지 않습니다. 두 글이 그 빈 곳을 채웁니다.
  - [Opencv Camera model 정리](https://jinyongjeong.github.io/2020/06/19/SLAM-Opencv-Camera-model-%EC%A0%95%EB%A6%AC/)(2020년 6월 19일): $[x\ y\ z]^{\mathsf T} = R[X\ Y\ Z]^{\mathsf T} + t$, $x' = x/z$, $u = f_x x' + c_x$, $v = f_y y' + c_y$로 쓰고, 이미지의 원점은 보통 왼쪽 위에 있다고 씁니다. 정규화 이미지 평면(normalized image plane)은 원점에서 거리가 1인 평면이라고 설명합니다. 렌즈 왜곡을 넣은 식과 fisheye(equidistant) 모델의 식도 있습니다. 수업 3의 핀홀 카메라 모델 절이 축의 방향을 설명하며 인용합니다. 글의 참고 문헌은 OpenCV 문서(docs.opencv.org)입니다.
    - 틀린 곳: 본문 제목이 "[SLAM\} Opencv Camera model 정리"입니다. "global coordinate에서 카메라의 rotation과 translation이 각각 $R$, $t$라면"이라고 쓰지만, 위 식의 $t$는 월드 좌표계의 원점을 카메라 좌표계에서 본 좌표이고 카메라의 위치는 $-R^{\mathsf T}t$입니다. 영문 위키백과 Camera resectioning 문서가 경고하는 혼동과 같습니다. 둘째 식은 $R[X\ Y\ z]^{\mathsf T}$처럼 $Z$를 소문자로 적었습니다. 정규화 이미지 평면의 $x'$, $y'$을 픽셀의 좌표라고 부르는 곳이 있습니다. fisheye 모델의 $u = f_x(x' + ay') + c_x$에서 $a$는 OpenCV의 skew 계수 $\alpha$인데, 같은 절에서 쓴 $a = x/z$와 글자가 같습니다. 오타로 "lay"(ray), "초첨거리", "입시각"이 있습니다.
  - [Camera Models and distortion (Perspective, Fisheye, Omni)](https://jinyongjeong.github.io/2020/06/15/Camera_and_distortion_model/)(2020년 6월 15일): perspective, stereographic, equidistance, equisolid angle, orthogonal 투영의 식($r = f\tan\theta$ 등), unified(omni) 모델, radial distortion과 tangential distortion의 식을 정리합니다. 수업 3의 더 읽을거리에 넣었습니다.
    - 틀린 곳: omni 모델은 새 좌표계의 중심을 $C_\epsilon = (0, 0, \epsilon)$으로 적었지만, 바로 아래 식 $P_\epsilon = (x_s, y_s, z_s + \epsilon)$에 맞는 중심은 $(0, 0, -\epsilon)$입니다. 수업 3의 더 읽을거리에도 적었습니다. $\epsilon$을 정하는 $d$를 conic의 foci라고 부르지만, $d$는 두 초점 사이의 거리입니다. 정규화 이미지 좌표의 점을 픽셀이라고 부릅니다. 수식의 곱셈 기호 몇 개가 위첨자 별표($k_{1}^{*}$)로 보입니다. 오타로 "VIsual", "Catadioptic", "Pincusion"이 있습니다.
    - 부정확한 곳: radial distortion을 렌즈 중앙부와 바깥 영역의 굴절률 차이로 설명합니다. Stanford CS231A 노트 1의 6절과 2025년 3강 슬라이드는 광축에서 멀어질수록 배율이 달라지는 현상으로 설명합니다.
  - 왜곡 모델의 꼴: 두 글은 OpenCV처럼 $x_d = x(1 + k_1r^2 + k_2r^4 + k_3r^6)$으로 곱합니다. CMU 16-385 10강과 Stanford CS231A는 $x'' = x'/\lambda$, $\lambda = 1 + k_1r^2 + \cdots$처럼 나눕니다. 같은 $k_1 > 0$이 두 꼴에서 점을 반대 방향으로 옮깁니다. $k_1 = 0.1$, $r = 0.8$이면 곱하는 꼴은 0.8512, 나누는 꼴은 0.7519입니다. 계수를 옮겨 쓸 때는 어느 꼴인지 먼저 확인합니다.
- 어안렌즈 수업에 쓴 글: 위의 두 글에서 다섯 가지 투영식과, 어안 카메라에 equidistance 모델을 가장 많이 쓴다는 설명을 인용했습니다. Opencv 글처럼 $x/z$와 $y/z$를 먼저 구하면 카메라의 옆이나 뒤에 있는 점은 계산할 수 없습니다. 수업에서는 Usenko 외 4쪽의 설명으로 이 점을 보충했습니다.
- SLAM 수업에 쓴 글: 2026년 12월 22일에 [Graph-based SLAM with Landmark](https://jinyongjeong.github.io/2017/02/26/lec14_Least_square_SLAM_landmark/)와 바로 앞의 두 글(lec12, lec13)의 본문을 끝까지 읽었습니다. 글 속의 그림은 확인하지 않았습니다. 노드는 로봇과 랜드마크의 위치이고 엣지는 오도메트리와 랜드마크 관측입니다. [SLAM 수업](/lessons/slam)의 `SlamGraph`는 이 정의에 수업의 왕복 실습 값을 넣어 계산합니다.
- 가져오는 방법: 2026년 12월 4일 클라우드 세션에서 curl로 바로 받았습니다. robots.txt는 모든 경로를 허용합니다. `tools/terms/crawl.py`가 태그 페이지(`/tag/SLAM/`, `/tag/math/`, `/tag/paper/`)에서 글 주소를 모읍니다.

### www.ultralytics.com, docs.ultralytics.com

Ultralytics의 웹사이트와 문서 사이트입니다.
학습자가 2026년 12월 6일에 수업 4의 요청에서 이름으로 정했습니다.
학습자 원문: "Robot Arm에 YOLO/COCO (https://www.ultralytics.com/)를 적용한 예제 제작".
`AGENTS.md`의 Sources 절에 학습자가 이름으로 추가한 사이트로 적었습니다.

- 자료: 회사가 만든 Python 패키지 `ultralytics`와 사전 학습한 YOLO 모델의 문서, 라이선스, 블로그입니다. 수업 4의 예제(`apps/yolo-arm`)는 `ultralytics` 8.4.228과 YOLO26s의 가중치(`yolo26s.pt`)를 씁니다. 회사가 쓴 자료이므로 설명은 아래 arxiv.org의 논문과 설치한 패키지의 코드로 확인했습니다.
- 읽은 페이지: 2026년 12월 6일에 아래 페이지를 끝까지 읽었습니다. 괄호 안은 페이지에 적힌 수정일이나 게시일입니다.
  - 문서: [YOLO26](https://docs.ultralytics.com/models/yolo26)(2025-09-25 작성, 2026-12-06 수정), [Models](https://docs.ultralytics.com/models)(2026-10-31), [Detect](https://docs.ultralytics.com/tasks/detect)(2026-11-25), [End-to-end detection](https://docs.ultralytics.com/guides/end2end-detection)(2026-12-06), [YOLO26 training recipe](https://docs.ultralytics.com/guides/yolo26-training-recipe)(2026-10-31), [COCO](https://docs.ultralytics.com/datasets/detect/coco)(2026-11-23), [Predict](https://docs.ultralytics.com/modes/predict)(2026-11-27), [Configuration](https://docs.ultralytics.com/usage/cfg)(2026-11-30), [Quickstart](https://docs.ultralytics.com/quickstart)(2026-11-03), [FAQ](https://docs.ultralytics.com/help/FAQ)(2026-11-15), [Privacy](https://docs.ultralytics.com/help/privacy)(2026-10-31), [Contributing](https://docs.ultralytics.com/help/contributing)(2026-11-15).
  - 웹사이트: [License](https://www.ultralytics.com/license)(날짜 없음), [AGPL-3.0 본문](https://www.ultralytics.com/legal/agpl-3-0-software-license)(2025-11-05), [Terms of Service](https://www.ultralytics.com/legal/terms-of-service)(2026-11-30).
  - 블로그: [IoU threshold](https://www.ultralytics.com/blog/iou-threshold-nms)(2026-11-09), [YOLO26의 학습](https://www.ultralytics.com/blog/how-ultralytics-yolo26-trains-smarter-with-progloss-stal-and-musgd)(2026-01-20), [NMS를 없앤 이유](https://www.ultralytics.com/blog/why-ultralytics-yolo26-removes-nms-and-how-that-changes-deployment)(2026-01-21), [YOLO26 소개](https://www.ultralytics.com/blog/meet-ultralytics-yolo26-a-better-faster-smaller-yolo-model)(2026-04-17).
- 수업 4에 쓴 곳: YOLO26의 발표일(2025년 9월 25일, 런던의 YOLO Vision 2025)과 공개일(2026년 1월 14일), one-to-many 헤드(head)와 one-to-one 헤드의 차이, predict의 기본값(`conf` 0.25, `iou` 0.5, `max_det` 1000), `Results`와 `Boxes`의 내용, COCO의 클래스 번호와 데이터 구성(학습용 118,287장, 검증용 5,000장), 라이선스, 사용 통계를 끄는 방법입니다. 클래스 번호(apple 47, orange 49, banana 46, cup 41, sports ball 32, bottle 39)는 문서의 YAML, 설치한 패키지의 `coco.yaml`, 가중치 파일에 저장된 `names` 세 곳에서 같았습니다.
- 코드로 확인한 것: 설치한 8.4.228에서 확인했습니다.
  - predict는 신뢰도가 임계값보다 큰(`>`) 상자만 남깁니다. `iou`의 기본값은 8.4.208(2026년 11월 8일)부터 0.5이고, 그 전에는 0.7이었습니다.
  - 상자의 좌표는 원래 이미지의 픽셀이고, 원점은 왼쪽 위, x는 오른쪽, y는 아래쪽입니다.
  - NumPy 배열은 BGR 순서로 받습니다. MuJoCo가 그린 RGB 배열은 채널 순서를 뒤집어서 넘깁니다.
  - 환경 변수 `YOLO_OFFLINE`을 켜면(`1`, `true`, `yes`, `on` 등) 패키지가 오프라인으로 판단해서 네트워크 확인과 사용 통계 전송을 하지 않습니다. 사용 통계는 기본으로 켜져 있고, `yolo settings sync=False`로 끕니다(Privacy 문서).
- 가중치: 패키지는 `yolo26s.pt`를 GitHub의 [v8.4.0 release](https://github.com/ultralytics/assets/releases/download/v8.4.0/yolo26s.pt)에서 받습니다. 2026년 12월 6일에 받은 파일은 20,422,725바이트이고, SHA-256은 `646f8bc3fe0a656803d95c294f7852321748cb29d13466a1af8862e2db384a1b`입니다. `apps/yolo-arm`은 이 값이 맞을 때만 파일을 씁니다. 가중치 파일 안의 정보는 pickle 명령을 실행하지 않고 읽었습니다. 날짜 2026-01-05, 저장한 패키지 8.3.222, 라이선스 AGPL-3.0, COCO 학습 70 epoch입니다. 가중치는 저장소에 올리지 않습니다.
- 라이선스: 패키지와 가중치는 AGPL-3.0입니다. License 페이지는 AGPL-3.0으로 쓰려면 프로젝트 전체를 AGPL-3.0으로 공개해야 하고, 공개하지 않으려면 Enterprise License가 필요하다고 씁니다. 같은 페이지의 FAQ는 내부 연구에만 써도 같다고 씁니다. AGPL-3.0 본문은 조건을 복사본의 전달(conveying, 2절)과 네트워크로 쓰게 하는 수정본(13절)에 붙입니다. 이 저장소는 AGPL-3.0으로 공개되어 있습니다. 법률 자문은 아닙니다.
- 이용 약관: Terms of Service 7.1(7)은 허락 없이 crawler, scraper 같은 자동화 도구로 서비스와 콘텐츠를 수집하거나 저장하는 것을 금합니다. 그래서 페이지를 하나씩 받아 읽었고, 수업에는 링크만 하고 문서를 옮기지 않았습니다. YOLO26 문서의 댓글에서 Ultralytics 직원은 문서의 그림을 다시 쓰려면 허락이 필요하다고 답했습니다(2026년 11월 17일). 그래서 성능 그래프는 옮기지 않습니다. Terms of Service 14.2는 YOLO 모델의 검출 결과를 쓰기 전에 사용자가 직접 확인할 책임이 있다고 씁니다.
- 틀린 곳과 서로 다른 곳: 2026년 12월 6일에 찾았습니다.
  1. [COCO 문서](https://docs.ultralytics.com/datasets/detect/coco)의 "Test2017: 20,288 test-dev images"는 test-dev(20,288장)와 test2017 전체(40,670장)를 섞었습니다. 같은 페이지의 YAML은 `test-dev2017.txt # 20288 of 40670 images`로 바르게 적었습니다. 수업 4의 더 읽을거리에도 적었습니다.
  2. [Detect 문서](https://docs.ultralytics.com/tasks/detect)는 모델을 최신 release에서 받는다고 쓰지만, 코드는 `v8.4.0` release로 고정되어 있습니다.
  3. [IoU 임계값 글](https://www.ultralytics.com/blog/iou-threshold-nms)은 `max_det`의 기본값을 300, export의 출력을 `(N, 300, 6)`으로 적었습니다. Predict 문서, End-to-end detection 문서, 코드의 `default.yaml`에서 predict와 export의 기본값은 1000입니다. 300은 학습과 검증의 기본값입니다.
  4. 추론에 쓰는 헤드: YOLO26 문서, End-to-end detection 문서, training recipe, 코드는 `nms=False`를 주지 않으면 one-to-many 헤드와 NMS를 씁니다. [YOLO26의 학습 글](https://www.ultralytics.com/blog/how-ultralytics-yolo26-trains-smarter-with-progloss-stal-and-musgd)은 추론에 one-to-one 헤드를 쓰고 one-to-many 헤드는 학습에만 쓴다고 적었습니다. YOLO26 문서도 한 곳에서 one-to-one 헤드를 "the inference-time head"라고 부릅니다. NMS 글의 소제목 "Ultralytics YOLO26 is NMS-free and easy to deploy"는 `nms=False`일 때만 맞고, 같은 글이 바로 뒤에서 그 조건을 적습니다. 아래 YOLO26 논문(6쪽)은 one-to-one 헤드에 "(default)"를 붙였습니다. 수업 4는 설치한 패키지의 동작을 따랐습니다.
  5. 날짜: YOLO26 소개 글은 본문의 날짜가 2025년 9월 25일이지만 게시 정보의 날짜는 2026년 4월 17일이고, 본문에 2026년 1월의 공개가 적혀 있어서 나중에 고친 글입니다. NMS 글(본문 1월 15일, 게시 정보 1월 21일)과 학습 글(1월 19일, 1월 20일)도 두 날짜가 다릅니다.
  6. 이름: 문서는 "Progressive Loss", 두 블로그 글은 "Progressive Loss Balancing (ProgLoss)"이라고 씁니다.
  7. `Boxes` 클래스의 설명은 `xywh`를 "[x, y, width, height]"라고만 쓰고, 속성의 설명과 Detect 문서는 x, y가 중심이라고 씁니다. 코드(`xyxy2xywh`)에서도 중심입니다.
  8. Predict 문서는 `boxes.data`를 "Raw `[x1,y1,x2,y2,conf,cls]`, plus optional track ID"라고 써서 track ID가 끝에 붙는 것처럼 읽힙니다. 코드에서 track ID는 다섯째 열(`[x1,y1,x2,y2,id,conf,cls]`)입니다. 그래서 `.xyxy`, `.conf`, `.cls`, `.id`로 읽습니다.
  9. `save_txt`: Predict 문서와 `default.yaml`은 값이 정규화된다는 것을 적지 않았습니다. 코드는 이미지 크기로 나눈 `xywhn`을 쓰고, 신뢰도는 `save_conf=True`일 때만 씁니다.
  10. YOLO26 문서의 성능 표: 속도는 `nms=False`로 쟀지만 첫 mAP 열은 NMS를 쓴 값입니다. 각주에 CPU의 이름이 없습니다.
  11. STAL: 학습 글은 폭이나 높이가 8 픽셀보다 작은 상자를 16 픽셀로 늘린다고 씁니다. 설치한 코드(`utils/tal.py`)는 두 번째 stride(16 픽셀)보다 작은 변을 늘리므로 8\~16 픽셀인 변도 늘립니다. 학습에만 쓰는 단계입니다.
  12. 기본값의 변화: 8.4.208(2026년 11월 8일) 전에 쓴 자료는 predict의 `iou`를 0.7로 적습니다. 지금의 기본값은 0.5입니다.
  13. 라이선스의 범위: License 페이지의 FAQ(내부 연구에도 적용)는 회사의 정책이고, AGPL-3.0 본문은 위처럼 전달과 네트워크 사용에 조건을 붙입니다. 두 문장을 함께 적습니다.
- 가져오는 방법: 2026년 12월 6일 클라우드 세션에서 curl로 한 페이지씩 받았습니다. 문서 사이트에는 `llms.txt`가 가리키는 Markdown 판(예: `https://docs.ultralytics.com/models/yolo26.md`)도 있습니다. 두 사이트 모두 JavaScript 없이 열리고, robots.txt는 `Allow: /`입니다. release 정보를 GitHub API(api.github.com)로 받으려는 요청은 이 세션의 GitHub 프록시가 HTTP 403으로 막았고, 우회하지 않았습니다. 가중치의 크기와 날짜는 github.com의 내려받기 주소에 보낸 HEAD 요청으로 확인했습니다.

### arxiv.org

논문의 공개 판(preprint)을 모은 사이트입니다.
`AGENTS.md`의 Sources 절이 허용하는 도메인입니다.

- Everardo Rivera-Oliva, [Solving the Riccati Equation](https://arxiv.org/abs/2502.20688v1), arXiv:2502.20688v1, 2025년 2월 28일 제출. curl로 받은 [첫 판 PDF](https://arxiv.org/pdf/2502.20688v1) 10쪽을 pdftotext와 원본 수식으로 대조했습니다. [Riccati 방정식 수업](/lessons/riccati)에서는 6쪽 식 (39)부터 (41)까지의 치환과 8쪽 식 (57)을 직접 미분해 확인했습니다. 실수 범위에서 $q_2$가 음수일 때는 $(\ln|q_2|)'=q_2'/q_2$를 씁니다.
  - 8쪽 식 (60)과 9쪽 식 (67)은 $\beta=0$이라고 쓰였지만 두 예제 모두 4쪽 식 (20)의 지수가 0이므로 $\beta=1$입니다. 9쪽 결론에서 무한급수의 수렴은 다루지 않았다고 밝힙니다. 수업에서는 급수를 쓰지 않고 두 번째 미분이 원래 함수와 같은 경우를 풉니다.
- Midhun T. Augustine, [A Note on Linear Quadratic Regulator and Kalman Filter](https://arxiv.org/abs/2308.15798), arXiv:2308.15798v1, 2023년 8월 30일. [PDF](https://arxiv.org/pdf/2308.15798v1) 12쪽을 curl과 pdftotext로 읽었습니다. 제어 이득은 3쪽 식 (10), 칼만 필터의 보정은 9쪽 식 (40), (45)와 10쪽 식 (46)의 마지막 줄을 사용했습니다. 두 방법을 연결한 LQG는 12쪽 4절에 나옵니다.
  - 6쪽의 확률밀도 설명은 밀도의 값을 1 이하로 제한합니다. 구간 길이가 0.5인 균등분포의 밀도는 그 구간에서 2이고 적분값은 1입니다. 7쪽 식 (24)에서 공분산이 0이므로 독립이라고 결론 내리는 데에는 결합 정규 분포라는 가정이 필요합니다.
  - 9쪽 식 (37)의 둘째 줄에서는 예측한 관측을 계산할 때 대괄호 안에서 입력 항을 뺍니다. 식 (17), (40)처럼 입력 항을 더한 뒤 예측 관측 전체를 측정값에서 빼야 바로 다음 줄처럼 입력 항이 사라집니다.

- Nicolai Wojke, Alex Bewley, Dietrich Paulus, [Simple Online and Realtime Tracking with a Deep Association Metric](https://arxiv.org/abs/1703.07402), arXiv:1703.07402v1, 2017년 3월 21일. 2026년 12월 18일에 curl로 받아 pdftotext로 다섯 쪽을 읽고 [2쪽 식 (1), (2)](https://arxiv.org/pdf/1703.07402#page=2)를 PDF와 대조했습니다. [마할라노비스 거리 실습](/lessons/mahalanobis)에 Deep SORT의 4차원 관측 예를 썼습니다. 원문의 inverse χ² distribution은 상한 9.4877에 맞게 카이제곱 분포의 95% 분위수로 해석합니다.

수업 4에서 처음으로 논문 세 편을 읽고 인용했습니다. 쪽은 PDF의 쪽이고, 세 PDF 모두 인쇄된 쪽 번호와 같습니다.

- Thomas Cohn, Mark Petersen, Max Simchowitz, Russ Tedrake의 [Non-Euclidean Motion Planning with Graphs of Geodesically-Convex Sets](https://arxiv.org/abs/2305.06341)입니다. [arXiv:2305.06341v2](https://arxiv.org/pdf/2305.06341v2)(2023년 5월 11일), DOI [10.48550/arXiv.2305.06341](https://doi.org/10.48550/arXiv.2305.06341)입니다. 2026년 12월 17일에 curl로 초록과 PDF를 받았습니다. pdftotext로 부록까지 14쪽을 읽고 pdftoppm으로 수식과 그림을 대조했습니다. 아래 쪽수는 이 PDF 기준입니다.
  - [3쪽 III-A, III-B절](https://arxiv.org/pdf/2305.06341v2#page=3) 식 (2)는 속력의 적분으로 경로의 길이를 잽니다. 측지선(geodesic)은 짧은 구간마다 최단 경로를 일정한 속력으로 따라갑니다. 두 점 사이의 최단 측지선이 하나뿐이고 그 선분 전체가 집합 안에 있으면 이 논문에서 말하는 강한 측지 볼록성(strong geodesic convexity)을 만족합니다. 이 조건은 집합 안의 모든 두 점에 대해 성립해야 합니다.
  - [5쪽 VI-A절 식 (10), (11)](https://arxiv.org/pdf/2305.06341v2#page=5)은 평탄한 C-Space를 길이가 보존되도록 여러 조각으로 펼쳐 각 선분의 길이를 구합니다. 이웃한 두 조각에서는 같은 형상을 서로 다른 좌표로 표시할 수 있습니다. 두 선분을 이을 때는 앞 선분 끝점을 다음 조각의 좌표로 바꿔 다음 선분의 시작점과 비교합니다.
  - [6쪽 VI-B절](https://arxiv.org/pdf/2305.06341v2#page=6)은 자유공간의 일부만 덮으면 그 안에서만 최적 경로를 찾을 수 있다고 설명합니다. [7쪽 VII-A절](https://arxiv.org/pdf/2305.06341v2#page=7)의 점 로봇은 마주 보는 변을 붙인 정사각형에서 반대쪽으로 넘어갑니다. [14쪽 부록 B.1](https://arxiv.org/pdf/2305.06341v2#page=14)의 평면 로봇 팔 두 번째 예에서는 최적 경로를 따라갈 때도 가운데 joint가 한 바퀴 넘게 돕니다.
  - 5쪽 식 (12) 바로 아래의 연결 조건은 식 (11), (13)처럼 양쪽에 역함수를 써야 합니다. $0\le i<K$에서 $\psi_i^{-1}(x_{i,1})=\psi_{i+1}^{-1}(x_{i+1,0})$입니다. [13쪽 부록 A.1](https://arxiv.org/pdf/2305.06341v2#page=13)에서는 두 점 사이의 거리가 모두 유한하면 완비라고 적었지만, 완비성은 모든 코시 수열(Cauchy sequence)이 그 공간 안에서 수렴한다는 뜻입니다. 예를 들어 열린 구간 $(0,1)$에서 $1/2,1/3,\ldots$의 극한 0은 구간에 없습니다. 같은 쪽 부록 A.3의 마지막 문장은 국소 최솟값이라고 썼지만 바로 앞 부등식에서는 가운데 값이 양 끝값보다 큽니다. 이것만으로도 볼록함수의 중점 조건이 깨집니다.

- Hans R. Künsch의 [Particle filters](https://arxiv.org/abs/1309.7807)는 파티클 필터(particle filter)를 소개하는 논문입니다. _Bernoulli_ 19권 4호(2013년), 1391\~1403쪽, DOI [10.3150/12-BEJSP07](https://doi.org/10.3150/12-BEJSP07)입니다. 2026년 12월 17일에 curl로 초록과 [arXiv:1309.7807v1](https://arxiv.org/pdf/1309.7807v1)(2013년 9월 30일)을 받았습니다. pdftotext로 13쪽을 참고 문헌까지 읽고 주요 식을 원본과 대조했습니다. 아래 쪽수는 arXiv PDF 기준입니다.
  - [3.1절 식 (4)\~(6)](https://arxiv.org/pdf/1309.7807v1#page=3)(3쪽)은 이전 상태에서 다음 상태의 분포를 예측하고 새 관측값으로 보정하는 과정을 설명합니다. [3.3절](https://arxiv.org/pdf/1309.7807v1#page=4)(4쪽)은 이 분포를 파티클과 가중치로 근사합니다. 상태 전이 모델을 따라 움직일 때 파티클을 다시 뽑지 않으면 이전 가중치에 새 관측의 우도(likelihood)를 곱합니다. 알고리즘 1은 이전 가중치에 따라 파티클을 먼저 다시 뽑고 각각 독립적으로 움직입니다. 이때는 새 관측의 우도만으로 가중치를 정합니다.
  - [3.4절](https://arxiv.org/pdf/1309.7807v1#page=5)(5쪽)은 난수 하나로 간격이 같은 점을 찍어 파티클을 다시 뽑는 방법(resampling)을 소개합니다. 가중치가 고른지 판단할 때 유효 표본 수(effective sample size, ESS) $1/\sum_i (W_n^i)^2$를 씁니다. 기준값은 정하지 않습니다. [4.1절](https://arxiv.org/pdf/1309.7807v1#page=6)(6\~7쪽)은 같은 파티클을 여러 번 뽑아 서로 다른 후보가 줄어드는 문제를 다룹니다.
  - 5쪽 첫 문단은 다시 뽑은 뒤의 추정값 분산이 항상 더 크다고 씁니다. 상수 함수를 예로 들면 두 추정값이 일치하므로 분산도 같습니다.
  - 수식에서 확인한 오기입니다. 6쪽의 곱에서 $\hat p_t(y_t\mid y_{1:t})$의 조건은 식 (4)처럼 $y_{1:t-1}$입니다. 9쪽 4.4절의 $g(x_n\mid y_n)$은 식 (11)처럼 $g(y_n\mid x_n)$입니다. 같은 쪽 4.5절에서 새 값을 $q(\theta'\mid\theta)$로 제안하면 수락 비율의 분자는 역방향 $q(\theta\mid\theta')$, 분모는 순방향 $q(\theta'\mid\theta)$를 써야 합니다. 논문은 두 항을 바꿔 적었습니다.

- YOLO v1: Joseph Redmon, Santosh Divvala, Ross Girshick, Ali Farhadi, "You Only Look Once: Unified, Real-Time Object Detection", CVPR 2016. [arXiv:1506.02640v5](https://arxiv.org/abs/1506.02640v5)(2016년 5월 9일, 마지막 판), DOI [10.48550/arXiv.1506.02640](https://doi.org/10.48550/arXiv.1506.02640). 10쪽을 참고 문헌까지 읽었습니다.
  - 수업 4에 쓴 곳: 1절의 robotics 문장(1쪽), $S \times S$ 격자와 신뢰도의 정의, 식 (1)의 클래스별 점수, 7×7×30 출력(2쪽), 상자 좌표의 표현(2\~3쪽), 큰 물체와 칸 경계의 물체에서 생기는 중복 검출을 NMS로 지운다는 2.3절(4쪽)입니다.
  - 논문 안에서 서로 다른 곳: 그림 1의 셋째 단계는 "Non-max suppression"인데, 그림 설명은 신뢰도로 걸러 낸다(thresholds)고 씁니다. 3절(4쪽)은 network가 NMS까지 한꺼번에 한다고 쓰지만, 2.3절과 그림 1은 NMS를 따로 둡니다. 4쪽의 "For the first epochs"는 epoch 수를 적지 않았습니다.

    ![병과 화분이 있는 사진을 448 × 448로 맞춥니다. 신경망을 한 번 통과시키면 각 물체에 두 개씩 후보 상자가 겹칩니다. NMS를 거치면 점수가 더 높은 실선 상자가 하나씩 남습니다.](../../packages/widgets/src/diagrams/yolo-1.svg "figure:yolo-1")

  - 주의: arXiv 초록 페이지의 초록은 v5 PDF의 초록보다 예전 문장입니다. 수업은 PDF를 인용합니다. pdftotext의 기본 출력은 4쪽의 "2-3%"를 줄바꿈 때문에 "23%"로 붙입니다.
- COCO: Tsung-Yi Lin, Michael Maire, Serge Belongie, Lubomir Bourdev, Ross Girshick, James Hays, Pietro Perona, Deva Ramanan, C. Lawrence Zitnick, Piotr Dollár, "Microsoft COCO: Common Objects in Context". [arXiv:1405.0312v3](https://arxiv.org/abs/1405.0312v3)(2015년 2월 21일, 마지막 판), DOI [10.48550/arXiv.1405.0312](https://doi.org/10.48550/arXiv.1405.0312). 15쪽을 끝까지 읽었습니다.
  - 수업 4에 쓴 곳: 일상 Scene에서 물체를 모은 이유(1쪽), 검출은 클래스와 위치를 함께 말하는 일이라는 정의(2쪽), 카테고리(category) 91개와 2014년 공개본의 카테고리 80개(6절, 7쪽)입니다. 이 논문은 COCO의 AP@[.50:.05:.95]를 정의하지 않습니다. 7쪽은 평가 방법을 평가 서버가 완성되면 덧붙인다고 씁니다.
  - 틀린 곳: 2쪽은 카테고리별 개수를 "Fig. 6"에서 보라고 하지만, 그 그래프는 그림 5(a)(7쪽)입니다. 그림 6(8쪽)은 주석을 단 이미지의 예입니다. 8쪽 각주의 "intro"는 "into"의 오타입니다. 참고 문헌 [13]의 저자 칸이 ". Hoiem, D,"로 깨졌습니다. 초록의 "objects types"는 논문의 표현 그대로입니다.

    ![PASCAL VOC는 20종, COCO 2014에서 영역을 표시한 물체는 80종입니다. 사람은 VOC에 1만에서 10만 사이, COCO에 10만에서 100만 사이입니다. 자동차는 각각 1천에서 1만 사이, 1만에서 10만 사이입니다.](../../packages/widgets/src/diagrams/coco-5a.svg "figure:coco-5a")
    ![탁자 위에 컵 두 개와 사과 한 개가 있습니다. 오른쪽에서는 위쪽 컵에 파란색, 아래쪽 컵에 초록색, 사과에 주황색을 칠해 물체 세 개를 구분합니다.](../../packages/widgets/src/diagrams/coco-6.svg "figure:coco-6")

- YOLO26: Glenn Jocher, Jing Qiu, Mengyu Liu, Shuai Lyu, Fatih Cagatay Akyon, Muhammet Esat Kalfaoglu, "Ultralytics YOLO26: Unified Real-Time End-to-End Vision Models". [arXiv:2606.03748v1](https://arxiv.org/abs/2606.03748v1)(2026년 6월 2일, 유일한 판), DOI [10.48550/arXiv.2606.03748](https://doi.org/10.48550/arXiv.2606.03748). 저자는 모두 Ultralytics 소속입니다. 31쪽(본문 1\~17쪽, 참고 문헌 18\~21쪽, 보충 자료 S1\~S7 22\~31쪽)을 끝까지 읽었습니다.
  - 수업 4에 쓴 곳: one-to-one 헤드와 one-to-many 헤드(3.2.1절, 6쪽), one-to-many 헤드의 출력 모양 $(N, n_c + 4, 8400)$, 표 7(14쪽)의 COCO val mAP 50-95입니다. YOLO26s는 one-to-many 헤드와 NMS로 48.6, one-to-one 헤드로 47.8입니다. 8400은 640×640 입력과 stride 8, 16, 32에서 $80^2 + 40^2 + 20^2$입니다. 논문에 적힌 식은 아니고, 4.1절의 stride로 계산한 값입니다.
  - 패키지와 다른 곳: 논문은 one-to-one 헤드에 "(default)"를 붙였지만, 설치한 8.4.228과 문서는 predict의 기본값으로 one-to-many 헤드와 NMS를 씁니다.
  - 빠진 곳: YOLO v1 논문과 COCO 논문을 인용하지 않고(COCO 결과는 Ultralytics 문서를 인용), COCO의 클래스 수, 모델의 공개일, 검출의 신뢰도가 무엇인지 적지 않았습니다.
  - 틀린 곳: 초록의 지연 범위는 단위 앞에 쉼표가 들어가 "11.8,ms"로 깨졌습니다. 보충 자료의 표 S7은 공개한 가중치의 `o2m` 1.00/0.71과 `topk` 8/5를 적었는데, 본문(손실 가중치 0.8에서 0.1로, topk 10과 7/1)은 이 값을 설명하지 않습니다.
  - 같은 이름의 다른 논문: arXiv에는 Ultralytics가 쓰지 않은 YOLO26 분석 논문도 있습니다(arXiv:2509.25164v5, arXiv:2601.12882v2). 첫 쪽만 읽었고 수업에는 쓰지 않았습니다.
- 가져오는 방법: 2026년 12월 6일 클라우드 세션에서 curl로 받고 pdftotext로 글을 뽑았습니다. 줄바꿈의 하이픈과 분수는 `-layout`, `-raw` 출력과 쪽 그림으로 확인했습니다. 논문 검색은 arXiv API(`https://export.arxiv.org/api/query?search_query=all:YOLO26`)를 썼습니다.
- M. Moriconi, [Condition for minimal Harmonic Oscillator Action](https://arxiv.org/abs/2104.07475v1), arXiv:2104.07475v1, 2021년 4월 13일. 6쪽을 끝까지 읽었습니다. 라이선스는 CC BY 4.0입니다. [라그랑주 역학 수업](/lessons/lagrangian-mechanics)의 실습 5에서 용수철에 달린 추의 작용이 최소인 시간이 반주기까지라는 근거로 인용합니다. 실습의 값은 직접 계산했습니다.
- J. Joe Payne, Daniel A. Hagen, Denis Garagic, Aaron M. Johnson, [Multi-Momentum Observer Contact Estimation for Bipedal Robots](https://arxiv.org/abs/2412.03462v2), arXiv:2412.03462v2, 2026년 2월 10일. 8쪽을 모두 읽었습니다. [해밀턴 역학 수업](/lessons/hamiltonian-mechanics)에서 [3쪽 식 (2)\~(5)](https://arxiv.org/pdf/2412.03462v2#page=3)의 momentum observer를 소개합니다. 2 N·m로 밀었을 때 0.02초 뒤에 1.26 N·m가 나오는 예는 수업에서 계산했습니다. 논문의 그림은 싣지 않았습니다. arXiv의 비독점 배포 조건이어서 그림을 다시 쓸 권한은 따로 없습니다.
- Nare Karapetyan, Kelly Benson, Chris McKinney, Perouz Taslakian, Ioannis Rekleitis, [Efficient Multi-Robot Coverage of a Known Environment](https://arxiv.org/abs/1808.02541), IROS 2017, arXiv:1808.02541, DOI 10.1109/IROS.2017.8206000. 2026년 12월 22일에 curl로 받아 7쪽을 끝까지 읽었습니다. arXiv의 라이선스는 CC BY-NC-SA 4.0입니다. [순찰 길 수업](/lessons/eulerian-path)에서 중국인 우체부 문제를 바닥 훑기에 쓴 예로 소개합니다. 실험에 쓴 로봇의 수가 5쪽에는 1, 4, 8, 16, 20, 32대로, 6쪽 표 II의 설명에는 2, 4, 8, 16, 20, 32대로 다르게 적혀 있습니다. 수업에는 이 숫자를 쓰지 않았습니다.
- Adam Heins, Angela P. Schoellig, [Keep It Upright: Model Predictive Control for Nonprehensile Object Transportation with Obstacle Avoidance on a Mobile Manipulator](https://arxiv.org/abs/2305.17484v2), arXiv:2305.17484v2, 2023년 10월 16일. IEEE Robotics and Automation Letters 8(12), 7986\~7993쪽, DOI [10.1109/LRA.2023.3324520](https://doi.org/10.1109/LRA.2023.3324520). 2026년 12월 23일에 curl과 pdftotext로 8쪽을 끝까지 읽었습니다. [물건을 쥐지 않고 옮기는 수업](/lessons/manipulation)에서 쟁반을 기울이는 로봇으로 소개합니다. 가장 큰 가속도 7.9 m/s²는 [1쪽](https://arxiv.org/pdf/2305.17484v2#page=1), 쟁반과 병 사이의 마찰 계수 0.26은 [6쪽 표 I](https://arxiv.org/pdf/2305.17484v2#page=6)에 있습니다. 수평으로 든 쟁반에서 병이 미끄러지는 2.55 m/s²는 0.26에 중력 가속도를 곱해 구했습니다.
- Wanting Jin, Thomas Wiedemann, Han Fan, Achim Lilienthal, Alcherio Martinoli, [Mapping the Wind to Find the Source: Online Physics-Informed Gas Source Localization with Mobile Robots](https://arxiv.org/abs/2611.25067v1), arXiv:2611.25067v1, 2026년 11월 18일. CC BY 4.0입니다. 2026년 12월 22일에 18쪽 가운데 1\~6쪽과, 7\~17쪽에서 측정과 시뮬레이션을 다룬 문단을 읽었습니다.
- [흐름 읽기 수업](/lessons/flow-descriptions)에 쓴 곳: 2쪽은 장애물과 맴도는 공기 때문에 바람의 반대쪽이 틀린 길이 되는 경우를 듭니다. 10쪽 식 (39)는 로봇에 단 풍속계의 값에 로봇의 속도를 더합니다. [11쪽의 네 가지 모의 풍속장](https://arxiv.org/pdf/2611.25067v1#page=11)과 [16쪽의 실험실과 로봇 사진](https://arxiv.org/pdf/2611.25067v1#page=16)을 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)에 따라 PNG로 발췌했습니다. 장애물이 없어도 바람의 방향이 변하면 굴뚝을 비껴간다는 계산은 이 논문에 없고 수업이 직접 한 것입니다.

- Peter G. Doyle, J. Laurie Snell, [Random walks and electric networks](https://arxiv.org/abs/math/0001057v1), arXiv:math/0001057v1, 2000년 1월 11일, 3.02판. 2026년 12월 23일에 curl로 받아 120쪽을 끝까지 읽었습니다. 1쪽에 GNU GPL로 배포한다고 적혀 있습니다. 그림 72개는 스캔입니다. 그 가운데 28번, 34번, 53번, 58번 안의 작은 글자는 읽지 못했습니다. [국소 최소점이 없는 지도 수업](/lessons/harmonic-potential)이 1.2.1절의 문제와 1.2.2절의 증명에서 "목표에 먼저 닿을 확률은 이웃의 평균이고 답은 하나"라는 설명을 가져왔습니다. 같은 자료의 20쪽 계산에서 0.5769로 표시된 값은 앞 단계의 이웃 평균을 다시 구해 0.5469로 표시했습니다.
  - 수업이 소개하는 1.2.4절에서는 20쪽의 .5769가 .5469여야 합니다.
  - 뜻이 뒤집힌 곳은 97쪽입니다. 3차원의 랜덤 워크를 recurrent라고 적었는데 transient가 맞습니다. 73쪽 그림의 $d<3$은 $d\ge3$, 4쪽의 사건 E는 "ends at home"입니다.
  - 그 밖의 잘못: 15쪽의 $2\sqrt{pq}/n$은 $2\sqrt{pq/n}$, 21쪽 $x_b$의 식에 있는 $x_c$는 $x_e$, 27쪽 극한 행렬의 Q는 0, 81쪽의 r은 $r^d$, 93쪽의 $u^k(1-u)$는 $u^{k-1}(1-u)$, 94쪽의 $1/2^n$은 $1/2^{2n}$, 111쪽의 $j_{xy}=j_{yx}$는 $j_{xy}=-j_{yx}$입니다.
- Javier V. Gómez, David Álvarez, Santiago Garrido, Luis Moreno, [Fast Methods for Eikonal Equations: an Experimental Survey](https://arxiv.org/abs/1506.03771v1), arXiv:1506.03771v1, 2015년 6월 11일. 2026년 12월 23일에 curl로 받아 34쪽의 글과 알고리즘을 끝까지 읽었습니다. 그래프의 곡선과 실행 시간은 확인하지 않았습니다. 라이선스는 CC BY 3.0입니다. [국소 최소점이 없는 지도 수업](/lessons/harmonic-potential)의 거리 지도를 2절의 식 (10)\~(12)로 계산합니다. 표를 네 방향으로 번갈아 훑어 채우는 방법은 4절의 Fast Sweeping Method입니다.
  - 4쪽 식 (2)는 분자의 빼기 자리에 쉼표가 찍혀 있습니다. 3쪽의 $(x_i,y_i)$는 $(x_i,y_j)$, 7쪽 식 (13)의 최솟값은 $x_j$에 대해 구합니다.
  - 12쪽 알고리즘 7의 5행은 멈출지 정하는 값을 줄마다 덮어씁니다. 그대로 프로그램을 만들면 벽으로 둘러싼 30×30 지도에서 한 번만 훑고 끝나 784칸 가운데 529칸이 무한대로 남습니다. 앞의 값과 함께 만족할 때만 멈추게 고치면 다섯 번 훑고 Fast Marching과 같은 값이 나옵니다.
  - 식 (16)에는 칸의 크기 h가 빠졌습니다. 21쪽의 4차원 크기 450은 50입니다.

- Raphaël Ségas, Balázs Opra, Léo Ghafari, Thomas Stewart, [From Temperature-Limited to Battery-Limited Legged Locomotion](https://arxiv.org/abs/2611.22231v1), arXiv:2611.22231v1, 2026년 11월 17일. 2026년 12월 23일에 부록과 표까지 끝까지 읽었습니다. 라이선스는 arXiv의 비독점 배포 라이선스입니다. [열과 파동 수업](/lessons/heat-and-waves)이 식 (1)과 Table II의 값(0.494 W/(N·m)², 421 J/K, 종아리 감속비 1.917)으로 Go2 로봇의 모터가 내는 열을 계산합니다. 그림과 표는 옮기지 않았습니다.
- Thomas Ruland, [On the Relation between two Rotation Metrics](https://arxiv.org/abs/1512.04219v1), arXiv:1512.04219v1, 2015년 12월 14일. 2026년 12월 23일에 3쪽을 끝까지 읽었습니다. [대원 수업](/lessons/great-circle)의 실습 3이 식 (6)에서 축이 직각인 경우를 씁니다. 회전 2만 쌍으로 확인했고 틀린 곳은 찾지 못했습니다.

### users.wpi.edu

WPI(Worcester Polytechnic Institute)의 강의 자료입니다.
수업 5, 6을 만들며 2026년 12월 7일에 추가했습니다.

- 강의: RBE 550 Motion Planning입니다. 강사는 Jane (Zhi) Li입니다.
- 고른 학기: 2018년 봄입니다. [L06 Configuration Space](https://users.wpi.edu/~zli11/teaching/rbe550_2018/LectureSlide_PDF/L06-Cspace.pdf)(2018년 1월 31일, 40쪽)와 [L07 Discrete Planning](https://users.wpi.edu/~zli11/teaching/rbe550_2018/LectureSlide_PDF/L07-DiscretePlanning.pdf)(2018년 2월 2일, 57쪽)을 씁니다. 같은 디렉터리의 L01\~L20이 빠짐없이 HTTP 200으로 열리고, L20의 쪽 아래 날짜는 2018년 4월 27일까지 이어집니다. 강의 페이지(`rbe550_2018.html`)는 비어 있고 과제는 올라와 있지 않습니다.
- 다른 학기: 2017년 봄의 [3-Cspace](https://users.wpi.edu/~zli11/teaching/rbe550_2017/slides/3-Cspace.pdf)(2017년 1월 20일, 32쪽)와 4-Discrete Planning(41쪽)을 비교했습니다. 2018년판은 Minkowski sum $A \oplus B = \{a + b \mid a \in A, b \in B\}$, 위상동형(homeomorphism) 슬라이드, 거리 그림, 이산화를 더했고, 포텐셜 함수 복습, L1, L2, L∞ 식, 아래의 틀린 32쪽을 뺐습니다. 그래서 2018년판을 인용합니다.
- 수업 5, 6에 쓴 곳: L06 10쪽($\mathbb{R}^3 \times SO(3)$), 29쪽(homeomorphism), 31쪽(C-Space의 메트릭 조건), L07 38쪽과 41\~43쪽(다익스트라 알고리즘, greedy best-first search, A*)입니다.
- 틀린 곳:
  - L07 44쪽은 허용적인 휴리스틱을 "never overestimate the true cost-to-come"으로 정의합니다. 목표까지 남은 비용이므로 cost-to-go가 맞습니다. 2017년판 4-Discrete Planning 30쪽은 "cost to reach the goal from x"로 맞게 썼습니다. 두 해 모두 $h(x) < h^*(x)$는 $\le$, "$h(x) > 0$ (so $h(G) = 0$ …)"는 $\ge$가 맞습니다. 수업 6은 이 쪽을 인용하지 않습니다.
  - L07 35쪽(2017년판 21쪽)은 BFS가 가장 짧은 경로를 찾는다고 씁니다. 모든 엣지의 비용이 같을 때만 맞습니다(교재 10.2.4.2절).
  - L06 27쪽과 L07 6쪽(2017년판 23쪽)의 "Two paths with the same endpoints is homotopic if one path can be deformed into continuously deformed into the other"는 문장이 깨졌습니다. 두 해 모두 "Euclidian"은 Euclidean의 오타이고, 2017년판 15\~22쪽의 "University of Singapore"는 National University of Singapore입니다.
  - 2017년판 3-Cspace 32쪽은 두 형상의 거리를 $\max_{a \in A} \lVert a(q) - a(q') \rVert =$ $\max_{a \in A} \sqrt{(x - x')^2 + (y - y')^2} +$ $\alpha r_a$로 적었습니다. 현의 길이 $2 r_a \sin(\alpha / 2)$는 호의 길이 $\alpha r_a$ 이하이므로 등호 자리에 $\le$를 써야 합니다. 오른쪽 식은 메트릭이지만 왼쪽의 상한입니다. 2018년판에서는 빠졌습니다.
- 가져오는 방법: 2026년 12월 7일에 학습자 PC에서 curl로 받아 pypdfium2로 글을 뽑았습니다. 그림으로 된 슬라이드는 쪽 그림을 렌더링해 읽었습니다.

### publish.illinois.edu

University of Illinois Urbana-Champaign의 강의 사이트입니다.
수업 5, 6을 만들며 2026년 12월 7일에 추가했습니다.

- 학습자가 추가한 2020년 봄 ECE 470 Introduction to Robotics의 [Lecture 04, particle filters + Kalman filters](https://publish.illinois.edu/ece470-intro-robotics/files/2020/01/sp2020_04-lecture.pdf)는 Katherine Driggs-Campbell이 1월 30일에 강의한 자료입니다. 표지에는 Katie DC라고 적혀 있습니다. curl로 PDF를 받아 pdftotext로 본문을 읽고 pdftoppm으로 44쪽의 그림과 필기를 확인했습니다. 쪽수는 PDF 뷰어 기준입니다.
- 5\~8쪽은 파티클 필터(particle filter)로 복도에서 로봇의 위치를 추정합니다. 8쪽의 문 세 개가 있는 복도는 Daniel Lu의 예입니다. 28\~30쪽은 초음파 측정 전과 10회, 65회 측정 뒤를 비교합니다. 31쪽은 로봇을 갑자기 다른 곳으로 옮겼을 때의 어려움을 다룹니다. 34\~35쪽은 베이즈 필터(Bayes filter)의 예측과 보정을, 37\~44쪽은 선형 가우스 모형의 칼만 필터(Kalman filter)를 설명합니다.
- 6, 7, 32쪽 의사 코드에서 비울 임시 집합은 이번 단계의 $\bar X_t$입니다. 첫 줄의 $\bar X_{t-1}$은 첨자가 잘못됐습니다. 7쪽 3단계에서 $\sigma$를 측정 오차의 표준편차로 쓰면 가중치는 $\exp(-d^2/(2\sigma^2))$에 비례합니다. 슬라이드의 분모 $2\sigma$는 $\sigma$를 분산으로 볼 때 맞습니다.
- 36쪽 손글씨에서 정규 분포의 정규화 상수는 1차원에서 $1/(\sqrt{2\pi}\,\sigma)$, $d$차원에서 $1/((2\pi)^{d/2}|\Sigma|^{1/2})$입니다. 40쪽 맨 아래 식에서 예측에 쓰는 직전 공분산은 42쪽처럼 $\Sigma_{t-1}$입니다.

- 강의: ECE 470 Introduction to Robotics, 2026년 가을입니다. [일정표](https://publish.illinois.edu/ece470-intro-robotics/schedule-fall-2026/)가 강의마다 슬라이드를 링크합니다.
- 고른 학기: 2026년 가을입니다. 기말고사(12월 10\~17일) 전이지만 12월 1일 복습 강의까지 모든 강의의 슬라이드가 올라와 있습니다. 2025년 가을은 일정표가 11월 18일에서 끝나고, 11월 11일 운동 계획 강의에는 슬라이드가 없고, "Motion planning I"은 2025년 봄 파일을 다시 쓰고, 10월 7일\~11월 6일은 Box 링크입니다. 2025년 가을의 [3\~4강 필기본](https://publish.illinois.edu/ece470-intro-robotics/files/2025/09/ECE470FA25Lec34Ann.pdf)(41쪽)은 대부분 손글씨라서 글을 뽑을 수 없습니다.
- 수업 5, 6에 쓴 곳: [1강](https://publish.illinois.edu/ece470-intro-robotics/files/2026/08/ECE470FA26Lec1.pdf)(8월 27일, 34쪽)의 5번 슬라이드, [2강](https://publish.illinois.edu/ece470-intro-robotics/files/2026/08/ECE470FA26Lec2.pdf)(9월 1일, 21쪽)의 3번 슬라이드, [20강](https://publish.illinois.edu/ece470-intro-robotics/files/2026/11/ECE470FA26Lec20.pdf)(11월 10일, 22쪽)의 3, 5, 6, 11, 13, 14, 18번 슬라이드, [21강](https://publish.illinois.edu/ece470-intro-robotics/files/2026/11/ECE470FA26Lec21.pdf)(11월 12일, 26쪽)입니다. 수업 5, 6의 원판 장애물은 20강의 5\~7번 슬라이드를 따랐습니다.
- 슬라이드 번호: 슬라이드 아래에 찍힌 번호입니다. 표지 때문에 PDF의 쪽 번호와 다를 수 있습니다.
- 틀린 곳:
  - 2강 4번 슬라이드는 $\mathbb{R}^n$과 위상이 같지 않은 C-Space에는 어디서나 연속이고 일대일인 명시적 매개변수화가 없다고 씁니다. 지나친 말입니다. $[0, 2\pi)$에서 $\theta \mapsto (\cos\theta, \sin\theta)$는 연속이고 일대일이며, 끊기는 것은 역함수입니다. $\mathbb{R}^1 \times S^1$은 원점을 뺀 평면과 같아서 좌표 한 장으로 덮을 수 있습니다. 맞는 말은 "경계가 없는 콤팩트 다양체(예: $S^1$, $T^2$, $S^2$, $SO(3)$)는 $\mathbb{R}^n$의 열린 집합으로 가는 좌표 한 장(양쪽으로 연속인 사상)으로 덮을 수 없다"입니다. 3번 슬라이드의 "S¹ × S¹ ≠ S². This is why angle coordinates wrap around"도 원인과 결과를 느슨하게 이었습니다.
  - 20강 2, 6번 슬라이드와 21강 2, 19번 슬라이드는 시간 스케일링(time scaling)을 "Lecture 17"에서 찾으라고 씁니다. 그 내용의 덱은 제목이 "Lecture 15 | Trajectory Generation"이고, 16강과 17강 파일은 없으며, "Lecture 15"라는 제목의 덱이 두 개입니다. 일정표의 주 번호는 2에서 5로 건너뛰고, "9.28"을 화요일로 적었지만 2026년 9월 28일은 월요일입니다.
  - 2025년 가을 필기본 1쪽의 "then is the C-space is ℝⁿ?"는 문장이 깨졌습니다. 8쪽은 1816년의 Rodrigues formula를 Ivory–Jacobi formula와 함께 적었는데, 이것은 Legendre 다항식의 공식입니다. 손글씨로 이은 지수 좌표(exponential coordinates)의 회전 공식과는 다른 공식입니다.
- 가져오는 방법: 2026년 12월 7일에 학습자 PC에서 curl로 받아 pypdfium2로 글을 뽑았습니다. 인용한 슬라이드는 쪽 그림을 렌더링해 확인했습니다.

### math.uchicago.edu

University of Chicago 수학과의 여름 연구 프로그램(VIGRE REU) 논문 모음입니다.
수업 5를 만들며 2026년 12월 7일에 추가했습니다.

- 자료: Emily Mackevicius, [Configuration Spaces](https://math.uchicago.edu/~may/VIGRE/VIGRE2009/REUPapers/Mackevicius.pdf)(2009년, PDF 2009년 8월 21일, 11쪽)입니다. 학생 논문이고 동료 심사(peer review)를 거치지 않았습니다.
- 수업 5에 쓴 곳: 4절(9\~10쪽)의 구성만 씁니다. 원 위의 점 두 개의 C-Space는 마주 보는 변을 붙인 정사각형(2차원 토러스)이고, 점 세 개이면 마주 보는 면을 붙인 정육면체(3차원 토러스)입니다.
- 틀린 곳:
  - 9쪽의 "n distinct points is a n-torus"는 초록처럼 이름이 붙고 겹쳐도 되는 점으로 읽어야 맞습니다. 점이 서로 달라야 하면 대각선을 빼야 해서 토러스가 되지 않습니다. 영문 위키백과 Configuration space (physics)가 restricted configuration space라고 부르는 경우입니다.
  - Remark 4.5는 지나치게 일반화합니다. 토러스로 덮이는 것은 경계가 없는 평평한(flat) 다양체뿐이고, 같은 논문의 Construction 4.3은 경계가 있는 Möbius 띠를 만듭니다. "Three-Dimentional"은 오타이고, "fiber product"는 "fiber sum"이 맞습니다.
- 가져오는 방법: 2026년 12월 7일에 학습자 PC에서 curl로 받아 pypdfium2로 글을 뽑았습니다.

### theory.stanford.edu

Stanford의 이론 전산 그룹 서버에 있는 개인 페이지입니다.
수업 6을 만들며 2026년 12월 7일에 추가했습니다.
`AGENTS.md`의 `.edu` 도메인 규칙에 해당합니다.

- 자료: Amit Patel의 [Heuristics](https://theory.stanford.edu/~amitp/GameProgramming/Heuristics.html)입니다. 게임의 경로 찾기를 다루는 "Amit's Thoughts on Pathfinding" 13쪽 가운데 둘째 쪽입니다. 페이지는 "Written in 1997, updated through 2026"이라고 쓰고, 마지막 수정일은 2026년 5월 25일입니다. 강의 자료는 아니고 개인이 쓴 설명입니다. 그래도 격자에서 휴리스틱을 고르는 법을 가장 자세히 다룹니다.
- 수업 6에 쓴 곳: 옥타일 거리의 이름과 식(곧은 걸음 $D = 1$, 대각선 $D_2 = \sqrt{2}$), 움직임에 따른 휴리스틱(4방향은 맨해튼, 8방향은 대각선 거리), 휴리스틱과 비용의 단위 맞추기, 유클리드 거리의 제곱을 휴리스틱으로 쓰지 말라는 경고, 값이 같은 노드를 꺼내는 순서입니다.
- 틀린 곳: 8방향의 휴리스틱을 "Diagonal distance (L∞)"라고 적었습니다. 대각선 비용 $D_2$가 $D$와 같을 때만 L∞(체비쇼프 거리)이고, $D_2 = \sqrt{2}$인 옥타일 거리는 L∞가 아닙니다.
- 확인하지 못한 곳: 휴리스틱이 실제 비용보다 작게 어림하면 그냥 A라고 불러야 한다는 문장("should be called simply A if the heuristic is an underestimate")은 거꾸로 적힌 것으로 보입니다. A*는 algorithm A 가운데 허용적인 휴리스틱을 쓰는 경우를 가리키는 이름입니다. 근거가 검색 결과의 짧은 인용(Trinity College 강의 노트)뿐이고 원문을 열지 못해서 수업에는 옮기지 않았습니다.
- 가져오는 방법: 2026년 12월 7일에 curl로 HTML을 받아 글로 바꿨습니다.

### github.com/google-deepmind/mujoco

- 학습자가 보낸 [Google DeepMind의 wasm 디렉터리](https://github.com/google-deepmind/mujoco/tree/main/wasm)는 MuJoCo의 공식 JavaScript 바인딩입니다. [MuJoCo 실습](/lessons/mujoco-wasm)에서는 [4.2.0](https://github.com/google-deepmind/mujoco/tree/4.2.0/wasm)을 사용합니다. 학기 구분은 없습니다. 2026년 12월 18일에 curl로 [당시 main](https://github.com/google-deepmind/mujoco/tree/7e2a9db839d43a77752e1e120284398a644b99ff/wasm)의 README를 끝까지 읽고 4.2.0 태그, npm 배포본의 README와 일치하는지 확인했습니다.
- [npm 배포 기록](https://registry.npmjs.org/@mujoco%2Fmujoco)의 4.2.0과 [배포 파일](https://registry.npmjs.org/@mujoco/mujoco/-/mujoco-4.2.0.tgz)의 SHA-512를 대조했습니다. [배포 스크립트](https://github.com/google-deepmind/mujoco/blob/4.2.0/.github/workflows/build_steps.sh#L567-L631)는 멀티 스레드용 파일을 `mt/`로 옮기고 단일 스레드용 파일을 패키지 루트에 둡니다. 실습은 이 루트의 `mujoco.js`와 `mujoco.wasm`을 그대로 배포하고 [Apache 2.0](https://github.com/google-deepmind/mujoco/blob/4.2.0/LICENSE) 전문과 포함된 라이브러리의 고지를 함께 제공합니다.
- [공식 테스트](https://github.com/google-deepmind/mujoco/blob/4.2.0/wasm/tests/bindings_test.ts#L1034-L1054)와 같이 `mj_step` 후 `mj_forward`로 현재 위치를 다시 계산합니다. 0, 1, 50, 500, 2500 스텝의 joint 각도를 Python용 MuJoCo 4.2.0으로 대조하고, 같은 각도를 GNU Octave의 Modern Robotics `FKinSpace`에 넣어 끝점 위치를 따로 확인했습니다. 액추에이터 이득, 질량과 시간 간격은 실습에서 정했습니다.

### deepwiki.com

- 학습자가 지정한 [WebAssembly Build](https://deepwiki.com/google-deepmind/mujoco/8.2-webassembly-build)는 DeepWiki가 [2026년 11월 5일의 MuJoCo 소스](https://github.com/google-deepmind/mujoco/tree/b16e0983880f00776e5b9fcf5c18aef2c3cf0705/wasm)를 바탕으로 생성한 참고 자료입니다. 2026년 12월 18일에 curl로 받아 본문과 도식 두 개를 끝까지 확인하고 Google DeepMind의 코드 및 npm 배포본 4.2.0과 대조했습니다.
- [구조](https://deepwiki.com/google-deepmind/mujoco/8.2-webassembly-build#architecture-overview)와 [바인딩 생성](https://deepwiki.com/google-deepmind/mujoco/8.2-webassembly-build#binding-generation-process)에서 C API를 자바스크립트에서 호출하는 과정을 참고했습니다. Python 도구가 C 헤더를 읽어 C++ 바인딩 코드를 만듭니다. Emscripten으로 빌드하면 엔진과 바인딩을 담은 `mujoco.wasm`, 초기화와 호출을 맡는 `mujoco.js`, 타입 검사용 `mujoco.d.ts`를 얻습니다. 구조도의 화살표와 달리 브라우저가 시뮬레이션을 시작할 때 타입 선언 파일을 내려받을 필요는 없습니다.
- [스레드 구성](https://deepwiki.com/google-deepmind/mujoco/8.2-webassembly-build#threading-models)에서 말하는 단일 스레드 기본값은 [npm 패키지의 기본 경로](https://github.com/google-deepmind/mujoco/blob/4.2.0/wasm/package.npm.json)에서 확인했습니다. [공식 README](https://github.com/google-deepmind/mujoco/blob/4.2.0/wasm/README.md#build-from-source)에도 별도 설정 없이 빌드하면 단일 스레드라고 적혀 있습니다. 그러나 [4.2.0의 최상위 CMake 설정 54\~64행](https://github.com/google-deepmind/mujoco/blob/4.2.0/CMakeLists.txt#L54-L64)에서 소스 빌드 기본값은 `ON`입니다. 직접 단일 스레드용으로 빌드하려면 `-DMUJOCO_WASM_THREADS=OFF`를 명시합니다.
- [가상 파일 시스템](https://deepwiki.com/google-deepmind/mujoco/8.2-webassembly-build#asset-management-and-vfs)에서 예로 든 `FS.writeFile`은 Emscripten의 파일 시스템에 쓰는 함수입니다. MuJoCo의 `MjVFS`는 메시 같은 외부 파일을 따로 등록해 전달하는 객체입니다. [공식 테스트](https://github.com/google-deepmind/mujoco/blob/b16e0983/wasm/tests/bindings_test.ts#L2716-L2757)처럼 외부 파일이 없는 모델은 XML 문자열을 바로 읽을 수 있습니다.
- [빌드와 테스트](https://deepwiki.com/google-deepmind/mujoco/8.2-webassembly-build#build-test-and-ci-workflow)가 시간 진행 예로 연결한 [117\~140행](https://github.com/google-deepmind/mujoco/blob/b16e0983/wasm/tests/bindings_test.ts#L117-L140)은 모델을 읽고 테스트를 준비하고 정리하는 코드입니다. [354\~360행](https://github.com/google-deepmind/mujoco/blob/b16e0983/wasm/tests/bindings_test.ts#L354-L360)에서 실제로 `mj_step`으로 시간을 진행하고 `mj_forward`로 계산값을 다시 구합니다.
- [메모리 관리](https://deepwiki.com/google-deepmind/mujoco/8.2-webassembly-build#buffer-api-and-memory-management)의 `GetView()`는 npm 4.2.0 실행 결과와 일치합니다. [README 317\~337행](https://github.com/google-deepmind/mujoco/blob/4.2.0/wasm/README.md#L317-L337)의 `getView()`와 배열을 인수로 받는 생성자는 이 버전의 타입 선언과 다릅니다. [공식 테스트](https://github.com/google-deepmind/mujoco/blob/4.2.0/wasm/tests/bindings_test.ts#L141-L166)는 원소 개수를 인수로 주거나 `DoubleBuffer.FromArray(...)`를 씁니다.
- [MuJoCo 수업](/lessons/mujoco-wasm)의 `WasmBuildFiles`는 빌드할 때 만드는 파일과 실행할 때 받는 파일의 순서를 새로 그린 도해입니다. 2026년 12월 22일에는 DeepWiki가 curl에 HTTP 429와 브라우저 확인 화면을 돌려주어 다시 열지 못했습니다. 파일과 순서는 MuJoCo 4.2.0의 공식 README, CMake 설정과 바인딩 생성 스크립트로 확인했습니다.

### www.math.utah.edu

- Andrej Cherkaev, [Introduction to Lagrangian mechanics](https://www.math.utah.edu/~cherk/teach/5500-19/3-19.pdf), University of Utah, M-5500/6880-001 Calculus of Variations, 2019년 봄 학기. 12쪽을 끝까지 읽고 쪽마다 그림으로도 확인했습니다. 강의 이름과 학기는 [강의 페이지](https://www.math.utah.edu/~cherk/teach/5500-19/5500-19.html)에서 확인했습니다. 이용 조건이 적혀 있지 않아 링크만 싣습니다.
- [라그랑주 역학 수업](/lessons/lagrangian-mechanics)은 1쪽에서 작용이 언제나 최소는 아니라는 설명을 인용합니다. 같은 쪽은 두 에너지의 차이를 작용이라고 부르고 적분에 $dx$를 적었습니다. 그 차이가 Lagrangian이고, 시간 $t$로 적분한 값이 작용입니다.
- 이 노트의 식은 다시 계산한 뒤에 쓰십시오.
  - 2쪽 예 1.2의 힘은 두 물체를 서로 밀어내는 부호입니다. 중력은 당기는 힘입니다.
  - 3쪽 용수철 사슬의 운동방정식 $M\ddot x=P^TCPx$에는 음의 부호가 빠져 있습니다.
  - 5쪽 예 1.4의 해와 주기 $2\pi$는 틀렸습니다. 주기는 $4\pi\sqrt{a/g}$입니다.
  - 10쪽 예 2.2의 조건 $r>c\pi$는 $r>\pi/c$입니다.

### mujoco.readthedocs.io

MuJoCo의 공식 문서입니다. Copyright DeepMind Technologies Limited라고 표시되어 있습니다.

- [Fluid forces](https://mujoco.readthedocs.io/en/stable/computation/fluid.html)를 2026년 12월 22일에 curl로 받아 끝까지 읽었습니다. XML reference에서는 `option`의 wind, density, viscosity와 `geom`의 fluidshape, fluidcoef만 확인했습니다. [흐름 읽기 수업](/lessons/flow-descriptions)의 바람에 실려 가는 공이 이 힘을 씁니다. 문서는 제대로 된 유체 시뮬레이션이 MuJoCo의 범위 밖이라고 밝힙니다.
- 틀린 곳: 타원체 모델 부분은 $\beta$를 매질의 동점성계수(kinematic viscosity)라고 부르고 물의 값을 $0.89\times10^{-4}$ m²/s로 적습니다. 힘의 식에는 점성계수(dynamic viscosity, Pa s)가 들어가야 단위가 맞고, XML reference도 공기 0.00002, 물 0.0009로 적습니다. 실습은 공기의 점성계수를 씁니다.
- MuJoCo 문서의 [Computation](https://mujoco.readthedocs.io/en/stable/computation/index.html), 2026년 12월 22일의 stable 판. General framework, Numerical integration, Inverse dynamics를 읽었습니다. 문서의 라이선스는 google-deepmind/mujoco 저장소의 README에 CC BY 4.0으로 적혀 있습니다. [라그랑주 역학 수업](/lessons/lagrangian-mechanics)은 `mj_inverse`와 `qfrc_bias`의 뜻, 기본 적분 방법인 `Euler`가 반암시적이라는 설명을 여기에서 가져왔습니다. 식 (8.10)의 토크와 `mj_inverse`의 토크가 같은지는 MuJoCo 4.2.0에서 확인했습니다.
- [MuJoCo 문서](https://mujoco.readthedocs.io/en/stable/computation/index.html#numerical-integration)의 Computation 장 가운데 Numerical integration 절을 2026년 12월 22일에 curl로 받아 끝까지 읽었습니다. [XML 문서의 energy 플래그](https://mujoco.readthedocs.io/en/stable/XMLreference.html#option-flag-energy) 설명도 확인했습니다. [해밀턴 역학 수업](/lessons/hamiltonian-mechanics)의 MuJoCo 실습에 썼습니다.
- 절의 첫 문단은 적분 방법이 넷이라고 적었지만, 같은 절의 목록에는 `Euler`, `RK4`, `implicit`, `implicitfast`, `discrete` 다섯 가지가 있습니다. 4.2.0의 `mjtIntegrator`에도 다섯 개가 있습니다.
- 문서는 에너지가 보존되는 시스템에서 간격을 4분의 1로 줄인 다른 방법보다 `RK4`가 낫다고 합니다. joint가 둘인 팔을 5초 떨어뜨리면 그대로입니다. 진자를 1시간 흔들면 0.1초 간격의 RK4에는 9.81 J 가운데 7.47 J만 남고, 0.025초 간격의 반암시적 오일러는 9.48 J과 10.16 J 사이에 머뭅니다.
- 문서 아래에는 DeepMind Technologies Limited의 저작권 표시가 있고, 저장소의 README는 문서에 CC BY 4.0을, 코드에 Apache-2.0을 적용합니다.

### personalrobotics-files.cs.washington.edu

University of Washington의 Personal Robotics Lab이 논문 파일을 올리는 주소입니다. [연구실의 논문 소개 쪽](https://personalrobotics.cs.washington.edu/publications/zucker2013chomp/)에서 이 PDF로 이어집니다.

- Matt Zucker 외 7명, [CHOMP: Covariant Hamiltonian Optimization for Motion Planning](https://personalrobotics-files.cs.washington.edu/zucker2013chomp.pdf), The International Journal of Robotics Research 32(9-10), 2013, 1164\~1193쪽, DOI 10.1177/0278364913488805. [CHOMP 수업](/lessons/chomp)의 식 (1), (2), (3), (11), (12), (19), (21)과 쪽 번호는 이 논문을 따릅니다. PDF의 쪽 번호는 인쇄된 쪽에서 1163을 뺀 수입니다.
- 가져오는 방법: 2026년 12월 22일 클라우드 세션에서 curl로 30쪽을 모두 받아 끝까지 읽었습니다. 식이 있는 쪽은 그림으로도 확인했습니다. 저자가 www.ri.cmu.edu에 올린 [원고](https://www.ri.cmu.edu/pub_files/2013/5/CHOMP_IJRR.pdf)(45쪽)와도 대조했습니다.
- 라이선스: 첫 쪽에 "© The Author(s) 2013"과 SAGE의 이용 허락 주소가 있습니다. 그림은 옮기지 않았습니다. 수업의 그림은 식으로 다시 계산했습니다.
- 틀린 곳:
  - 1169쪽 그림의 오른쪽에서 장애물에서 멀어지는 화살표에 $\nabla c$라고 적혀 있습니다. 그 방향은 $-\nabla c$입니다.
  - 1170쪽 식 (6)의 부분적분은 $\bar\xi'$와 $\bar\xi$의 자리가 바뀌어 있습니다. 바로 뒤의 식 (7)은 맞습니다.
  - 1171쪽 식 (16)의 합은 $t=1$에서 $n+1$까지로 적혀 있습니다. 0에서 $n$까지가 맞습니다. 식 (2)와 같아지려면 $\Delta t$도 곱해야 합니다.
  - 1174쪽 식 (20)의 오른쪽에는 물체마다 거리를 구하는 함수가 빠져 있습니다. 그대로 읽으면 오른쪽이 점이 되어 왼쪽의 거리와 맞지 않습니다.
  - 1174쪽 식 (21)의 가운데 조건은 $0<D\le\varepsilon$입니다. $D=0$이 빠져 있습니다. 2009년 논문의 4쪽은 $0\le D\le\varepsilon$으로 바르게 적었습니다.
  - 1177쪽과 1178쪽의 3단계는 새 경로를 확률 $p(\xi_{t+1},\gamma_{t+1})/p(\xi_t,\gamma_t)$로 버린다고 적습니다. 이 확률로 받아들여야 원하는 분포가 나옵니다.
  - 1180쪽의 목표 집합을 다루는 갱신 식은 마지막 항의 부호가 반대입니다.
  - 1183쪽의 19.7 %는 표 1의 값으로 계산하면 19.4 %입니다.
- [해밀턴 역학 수업](/lessons/hamiltonian-mechanics)은 Zucker 외 논문의 [1177쪽](https://personalrobotics-files.cs.washington.edu/zucker2013chomp.pdf#page=14)에서 가상 운동량을 소개합니다.

### www.mit.edu

- 학습자가 보낸 [Hamiltonian operator 노트](https://www.mit.edu/~ashrstnv/hamiltonian.html)입니다. 계정 이름은 ashrstnv이고 저자의 이름은 없습니다. 페이지에는 2025년 10월 21일에 생성했다고 적혀 있습니다. 색인 페이지는 강의와 교재를 바탕으로 했으며 정확한 출처를 달지 않는다고 밝힙니다. 이용 조건은 적혀 있지 않습니다.
- 양자역학의 연산자를 다루므로 [해밀턴 역학 수업](/lessons/hamiltonian-mechanics)에서는 같은 이름의 다른 개념으로만 소개합니다. 교환자 계산의 $+1/\hbar^2$은 $(-i/\hbar)^2=-1/\hbar^2$이므로 음의 부호여야 합니다. 결과가 0이어서 결론은 달라지지 않습니다.

### discrete.openmathbooks.org

Oscar Levin의 공개 교재 _Discrete Mathematics: An Open Introduction_입니다. 학기 구분은 없습니다. 2026년 12월 22일에 curl로 받아 읽었습니다.

- [2판 4.4절 Euler Paths and Circuits](https://discrete.openmathbooks.org/dmoi2/sec_paths.html): 본문, 그림 16개, 연습문제 11개와 풀이를 끝까지 읽었습니다. 라이선스는 CC BY-SA 4.0입니다. [순찰 길 수업](/lessons/eulerian-path)의 참고 자료에서 차수를 세는 연습으로 소개합니다.
- [4판 2.4절 Euler Trails and Circuits](https://discrete.openmathbooks.org/dmoi4/sec_gt-paths.html): 2024년 8월판을 2026년 10월 15일에 다시 만든 페이지입니다. 절 전체와 뒤에 모은 이 절의 풀이와 힌트를 읽었습니다. 라이선스는 CC BY-NC-SA 4.0입니다.
- 2판에서 고쳐 읽을 곳:
  - 연습문제 앞의 마지막 문단은 해밀턴 경로를 찾는 문제가 컴퓨터로 풀기에 너무 어렵다고 합니다. 모든 그래프에서 빠르게 답하는 방법이 알려지지 않았다는 뜻입니다. 4판은 이 문장에 "in general"을 더했습니다.
  - 6번 풀이는 모든 $n$에서 완전 그래프 $K_n$에 해밀턴 회로가 있다고 합니다. 회로는 $n\ge3$일 때만 있습니다. 같은 풀이의 "subgroup"은 "subgraph"입니다.
  - 7번 풀이의 조건 $m=n$에는 $n\ge2$가 더 필요합니다. 5번 풀이는 $m$과 $n$이 모두 홀수이면 오일러 경로가 없다고 하지만 $K_{1,1}$에는 있습니다. 4판은 5번, 6번, 7번의 풀이를 싣지 않습니다.

### xlinux.nist.gov

NIST의 _Dictionary of Algorithms and Data Structures_입니다. 편집자는 Paul E. Black입니다.

- [Chinese postman problem](https://xlinux.nist.gov/dads/HTML/chinesePostman.html) 항목을 2026년 12월 22일에 curl로 받아 끝까지 읽었습니다. 2020년 11월 2일에 고친 판입니다. 본문의 저작권은 CRC Press에 있습니다. [순찰 길 수업](/lessons/eulerian-path)에서 쓰레기차와 통학 버스의 예를 소개합니다. 틀린 곳은 찾지 못했습니다.

### people.csail.mit.edu

MIT CSAIL 연구자의 홈페이지입니다.

- [Eulerian Video Magnification](https://people.csail.mit.edu/mrub/evm/)은 Hao-Yu Wu, Michael Rubinstein, Eugene Shih, John Guttag, Frédo Durand, William T. Freeman이 SIGGRAPH 2012에 발표한 연구의 페이지입니다. [흐름 읽기 수업](/lessons/flow-descriptions)이 영상 처리에서도 두 관점의 이름을 쓰는 예로 소개합니다.
- 읽은 방법: 2026년 12월 22일에 페이지와 8쪽짜리 [논문](https://people.csail.mit.edu/mrub/papers/vidmag.pdf)을 curl로 받아 끝까지 읽었습니다. 2012년 6월 18일의 정오표는 그림 두 개와 낱말 하나를 고치며, 수업에 쓴 내용과 관계없습니다.
- 이용 조건: 공개 라이선스를 찾지 못했습니다. 그림과 영상을 옮기지 않고 링크만 답니다.

### oceanservice.noaa.gov

미국 해양대기청(NOAA) National Ocean Service의 교육 페이지입니다.

- [Currents Tutorial의 How are currents measured?](https://oceanservice.noaa.gov/education/tutorial_currents/06measure1.html) 여섯 쪽을 2026년 12월 22일에 curl로 받아 끝까지 읽었습니다. [흐름 읽기 수업](/lessons/flow-descriptions)이 해류를 재는 두 방법의 이름(Lagrangian measurement, Eulerian measurement)을 이 페이지에서 확인했습니다.
- 틀린 곳: 첫 쪽은 물이 지나는 길을 처음 기술한 수학자를 라그랑주라고 씁니다. 영문 위키백과의 History 절과 Price의 글 12쪽은 두 방법을 모두 오일러가 먼저 썼다고 밝힙니다. 이 내용은 수업 본문에 적었습니다. 둘째 쪽은 1노트를 초속 20.251969인치로 적는데, 계산하면 20.2537인치입니다.
- 이용 조건: [안내 페이지](https://oceanservice.noaa.gov/disclaimer.html)는 따로 표시하지 않은 자료를 공공 정보로 보고 나누거나 복사할 수 있다고 씁니다.

### www.ndbc.noaa.gov

NOAA National Data Buoy Center의 자료 설명 페이지입니다.

- [Measurement Descriptions and Units](https://www.ndbc.noaa.gov/faq/measdes.shtml)를 2026년 12월 22일에 curl로 받아 끝까지 읽었습니다. [흐름 읽기 수업](/lessons/flow-descriptions)이 두 관점의 기록을 비교할 때 썼습니다. 묶어 둔 부표의 표에는 위치 열이 없고, 떠다니는 부표와 무인 수상정의 표에는 줄마다 `LAT`와 `LON`이 있습니다.
- 이용 조건: 페이지에 적혀 있지 않습니다. 표를 옮기지 않고 링크만 답니다.

### www2.whoi.edu

Woods Hole Oceanographic Institution의 James F. Price가 쓰는 홈페이지입니다.

- 동영상 [basinmovie.mp4](https://www2.whoi.edu/staff/jprice/wp-content/uploads/sites/199/2022/06/basinmovie.mp4)(466 KB, 약 3초)는 Price의 글 15쪽 그림 5의 설명에 링크된 해류 계산입니다. 고정된 화살표, 떠다니는 조각, 두 가지를 겹친 화면이 차례로 나옵니다. 2026년 12월 22일에 받아 화면을 직접 확인했습니다. [흐름 읽기 수업](/lessons/flow-descriptions)이 링크합니다.
- 이용 조건: 파일과 설명에 적혀 있지 않습니다. 옮기지 않고 링크만 답니다.

### moveit.picknik.ai

PickNik Robotics가 관리하는 MoveIt 2의 공식 문서입니다. [CHOMP 수업](/lessons/chomp)의 실습 5와 설정값, PC 실습에 썼습니다. 학기 구분은 없습니다.

- 읽은 곳: [CHOMP 문서](https://moveit.picknik.ai/main/doc/how_to_guides/chomp_planner/chomp_planner_tutorial.html)(Rolling판)를 2026년 12월 22일에 curl로 받아 끝까지 읽었습니다. 원본은 [moveit2_tutorials](https://github.com/moveit/moveit2_tutorials)의 커밋 `2cdf951`입니다. 설정 19개를 설명합니다.
- 라이선스: 쪽 아래에 "© Copyright 2026, PickNik Robotics."가 있습니다. 원본 저장소는 BSD 3-Clause입니다. 그림은 옮기지 않았습니다.
- 확인한 방법: 문서의 설명을 MoveIt 2.15.2의 소스 코드(`moveit_planners/chomp`), Panda 예제의 `chomp_planning.yaml`, 공식 이미지 `moveit/moveit2:lyrical-release`에서 실행한 결과와 대조했습니다. CHOMP의 소스 파일 여덟 개는 2.15.2와 2.15.3에서 같습니다.
- 틀리거나 오해하기 쉬운 곳:
  - `trajectory_initialization_method`가 `trajectory_initializaiton_method`로 적혀 있습니다. 그대로 옮겨 적으면 무시됩니다.
  - `use_hamiltonian_montecarlo`도 설정 파일의 이름 `use_hamiltonian_monte_carlo`와 다릅니다. 이 값은 읽는 코드가 없습니다.
  - `obstacle_cost_weight`가 1.0이면 반드시 지키는 조건이 된다고 하지만 비용에 곱하는 수입니다.
  - `ridge_factor`를 잡음이라고 하지만 행렬의 대각선에 더하는 정해진 수입니다.
  - `use_stochastic_descent`가 더 빠르고 반드시 수렴한다고 합니다. 기둥을 30 cm에 두고 세 번씩 계획했을 때 켜면 121\~161번, 끄면 11번 반복했습니다.
  - `fillTrajectory`로 OMPL의 경로에서 시작하는 방법은 2.15.2에서 `No input trajectory specified` 오류로 끝납니다.
  - `chomp_demo.launch.py`로 가는 링크는 404로 끝납니다.
- 실행한 것: Ubuntu 24.04의 Docker에서 가상 화면으로 수업의 명령을 끝까지 실행했습니다. Windows의 WSL에서는 컨테이너가 연 창이 PC 화면에 뜨는 것까지 확인했습니다. 이 이미지는 아직 WSL에서 실행하지 못했습니다. 경로의 기록은 [기록 프로그램](https://github.com/Kwangseok-Won/ai-robotics-study/blob/main/tools/moveit-chomp/README.md)으로 만들었습니다.

### mathcs.clarku.edu

- Clark University, David E. Joyce, Dave's Short Trig Course의 [The Laws of Cosines and Sines](https://mathcs.clarku.edu/~djoyce/trig/laws.html). 학기 표시가 없는 강의 노트이고 쪽 아래에 1996년과 1997년이 적혀 있습니다. 학습자가 2026년 12월 23일에 보냈고, 같은 날 curl로 받아 끝까지 읽었습니다. [삼각형으로 joint 각도 구하기 수업](/lessons/arm-triangles)과 [삼각측량 수업](/lessons/triangulation)이 두 법칙의 증명을 읽을 곳으로 소개합니다.
- 증명은 맞습니다. "the angle C is an acute triangle"의 triangle은 angle로, "Pythagorean identity"는 피타고라스 정리로 읽습니다.
- 같은 강의의 oblique.html에는 틀린 값이 있습니다. $\arccos 0.2$는 78.69°로 적혀 있는데 78.463°가 맞습니다. 세 변이 5, 6, 10인 삼각형에서 가장 큰 각은 129.237°로 적혀 있는데 130.542°가 맞습니다. 수업은 이 쪽으로 보내지 않습니다.
- [저작권 안내](https://mathcs.clarku.edu/~djoyce/trig/copyright.html)는 링크와 고치지 않은 사본의 무료 배포를 허락합니다. 수업은 링크만 하고 내용은 새로 썼습니다.

### courses.csail.mit.edu

- MIT 6.141 Robotics: Science and Systems I, 2014년 봄, Seth Teller의 [강의 12 Localization](https://courses.csail.mit.edu/6.141/spring2014/pub/lectures/Lec12-Localization.pdf), 2014년 3월 17일. 2009년부터 2014년까지 찾은 학기 가운데 가장 최근 것입니다. 2026년 12월 23일에 curl로 받아 16쪽을 끝까지 읽었습니다. 이용 조건 표시가 없어서 그림은 옮기지 않고 실습으로 다시 만들었습니다.
- [삼각측량 수업](/lessons/triangulation)의 실습 2가 8쪽의 식 $x=(a^2+d_1^2-d_2^2)/(2a)$와 13\~15쪽의 오차 그림을 씁니다. 식은 쪽 그림에서 읽고 계산으로 확인했습니다.
- 8\~9쪽은 거리로 위치를 구하는 일을 "Triangulation from range data"라고 부릅니다. 보통은 삼변측량(trilateration)이라고 합니다. 수업 본문에 적었습니다.

### www.gps.gov

- 미국 정부의 GPS 공식 사이트에 있는 [GPS Accuracy](https://www.gps.gov/gps-accuracy). 2026년 12월 23일에 curl로 받아 끝까지 읽었습니다. 미국 정부 저작물입니다.
- [삼각측량 수업](/lessons/triangulation)의 실습 2가 "User accuracy depends on a combination of satellite geometry, URE, and local factors"라는 문장을 풀어서 인용합니다. URE는 위성까지의 거리 오차입니다.

- [센서 각도 수업](/lessons/sensor-angles)의 실습 2는 휴대전화가 트인 하늘 아래에서 보통 반지름 4.9 m 안으로 맞는다는 문장과, 두 주파수 수신기와 보정 시스템은 몇 cm까지 맞는다는 문장을 인용합니다. 4.9 m에는 확률이 적혀 있지 않습니다. 수업은 95 %라고 가정했고 그렇게 적었습니다. 같은 쪽의 "≤2.0 m"는 위성 신호의 거리 오차이고 사용자의 위치 오차가 아닙니다.

### rbr.cs.umass.edu

- Kyle Hollins Wray, Dirk Ruiken, Roderic A. Grupen, Shlomo Zilberstein, [Log-Space Harmonic Function Path Planning](http://rbr.cs.umass.edu/shlomo/papers/WRGZiros16.pdf), IROS 2016. University of Massachusetts Amherst에 있는 저자본이고 http 주소만 있습니다. 2026년 12월 23일에 curl로 받아 끝까지 읽었습니다. 이용 조건 표시는 없습니다.
- [국소 최소점이 없는 지도 수업](/lessons/harmonic-potential)의 실습 2가 3쪽에서 단정밀도와 배정밀도의 한계를, 이어지는 부분에서 로그로 저장하는 방법을 가져왔습니다. 통로의 22칸과 49칸은 논문에 없고 수업에서 계산한 값입니다. 논문이 적은 256×256의 한계는 저자들의 지도에서 잰 결과입니다.

### math.mit.edu

- MIT 18.086, Gilbert Strang, 2006년, [5.3절 초안 The Wave Equation and Staggered Leapfrog](https://math.mit.edu/classes/18.086/2006/am53.pdf). 2026년 12월 23일에 curl로 받아 문제까지 끝까지 읽었습니다. 이용 조건 표시는 없습니다. [국소 최소점이 없는 지도 수업](/lessons/harmonic-potential)의 접힌 글이 4쪽의 "totally unstable"을 인용합니다. 라플라스 방정식을 시간처럼 한 줄씩 전진시키면 오차가 커진다는 내용입니다.

- [열과 파동 수업](/lessons/heat-and-waves)은 같은 5.3절 초안에서 2쪽의 식 (3)\~(5)와 4쪽의 CFL 조건을, [5.4절 초안](https://math.mit.edu/classes/18.086/2006/am54.pdf)에서 1쪽의 "Infinite signal speed"와 5쪽의 식 (16)을 씁니다. 2026년 12월 23일에 curl로 받아 끝까지 읽었습니다. 틀린 곳은 찾지 못했습니다.
- [진동 수업](/lessons/vibration)은 Gilbert Strang, _Computational Science and Engineering_(2007)의 [4.1절](https://math.mit.edu/~gs/cse/websections/cse41.pdf) 319쪽에서 Gibbs 현상의 높이 1.18을 확인했습니다. −1과 1 사이를 오가는 파형의 값이라서 0과 1 사이로 옮기면 1.089입니다. 이용 조건 표시는 없습니다.

### fab.cba.mit.edu

- MIT MAS.864, Neil Gershenfeld, The Nature of Mathematical Modeling의 [9장 초안 Finite Differences: Partial Differential Equations](https://fab.cba.mit.edu/classes/864.23/text/Finite_Differences_PDE.pdf), 2023년 학기 폴더. 2026년 12월 23일에 curl로 받아 15쪽을 끝까지 읽었습니다. 이용 조건 표시는 없습니다. [국소 최소점이 없는 지도 수업](/lessons/harmonic-potential)이 9.3절에서 각 점을 이웃의 평균으로 바꾸는 완화법(relaxation)의 이름과 뜻을 가져왔습니다.

- [열과 파동 수업](/lessons/heat-and-waves)은 같은 9장에서 식 (9.21)(PDF 5쪽)의 확산 한계를, 같은 학기의 [5장 초안 Partial Differential Equations](https://fab.cba.mit.edu/classes/864.23/text/Partial_Differential_Equations.pdf)에서 용수철 사슬의 식 (5.1)\~(5.3), 줄 조각의 식 (5.5), 식 (5.8)을 씁니다. 5장도 2026년 12월 23일에 끝까지 읽었습니다.
  - 9장은 Courant, Friedrichs, Lewy의 Lewy를 Levy로 적고, 확산의 한계도 Courant 조건이라고 부릅니다. 식 (9.4) 뒤의 "two time steps"는 두 공간 걸음입니다.
  - 5장의 식 (5.8)은 가운데 항의 계수를 $B$로 두어 판별식이 $B^2-4AC$입니다. 위키백과는 $2B$로 두어 $B^2-AC$입니다. 둘을 섞으면 종류를 틀리게 정합니다. 수업 본문에 적었습니다.

### www.ks.uiuc.edu

- University of Illinois at Urbana-Champaign, PHYS 480, 1999년 가을, Klaus Schulten의 Notes on Quantum Mechanics [1장 Lagrangian Mechanics](https://www.ks.uiuc.edu/Services/Class/PHYS480/qm_PDF/chp1.pdf). 학습자가 2026년 12월 22일에 Hermes에게 맡긴 자료입니다. Hermes가 학습자의 PC에서 12월 23일에 받아 10쪽을 끝까지 읽고 정리했습니다. 파일의 SHA-256은 `46f04149cee6c980c86e65fba6a7fce0d57fa47d07e439b91ca42c81a810f18c`이고 이용 조건 표시는 없습니다. 이 저장소의 에이전트는 PDF를 직접 읽지 않고 Hermes의 정리를 씁니다.
- [라그랑주 역학 수업](/lessons/lagrangian-mechanics)의 실습 4가 8\~10쪽의 뇌터 정리(Noether's theorem)와 각운동량 보존을 읽을 곳으로 소개합니다. 팔의 숫자는 수업에서 계산했습니다.
- Hermes가 쪽 그림에서 확인한 잘못은 일곱 곳입니다. 수업이 소개하는 부분에서는 9쪽의 식 (1.54)에 $\varepsilon$이 빠졌고, 같은 쪽 뇌터 정리의 문장에 $\partial L/\partial\dot q_j$ 대신 $\partial L/\partial\dot x_j$가 적혀 있습니다. 4쪽 식 (1.18)의 적분 구간은 $x_1$부터 $x_2$까지입니다. 5쪽 식 (1.29) 아래의 문장이 부르는 식은 (1.26)과 (1.27)입니다. 6쪽 식 (1.35), (1.39), (1.40)에는 $\partial A_1/\partial t$ 항이 빠졌지만 두 번 빠져서 결론은 맞습니다. 3쪽과 8쪽의 $\mathbb{R}^2$, $\mathbb{R}^3$은 위 첨자가 깨져 있습니다.

### astro.pas.rochester.edu

- University of Rochester, PHY411/AST233, Alice Quillen의 [Introduction to Hamiltonian and Lagrangian mechanics](https://astro.pas.rochester.edu/~aquillen/ast233/lectures/ham1.pdf), 2024년 11월 4일판, 49쪽. 이 자료도 학습자가 Hermes에게 맡겼고, Hermes가 2026년 12월 23일에 학습자의 PC에서 받아 끝까지 읽었습니다. SHA-256은 `484f1de4ce8d58808a607ca72d6a5f82d8abad07ce32a67dfb6315a0aad7723b`이고 이용 조건 표시는 없습니다. 클라우드에서는 12월 22일에 404가 나왔습니다. 까닭은 모릅니다.
- [해밀턴 역학 수업](/lessons/hamiltonian-mechanics)의 실습 4가 8장(45\~49쪽)의 마찰과 일정한 토크가 있는 진자를 로봇 팔의 joint로 바꾸어 다시 계산합니다. 두 수 $\alpha$와 $I$로 크기가 다른 링크를 비교하는 방법도 여기에서 왔습니다. 그림은 옮기지 않았고 숫자는 모두 직접 계산했습니다.
- 수업이 소개하는 쪽의 잘못: 47쪽은 멈출 각도가 없는 조건을 $I>\pm1$로 적었습니다. $|I|>1$이 맞습니다. 같은 쪽은 안장점을 saddle node라고 부릅니다. 48쪽은 시작에 따라 결과가 갈리는 일이 $\alpha>1$에서 생긴다고 적었습니다. 마찰이 작을 때 생기는 일입니다. Hermes의 계산에서 $\alpha=0.2$, $I=0.5$에서는 갈렸고 1.2 이상에서는 갈리지 않았습니다. 48쪽과 49쪽은 글과 그림에서 $y_a$와 $y_b$를 서로 바꾸어 적었습니다. 45쪽에서 $\cos\phi$를 바꾸어 적는 위치에너지는 $-\cos\phi$입니다.
- 나머지 잘못: 3쪽 식 3에는 점과 $\partial p$가 빠졌고, 5쪽의 $\dot p$와 9쪽 식 6의 둘째 줄은 부호가 틀렸습니다. 28쪽은 $H=I+aI^2$의 Lagrangian을 0으로 적었는데 $(\dot\theta-1)^2/(4a)$가 맞습니다. 36쪽의 새 Hamiltonian은 $H/a$이고, 40쪽의 각속도는 $\dot\phi=\omega+2aI$이며, 43쪽의 확률은 절댓값의 제곱입니다. 25\~26쪽, 29쪽, 32쪽, 37쪽, 46쪽에도 틀린 식이 있습니다. 수업은 이 쪽들로 보내지 않습니다.

### web.math.ucsb.edu

- UC Santa Barbara, Math 124A Partial Differential Equations, Viktor Grigoryan의 [강의 노트](https://web.math.ucsb.edu/~grigoryan/124A.pdf). 2010년 가을 강의이고 97쪽입니다. PDF 쪽은 인쇄된 쪽에 4를 더한 값입니다. 이용 조건 표시는 없습니다. 2026년 12월 23일에 curl로 받아 4.5\~4.7절(19\~20쪽), 5강(21\~25쪽), 8.1\~8.4절(39\~42쪽), 11강의 55\~56쪽을 읽었습니다. [열과 파동 수업](/lessons/heat-and-waves)이 4.5절의 초기 조건과 경계 조건, 11.1절(55쪽)에서 파동과 열을 비교한 표를 인용합니다. 읽은 부분에서 틀린 곳은 찾지 못했습니다.

### dlmf.nist.gov

- NIST Digital Library of Mathematical Functions의 [6.16(i) The Gibbs Phenomenon](https://dlmf.nist.gov/6.16#i). 2026년 12월 23일에 curl로 받아 끝까지 읽었습니다. [진동 수업](/lessons/vibration)의 Python 예제가 한계값 1.1789를 확인할 때 씁니다. 이 쪽은 다른 책이 1.1789 대신 1.089490을 적었다고 알려 줍니다. 파형이 오가는 폭을 다르게 잡은 값입니다.

### cs.nyu.edu

- New York University의 강의 쪽에 실린 [GIS FAQ Q5.1: Great circle distance between 2 points](https://cs.nyu.edu/~visual/home/proj/tiger/gisfaq.html). 앞부분은 JPL의 Robert G. Chamberlain, 뒷부분은 H. Baker가 썼습니다. 학기와 이용 조건 표시는 없습니다. 2026년 12월 23일에 curl로 받아 끝까지 읽었습니다. [대원 수업](/lessons/great-circle)의 실습 2가 arccos 식과 haversine 공식이 약한 곳을 여기에서 가져왔습니다.
- 뒷부분의 "z3 = sin(l2)"는 z2입니다. "acos(x) = pi/2 − asin(x)"로 바꾸어도 $x$가 1에 가까울 때의 오차는 그대로입니다. 수업은 두 곳을 쓰지 않습니다.

### dataverse.jpl.nasa.gov

- Robert G. Chamberlain, William H. Duquette, [Some Algorithms for Polygons on a Sphere](https://dataverse.jpl.nasa.gov/dataset.xhtml?persistentId=hdl:2014/41271), JPL, 2007. 2026년 12월 23일에 PDF를 받아 끝까지 읽었습니다. [대원 수업](/lessons/great-circle)이 메르카토르 지도에서 방위각이 일정한 길이 직선이라는 설명(PDF 2쪽과 8쪽)을 가져왔습니다.
- 11쪽의 출발 방위각 식은 분모의 첫 항이 $\cos\varphi_i\sin\varphi_{i+1}$이어야 합니다. 인쇄된 식으로 계산하면 서울에서 부산으로 가는 방위각이 145.38° 대신 11.12°가 됩니다. 수업은 방위각의 식을 벡터에서 직접 유도했습니다.

### nssdc.gsfc.nasa.gov

- NASA의 [Earth Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html). 2026년 12월 23일에 curl로 받아 끝까지 읽었습니다. 미국 정부 저작물입니다. [대원 수업](/lessons/great-circle)이 지구의 평균 반지름 6371.000 km를 씁니다.

### www.ncei.noaa.gov

- 미국 해양대기청(NOAA) National Centers for Environmental Information의 [관측소 목록](https://www.ncei.noaa.gov/pub/data/noaa/isd-history.csv). 2026년 12월 23일에 curl로 받았습니다. 미국 정부 저작물입니다. [대원 수업](/lessons/great-circle)이 서울(37.567, 126.967), 부산(35.100, 129.033), 인천(37.469, 126.451), 제주(33.511, 126.493), 로스앤젤레스(33.938, −118.387), Atka(52.220, −174.206)의 위도와 경도를 가져왔습니다.

## 도구 문서

수업의 예제를 설치하고 실행하는 방법을 안내하려고 링크하는 도구의 공식 문서입니다.
수업 내용의 근거로는 쓰지 않습니다.

| 도메인         | 문서                                   | 쓴 수업           |
| -------------- | -------------------------------------- | ----------------- |
| mujoco.org     | [MuJoCo](https://mujoco.org/) 홈페이지 | 수업 4            |
| docs.astral.sh | [uv](https://docs.astral.sh/uv/) 문서  | 수업 4, MPPI 수업 |

- mujoco.org: 수업 4의 Scene을 그린 물리 시뮬레이터 MuJoCo의 홈페이지입니다. MuJoCo는 `AGENTS.md`가 든 로봇공학 학습 주제의 하나입니다. 예제는 PyPI의 `mujoco` 4.1.0을 씁니다.
- docs.astral.sh: Python 프로젝트 관리 도구 uv의 문서입니다. `AGENTS.md`의 Stack 절이 모든 Python 프로젝트에 uv를 쓰도록 정하고 이 문서를 가리킵니다.
- 가져오는 방법: 2026년 12월 6일에 두 주소가 HTTP 200으로 열리는 것을 curl로 확인했습니다.

## 참고만 하는 자료

학습자가 2026년 12월 5일에 컴퓨터 비전에 관해 참고만 하는 자료로 정한 다섯 페이지입니다.
학습자 원문: "아래는 Computer Vision 관련 참고만 하는 자료".
수업의 근거로 쓰지 않습니다.
정의와 예를 교재와 위키백과에 대조하는 데만 쓰고, 대조해서 찾은 틀린 곳을 아래에 적습니다.

| 도메인              | 페이지                                                                                                                                                                                 | 읽은 판                                                       |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| hai.stanford.edu    | Stanford HAI(Stanford Institute for Human-Centered Artificial Intelligence)의 AI 용어 정의 [What is Computer Vision?](https://hai.stanford.edu/ai-definitions/what-is-computer-vision) | 날짜 표시 없음                                                |
| www.ibm.com         | IBM Think의 글 [What is computer vision?](https://www.ibm.com/think/topics/computer-vision)                                                                                            | 본문에 2025-09-17 게시로 표시, 메타데이터의 수정일 2026-05-14 |
| azure.microsoft.com | Microsoft Azure 용어 사전의 [What is computer vision?](https://azure.microsoft.com/en-us/resources/cloud-computing-dictionary/what-is-computer-vision/)                                | 메타데이터의 수정일 2026-10-19                                |
| aws.amazon.com      | AWS의 [What is Computer Vision?](https://aws.amazon.com/what-is/computer-vision/)                                                                                                      | 메타데이터의 갱신일 2026-11-17                                |
| www.intel.com       | Intel의 [What Is Computer Vision?](https://www.intel.com/content/www/us/en/learn/what-is-computer-vision.html)                                                                         | 메타데이터의 수정일 2025-06-15                                |

- 가져오는 방법: 2026년 12월 5일 클라우드 세션에서 받았습니다. 네 곳은 curl로 받았습니다. www.intel.com은 curl에 HTTP 403(Access Denied)을 돌려주었고, 자동화 표시를 그대로 둔 headless Chromium(Playwright)으로는 열렸습니다(HTTP 200). 다섯 페이지 모두 이 브라우저로 그린 화면의 글을 끝까지 읽었습니다. Azure와 Intel의 FAQ 답은 접혀 있어서 HTML 안의 구조화 데이터(JSON-LD)에서 읽었습니다.
- 공통: 다섯 페이지 모두 딥러닝으로 이미지를 분류하고 물체를 찾는 일을 중심으로 설명합니다. 카메라의 기하(camera matrix, epipolar geometry)는 거의 다루지 않습니다. 로봇 비전 주제의 기하 부분은 교재와 위의 위키백과 문서로 준비합니다.
- hai.stanford.edu: 컴퓨터 비전을 컴퓨터가 이미지와 동영상의 시각 정보를 보고, 알아보고, 이해하게 하는 AI 분야로 정의합니다. 머신러닝(machine learning)으로 물체를 알아보고, 얼굴을 찾고, 글자를 읽고, 움직임을 따라간다고 씁니다. 나머지는 관련 소식과 연구의 링크입니다. 틀린 곳은 찾지 못했습니다.
- www.ibm.com: 흉부 X선 이미지로 폐렴 여부를 분류하는 예를 들어 학습의 흐름(data gathering, preprocessing, model selection, model training)을 설명합니다. 이어서 과제, 응용, 도구, 짧은 역사를 다룹니다. 역사 부분의 고양이 실험(1950\~60년대), neocognitron(Fukushima, 1980), AlexNet(2012)은 Deep Learning 교재 9.10절(358쪽, 361쪽)과 9.11절(365\~366쪽)의 서술과 맞습니다.
  - 빠진 곳: CNN의 층(layer)을 컨볼루션층, 풀링층(pooling layer), 완전연결층의 세 가지로 듭니다. 교재 9.3절(335쪽)과 그림 9.7(336쪽)은 컨볼루션 단계와 풀링(pooling) 단계 사이에 활성화 함수(activation function)를 적용하는 detector stage를 둡니다.

    ![입력 1, 3, 2, 0, 4에서 이웃한 값의 차를 구하면 2, −1, −2, 4입니다. ReLU로 음수를 0으로 바꾼 뒤 두 칸씩 최댓값을 고르면 2와 4가 남습니다.](../../packages/widgets/src/diagrams/dl-9-7.svg "figure:dl-9.7")

  - 틀린 곳: 풀링을 "또 다른 필터(another filter)"가 입력 전체를 훑는 일로 적었습니다. 같은 글은 필터를 가중치(weights)의 행렬로 정의하므로, 풀링에도 학습하는 가중치가 있는 것처럼 읽힙니다. 교재 9.3절(335쪽)의 풀링 함수는 한 위치의 출력을 주변 출력의 summary statistic(최댓값, 평균 등)으로 바꿉니다.
  - 정의 차이: 자세 추정(pose estimation)을 몸의 각 부분의 위치를 재는 일로 설명합니다. 같은 문단의 예인 국제우주정거장 로봇 팔의 목표물 잡기는 물체의 자세를 구하는 일입니다. 위키백과 Pose (computer vision) 문서는 자세를 물체의 위치와 방향으로 정의합니다.
  - 참고: 필터를 옮겨 가며 곱해 더하는 연산을 컨볼루션이라고 부릅니다. 교재 식 (9.6)(329쪽)은 이 연산을 cross-correlation이라고 하고, 많은 머신러닝 라이브러리가 cross-correlation을 컨볼루션이라고 부르며 교재도 이 관례를 따른다고 씁니다.
- azure.microsoft.com: 개요, 기능, 쓰임, 앞으로의 흐름, FAQ로 이루어진 소개 글입니다.
  - 부정확한 곳: 딥러닝 시스템은 데이터를 계속 처리하면서 나아지고, 이미지를 많이 분석할수록 정확해진다고 적었습니다. 모델의 가중치는 학습할 때 바뀌고, 이미지를 분석하는 동안(inference)에는 바뀌지 않습니다. 그래서 분석한 이미지가 늘어나는 것만으로 정확해지지 않고, 새 데이터로 다시 학습하거나 미세 조정(fine-tuning)해야 합니다. 같은 날 읽은 Intel 페이지도 학습 단계와 배포 후의 추론(inference)을 나누고, 모델은 필요하면 미세 조정하거나 다시 학습한다고 씁니다.
  - 보충: 딥러닝을 "a subset of AI"라고만 씁니다. 《Deep Learning》 그림 1.4(9쪽)는 딥러닝을 표현 학습(representation learning)의 한 종류로, 표현 학습을 머신러닝의 한 종류로 그립니다.

    ![인공지능 안에 머신러닝이, 그 안에 표현 학습이, 표현 학습 안에 딥러닝이 있습니다. 깊은 신경망은 여러 단계의 표현을 학습합니다.](../../packages/widgets/src/diagrams/dl-1-4.svg "figure:dl-1.4")

- aws.amazon.com: 학습의 흐름(data gathering, preprocessing, model selection, model training), 쓰임, 이미지 처리(image processing)와의 차이, 과제를 다룹니다.
  - 틀린 곳: 한 페이지에서 "visual transformers (ViTs)"와 "vision transformers (ViTs)"를 섞어 씁니다. ViT라는 이름을 붙인 논문은 Vision Transformer라고 씁니다(Dosovitskiy 외, [arXiv:2010.11929](https://arxiv.org/abs/2010.11929), v2 2021년 6월 3일). 같은 논문은 이미지를 작은 조각(patch)으로 나눠 차례로 늘어놓은 뒤 transformer에 넣습니다. 이 페이지는 ViT가 이미지 전체를 한 번에 처리한다고만 씁니다.
  - 틀린 곳: CNN이 윤곽과 질감을 먼저 찾은 뒤 색 같은 세부를 예측한다고 적었습니다. 《Deep Learning》 그림 9.19(365쪽)는 첫 layer에서 배운 kernel이 edge나 특정한 색의 edge를 검출한다고 설명합니다. 색은 첫 layer에서 이미 쓰입니다.

    ![직접 만든 예에서 왼쪽이 0, 오른쪽이 1인 두 줄의 입력에 세로 경계를 찾는 커널을 적용하면 2, 가로 경계를 찾는 커널을 적용하면 0입니다. 빨강과 파랑의 차이로 만든 입력에서는 세로 경계의 반응이 4입니다.](../../packages/widgets/src/diagrams/dl-9-19.svg "figure:dl-9.19")

- www.intel.com: 산업별 쓰임, CNN의 역할, 학습과 배포(edge AI)를 다룹니다. 학습은 데이터 센터나 클라우드에서 하고, 배포한 모델이 추론을 하며, 모델은 필요하면 미세 조정하거나 다시 학습한다고 구분합니다.
  - 틀린 곳: "medical imagining technology"는 medical imaging의 오타입니다.
  - 부정확한 곳: 컴퓨터 비전 시스템이 CNN 계열의 딥러닝 모델을 쓴다고만 씁니다. 위키백과 Feature (computer vision) 문서가 특징을 찾는 방법을 모은 표에는 CNN이 아닌 방법(Canny, Harris 등)이 있고, IBM과 AWS 페이지는 vision transformer도 소개합니다.

## 용어 규칙 사이트

아래 사이트는 한국어 용어의 표기를 정하는 데 씁니다.
표기 횟수와 고르는 규칙은 [용어집](/lessons/glossary)에 있습니다.
2026년 12월 4일부터는 수업 내용에도 씁니다.
교재의 내용이 틀렸거나, 빠졌거나, 어려워서 선행지식이 필요한 곳에 이 사이트의 내용을 함께 넣습니다(찾는 순서 4).

| 도메인                 | 자료                                                                                                                                                                           | 언어                       | 용어 집계                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------- | ------------------------------ |
| wikidocs.net           | WikiDocs 책 [22010](https://wikidocs.net/book/22010), [6651](https://wikidocs.net/book/6651), [14021](https://wikidocs.net/book/14021), [9091](https://wikidocs.net/book/9091) | 한국어                     | 반영했습니다                   |
| ttlab.hopto.org        | [ttlab 블로그 robotics 태그](https://ttlab.hopto.org/blog/tag/robotics)                                                                                                        | 한국어                     | 반영했습니다                   |
| www.techrraforming.com | [Techrraforming 학습 트랙](https://www.techrraforming.com/tracks)(아래 www.techrraforming.com 절)                                                                              | 한국어                     | 반영했습니다                   |
| wikidocs.net           | WikiDocs 책 [5942](https://wikidocs.net/book/5942) "인공지능(AI) & 머신러닝(ML) 사전"                                                                                          | 영어 용어와 한국어 번역    | 학습자 PC에서 셉니다           |
| pasus.tistory.com      | Deep Campus 블로그의 글 ["\[Discrete-Time\] 최적제어 문제"](https://pasus.tistory.com/m/35)                                                                                    | 한국어                     | 반영했습니다                   |
| pythonprogramming.net  | [Robotics with Python Raspberry Pi and GoPiGo](https://pythonprogramming.net/robotics-raspberry-pi-tutorial-gopigo-introduction/) 7편                                          | 영어                       | 반영했습니다(한국어 표기 없음) |
| jinyongjeong.github.io | [Jinyong Jeong 블로그](https://jinyongjeong.github.io/about/)의 SLAM, Math, Paper Review 태그 글 24편(위 보충 자료 절)                                                         | 한국어, 용어는 대부분 영어 | 반영했습니다                   |

2026년 12월 7일에 학습자 PC에서 WikiDocs 네 책(22010, 6651, 14021, 9091)의 목차를 다시 열었습니다.
쪽 수와 쪽 제목이 12월 4일 수집과 같았습니다.
용어 집계 파일(`tools/terms/terms_counts.json`)이 표기의 예로 적은 WikiDocs 81쪽은 본문도 같았습니다.

아래 네 곳은 2026년 12월 4일에 추가했습니다.
같은 날 클라우드 환경의 네트워크 제한을 푼 뒤에 제목과 내용을 확인했습니다.
책 5942는 그날 웹 검색으로 제목만 확인했고, 12월 7일에 학습자 PC에서 목차와 머리말을 읽었습니다.

### wikidocs.net 책 5942

- 제목: "인공지능(AI) & 머신러닝(ML) 사전"입니다. 2026년 12월 7일에 학습자 PC의 Edge에서 목차 페이지를 열어 확인했습니다. 소개 문구는 "머신러닝, 딥러닝 등 인공지능 분야의 주요 용어를 정리합니다."입니다.
- 구성: 목차 항목은 462개입니다. 머리말 1편, 알파벳 A부터 Z까지의 묶음 26개, 용어 항목 435개입니다. 항목 제목은 영어 용어 뒤의 괄호에 한국어 번역을 적습니다. 예를 들어 "gradient descent (경사 하강법, 경사 감소법, 그래디언트 디센트)"입니다. 머신러닝과 딥러닝 용어가 대부분입니다. 로봇공학과 이어지는 항목은 목차 제목에서 trajectory (궤적), computer vision (컴퓨터 비전, 컴퓨터비전, 컴퓨터 시각) 정도입니다. 용어 항목의 본문은 다음 용어 집계 때 받습니다.
- 머리말: 엮은이는 최용(전뇌해커)입니다. 2021년에 읽은 자료의 인용을 용어별로 모으는 작업으로 시작했고, 그 뒤 ChatGPT의 도움을 받아 각 용어의 정의를 더했다고 적었습니다. 머리말은 2023년 11월에 썼습니다. 머리말 페이지의 마지막 편집일은 2024년 8월 23일입니다.
- 학습자 PC 접속: 2026년 12월 7일에 Retrieval fallback 1단계인 browser-harness로 학습자 PC의 Edge를 써서 목차와 머리말을 열었습니다. 같은 날 curl(일반 HTTP 요청)도 처음 몇 번은 HTTP 200으로 받았습니다. 8분쯤 동안 90쪽쯤 요청한 뒤에는 curl과 Edge의 요청도 확인 화면(HTTP 403)을 받았습니다. Edge에서 직접 연 페이지는 손대지 않아도 5분 안에 본문으로 넘어갔습니다.
- 클라우드 접속: 2026년 12월 4일 클라우드 세션에서 wikidocs.net은 책 5942와 이미 센 책 22010의 목차 페이지에 Cloudflare 확인 화면(HTTP 403)을 돌려주었습니다. 네트워크 제한을 푼 뒤의 결과입니다.
- 다른 경로: 같은 날 학습자의 요청으로 다른 경로도 시도했습니다.
  - 자동화 표시를 그대로 둔 브라우저(Playwright의 Chromium)는 사람 확인 화면(Turnstile)을 받았습니다. 25초를 기다려도 저절로 풀리지 않았습니다.
  - 위키독스의 공식 API 주소(`https://wikidocs.net/api/v1/toc/5942`)도 같은 확인 화면을 돌려주었습니다.
  - 인터넷 아카이브에는 2026년 3월 9일에 저장한 사본이 있습니다(archive.org 조회 API). 사본을 내려주는 web.archive.org는 클라우드 환경에서 세 번 모두 연결이 끊겼습니다.
  - 확인 화면을 자동으로 풀거나 자동화 도구를 사람의 브라우저처럼 꾸미는 방법은 쓰지 않았습니다.
- robots.txt: 모든 사용자 에이전트(`User-agent: *`)의 수집을 허용합니다.

### pasus.tistory.com

- 자료: 블로그 이름은 Deep Campus이고 글쓴이 표시는 깊은대학입니다. "유도항법제어/최적제어" 분류의 글 ["\[Discrete-Time\] 최적제어 문제"](https://pasus.tistory.com/m/35)(2020년 10월 27일)입니다. 학습자가 고른 이 글 하나만 셉니다.
- 내용: 이산시간 비선형 시스템 $\mathbf{x}_{t+1} = \mathbf{f}_t(\mathbf{x}_t, \mathbf{u}_t)$의 최적제어 문제를 라그랑주 곱수로 제약이 없는 문제로 바꾸고, 필요조건을 유도합니다. 글의 표현으로 결과는 상태변수 차분 방정식(식 (9)), 코스테이트(costate) 방정식(식 (10)), 정정조건(stationary condition, 식 (11)), 최종 상태변수 제약조건(식 (12)), 경계조건(식 (13), (14))입니다. 글은 라그랑주 곱수를 "라그랑지 곱수"라고 씁니다.
- 틀린 곳: 식 (13)과 (14)를 "각각 상태변수의 최종값과 초기값에 관한 식"이라고 적었습니다. 식 (13)은 초기값($d\mathbf{x}_i$), 식 (14)는 최종값($d\mathbf{x}_N$, $dN$)에 관한 식입니다. 바로 뒤 문장도 초기값이 정해져 있으면 식 (13)을 무시한다고 씁니다. 또 본문은 목적함수를 $J_i'$로 쓰는데, 식 (2), (4), (5), (8)은 $J_t$, $J_t'$로 씁니다.
- 쓸 곳 후보: Modern Robotics 10.7절(Nonlinear Optimization, 2017년판 392쪽)은 운동 계획을 식 (10.6)\~(10.12)의 최적화 문제로 쓰고, 이산화한 뒤 수치 해법에 맡깁니다. 이 글은 같은 꼴의 문제에서 필요조건을 직접 유도하므로 그 절을 보충합니다. 라그랑주 곱수 자체는 교재 부록 D(Optimization and Lagrange Multipliers, 597쪽)에 있습니다.

### pythonprogramming.net

- 자료: PythonProgramming.net의 영어 튜토리얼 "Robotics with Python Raspberry Pi and GoPiGo" 7편입니다. 소개 페이지가 나머지 6편을 링크합니다.
- 내용: Raspberry Pi(Model B+ 또는 Pi 2)에 GoPiGo 키트를 얹은 바퀴 로봇을 파이썬으로 움직입니다. 부품 목록(2편), `fwd()`, `bwd()` 같은 기본 동작(3편), 키보드 원격 조종(4편), 장난감 폼 미사일 발사기 조종(5편), 초음파 거리 센서 HC-SR04로 벽을 피하는 자율 주행(6편), Raspberry Pi 카메라와 OpenCV Haar cascade 얼굴 검출(7편)을 다룹니다. 2편은 HC-SR04가 소리를 보내고 반사파가 돌아오는 시간으로 거리를 구한다고 설명합니다.
- 주의: 코드는 Python 2 문법입니다(4편의 `import Tkinter`, 5편의 `except Exception, e`, 7편의 괄호 없는 `print`). 지금의 Python 3에서는 고쳐야 실행됩니다.
- 용어: 영어 자료라서 한국어 표기 횟수에 더해진 것이 없습니다. 영어 용어의 쓰임을 확인할 때 씁니다.
- 쓸 곳 후보: Modern Robotics 13.4절(546쪽)이 오도메트리를 보정할 센서로 든 초음파 거리 측정(ultrasonic range sensing)을 2편과 6편이 실제 부품으로 보여 줍니다. 센서 주제와 로봇 비전 주제의 실습 예로 씁니다.

### www.techrraforming.com

- 수업 7: 강의 노트 두 편을 2026년 12월 15일 클라우드 세션에서 headless Chromium으로 열어 끝까지 읽었습니다. [마찰·접촉 동역학 (Friction & Contact Dynamics)](https://www.techrraforming.com/lectures/dynamics/friction-contact)은 수업 7의 더 읽을거리에 넣었습니다. [파지 계획과 물체 접촉 분석 (Grasp Planning)](https://www.techrraforming.com/lectures/manipulation/grasp-planning)은 수업 7의 출처에만 적었습니다. 용어 집계는 같은 날 학습자 PC에서 했습니다([용어집](/lessons/glossary)).
- 내용: 마찰·접촉 동역학은 joint 마찰 모델(쿨롱, 점성, Stribeck), 마찰뿔, 고착(stick)과 미끄러짐(slip)의 판정, 접촉의 상보성 조건 $0 \le f_n \perp d \ge 0$, 파지의 force closure 조건 $\mathbf{0} \in \mathrm{int}\,\mathrm{ConvexHull}\{\mathbf{w}_1, \dots, \mathbf{w}_k\}$를 다룹니다. 이 조건은 맞습니다. 파지 계획과 물체 접촉 분석은 마찰 원뿔, force closure, 파지 품질 지표 $\epsilon$, 학습으로 파지를 고르는 방법을 다룹니다.
- 틀린 곳(마찰·접촉 동역학): force closure를 설명하는 단락의 제목이 "파지에서의 응용: 폼 클로저"입니다. 제목과 달리 본문은 force closure를 설명합니다. 같은 단락은 force closure를 "임의 외란을 버틸 수 있는 안정 파지"라고 쓰지만, 교재 490쪽은 force closure가 물체가 움직이지 않는다는 뜻이 아니라고 강조합니다. 손가락이 낼 수 있는 힘에 따라 달라집니다. joint 마찰 식의 Stribeck 항 $\tau_s e^{-(\dot q/\dot q_s)^2}$에는 $\mathrm{sgn}(\dot q)$가 없어서, 쿨롱 항 $F_c\,\mathrm{sgn}(\dot q)$와 달리 움직이는 방향이 바뀌어도 부호가 바뀌지 않습니다.
- 틀린 곳(파지 계획과 물체 접촉 분석): 마찰 원뿔 안의 힘으로 만들 수 있는 합력의 볼록 집합을 "그리퍼 래핑 원뿔(Grasp Wrench Space, GWS)"이라고 부릅니다. Grasp Wrench Space는 힘과 모멘트를 묶은 렌치의 집합이고, "래핑 원뿔"이라는 이름은 다른 자료에서 찾지 못했습니다. $\epsilon$ 품질을 "GWS에서 원점까지의 최소 거리"라고 쓰지만, 원점이 GWS 안에 있으면 이 거리는 0입니다. CS237B 7쪽판 노트(6쪽)처럼 원점을 중심으로 GWS 안에 들어가는 가장 큰 공의 반지름이 맞습니다. 원점이 GWS 안에 있으면 이 값은 원점에서 GWS의 경계까지의 최소 거리입니다. 16쪽판 노트(10쪽)는 같은 지표를 grasp wrench hull에서 잽니다. 분석적 방법의 제약 $\sum_i \mathbf{f}_i = \mathbf{0}$, $\sum_i \mathbf{m}_i = \mathbf{0}$, $\mathbf{f}_i \in \mathcal{FC}_i$를 "힘·모멘트 균형 조건(Force-closure)"이라고 부르지만, 이 조건은 모든 $\mathbf{f}_i = \mathbf{0}$으로도 성립하므로 force closure가 아닙니다. Force-Closure 조건 절은 법선 $\mathbf{n}_i$만으로 만든 파지 행렬(grasp matrix) $G$의 랭크가 6이어야 한다고 씁니다. 마찰이 있으면 점 접촉 세 개로도 force closure가 되는데(교재 491쪽), 이때 법선만으로 만든 $G$의 랭크는 3 이하입니다. 랭크 조건은 마찰 원뿔의 모서리 렌치를 모은 행렬에 걸어야 합니다(교재 490쪽).
