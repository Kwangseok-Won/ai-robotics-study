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

## 찾는 순서

1. 교재의 해당 절을 끝까지 읽습니다. 교재는 Modern Robotics와 Deep Learning(deeplearningbook.org)입니다.
2. 영문 위키백과(en.wikipedia.org)에서 같은 주제의 문서를 찾아 끝까지 읽습니다. 문서는 계속 고쳐지므로 읽은 판의 고정 링크(oldid)를 이 명단에 적습니다.
3. 아래 강의 자료 도메인에서 같은 주제를 찾습니다. 같은 강의가 여러 학기에 있으면, 모든 진도의 자료가 올라와 있고 내용이 정확한 학기 가운데 가장 최근 학기를 고릅니다. 학습자가 학기를 정한 강의는 그 학기를 씁니다.
4. 교재의 내용이 틀렸거나, 빠졌거나, 어려워서 선행지식이 필요하면 아래 용어 규칙 사이트에서 같은 주제를 찾아 그 내용도 수업에 넣습니다. 수업에는 교재의 어느 절, 쪽, 식을 고치거나 채우거나 준비하는 내용인지 적고, 가져온 페이지의 주소를 붙입니다. 교재가 틀렸다고 쓰기 전에 아래 교재 절의 정오표(errata)를 확인합니다.
5. 자료에서 틀린 곳을 찾으면 이 명단의 메모에 적습니다. 수업에는 맞는 내용만 옮깁니다.
6. 수업을 고친 뒤 저장소 루트에서 `python tools/sources/check_sources.py`를 실행합니다. 수업에 실린 링크의 도메인이 이 명단에 없으면 실패합니다.

## 교재

| 도메인                          | 자료                                                            | 쓴 수업   |
| ------------------------------- | --------------------------------------------------------------- | --------- |
| hades.mech.northwestern.edu     | Modern Robotics 교재 PDF(2017년 5월 공개본), 영상 목록          | 수업 1, 2 |
| modernrobotics.northwestern.edu | Modern Robotics 강의 사이트                                     | 아직 없음 |
| www.youtube.com, youtu.be       | Modern Robotics 강의 영상(Northwestern 공식 재생목록)           | 수업 1, 2 |
| github.com                      | Modern Robotics 라이브러리(NxRLab/ModernRobotics, MIT 라이선스) | 수업 1, 2 |
| www.deeplearningbook.org        | Deep Learning 교재                                              | 아직 없음 |

- 판: 수업의 쪽수와 PDF 링크는 2017년 5월 3일 공개본(`MR.pdf`) 기준입니다. 위키의 [Modern Robotics](https://hades.mech.northwestern.edu/index.php/Modern_Robotics) 페이지가 지금 내려받게 하는 판은 2019년 12월 30일 개정판(`MR-v2.pdf`)입니다. 2026년 12월 4일에 수업 1, 2가 인용한 곳을 두 판에서 비교했습니다. 절, 식, 예제 번호와 PDF의 쪽 번호는 같습니다. 인쇄된 쪽 번호는 개정판이 2쪽 작습니다. 예를 들어 식 (4.14)는 2017년판 142쪽, 개정판 140쪽에 있습니다. 두 판의 목차(항목 200개)를 비교하면 쪽 차이는 위치마다 다릅니다. 3장부터 8.7절까지는 개정판이 2쪽 작습니다(8.4절만 1쪽). 8.8절부터는 개정판이 1~2쪽 크고, 9장부터 13장까지는 2쪽 큽니다. 예를 들어 10.7절은 2017년판 392쪽, 개정판 394쪽입니다. 9장부터는 PDF의 쪽 번호도 4쪽 차이가 납니다. 그래서 쪽수를 다른 판으로 옮길 때는 그 판의 목차에서 다시 찾습니다.
- 정오표: 2017년판은 [Modern Robotics Errata, First Edition Version 1](https://hades.mech.northwestern.edu/index.php/Modern_Robotics_Errata,_First_Edition_Version_1), 개정판은 [Modern Robotics Errata](https://hades.mech.northwestern.edu/index.php/Modern_Robotics_Errata)입니다. 수업 1, 2가 인용한 식과 예제에 해당하는 항목은 없습니다.
- 틀린 곳: 2017년판 예제 4.1(4.1.2절)의 표는 관절 3의 $v_3$을 $(0, L_2, 0)$으로 적었습니다. 바로 위 본문의 계산 $v_3 = -\omega_3 \times q_3 = (0, -L_2, 0)$이 맞습니다. 개정판의 표는 고쳐져 있습니다.
- 선행지식: 위키의 Prerequisites 절에 교재를 읽는 데 필요한 배경 지식이 있습니다. 위키는 선형대수 복습 부록(Modern Robotics Linear Algebra Review)도 함께 제공합니다.

## 보충 자료

### en.wikipedia.org

영문 위키백과입니다.
학습자가 2026년 12월 4일에 모든 수업의 참고 자료로 추가했습니다.

| 문서                                                                                                                           | 읽은 판                 | 수업   |
| ------------------------------------------------------------------------------------------------------------------------------ | ----------------------- | ------ |
| [Kinematics](https://en.wikipedia.org/w/index.php?title=Kinematics&oldid=1383498860)                                           | 1383498860 (2026-11-03) | 수업 1 |
| [Forward kinematics](https://en.wikipedia.org/w/index.php?title=Forward_kinematics&oldid=1384651947)                           | 1384651947 (2026-11-09) | 수업 1 |
| [Product of exponentials formula](https://en.wikipedia.org/w/index.php?title=Product_of_exponentials_formula&oldid=1356253030) | 1356253030 (2026-05-26) | 수업 1 |
| [Rodrigues' rotation formula](https://en.wikipedia.org/w/index.php?title=Rodrigues%27_rotation_formula&oldid=1371698922)       | 1371698922 (2026-08-27) | 수업 2 |
| [Axis-angle representation](https://en.wikipedia.org/w/index.php?title=Axis%E2%80%93angle_representation&oldid=1386424888)     | 1386424888 (2026-11-18) | 수업 2 |
| [Screw axis](https://en.wikipedia.org/w/index.php?title=Screw_axis&oldid=1379477737)                                           | 1379477737 (2026-10-10) | 수업 2 |

- 기호가 교재와 다릅니다. 예를 들어 위키백과는 $[\hat{\omega}]$를 $\mathbf{K}$나 $\hat{\omega}$로, 홈 자세의 $M$을 $g_{st}(0)$으로 씁니다. 수업에는 교재 기호로 옮깁니다.
- 가져오는 방법: MediaWiki API(`https://en.wikipedia.org/w/api.php?action=query&prop=extracts|revisions&rvprop=ids|timestamp&explaintext=1&titles=<문서>&format=json&formatversion=2`)를 연락처를 적은 User-Agent로 부르면 본문과 판 번호를 함께 받습니다. curl로 바로 받을 수 있습니다.

### ocw.mit.edu

MIT OpenCourseWare입니다.
가져오는 방법은 두 강의가 같습니다. 페이지와 자막 PDF는 브라우저 User-Agent를 붙인 curl로 받습니다. 강의 검색은 MIT Learn API(`https://api.learn.mit.edu/api/v1/learning_resources_search/?platform=ocw&resource_type=course&q=<검색어>`)를 씁니다. 결과에 강의 번호와 학기가 함께 나옵니다.

8.01SC Classical Mechanics는 수업 1에 썼습니다.

- 강의: [8.01SC Classical Mechanics](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/), 2016년 가을. 강사는 Deepto Chakrabarty, Peter Dourmashkin, Michelle Tomasik, Anna Frebel, Vladan Vuletic입니다.
- 고른 이유: 2026년 12월 4일 MIT Learn 검색 기준으로, OCW에 있는 MIT 1학기 역학(8.01 계열) 가운데 가장 최근 학기입니다. 다른 판은 8.012(2008년 가을), 8.01L(2005년 가을), 8.01X(2002년 가을)입니다. 강의 계획, 온라인 교재, 과제, Review: Vectors, 1~12주 차 페이지가 모두 있습니다. 영상마다 자막(transcript) PDF가 있어서 영상의 말을 글로 확인할 수 있습니다.
- 수업 1에 쓴 곳: [Review: Vectors](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/review-vectors/)의 0.5절과 0.6절, [Week 1: Kinematics](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/week-1-kinematics/)의 3.1절입니다.

18.06 Linear Algebra는 선행지식을 보충할 후보입니다. 아직 쓴 수업은 없습니다.

- 강의: [18.06 Linear Algebra](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/), 2010년 봄. 강사는 Gilbert Strang입니다. 선수 과목은 다변수 미적분(18.02)입니다. 교재는 Strang의 Introduction to Linear Algebra 4판(2009)이고, 5판(2016)의 읽을 곳도 함께 적혀 있습니다. 숙제의 일부는 MATLAB을 씁니다. 이 저장소에서는 GNU Octave로 풉니다.
- 고른 이유: 학습자가 2026년 12월 4일에 선행 보충 자료 후보로 정했습니다. [강의 영상](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/video_galleries/video-lectures/) 35개(1~34강과 24b강)는 1999년 가을에 녹화한 Strang의 강의입니다.
- 다른 판: 같은 날 MIT Learn 검색에서 18.06 계열은 [18.06SC](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/)(2011년 가을)와 18.06CI(2004년 봄)가 더 나옵니다. 찾는 순서 3의 기준으로는 18.06SC가 더 최근 학기입니다. 18.06SC는 혼자 공부하도록 만든 판입니다. Strang의 강의 영상 전체에 요약 노트, 조교의 문제 풀이 영상, 풀이가 있는 문제 세트, 시험과 풀이를 더했습니다. 학습자가 정한 2010년 봄 판을 기본으로 쓰고, 문제 풀이가 필요하면 18.06SC를 함께 봅니다.
- 쓸 곳 후보: Modern Robotics가 선형대수를 안다고 보고 지나가는 곳입니다. 쪽수는 2017년판입니다.
  - 17강 Orthogonal matrices and Gram-Schmidt, 18강 Properties of determinants: 3.2.1절의 $R^{\mathsf T}R = I$(식 (3.19))와 $\det R = 1$(식 (3.21)), 69쪽.
  - 21강 Eigenvalues and eigenvectors, 22강 Diagonalization and powers of A, 23강 Differential equations and exp(At): 3.2.3.1절의 식 (3.40)~(3.45), 80~81쪽. 수업 2의 행렬 지수가 이 절에서 시작합니다.
  - 25강 Symmetric matrices and positive definiteness, 27강 Positive definite matrices and minima: 5.4절 Manipulability에서 식 (5.27) 다음 문단, 197쪽. 교재는 선형대수 교재를 찾아보면 된다고 쓰고 결과만 가져옵니다.
  - 16강 Projection matrices and least squares, 33강 Left and right inverses; pseudoinverse: 6.2절 Numerical Inverse Kinematics의 Moore-Penrose pseudoinverse, 229쪽.
  - Deep Learning 교재 2장도 선형대수를 처음 배우면 선형대수만 다루는 자료를 함께 보라고 권합니다(웹판 29쪽). 2.7절 Eigendecomposition, 2.8절 Singular Value Decomposition(29강), 2.9절 The Moore-Penrose Pseudoinverse(33강)가 이어집니다.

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
- [딥러닝 개론 및 연습](https://compmath.korea.ac.kr/deeplearning/index.html): 사이트 맵의 2023년과 2024년에 있습니다. 강의 목표는 파이썬 프로그래밍과 기계학습에 필요한 수학적 배경 지식을 익히는 것입니다. 파이썬과 NumPy, 퍼셉트론(perceptron), 신경망, 경사하강법, 역전파, 컨볼루션 신경망을 다룹니다. 참고 문서로 "밑바닥부터 시작하는 딥러닝"과 오일석의 "기계학습"을 적었습니다. 사이트 맵에는 응용수학(딥러닝 기초) 2019년, 2021년, 2022년 자료도 있습니다. 2022년 자료의 목차는 딥러닝 개론 및 연습과 같습니다.
- [데이터과학](https://compmath.korea.ac.kr/data-science/index.html): 사이트 맵의 2025년과 2026년에 있습니다. 파이썬 기초, 함수, NumPy 배열 연산과 그래프 그리기, 무작위수를 다룹니다.
- 쓰는 곳: Deep Learning 교재의 앞부분(파이썬, NumPy, 신경망 기초)을 준비할 때 찾아봅니다. 아직 쓴 수업은 없습니다.
- 가져오는 방법: 2026년 12월 4일 클라우드 세션에서 curl로 바로 받았습니다.

### jinyongjeong.github.io

Jinyong Jeong의 블로그입니다.
학습자가 2026년 12월 4일에 보충 자료이자 용어 규칙 사이트로 추가했습니다.
`AGENTS.md`의 Sources 절에 학습자가 이름으로 추가한 사이트로 적었습니다.

- 글쓴이: [About](https://jinyongjeong.github.io/about/) 페이지에 KAIST 석사 과정(2012~2014)과 박사 과정(2016~2020)이 적혀 있습니다. 관심 분야는 SLAM, Localization, Mapping, Place Recognition, Computer Vision, Sensor Fusion 등입니다. 논문 목록에는 Complex Urban Dataset(International Journal of Robotics Research, 2019)이 있습니다.
- 용어 집계에 쓴 글: SLAM 태그 21편, Math 태그 1편, Paper Review 태그 2편, 모두 24편입니다. 개발 환경 글(Ubuntu, Android, Jekyll 태그)은 세지 않았습니다. 수업에 쓸 글은 그때 끝까지 읽습니다.
- SLAM 강의 정리 15편(2017년 2~3월): 글마다 첫머리에 University Freiburg의 Robot Mapping 강의를 바탕으로 정리했다고 적었습니다. 차례는 Bayes filter, Motion Model & Observation model, Kalman filter and EKF, EKF 예제, EKF SLAM, UKF, EIF, SEIF 2편, Occupancy Grid Maps, Particle Filter and Monte Carlo Localization, Least Squares, Graph-based SLAM 2편, Robust Graph SLAM입니다.
- [SE(3) and SO(3) transformation](https://jinyongjeong.github.io/2016/06/07/se3_so3_transformation/)(Math 태그, 2016년 6월): $GL(3, \mathbb{R})$, $O(3)$, $SO(3)$, $SE(3)$의 포함 관계를 짧게 정리합니다.
- 그 밖의 SLAM 글: "Bundle Adjustment의 Jacobian 계산", "Camera Models and distortion", "Opencv Camera model 정리", "IMU Filter (AHRS)", KAIST Urban 데이터셋으로 한 Visual SLAM 비교, Ceres Solver 튜토리얼입니다. IMU Filter와 Ceres Solver 글은 슬라이드와 외부 자료를 가리키는 짧은 글입니다.
- 용어: 글 대부분이 용어를 영어 그대로 씁니다. 대소문자를 가리지 않고 세면 24편에서 Kalman은 69회, 칼만은 0회입니다. Jacobian은 78회, 자코비안은 0회입니다. landmark는 145회, 랜드마크는 0회입니다. 한국어 표기 후보와 맞은 횟수는 [용어집](/lessons/glossary)에 더했습니다.
- 쓸 곳 후보: Modern Robotics 13.4절(Odometry, 2017년판 546쪽)은 오도메트리 추정값을 다른 센서와 함께 칼만 필터(Kalman filter)나 파티클 필터(particle filter) 같은 추정 틀에서 다루는 편이 낫다고만 쓰고, 필터는 설명하지 않습니다. 칼만 필터, 파티클 필터, SLAM 주제에서 이 빈 곳을 강의 정리 글로 채웁니다. SE(3) 글은 교재 3.2.1절(식 (3.19)~(3.21), 69쪽)과 3.3.1절의 정의 3.13(89쪽) 앞에 놓을 선행지식입니다.
- 가져오는 방법: 2026년 12월 4일 클라우드 세션에서 curl로 바로 받았습니다. robots.txt는 모든 경로를 허용합니다. `tools/terms/crawl.py`가 태그 페이지(`/tag/SLAM/`, `/tag/math/`, `/tag/paper/`)에서 글 주소를 모읍니다.

## 용어 규칙 사이트

아래 사이트는 한국어 용어의 표기를 정하는 데 씁니다.
표기 횟수와 고르는 규칙은 [용어집](/lessons/glossary)에 있습니다.
2026년 12월 4일부터는 수업 내용에도 씁니다.
교재의 내용이 틀렸거나, 빠졌거나, 어려워서 선행지식이 필요한 곳에 이 사이트의 내용을 함께 넣습니다(찾는 순서 4).

| 도메인                 | 자료                                                                                                                                                                           | 언어                       | 용어 집계                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------- | ------------------------------ |
| wikidocs.net           | WikiDocs 책 [22010](https://wikidocs.net/book/22010), [6651](https://wikidocs.net/book/6651), [14021](https://wikidocs.net/book/14021), [9091](https://wikidocs.net/book/9091) | 한국어                     | 반영했습니다                   |
| ttlab.hopto.org        | [ttlab 블로그 robotics 태그](https://ttlab.hopto.org/blog/tag/robotics)                                                                                                        | 한국어                     | 반영했습니다                   |
| www.techrraforming.com | [Techrraforming 학습 트랙](https://www.techrraforming.com/tracks)                                                                                                              | 한국어                     | 반영했습니다                   |
| wikidocs.net           | WikiDocs 책 [5942](https://wikidocs.net/book/5942), 검색 결과의 제목은 "인공지능(AI) & 머신러닝(ML) 사전"                                                                      | 한국어(검색 결과 기준)     | 학습자 PC에서 셉니다           |
| pasus.tistory.com      | Deep Campus 블로그의 글 ["\[Discrete-Time\] 최적제어 문제"](https://pasus.tistory.com/m/35)                                                                                    | 한국어                     | 반영했습니다                   |
| pythonprogramming.net  | [Robotics with Python Raspberry Pi and GoPiGo](https://pythonprogramming.net/robotics-raspberry-pi-tutorial-gopigo-introduction/) 7편                                          | 영어                       | 반영했습니다(한국어 표기 없음) |
| jinyongjeong.github.io | [Jinyong Jeong 블로그](https://jinyongjeong.github.io/about/)의 SLAM, Math, Paper Review 태그 글 24편(위 보충 자료 절)                                                         | 한국어, 용어는 대부분 영어 | 반영했습니다                   |

아래 네 곳은 2026년 12월 4일에 추가했습니다.
같은 날 클라우드 환경의 네트워크 제한을 푼 뒤에 제목과 내용을 확인했습니다.
책 5942는 웹 검색으로 제목만 확인했습니다.

### wikidocs.net 책 5942

- 제목: 웹 검색 결과에 나온 제목은 "인공지능(AI) & 머신러닝(ML) 사전"입니다. 검색 결과의 소개 문구는 "머신러닝, 딥러닝 등 인공지능 분야의 주요 용어를 정리합니다"입니다. 검색 결과로 보면 영어 용어와 한국어 번역을 함께 적은 사전입니다. 본문은 아직 읽지 못했으므로 학습자 PC에서 확인합니다.
- 클라우드 접속: 2026년 12월 4일 클라우드 세션에서 wikidocs.net은 책 5942와 이미 센 책 22010의 목차 페이지에 Cloudflare 확인 화면(HTTP 403)을 돌려주었습니다. 네트워크 제한을 푼 뒤의 결과입니다.
- 다른 경로: 같은 날 학습자의 요청으로 다른 경로도 시도했습니다.
  - 자동화 표시를 그대로 둔 브라우저(Playwright의 Chromium)는 사람 확인 화면(Turnstile)을 받았습니다. 25초를 기다려도 저절로 풀리지 않았습니다.
  - 위키독스의 공식 API 주소(`https://wikidocs.net/api/v1/toc/5942`)도 같은 확인 화면을 돌려주었습니다.
  - 인터넷 아카이브에는 2026년 3월 9일에 저장한 사본이 있습니다(archive.org 조회 API). 사본을 내려주는 web.archive.org는 클라우드 환경에서 세 번 모두 연결이 끊겼습니다.
  - 확인 화면을 자동으로 풀거나 자동화 도구를 사람의 브라우저처럼 꾸미는 방법은 쓰지 않았습니다. 이 확인 화면은 자동화된 접속을 걸러 내려고 사이트가 둔 장치입니다.
- robots.txt: 모든 사용자 에이전트(`User-agent: *`)의 수집을 허용합니다. Content-Signal은 `search=yes,ai-train=no,use=reference`입니다. AI 학습용 수집기(ClaudeBot, GPTBot 등)는 막고, 사이트가 "AI 검색/답변 봇"으로 묶은 PerplexityBot, ChatGPT-User, Claude-SearchBot 등은 허용합니다. 이 저장소는 받은 본문을 저장소에 올리지 않고 용어 횟수만 올립니다.

### pasus.tistory.com

- 자료: 블로그 이름은 Deep Campus이고 글쓴이 표시는 깊은대학입니다. "유도항법제어/최적제어" 분류의 글 ["\[Discrete-Time\] 최적제어 문제"](https://pasus.tistory.com/m/35)(2020년 10월 27일)입니다. 학습자가 고른 이 글 하나만 셉니다.
- 내용: 이산시간 비선형 시스템 $\mathbf{x}_{t+1} = \mathbf{f}_t(\mathbf{x}_t, \mathbf{u}_t)$의 최적제어 문제를 Lagrange multiplier로 제약이 없는 문제로 바꾸고, 필요조건을 유도합니다. 글의 표현으로 결과는 상태변수 차분 방정식(식 (9)), 코스테이트(costate) 방정식(식 (10)), 정정조건(stationary condition, 식 (11)), 최종 상태변수 제약조건(식 (12)), 경계조건(식 (13), (14))입니다. 글은 Lagrange multiplier를 "라그랑지 곱수"라고 씁니다.
- 틀린 곳: 식 (13)과 (14)를 "각각 상태변수의 최종값과 초기값에 관한 식"이라고 적었습니다. 식 (13)은 초기값($d\mathbf{x}_i$), 식 (14)는 최종값($d\mathbf{x}_N$, $dN$)에 관한 식입니다. 바로 뒤 문장도 초기값이 정해져 있으면 식 (13)을 무시한다고 씁니다. 또 본문은 목적함수를 $J_i'$로 쓰는데, 식 (2), (4), (5), (8)은 $J_t$, $J_t'$로 씁니다.
- 쓸 곳 후보: Modern Robotics 10.7절(Nonlinear Optimization, 2017년판 392쪽)은 운동 계획을 식 (10.6)~(10.12)의 최적화 문제로 쓰고, 이산화한 뒤 수치 해법에 맡깁니다. 이 글은 같은 꼴의 문제에서 필요조건을 직접 유도하므로 그 절을 보충합니다. Lagrange multiplier 자체는 교재 부록 D(Optimization and Lagrange Multipliers, 597쪽)에 있습니다.

### pythonprogramming.net

- 자료: PythonProgramming.net의 영어 튜토리얼 "Robotics with Python Raspberry Pi and GoPiGo" 7편입니다. 소개 페이지가 나머지 6편을 링크합니다.
- 내용: Raspberry Pi(Model B+ 또는 Pi 2)에 GoPiGo 키트를 얹은 바퀴 로봇을 파이썬으로 움직입니다. 부품 목록(2편), `fwd()`, `bwd()` 같은 기본 동작(3편), 키보드 원격 조종(4편), 장난감 폼 미사일 발사기 조종(5편), 초음파 거리 센서 HC-SR04로 벽을 피하는 자율 주행(6편), Raspberry Pi 카메라와 OpenCV Haar cascade 얼굴 검출(7편)을 다룹니다. 2편은 HC-SR04가 소리를 보내고 반사파가 돌아오는 시간으로 거리를 구한다고 설명합니다.
- 주의: 코드는 Python 2 문법입니다(4편의 `import Tkinter`, 5편의 `except Exception, e`, 7편의 괄호 없는 `print`). 지금의 Python 3에서는 고쳐야 실행됩니다.
- 용어: 영어 자료라서 한국어 표기 횟수에 더해진 것이 없습니다. 영어 용어의 쓰임을 확인할 때 씁니다.
- 쓸 곳 후보: Modern Robotics 13.4절(546쪽)이 오도메트리를 보정할 센서로 든 초음파 거리 측정(ultrasonic range sensing)을 2편과 6편이 실제 부품으로 보여 줍니다. 센서 주제와 로봇 비전 주제의 실습 예로 씁니다.
