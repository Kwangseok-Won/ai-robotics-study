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

1. 교재의 해당 절을 끝까지 읽습니다. 교재는 Modern Robotics와 Deep Learning(deeplearningbook.org 웹판과 그 PDF 인쇄본)입니다.
2. 영문 위키백과(en.wikipedia.org)에서 같은 주제의 문서를 찾아 끝까지 읽습니다. 문서는 계속 고쳐지므로 읽은 판의 고정 링크(oldid)를 이 명단에 적습니다.
3. 아래 강의 자료 도메인에서 같은 주제를 찾습니다. 같은 강의가 여러 학기에 있으면, 모든 진도의 자료가 올라와 있고 내용이 정확한 학기 가운데 가장 최근 학기를 고릅니다. 학습자가 학기를 정한 강의는 그 학기를 씁니다.
4. 교재의 내용이 틀렸거나, 빠졌거나, 어려워서 선행지식이 필요하면 아래 용어 규칙 사이트에서 같은 주제를 찾아 그 내용도 수업에 넣습니다. 수업에는 교재의 어느 절, 쪽, 식을 고치거나 채우거나 준비하는 내용인지 적고, 가져온 페이지의 주소를 붙입니다. 교재가 틀렸다고 쓰기 전에 아래 교재 절의 정오표(errata)를 확인합니다.
5. 자료에서 틀린 곳을 찾으면 이 명단의 메모에 적습니다. 수업에는 맞는 내용만 옮깁니다.
6. 수업을 고친 뒤 저장소 루트에서 `python tools/sources/check_sources.py`를 실행합니다. 수업에 실린 링크의 도메인이 이 명단에 없으면 실패합니다.

## 교재

| 도메인                          | 자료                                                                 | 쓴 수업      |
| ------------------------------- | -------------------------------------------------------------------- | ------------ |
| hades.mech.northwestern.edu     | Modern Robotics 교재 PDF(2017년 5월 공개본), 영상 목록, 정오표       | 수업 1, 2, 3 |
| modernrobotics.northwestern.edu | Modern Robotics 강의 사이트                                          | 아직 없음    |
| www.youtube.com, youtu.be       | Modern Robotics 강의 영상(Northwestern 공식 재생목록)                | 수업 1, 2, 3 |
| github.com                      | Modern Robotics 라이브러리(NxRLab/ModernRobotics, MIT 라이선스)      | 수업 1, 2, 3 |
| www.deeplearningbook.org        | Deep Learning 교재                                                   | 수업 1, 3    |
| github.com                      | Deep Learning 교재의 PDF 인쇄본(janishar/mit-deep-learning-book-pdf) | 수업 1, 3    |

- 판: 수업의 쪽수와 PDF 링크는 2017년 5월 3일 공개본(`MR.pdf`) 기준입니다. 위키의 [Modern Robotics](https://hades.mech.northwestern.edu/index.php/Modern_Robotics) 페이지가 지금 내려받게 하는 판은 2019년 12월 30일 개정판(`MR-v2.pdf`)입니다. 2026년 12월 4일에 수업 1, 2가 인용한 곳을 두 판에서 비교했습니다. 절, 식, 예제 번호와 PDF의 쪽 번호는 같습니다. 인쇄된 쪽 번호는 개정판이 2쪽 작습니다. 예를 들어 식 (4.14)는 2017년판 142쪽, 개정판 140쪽에 있습니다. 두 판의 목차(항목 200개)를 비교하면 쪽 차이는 위치마다 다릅니다. 3장부터 8.7절까지는 개정판이 2쪽 작습니다(8.4절만 1쪽). 8.8절부터는 개정판이 1\~2쪽 크고, 9장부터 13장까지는 2쪽 큽니다. 예를 들어 10.7절은 2017년판 392쪽, 개정판 394쪽입니다. 9장부터는 PDF의 쪽 번호도 4쪽 차이가 납니다. 그래서 쪽수를 다른 판으로 옮길 때는 그 판의 목차에서 다시 찾습니다.
- 정오표: 2017년판은 [Modern Robotics Errata, First Edition Version 1](https://hades.mech.northwestern.edu/index.php/Modern_Robotics_Errata,_First_Edition_Version_1), 개정판은 [Modern Robotics Errata](https://hades.mech.northwestern.edu/index.php/Modern_Robotics_Errata)입니다. 수업 1, 2가 인용한 식과 예제에 해당하는 항목은 없습니다. 수업 3이 인용한 예제 3.19에는 항목이 있습니다. 2017년판 97쪽의 $T_{ce}$는 셋째 행 넷째 열을 $130/\sqrt{2}$로 적었고, 정오표는 $160/\sqrt{2}$가 맞다고 적습니다. 정오표는 이 예제에 $T_{ad}$가 필요 없다는 점도 덧붙입니다. 2026년 12월 5일에 Octave로 다시 계산해 $160/\sqrt{2}$를 얻었고, 개정판 95쪽은 고쳐져 있습니다.
- 영상 길이: 수업 3의 Chapter 3.3.1 영상(6분 22초)은 위키의 [영상 목록](https://hades.mech.northwestern.edu/index.php/Modern_Robotics_Videos)에 적힌 길이입니다. 2026년 12월 5일 클라우드 세션에서는 YouTube의 영상 페이지가 CAPTCHA로 막혀서 YouTube에 보이는 길이를 확인하지 못했습니다. 영상 목록의 길이는 수업 2에 적은 길이보다 1초 긴 곳이 있습니다. 3.2.3절 Part 1은 2:04와 2분 3초, 3.3.3절은 5:00과 4분 59초입니다. 그래서 학습자의 PC에서 YouTube의 길이를 다시 확인합니다.
- 틀린 곳: 2017년판 예제 4.1(4.1.2절)의 표는 관절 3의 $v_3$을 $(0, L_2, 0)$으로 적었습니다. 바로 위 본문의 계산 $v_3 = -\omega_3 \times q_3 = (0, -L_2, 0)$이 맞습니다. 개정판의 표는 고쳐져 있습니다.
- 틀린 곳: 부록 D(Optimization and Lagrange Multipliers)의 마지막 예는 2017년판 598쪽, 개정판 600쪽에 있습니다. 등식 제약 $Ax = b$ 아래에서 $\frac{1}{2}x^{\mathsf T}Qx + c^{\mathsf T}x$를 최소로 만드는 문제입니다. 교재는 필요조건 $Qx + A^{\mathsf T}\lambda = -c$, $Ax = b$의 해를 $x = Gb + (I - GA)Q^{-1}c$, $\lambda = Bb + BAQ^{-1}c$로 적었습니다. 여기서 $B = (AQ^{-1}A^{\mathsf T})^{-1}$, $G = Q^{-1}A^{\mathsf T}B$입니다. 필요조건을 직접 풀면 $x = Gb - (I - GA)Q^{-1}c$, $\lambda = -Bb - BAQ^{-1}c$입니다. 교재의 해를 넣으면 $Ax = b$는 성립합니다. 그러나 $Qx + A^{\mathsf T}\lambda$는 $2A^{\mathsf T}Bb + c$가 되어 $-c$와 다릅니다. 2026년 12월 5일에 임의의 $Q$, $A$, $b$, $c$로 필요조건의 연립방정식을 풀어 비교했고, 고친 식과 일치했습니다. 같은 문단의 $Q \in \mathbb{R}^n$은 $Q \in \mathbb{R}^{n \times n}$이 맞습니다. positive-definite의 조건 $x^{\mathsf T}Qx > 0$도 $x \ne 0$인 $x$에만 요구합니다. 두 판의 정오표에는 이 항목이 없습니다(2026년 12월 5일 확인).
- 선행지식: 위키의 Prerequisites 절에 교재를 읽는 데 필요한 배경 지식이 있습니다. 위키는 선형대수 복습 부록(Modern Robotics Linear Algebra Review)도 함께 제공합니다.
- Deep Learning 교재: 쪽수는 deeplearningbook.org 웹판(HTML)에 찍힌 쪽 번호입니다. 2026년 12월 5일에 1장, 9장, 12장을 받아 쪽 번호를 확인했습니다. 9장은 326\~366쪽, 12장은 438\~481쪽이고, 12.2절(Computer Vision)은 447쪽에서 시작합니다. 수업 1의 더 읽을거리에 그림 1.2(6쪽)를 넣었습니다. 9.1절(328쪽)은 아래 위키백과 Feature (computer vision) 문서의 메모에서 인용합니다. 아래 참고만 하는 자료의 설명을 대조할 때도 이 교재를 썼습니다. 같은 곳의 PDF 인쇄본 쪽은 아래 표에 있습니다.
- 틀린 곳: Deep Learning 웹판에서 식 (9.10) 바로 아래 문장(347쪽)은 "where percent is the modulo operation"입니다. 식 (9.10)의 %는 modulo operation을 나타내는 기호이므로 "where % is the modulo operation"이 맞습니다. 2017년 PDF 인쇄본(356쪽)은 그렇게 적었습니다. 웹판은 2017년 4월 뒤에 본문의 %를 percent로 바꾸었습니다. 9.11절의 "10 percent"(365쪽)가 그 예입니다. 같은 교정이 기호를 설명하는 이 문장에도 들어간 것으로 보입니다. 저자의 정오표 문서는 웹판의 오류를 기록하지 않고 발견하는 대로 고친다고 씁니다. 그래서 이 항목은 정오표에 없습니다(2026년 12월 5일 확인).
- Deep Learning 교재의 PDF 인쇄본: 학습자가 2026년 12월 5일에 웹판과 함께 핵심 학습 자료로 정했습니다. 학습자 원문: "https://www.deeplearningbook.org/ 과 더불어 https://github.com/janishar/mit-deep-learning-book-pdf도 핵심 학습 자료로 취급".
  - 자료: [janishar/mit-deep-learning-book-pdf](https://github.com/janishar/mit-deep-learning-book-pdf)는 저자가 아닌 사람이 웹판을 Chrome으로 인쇄해 묶은 PDF를 올린 저장소입니다. 읽은 판은 커밋(commit) [c505d56](https://github.com/janishar/mit-deep-learning-book-pdf/tree/c505d561d8e5a359ff2230baf5558ad0e231e825)(2026-02-04)입니다. 책 전체 PDF는 네 개입니다. 북마크(bookmark) 194개가 있는 것, 북마크가 없는 것, 파일 이름에 저자가 들어간 것(북마크 29개), 태블릿용(북마크 없음)입니다. 장별 PDF는 28개입니다. PDF의 메타데이터는 모두 Chrome 57이 2017년 4월 7일에 만든 파일이라고 적습니다. 저장소에 라이선스 파일은 없습니다.
  - 저자의 안내: 웹사이트 첫 화면의 FAQ는 "Can I get a PDF of this book?"에 MIT Press와의 계약이 쉽게 복사되는 전자 형식의 배포를 금한다고 답합니다. HTML 형식은 무단 복사를 막으려는 약한 DRM이라고도 씁니다. 같은 FAQ는 인쇄할 때 Chrome을 쓰라고 권하고, README는 이 문장을 인쇄의 근거로 듭니다. 그래서 수업의 링크와 쪽 번호는 웹판을 기준으로 하고, PDF는 이 저장소에 올리거나 다시 배포하지 않습니다.
  - 쪽 번호: 2026년 12월 5일에 책 전체 PDF 800쪽을 모두 확인했습니다. 앞쪽 15쪽(제목 1쪽과 로마 숫자 i\~xiv)이 있어서, 뷰어에 보이는 PDF 쪽은 인쇄된 쪽에 15를 더한 값입니다. 본문 1\~785쪽은 빠지거나 겹친 쪽 없이 이어집니다. 장별 PDF 28개를 차례로 합치면 책 전체 PDF와 같은 800쪽이 됩니다. 태블릿용 PDF는 여백을 잘라서 쪽 머리말과 쪽 번호가 없습니다. 지금 웹판의 목차(웹사이트의 front_matter.pdf)와 이 PDF의 목차를 맞추면 부, 장, 절, Bibliography, Index 189개 항목의 첫 쪽이 두 판에서 나옵니다. 이 PDF 목차의 쪽을 같은 항목의 북마크 189개와 비교했고, 다른 곳은 Index 하나입니다(아래 본문에서 틀린 곳). PDF의 첫 쪽에서 웹판의 첫 쪽을 뺀 값은 1.2절의 −1부터 9.9절의 7까지이고, 항목의 대부분은 2\~5입니다.
  - 웹판과 다른 곳: 이 PDF는 2017년 4월의 웹판을 인쇄한 것입니다. 쪽 번호는 1장 10쪽까지 같고 그 뒤로 달라집니다. 예를 들어 9장은 이 PDF의 330\~372쪽, 지금 웹판의 326\~366쪽이고, 12장은 443\~485쪽과 438\~481쪽입니다. 절, 그림, 식 번호는 같습니다. 문장은 그 뒤 웹판에서 다듬어졌습니다. 1장의 "are only recently matching"은 지금 웹판에서 "only recently have begun matching"이고, 9장의 "we will first describe"는 "we first describe"입니다. 1장과 9장 전체를 문장 단위로 비교했습니다. 1장의 차이는 모두 표현을 다듬은 것이거나 그림 안 글자의 순서 차이입니다. 9장에서는 그 밖에 내용을 고친 곳 세 군데를 찾았습니다. 아래 본문에서 틀린 곳에 적습니다.
  - 출간본과 다른 곳: 웹사이트 첫 화면이 링크한 [출간본 정오표](https://docs.google.com/document/d/1ABlp7FluwZ0B82_fjNOFVQ2uOZkfuF8elbofhZmNXag/edit?usp=sharing)는 출간본(종이책과 Kindle)의 쪽 번호로 그림 11개를 적습니다. 그 쪽 번호는 두 판과 모두 다릅니다. 예를 들어 그림 9.18은 출간본 358쪽, 지금 웹판 363쪽, 이 PDF 370쪽입니다. 그림 12.2는 445쪽, 452쪽, 457쪽입니다. 그래서 출간본으로 읽을 때는 절, 그림, 식 번호로 찾습니다.
  - 본문에서 틀린 곳: 9장에서 찾은 세 곳이고, 지금 웹판은 모두 고쳤습니다. 괄호 안의 쪽은 앞이 이 PDF, 뒤가 웹판입니다. 9.4절 첫 문장(345쪽, 339쪽)은 prior probability distribution을 5.2절에서 찾으라고 합니다. 이 개념은 5.6절 Bayesian Statistics(135쪽, 133쪽)에서 나오고, 웹판은 5.6절로 고쳤습니다. 9.11절(371쪽, 365쪽)은 수표를 읽는 시스템을 배포한 회사를 NEC로 적었고, 웹판은 NCR로 고쳤습니다. 9.9절(363쪽, 357쪽)의 "convolution following by pooling"은 웹판에서 "convolution followed by pooling"입니다. 그래서 이 PDF로 읽을 때도 내용은 웹판으로 확인합니다. 이 PDF의 목차에도 틀린 곳이 하나 있습니다. 목차는 Index를 777쪽으로 적지만, 777쪽은 Bibliography의 마지막 쪽이고 Index는 778쪽(뷰어 793쪽)에서 시작합니다. 북마크는 778쪽을 가리킵니다.
  - 저장소에서 틀린 곳: README의 "download bookmarked book" 배지(badge)는 북마크가 없는 `complete-book-pdf/deeplearningbook.pdf`를 가리킵니다. 북마크 194개가 있는 파일은 `complete-book-bookmarked-pdf/deeplearningbook.pdf`입니다. README는 PDF를 "flawless"라고 쓰지만, 위와 같이 지금의 웹판과 쪽 번호와 문장이 다릅니다. `Pdf2EpubConverter.java`는 내용이 없는 빈 클래스입니다.

이 명단과 수업이 인용한 Deep Learning 교재의 쪽을 두 판에서 찾은 결과입니다. 2017년 PDF의 쪽은 인쇄된 쪽 번호이고, 뷰어의 쪽은 여기에 15를 더합니다.

| 인용한 곳                      |     웹판 | 2017년 PDF |
| ------------------------------ | -------: | ---------: |
| 그림 1.2                       |        6 |          6 |
| 그림 1.4                       |        9 |          9 |
| 2장 도입(선형대수 자료 권장)   |       29 |         31 |
| 5.6절 첫 쪽                    |      133 |        135 |
| 9장                            | 326\~366 |   330\~372 |
| 9.1절의 feature map            |      328 |        332 |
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

## 보충 자료

### en.wikipedia.org

영문 위키백과입니다.
학습자가 2026년 12월 4일에 모든 수업의 참고 자료로 추가했습니다.

| 문서                                                                                                                                         | 읽은 판                 | 수업      |
| -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | --------- |
| [Kinematics](https://en.wikipedia.org/w/index.php?title=Kinematics&oldid=1383498860)                                                         | 1383498860 (2026-11-03) | 수업 1    |
| [Forward kinematics](https://en.wikipedia.org/w/index.php?title=Forward_kinematics&oldid=1384651947)                                         | 1384651947 (2026-11-09) | 수업 1    |
| [Product of exponentials formula](https://en.wikipedia.org/w/index.php?title=Product_of_exponentials_formula&oldid=1356253030)               | 1356253030 (2026-05-26) | 수업 1    |
| [Rodrigues' rotation formula](https://en.wikipedia.org/w/index.php?title=Rodrigues%27_rotation_formula&oldid=1371698922)                     | 1371698922 (2026-08-27) | 수업 2    |
| [Axis-angle representation](https://en.wikipedia.org/w/index.php?title=Axis%E2%80%93angle_representation&oldid=1386424888)                   | 1386424888 (2026-11-18) | 수업 2    |
| [Screw axis](https://en.wikipedia.org/w/index.php?title=Screw_axis&oldid=1379477737)                                                         | 1379477737 (2026-10-10) | 수업 2    |
| [Robotics](https://en.wikipedia.org/w/index.php?title=Robotics&oldid=1389412634)                                                             | 1389412634 (2026-12-03) | 수업 1    |
| [Outline of computer vision](https://en.wikipedia.org/w/index.php?title=Outline_of_computer_vision&oldid=1349613121)                         | 1349613121 (2026-04-18) | 수업 1    |
| [Pose (computer vision)](https://en.wikipedia.org/w/index.php?title=Pose_%28computer_vision%29&oldid=1359658706)                             | 1359658706 (2026-06-16) | 수업 1, 3 |
| [Feature (computer vision)](https://en.wikipedia.org/w/index.php?title=Feature_%28computer_vision%29&oldid=1380968617)                       | 1380968617 (2026-10-19) | 수업 1, 3 |
| [Fundamental matrix (computer vision)](https://en.wikipedia.org/w/index.php?title=Fundamental_matrix_%28computer_vision%29&oldid=1388299003) | 1388299003 (2026-11-27) | 수업 2, 3 |
| [Essential matrix](https://en.wikipedia.org/w/index.php?title=Essential_matrix&oldid=1388274755)                                             | 1388274755 (2026-11-27) | 수업 2, 3 |
| [Pinhole camera model](https://en.wikipedia.org/w/index.php?title=Pinhole_camera_model&oldid=1364592852)                                     | 1364592852 (2026-07-17) | 수업 3    |
| [Camera matrix](https://en.wikipedia.org/w/index.php?title=Camera_matrix&oldid=1308050758)                                                   | 1308050758 (2025-08-27) | 수업 3    |
| [Camera resectioning](https://en.wikipedia.org/w/index.php?title=Camera_resectioning&oldid=1370686483)                                       | 1370686483 (2026-08-22) | 수업 3    |
| [Epipolar geometry](https://en.wikipedia.org/w/index.php?title=Epipolar_geometry&oldid=1339202506)                                           | 1339202506 (2026-02-19) | 수업 3    |
| [Perspective-n-Point](https://en.wikipedia.org/w/index.php?title=Perspective-n-Point&oldid=1361824110)                                       | 1361824110 (2026-06-30) | 수업 3    |
| [Eight-point algorithm](https://en.wikipedia.org/w/index.php?title=Eight-point_algorithm&oldid=1379516489)                                   | 1379516489 (2026-10-10) | 수업 3    |

- Robotics 문서는 학습자가 2026년 12월 5일에 보충 자료로 추가했습니다. 로봇공학 전체를 개관하는 문서입니다. 로봇 설계의 네 요소(power source, mechanical construction, control system, software), 응용 분야, 고용 문제, 연구 분야를 다룹니다. 수업 1의 더 읽을거리에 넣었습니다. 수업 2(행렬 지수)와 직접 이어지는 내용은 없습니다.
- 틀린 곳: Robotics 문서의 Research 절은 기구학과 동역학의 용어를 교재와 다르게 설명합니다. 이 문단은 수업에 옮기지 않습니다.
  - 정기구학(forward kinematics)을 관절을 손으로 조종해 말단장치를 움직이는 일(manual control of joints)로 설명합니다. 교재는 관절 좌표로 말단장치 좌표계의 위치와 방향을 구하는 계산으로 정의합니다(4장 도입부, 137쪽). 위키백과의 Forward kinematics 문서도 교재와 같습니다.
  - 동역학(dynamics)을 기구학의 운동에 자연의 힘(natural forces)의 효과를 더하는 분야로 설명합니다. 교재의 동역학은 움직임을 일으키는 힘과 torque를 다룹니다(1장 6쪽). 8장 첫 식 (8.1)의 $\tau$는 관절의 힘과 torque입니다(271쪽).
  - inverse dynamics를 원하는 말단장치 가속도를 내는 액추에이터(actuator)의 힘을 구하는 계산으로 설명합니다. 교재는 원하는 관절 위치, 속도, 가속도에 필요한 관절의 힘과 torque를 구하는 문제로 정의합니다(1장 6\~7쪽, 8.3절 291쪽). 이 문장이 인용한 Modern Robotics 강의 사이트의 [8.3절 영상 페이지](https://modernrobotics.northwestern.edu/nu-gm-book-resource/8-3-newton-euler-inverse-dynamics/)도 관절 가속도에서 출발합니다.
- 컴퓨터 비전(computer vision) 문서 네 편은 학습자가 2026년 12월 5일에 학습 자료로 추가했습니다. Outline of computer vision, Pose (computer vision), Fundamental matrix (computer vision), Feature (computer vision)입니다. 지금은 수업 1, 2의 더 읽을거리에 넣었고, 다음 주제인 로봇 비전(robot vision)의 바탕으로 씁니다. Essential matrix 문서는 네 편에 없습니다. Pose 문서의 See also와 Fundamental matrix 문서가 이 문서를 가리키고, 수업 2의 반대칭 행렬이 나오는 식 $E = [\mathbf{t}]_\times R$이 이 문서에 있어서 함께 읽었습니다.
- Outline of computer vision: 하위 주제의 이름만 모은 목록 문서(outline)입니다. 컴퓨터 비전을 사람의 시각 시스템이 하는 일을 자동화하려는 분야로 정의합니다. 하위 주제를 image enhancement, transformations, feature extraction, pose estimation, registration, visual recognition 등으로 나눕니다. Pose estimation 묶음에 pinhole camera model, epipolar geometry, fundamental matrix, bundle adjustment가 있습니다. 로봇 비전 주제의 차례를 정할 때 씁니다.
  - 틀린 곳: Persons influential in computer vision 절은 제목만 있고 비어 있습니다. RANSAC을 Feature extraction 묶음에 넣었습니다. RANSAC은 outlier가 섞인 관측값에 모델을 맞추는 방법입니다. 원 논문의 부제도 "a paradigm for model fitting with applications to image analysis and automated cartography"입니다(Fischler, Bolles, Communications of the ACM 24(6), 1981, [doi:10.1145/358669.358692](https://doi.org/10.1145/358669.358692)).
- Pose (computer vision): 자세(pose)를 물체의 위치와 방향으로 정의하고, 보통 변환행렬로 저장한다고 씁니다. transform은 scale을 포함할 수 있고 pose는 포함하지 않는다고 구분합니다. 교재의 동차변환행렬 $T = (R, p) \in SE(3)$(정의 3.13, 89쪽)가 이 뜻의 자세입니다. 교재 3.3.1.2절(91쪽)도 $T$의 첫째 쓰임으로 강체의 위치와 방향을 나타내는 일을 듭니다. 수업 1의 $T_{04}$가 그 예입니다. Pose estimation 절은 image에서 물체의 자세를 구하는 방법을 analytic or geometric, genetic algorithm, learning-based의 세 가지로 나눕니다.
  - Camera pose 절은 Camera resectioning 문서의 첫 부분을 옮겨 와 보여 줍니다(excerpt). 읽은 시점의 판은 [1370686483](https://en.wikipedia.org/w/index.php?title=Camera_resectioning&oldid=1370686483)(2026-08-22)입니다. 카메라의 값을 3×4 camera matrix로 나타내고, extrinsic parameters가 카메라의 자세를, intrinsic parameters가 focal length, pixel size, image origin을 정한다고 씁니다. 원문의 excerpt는 그 문서가 고쳐지면 함께 바뀌므로 판 번호를 따로 적었습니다.
  - 틀린 곳은 찾지 못했습니다.
- Fundamental matrix (computer vision): 같은 장면을 찍은 image 두 장에서 서로 대응하는 점(corresponding points) $\mathbf{x}$, $\mathbf{x}'$(homogeneous coordinates)이 $\mathbf{x}'^{\mathsf T}F\mathbf{x} = 0$을 만족하는 3×3 행렬 $F$입니다. $F\mathbf{x}$는 둘째 image에서 $\mathbf{x}'$이 놓이는 epipolar line입니다. rank가 2이고 상수배를 정할 수 없으므로 대응하는 점 7쌍 이상으로 추정할 수 있고, kernel은 epipole이라고 씁니다. essential matrix와는 $E = K'^{\mathsf T}FK$로 이어집니다. $K$, $K'$은 두 카메라의 intrinsic calibration matrix입니다.
  - 확인: 2026년 12월 5일에 임의로 만든 카메라 200쌍으로 계산했습니다. $\mathbf{x}'$과 $F\mathbf{x}$ 사이의 거리는 $10^{-12}$ pixel 이하였습니다. 크기를 1로 맞춘 $F$의 가장 작은 singular value는 $10^{-16}$ 이하였습니다. $Fe = 0$, $F^{\mathsf T}e' = 0$, $E = K'^{\mathsf T}FK$도 반올림 오차 안에서 맞았습니다.
  - 틀린 곳: 문서 맨 위의 짧은 설명(short description)이 "Matrix in computer version"입니다. computer vision이 맞습니다.
  - 틀린 곳: "Derivation of the fundamental matrix using coplanarity condition" 절은 유도 없이 참고 문헌 하나(Ohio State University 학위 논문, 2011)만 가리킵니다.
  - 틀린 곳: Projective reconstruction theorem 절의 Proof는 한쪽 방향만 보입니다. 공간을 homography $H$로 바꾸고 camera matrix를 $PH^{-1}$, $P'H^{-1}$로 바꿔도 같은 image 점이 나온다는 것입니다. 정리의 내용인 반대 방향, 곧 같은 $F$에서 얻은 reconstruction은 모두 실제 장면과 projective transformation만큼만 다르다는 것은 증명하지 않습니다.
- Feature (computer vision): image의 내용에 관한 정보 조각을 feature라고 하고, 정확한 정의는 문제마다 다르다고 씁니다. 종류로 edge, corner(interest point), blob, ridge를 들고, feature detector(Canny, Sobel, Harris, Shi-Tomasi, FAST, LoG, DoG, MSER 등)가 어떤 종류를 찾는지 표로 정리합니다. feature 주변을 기술한 값을 feature descriptor(feature vector)라고 하고, 여러 image의 descriptor를 맞춰 서로 대응하는 점을 찾습니다(Matching 절). Fundamental matrix 문서가 쓰는 점의 짝이 이 단계에서 나옵니다.
  - Deep Learning 교재와 이어지는 곳: 그림 1.2(웹판 6쪽)는 deep learning 모델의 첫 hidden layer가 edge를, 둘째가 corner와 contour를, 셋째가 물체의 부분을 찾는 모습으로 그립니다. 9.1절(328쪽)은 컨볼루션(convolution)의 출력을 피처 맵(feature map)이라고 부릅니다. 이 문서의 feature image와 비슷한 개념입니다.
  - Modern Robotics와 이어지는 곳: Representation 절의 averageability는 edge의 방향을 각도 하나로 나타내면 최댓값에서 최솟값으로 넘어가는 곳에서 값이 끊긴다고 씁니다. 그래서 비슷한 두 방향의 평균이 두 방향 어디에도 가깝지 않을 수 있습니다. 교재 2.3.2절(27\~28쪽)은 위도와 경도 같은 explicit parametrization에서 작은 이동이 좌표의 큰 변화가 되는 특이점(singularity)이 생긴다고 설명합니다. 경도의 범위를 [−180°, 180°)로 두는 예도 같은 쪽에 있습니다. 교재는 회전행렬처럼 제약을 둔 implicit representation으로 이 문제를 피합니다. 수업 1의 말단장치 방향 $\phi$도 각도 하나입니다.
  - 틀린 곳은 찾지 못했습니다. Corners 절과 Averageability 절에 citation needed 표시가 하나씩 있습니다.
- Essential matrix: intrinsic parameters를 아는(calibrated) 카메라 두 대의 normalized image coordinates $\mathbf{y}$, $\mathbf{y}'$이 $\mathbf{y}'^{\mathsf T}E\mathbf{y} = 0$을 만족하는 3×3 행렬입니다. 회전행렬과 반대칭 행렬의 곱이므로 singular value 두 개가 같고 하나는 0입니다. 서로 대응하는 점에서 $E$를 추정한 뒤 SVD로 두 카메라의 상대적인 회전과 평행이동(translation)을 구하는 방법도 있습니다.
  - 수업 2와 이어지는 곳: 두 카메라 좌표계의 관계를 교재 기호로 $T_{c_2c_1} = (R, p)$라고 하면, 같은 점의 좌표는 $x_{c_2} = Rx_{c_1} + p$입니다(식 (3.65), 90쪽과 93쪽의 $T_{ab}v_b = v_a$). 이때 $E = [p]R$이고, $[p]$는 식 (3.30)(77쪽)의 반대칭 행렬입니다. $p \ne 0$이면 $[p]y = p \times y$가 0이 되는 $y$는 $p$와 평행한 벡터뿐이므로 $[p]$의 rank는 2입니다. 회전행렬 $R$이나 $K$, $K'$처럼 invertible한 행렬을 곱해도 rank는 그대로입니다. 그래서 $E = [p]R$과 $F = K'^{-\mathsf T}EK^{-1}$의 rank도 2입니다.
  - 틀린 곳: Derivation and definition 절은 두 좌표의 관계를 $\tilde{\mathbf{x}}' = R(\tilde{\mathbf{x}} - \mathbf{t})$로 두고 $E = [\mathbf{t}]_\times R$로 정의합니다. 이 두 식을 함께 쓰면 $\tilde{\mathbf{x}}'^{\mathsf T}E\tilde{\mathbf{x}} = 0$이 일반적으로 성립하지 않습니다. 바로 아래 식의 첫 단계와 Finding all solutions 절의 $E\mathbf{t} = R[\mathbf{t}]_\times\mathbf{t} = 0$은 $E = R[\mathbf{t}]_\times$를 씁니다. 그 관계식에는 $E = R[\mathbf{t}]_\times$가 맞습니다. 관계식을 $\tilde{\mathbf{x}}' = R\tilde{\mathbf{x}} + \mathbf{t}$로 두면 $E = [\mathbf{t}]_\times R$이 맞고, 이때 $\mathbf{t}$는 $E$의 left null space에 있습니다. SVD로는 $U$의 셋째 열(left singular vector)입니다. 문서는 right singular vector라고 적었습니다. 2026년 12월 5일에 임의의 $R$, $\mathbf{t}$, 점으로 500번 비교했습니다. 문서의 관계식과 정의를 함께 쓴 residual은 최대 2.0이었고, 나머지 두 조합은 $10^{-15}$ 이하였습니다.
  - 틀린 곳이 생긴 판: 2024년 5월 16일 판(1224144340)이 상자 안의 정의만 $R[\mathbf{t}]_\times$에서 $[\mathbf{t}]_\times R$로 바꿨습니다. 관계식과 유도는 그대로 두었습니다. 2026년 12월 5일에 앞 판(1172590598)과의 차이(diff)를 받아 확인했습니다.
  - 틀린 곳: Extracting rotation and translation 절 안에서도 $\mathbf{t}$가 두 벡터를 가리킵니다. Finding one solution이 놓는 $[\mathbf{t}]_\times = UW\Sigma U^{\mathsf T}$의 $\mathbf{t}$는 $U$의 셋째 열과 평행해서, 문서의 관계식으로는 $R\mathbf{t}$ 방향입니다. Finding all solutions가 right singular vector로 고르는 $\hat{\mathbf{t}}$는 $\mathbf{t}$ 방향입니다. 두 벡터는 $R\mathbf{t}$가 $\mathbf{t}$와 평행할 때만 같습니다. 같은 날 수치로 확인했습니다.
- Fundamental matrix (computer vision)의 덧붙인 메모(2026년 12월 5일, 수업 3): "Its kernel defines the epipole"은 어느 image의 epipole인지 밝히지 않습니다. $F\mathbf{e} = 0$의 $\mathbf{e}$는 첫째 image의 epipole이고, 둘째 image의 epipole은 $F^{\mathsf T}\mathbf{e}' = 0$의 해입니다. 수업 3은 두 식을 모두 적었습니다. 같은 논문(Tatar, 2019)을 이 문서는 20호 1\~19쪽으로, Epipolar geometry 문서는 23호 8879\~8898쪽으로 인용합니다.
- 로봇 비전 문서 여섯 편은 2026년 12월 5일에 수업 3을 만들며 처음부터 끝까지 읽었습니다. Pinhole camera model, Camera matrix, Camera resectioning, Epipolar geometry, Perspective-n-Point, Eight-point algorithm입니다. 인용한 문장은 받은 wikitext에 그대로 있는지 스크립트로 확인했습니다. 여섯 편 모두 다른 문서의 일부를 옮겨 오지 않습니다(excerpt 없음).
- Pinhole camera model: optical axis를 X3 축으로 두고, 실제 image plane은 원점 뒤 거리 $f$에 있다고 씁니다. 그때의 사상은 $y = -(f/x_3)(x_1, x_2)$이고, perspective projection 뒤에 image plane 안에서 180° 회전한 것과 같습니다. 원점 앞 거리 $f$에 둔 virtual image plane에서는 부호가 없는 $y = (f/x_3)(x_1, x_2)$를 얻습니다. 수업 3의 pinhole camera model 절이 이 설명을 따릅니다. intrinsic matrix, extrinsic parameters, 렌즈 왜곡의 모델은 다루지 않습니다.
  - 틀린 곳: 그림 설명이 그림의 좌표축이 left-handed라고 스스로 적습니다. 그래서 수업 3은 이 그림을 쓰지 않습니다.
  - 틀린 곳: principal point를 image center라고도 부릅니다. Camera resectioning 문서가 쓰듯이 principal point는 image의 가운데에 있는 것이 이상적일 뿐이고, 실제 카메라에서는 가운데와 다를 수 있습니다. homogeneous coordinates가 유도를 간단하게 한다는 문장에는 2007년부터 citation needed 표시가 있습니다.
- Camera matrix: 3×4 camera matrix는 0이 아닌 수를 곱해도 같은 camera matrix이므로 자유도가 11이라고 씁니다. 카메라 좌표 $x = Rx' + t$의 $R$, $t$는 세계 좌표를 카메라 좌표로 바꿉니다. 카메라의 원점은 camera matrix의 null space에 있고, 그 위치는 $-R^{-1}t$입니다. 2026년 12월 5일에 수치로 확인했습니다. 수업 3의 camera matrix 절과 확인 문제 4가 이 문서를 인용합니다.
  - 틀린 곳: intrinsic matrix $K$가 나오지 않습니다. 일반 camera matrix를 임의의 2차원 homography $H$로 $C = H[R \mid t]$라고 써서, 자유도가 11인 대상에 변수 14개를 씁니다. 카메라의 원점이 image의 모든 점으로 간다는 문장은 부정확합니다. $Cn = 0$은 image의 점을 나타내지 못하므로 카메라의 원점은 image에 찍히지 않습니다. 같은 절에서 축 이름이 X3과 z axis로 섞입니다.
- Camera resectioning: $[wu\ wv\ w]^{\mathsf T} = K[R\ T][x_w\ y_w\ z_w\ 1]^{\mathsf T}$를 $w$로 나눠 pixel 좌표를 얻습니다. $K$의 intrinsic parameters 다섯 개($\alpha_x$, $\alpha_y$, $\gamma$, $u_0$, $v_0$)를 설명하고, $\alpha_x = f m_x$에서 $m_x$는 pixel 폭의 역수라고 씁니다. $T$는 세계 좌표계의 원점을 카메라 좌표계에서 본 좌표이고 카메라의 위치는 $-R^{\mathsf T}T$인데, $T$를 카메라의 위치로 잘못 아는 경우가 많다고 경고합니다. 렌즈 왜곡은 선형 모델에 넣을 수 없다고 쓰고, Zhang의 방법은 무늬를 찍은 image가 적어도 세 장(intrinsic parameters 일부를 알면 두 장) 필요하다고 씁니다. 수업 3의 calibration 문단이 이 문서를 따릅니다. $w$가 카메라 좌표계의 깊이와 같다는 것은 문서에 없어서 수치로 확인했습니다. 수업 1의 Pose (computer vision) 메모는 이 문서의 첫 부분만 다뤘고, 이번에 전체를 읽었습니다.
  - 틀린 곳: Zhang's method의 Derivation 절은 $(h_1 + jh_2)^{\mathsf T}\omega(h_1 + jh_2)$를 $h_1^{\mathsf T}\omega h_1 + j\,h_2^{\mathsf T}\omega h_2$로 전개합니다. $\omega$가 대칭이고 $j^2 = -1$이므로 바른 전개는 $(h_1^{\mathsf T}\omega h_1 - h_2^{\mathsf T}\omega h_2) + 2j\,h_1^{\mathsf T}\omega h_2$입니다. 그래서 image 한 장이 주는 두 조건은 $h_1^{\mathsf T}\omega h_2 = 0$과 $h_1^{\mathsf T}\omega h_1 = h_2^{\mathsf T}\omega h_2$입니다. 실제 $H = K[r_1\ r_2\ t]$와 $\omega = K^{-\mathsf T}K^{-1}$을 넣으면 문서의 식은 $1 + j$, 바른 식은 0이 됩니다.
  - 부정확한 곳: 첫 문단은 이 과정이 기본적으로(basically) 카메라의 자세를 정한다고 쓰지만, 바로 뒤 문장과 본문은 intrinsic parameters도 정한다고 씁니다.
- Epipolar geometry: 두 카메라의 원점을 잇는 직선이 각 image plane과 만나는 점이 epipole이고, 한 image의 epipolar line은 모두 그 image의 epipole을 지난다고 씁니다. 대응하는 점은 알려진 epipolar line 위에 있어야 하므로 찾는 범위가 직선 하나로 줄어듭니다. 두 image plane이 한 평면에 있으면 epipolar line이 두 원점을 잇는 직선과 평행하고, image의 가로줄과 맞출 수 있다고 씁니다(image rectification). 수업 3의 실습 2가 이 배치에서 시작합니다. 식은 없고 Fundamental matrix와 Essential matrix 문서로 넘깁니다.
  - 틀린 곳: epipolar constraint로 두 점이 같은 3차원 점에 대응하는지 시험할 수 있다고 씁니다. 같은 epipolar line 위의 점은 모두 이 조건을 통과하므로 이 조건은 필요조건입니다. Essential matrix 문서는 이 관계가 if and only if가 되지 못한다고 적습니다.
  - 틀린 곳: "O_L–X_L line"은 3차원 점 X를 지나는 O_L–X여야 합니다. "e_L–X_L = e_R–X_R"은 바로 앞에서 소문자 x_L, x_R로 쓴 image의 점을 대문자로 적었습니다. 두 projection line이 X에서 정확히 만난다는 문장은 잡음이 없을 때만 성립합니다.
- Perspective-n-Point: $K$를 알 때 3차원 점 $n$개와 그 image 점의 짝에서 카메라의 자세(6 자유도)를 구하는 문제입니다. 식은 $s\,p_c = K[R \mid T]\,p_w$이고, $s$가 그 점의 깊이라는 것은 수치로 확인했습니다. 점 3개(P3P)가 가장 적은 경우이고 답이 최대 4개이며, 잡음이 작으면 넷째 점으로 고른다고 씁니다. 점들은 한 직선 위에 있으면 안 되고, outlier에는 RANSAC을 함께 쓴다고 씁니다. 2026년 12월 5일에 P3P의 연립방정식을 코사인 법칙과 맞춰 보고, 양의 해가 정확히 4개인 배치를 찾았습니다. 수업 3의 자세 추정 절이 이 문서를 따릅니다.
  - 틀린 곳: $R$과 $T$를 카메라의 회전과 평행이동이라고 부르지만, 식에서는 세계 좌표를 카메라 좌표로 바꿉니다. 카메라의 위치는 $-R^{\mathsf T}T$입니다. Camera resectioning 문서가 경고하는 혼동과 같아서 수업 3의 본문에 바른 뜻을 적었습니다.
  - 틀린 곳: EPnP 절은 카메라 좌표계의 3차원 점 $p^c_i$, $c^c_j$를 image의 점이라고 부릅니다. 두 선형 방정식은 같은 문서의 $K$에 있는 skew $\gamma$를 빠뜨려서 $\gamma \ne 0$이면 성립하지 않습니다($\gamma = 15$ pixel일 때 residual 18.4). "N can range from 0 to 4"에서 $N = 0$은 나올 수 없습니다. 실제 control point가 언제나 그 null space에 있기 때문입니다. EPnP 논문을 2008년 논문이라고 쓰지만 인용한 판은 2009년(IJCV 81권)입니다. "planar and non-planar control points"의 control points는 reference points여야 합니다. control point는 가상의 점입니다.
  - 확인하지 못한 곳: UPnP가 intrinsic parameters를 추정한다고 쓰지만, 인용한 논문의 제목은 focal length만 적습니다. Lambda Twist의 "50 fold", "400 fold"는 확인하지 못했고, EPnP가 RANSAC P3P보다 못하다는 문장에는 citation needed 표시가 있습니다.
- Eight-point algorithm: Longuet-Higgins(1981)의 관계 $X_R = R(X_L - T)$에서 $E = R[T]_\times$이고 $y'^{\mathsf T}Ey = 0$입니다. 이 문서의 정의는 그 관계식과 맞습니다. 점의 짝 하나가 $E$의 성분 9개에 대한 선형 방정식 하나를 주므로, 8쌍 이상에서 SVD로 $E$를 구하고 셋째 singular value를 0으로 바꿉니다. pixel 좌표로 $F$를 구할 때는 Hartley의 정규화(점의 무게중심을 원점으로 옮기고 원점까지의 평균 거리를 $\sqrt{2}$로 맞춤)를 먼저 하라고 씁니다. 문서는 이 정규화가 normalized image coordinates와 다르다고 직접 밝힙니다. 2026년 12월 5일에 한곳에 모인 점으로 비교했습니다. 정규화하지 않은 추정의 평균 epipolar 거리는 275.9 pixel, 정규화한 추정은 0.50 pixel이었습니다.
  - 틀린 곳: Step 2는 $\mathbf{e}$가 $Y$의 right singular vector라고 쓰고, 바로 뒤에서 left singular vector를 고르라고 씁니다. $Y$의 열이 점의 짝마다 하나인 $9 \times N$ 행렬이므로 $\mathbf{e}^{\mathsf T}Y = 0$을 만족하는 $\mathbf{e}$는 left singular vector입니다.
  - 틀린 곳: Step 3은 두 singular value가 같고 하나가 0이라는 조건을 맞춘다고 하면서 $\mathrm{diag}(s_1, s_2, 0)$을 씁니다. 이것은 rank만 2로 맞추고, $F$에 맞는 단계입니다. $E$에 가장 가까운 essential matrix는 $\mathrm{diag}((s_1+s_2)/2, (s_1+s_2)/2, 0)$으로 만듭니다.
  - 틀린 곳: 점 5쌍으로 충분하다고 쓰면서 그때 답이 최대 10개라는 것을 빠뜨렸습니다. "Hartley et al."은 인용한 논문의 저자(Li, Hartley)와 다릅니다. Nistér(2004)의 쪽 번호가 이 문서(756\~770)와 Essential matrix 문서(756\~777)에서 다릅니다.
- 문서끼리 다른 곳: Camera matrix, Camera resectioning, Perspective-n-Point는 $x_c = Rx_w + t$로 써서 $t$가 카메라에서 본 세계 좌표계의 원점입니다. Essential matrix와 Eight-point algorithm은 $x' = R(x - t)$로 써서 $t$가 첫째 카메라에서 본 둘째 카메라의 원점입니다. camera matrix를 $C$, $M$, $P$로, image의 점을 $y$, $x$, $p_c$로 쓰는 등 기호도 다릅니다. pixel 좌표의 원점과 $v$의 방향은 어느 문서에도 없습니다.
- 기호가 교재와 다릅니다. 예를 들어 위키백과는 $[\hat{\omega}]$를 $\mathbf{K}$나 $\hat{\omega}$로, 홈 자세의 $M$을 $g_{st}(0)$으로 씁니다. 컴퓨터 비전 문서는 $[p]$를 $[\mathbf{t}]_\times$로 씁니다. 수업에는 교재 기호로 옮깁니다.
- 가져오는 방법: MediaWiki API(`https://en.wikipedia.org/w/api.php?action=query&prop=extracts|revisions&rvprop=ids|timestamp&explaintext=1&titles=<문서>&format=json&formatversion=2`)를 연락처를 적은 User-Agent로 부르면 본문과 판 번호를 함께 받습니다. curl로 바로 받을 수 있습니다. 2026년 12월 5일에 연락처를 적지 않은 일반 User-Agent로 부를 때 HTTP 429(요청 한도 초과)를 몇 번 받았습니다. 응답의 Retry-After 시간만큼 기다린 뒤 다시 부르면 받습니다. Wikimedia API의 요청 한도는 2026년에 새로 생겼고 바뀔 수 있다고 안내되어 있습니다.

### ocw.mit.edu

MIT OpenCourseWare입니다.
가져오는 방법은 두 강의가 같습니다. 페이지와 자막 PDF는 브라우저 User-Agent를 붙인 curl로 받습니다. 강의 검색은 MIT Learn API(`https://api.learn.mit.edu/api/v1/learning_resources_search/?platform=ocw&resource_type=course&q=<검색어>`)를 씁니다. 결과에 강의 번호와 학기가 함께 나옵니다.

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
  - Deep Learning 교재 2장도 선형대수를 처음 배우면 선형대수만 다루는 자료를 함께 보라고 권합니다(웹판 29쪽). 2.7절 Eigendecomposition, 2.8절 Singular Value Decomposition(29강), 2.9절 The Moore-Penrose Pseudoinverse(33강)가 이어집니다.

6.801/6.866 Machine Vision은 수업 3을 준비하며 2026년 12월 5일에 대조했습니다. 수업에는 링크하지 않았습니다.

- 강의: [6.801 Machine Vision](https://ocw.mit.edu/courses/6-801-machine-vision-fall-2020/), 2020년 가을. 강사는 Berthold Horn이고, 강의 요약(lecture summaries)은 Ryan Sander와 Tadayuki Yoshitake가 썼습니다. 라이선스는 CC BY-NC-SA 4.0입니다. 2, 17, 21, 22강의 요약을 읽었습니다.
- 내용: photogrammetry의 관점에서 relative, interior, exterior orientation을 다룹니다. 21강은 Tsai 방식의 calibration입니다. 22강 1.1절은 interior orientation($x_0$, $y_0$, $f$)을 알 때 대응점 3개로 카메라의 위치와 방향을 구하는 exterior orientation이고, 수업 3의 P3P와 같은 문제입니다. intrinsic matrix, essential matrix, fundamental matrix를 행렬로 쓰지 않아서 수업 3의 기호와 맞추기 어렵습니다. 그래서 링크하지 않았습니다.
- 틀린 곳: 22강 1.1절은 구 세 개의 교점이 답 2개를 준다는 이유로 대응점 3개의 답이 2개라고 씁니다. 그 전에 세 ray 위의 거리를 푸는 단계에서 답이 여럿 나올 수 있어서, P3P의 답은 최대 4개입니다(영문 위키백과 Perspective-n-Point). 같은 강의의 "2D points in the image plane that correspond to points in the image"는 문장이 어긋났습니다.
- 가져오는 방법: 2026년 12월 5일 클라우드 세션에서 curl로 받았습니다.

### web.mit.edu

MIT 강의가 직접 운영하는 웹 페이지입니다.
학습자가 2026년 12월 5일에 8.286의 홈페이지와 2018년 강의 노트 디렉터리를 보충 자료로 추가했습니다.

- 강의: 8.286 The Early Universe입니다. 강사는 Alan H. Guth입니다. 초기 우주를 다루는 물리학 학부 강의입니다.
- 학기: [홈페이지](https://web.mit.edu/8.286/www/index.html)에는 2022년 학기 안내가 있습니다. 강의 노트 디렉터리는 2002년부터 2022년까지 11개(lecn02, 04, 05, 07, 09, 11, 13, 16, 18, 20, 22)입니다. 2026년 12월 5일에 모두 열어 보니 [lecn18](https://web.mit.edu/8.286/www/lecn18/)만 공개되어 있었습니다. 나머지 10개는 MIT 로그인(okta.mit.edu)으로 넘어갔습니다(HTTP 302). MIT 구성원 계정이 필요하므로 로그인은 시도하지 않았습니다. MIT OpenCourseWare에는 [2013년 가을 판](https://ocw.mit.edu/courses/8-286-the-early-universe-fall-2013/) 하나가 있습니다. 강의 영상, 슬라이드, 읽을거리, 문제, 시험은 있지만 강의 노트는 없습니다. 그래서 학습자가 고른 2018년 가을 노트를 씁니다. 노트 10편이 모두 올라와 있습니다.
- 자료: 2018년 가을 강의 노트 10편(2018년 9월 6일\~12월 6일, PDF)입니다. 제목은 1 The Doppler Effect and Special Relativity, 2 The Kinematics of a Homogeneously Expanding Universe, 3 The Dynamics of Newtonian Cosmology, 4 More Dynamics of Newtonian Cosmology, 5 Introduction to Non-Euclidean Spaces, 6 Black-Body Radiation and the Early History of the Universe, 7 The Cosmological Constant, 8 Problems of the Conventional (Non-Inflationary) Cosmological Model, 9 The Magnetic Monopole Problem, 10 The New Inflationary Universe입니다.
- 쓸 곳: 쪽수는 Modern Robotics 2017년판입니다.
  - 노트 2와 3: 같은 팽창을 노트 2는 기구학으로, 노트 3은 중력(gravity)이 정하는 동역학으로 다룹니다. 노트 2는 움직임을 scale factor $a(t)$ 하나로 기술합니다(14쪽). 노트 3은 첫 문장에서 큰 규모의 우주의 동역학은 중력이 정하는 것으로 보인다고 씁니다. 교재가 기구학(4\~6장)을 먼저 다루고 동역학(8장)을 뒤에서 다루는 구분과 같습니다. 수업 1의 더 읽을거리에 넣었습니다.
  - 노트 5의 18쪽: 좌표계 때문에 북극($\theta = 0$)이나 원점이 특별해 보일 뿐이고 공간 자체에는 특별한 점이 없다고 설명합니다. 교재 2.3.2절(27쪽)도 같은 설명을 합니다. 위도와 경도로 구를 나타내면 극점에 특이점(singularity)이 생깁니다. 이 특이점은 구 자체와 관계가 없고 표현 방법 때문에 생깁니다. 노트 5가 3차원 구를 4차원 Euclidean space에 넣어 정의하는 방법은 교재 28쪽의 implicit representation과 같은 생각입니다. 2장(configuration space)을 다룰 때 씁니다.
  - 노트 10의 식 (10.7), (10.8)(8쪽): 밀도가 일정하면 $\dot{a} = \chi a$가 되고 해는 $a(t) = \text{const} \times e^{\chi t}$입니다. 교재 식 (3.39)(80쪽)의 스칼라 미분방정식과 같은 꼴입니다. 수업 2의 첫 절과 이어집니다. 다만 이 식을 이해하려면 앞의 노트 9편이 필요하므로 수업에는 넣지 않았습니다.
  - 노트 1의 Doppler 효과와 노트 2의 comoving 좌표(14쪽)는 교재와 이어지는 곳이 약합니다. comoving 좌표에서는 팽창을 따라 움직이는 물체가 정지해 있습니다. 교재 3.1절(62쪽)의 "all frames are stationary"는 매 순간 물체와 겹치는 정지 좌표계를 쓴다는 뜻으로, 서로 다른 개념입니다. 수업에는 옮기지 않습니다.
- 틀린 곳:
  - 노트 2의 6쪽은 Hubble의 그래프 맨 위인 1000 km/s가 $z \approx 0.03$에 해당한다고 적었습니다. $z \approx v/c = 1000/299792 \approx 0.0033$입니다.
  - 노트 5의 식 (5.16)(13쪽)은 둘째 줄 끝의 $d\theta$가 빠졌습니다. 바로 위 식 (5.15)의 둘째 줄은 $d\psi$로 끝납니다.
  - 노트 5의 식 (5.17)(14쪽)은 괄호 안 첫 항을 $\sin\theta\cos\theta\cos^2\psi$로 적었습니다. 식 (5.15)와 (5.16)의 성분으로 dot product를 계산하면 $\sin\theta\cos\theta\cos^2\phi$입니다. 그래야 둘째 항 $\sin\theta\cos\theta\sin^2\phi$와 더해 셋째 항 $-\sin\theta\cos\theta$를 지우고 결과가 0이 됩니다.
  - 그 밖의 오류 후보(노트 5의 13쪽 문장과 식 (5.78) 등)는 그 부분을 수업에 쓸 때 다시 확인합니다.
- 가져오는 방법: 2026년 12월 5일 클라우드 세션에서 curl로 받았습니다. 홈페이지와 지난 학기 페이지에는 강사와 조교의 연락처가 있으므로 저장소에 옮기지 않습니다.

### visionbook.mit.edu

MIT에서 쓴 컴퓨터 비전 교재의 웹판입니다.
수업 3을 만들며 2026년 12월 5일에 추가했습니다.
`AGENTS.md`의 `.edu` 도메인 규칙에 해당합니다.

- 자료: Antonio Torralba, Phillip Isola, William T. Freeman의 [Foundations of Computer Vision](https://visionbook.mit.edu/)(MIT Press, 2024)입니다. 55장이 모두 웹에 있고, 절, 식, 그림에 번호가 있습니다. [저작권 페이지](https://visionbook.mit.edu/copyright.html)는 Creative Commons BY-NC-ND 4.0 라이선스와 ISBN 978-0-262-04897-2를 적습니다.
- 고른 이유: 수업 3의 주제를 다루는 `.edu` 자료 네 가지를 비교했습니다. 이 교재, 아래의 CMU 16-385(2020년 봄)와 Stanford CS231A(2025년 봄), 위 ocw.mit.edu의 6.801(2020년 가을)입니다. 이 교재가 가장 최근이고, 모든 장이 공개되어 있고, 라이선스가 있습니다. pinhole camera(5.3절), homogeneous coordinates(38장), intrinsic parameters와 extrinsic parameters와 calibration(39장), epipolar geometry(40.3절), bundle adjustment(44장)를 한 교재에서 다룹니다.
- 다루지 않는 것: Perspective-n-Point와 eight-point algorithm은 이름으로 나오지 않고, 점의 정규화도 없습니다. 렌즈 왜곡은 39.3.4절에서 말로만 설명합니다. 이런 내용은 아래 CMU 16-385 슬라이드와 영문 위키백과로 보충합니다.
- 좌표계: 카메라 좌표계는 $X$가 왼쪽, $Y$가 위쪽, $Z$가 앞쪽입니다(그림 39.5). 39.3.1절은 image 배열처럼 원점을 왼쪽 위에 두면 $a$, $b$가 음수가 되고, Python과 OpenCV가 이렇게 둔다고 씁니다. 이 좌표계를 $Z$축으로 180° 돌리면 수업 3의 카메라 좌표계가 되고 $a$, $b$가 양수가 됩니다. 39.4절은 $P_C = R(P_W - T)$로 쓰고 $T$를 카메라의 위치라고 씁니다. Modern Robotics 기호로는 $R = R_{cs}$, $T = p_{sc}$, $p_{cs} = -RT$입니다. 40.3.4절의 $P_2 = RP_1 + T$, $E = T_\times R$, $p_2^{\mathsf T}Ep_1 = 0$(식 (40.3)\~(40.6))은 수업 3과 같은 방향입니다.
- 수업 3에 쓴 곳: 39.3.1절과 그림 39.5(축의 방향과 pixel 좌표의 원점), 40.3.1절의 식 (40.1)(disparity와 깊이), 40.3.3절(epipole의 정의), 40.3.4절의 식 (40.3)\~(40.6)(essential matrix)입니다. 더 읽을거리에 5.3절, 38장, 39장, 40.3절을 넣었습니다.
- 틀린 곳: 2026년 12월 5일에 식과 숫자를 numpy로 다시 계산해 확인했습니다.
  - 40.3.4.1절의 $F = K^{-\mathsf T}EK^{\mathsf T}$는 틀렸습니다. pixel 좌표가 $c = Kp$이므로 $F = K^{-\mathsf T}EK^{-1}$이 맞고, 두 카메라의 $K$가 다르면 $K_2^{-\mathsf T}EK_1^{-1}$입니다. 임의의 카메라로 계산하면 바른 식의 상대 residual은 $4 \times 10^{-20}$, 교재의 식은 $4.4 \times 10^{-3}$이었습니다. 수업 3은 $F$를 아래 CMU 16-385 12강 슬라이드로 확인했습니다.
  - 40.3.4.3절은 잡음이 있는 $E$에서 epipole을 $E$와 $E^{\mathsf T}$의 가장 작은 eigenvalue의 eigenvector로 구한다고 씁니다. 잡음이 있으면 $\lVert Ee \rVert$를 가장 작게 하는 답은 SVD의 singular vector입니다.
  - 40.3.2.1절은 $\lambda_{\min} > \lambda_c$로 corner를 고르는 기준을 Harris corner detector로 소개합니다. 이 기준은 Shi와 Tomasi의 기준입니다.
  - 40.4.1절은 disparity가 카메라 parameter와 관계없다고 쓰지만, 식 (40.1)에 따라 disparity는 $fT/Z$입니다. 이어서 깊이를 $z = 1/d$로 적었는데, $fT$가 빠졌습니다.
  - 39.6절은 $y_h = -798$에서 $\theta = \arctan(y_h/a) = 14.6°$로 적었습니다. $a \simeq 3103$으로 계산하면 $-14.4°$입니다. 같은 문단은 두 그림을 모두 "on the right"로 부릅니다.
  - 39.7.2절은 분해의 부호를 고칠 때 $K$의 열 $i$와 $R$의 열 $i$의 부호를 함께 바꾼다고 씁니다. $KR$이 그대로이려면 $K$의 열 $i$와 $R$의 행 $i$를 바꿔야 합니다.
  - 39.7.5절은 projection matrix를 구하는 데 대응점이 적어도 8개 필요하다고 쓰지만, 39.7.1절은 6개라고 씁니다. 같은 절이 구한 회전행렬은 행렬식이 $-1$입니다. $\arccos(-0.9368)$을 20.5°로 적었지만 이 값은 159.5°이고, 20.5°는 그 보각입니다.
  - 38.3.3절의 회전행렬 $\begin{bmatrix} \cos\theta & \sin\theta \\ -\sin\theta & \cos\theta \end{bmatrix}$는 $(1, 0)$을 $(\cos\theta, -\sin\theta)$로 보냅니다. $y$축이 위쪽이면 시계 방향의 회전이므로 그림 38.5의 설명(counterclockwise)과 맞지 않습니다.
  - 5.3.1절은 $m$이 pixel의 열(column), $n$이 행(row)을 가리킨다고 씁니다. 바로 아래 식 $n = -ax + n_0$, $m = ay + m_0$과 그림 39.5에서는 $n$이 가로, $m$이 세로입니다.
  - 그 밖에 오타와 깨진 참조가 많습니다. 예를 들어 38.2절 제목의 "Heteregenous", 39장의 "intrisic"입니다.
- 가져오는 방법: 2026년 12월 5일 클라우드 세션에서 curl로 받았습니다. 그림은 HTML이 가리키는 PNG를 따로 받아 확인했습니다.

### www.cs.cmu.edu

Carnegie Mellon University입니다.
수업 3을 만들며 2026년 12월 5일에 추가했습니다.

- 강의: [16-385 Computer Vision](https://www.cs.cmu.edu/~16385/), 2020년 봄. 강사는 Ioannis Gkioulekas입니다. 강의 자료는 PDF와 PPTX 슬라이드이고, 라이선스는 적혀 있지 않습니다.
- 고른 이유: cmu.edu에 있는 이 강의 가운데 자료가 모두 올라온 가장 최근 학기입니다. 2025년 가을 학기의 페이지는 sites.google.com에, 슬라이드는 Dropbox에 있어서 `AGENTS.md`의 Sources 절이 허용하는 도메인이 아닙니다.
- 수업 3에 쓴 곳: [12강](https://www.cs.cmu.edu/~16385/lectures/lecture12.pdf)(114쪽) 85쪽의 $x'^{\mathsf T}Fx = 0$, $F = K'^{-\mathsf T}EK^{-1}$입니다. 위 Foundations of Computer Vision이 $F$를 틀리게 적었으므로 $F$는 이 슬라이드로 확인했습니다. 더 읽을거리에 [10강](https://www.cs.cmu.edu/~16385/lectures/lecture10.pdf)(174쪽, camera matrix와 calibration)과 12강을 넣었습니다. 12강 104쪽은 eight-point algorithm의 단계(점의 정규화, $A$의 SVD, rank 2로 맞추기, 정규화 되돌리기)를 정리합니다.
- 방향: 12강은 $x' = R(x - t)$, $E = R[t_\times]$로 씁니다(66쪽, 76쪽). 수업 3의 $E = [p]R$과 부호가 반대이고, 같은 조건을 줍니다. $F$의 식은 수업 3과 같은 방향입니다.
- 틀린 곳:
  - 10강 153쪽은 $Pc = 0$의 $c$를 "Eigenvector corresponding to smallest Eigenvalue"라고 적었습니다. $3 \times 4$ 행렬 $P$에는 eigenvalue가 없고, 가장 작은 singular value의 right singular vector가 맞습니다. 같은 쪽은 $M = KR$을 QR decomposition으로 구한다고 적었지만, 위 삼각행렬이 앞에 오는 RQ decomposition입니다.
  - 10강은 "Camera Calibration (a.k.a. Pose Estimation)"이라고 써서, $K$를 모를 때의 calibration과 $K$를 알 때의 자세 추정(PnP)을 한 이름으로 묶습니다.
  - 12강 85쪽 아래 상자의 첫 줄 $K'^{-\mathsf T}EK^{-1}x = 0$은 앞의 $x'^{\mathsf T}$가 빠졌습니다. 다음 줄 $x'^{\mathsf T}(K'^{-\mathsf T}EK^{-1})x = 0$이 바른 식입니다.
  - 강의 첫 페이지의 일정표는 3월 30일(W)을 "Bag of works"로 적었습니다. "Bag of words"가 맞고, 2020년 3월 30일은 월요일입니다.
- 가져오는 방법: 2026년 12월 5일 클라우드 세션에서 curl로 받았습니다. 수식은 슬라이드 그림에 있으므로 pdftotext로 뽑은 글과 함께 쪽 그림을 확인합니다.

### web.stanford.edu

Stanford University입니다.
수업 3을 준비하며 2026년 12월 5일에 대조했습니다. 수업에는 링크하지 않았습니다.

- 강의: [CS231A Computer Vision, From 3D Perception to 3D Reconstruction and beyond](https://web.stanford.edu/class/cs231a/), 2025년 봄. 강사는 Silvio Savarese와 Jeannette Bohg입니다. 강의 슬라이드가 모두 올라와 있습니다. Kenji Hata와 Silvio Savarese가 쓴 [강의 노트](https://web.stanford.edu/class/cs231a/course_notes.html) 1(Camera Models)과 3(Epipolar Geometry), 2025년 2, 3, 5강 슬라이드를 읽었습니다. 노트 PDF는 2021년 2월에 만들어졌습니다. 라이선스는 적혀 있지 않습니다.
- 내용: skew가 있는 $K$, DLT와 closed-form 분해, 렌즈 왜곡의 모델, essential matrix와 fundamental matrix, eight-point algorithm과 점의 정규화, rectification을 자세히 다룹니다.
- 링크하지 않은 이유: 노트 3은 $p^{\mathsf T}Fp' = 0$처럼 수업 3과 반대 방향으로 쓰고, 아래처럼 식의 오류가 여럿 있습니다.
- 용어가 다른 곳: 노트 1은 $K$를 camera matrix라고 부릅니다. CMU 16-385와 영문 위키백과는 $3 \times 4$ 행렬 $P$를 camera matrix라고 부르고, 수업 3도 그렇게 씁니다. 노트 1은 디지털 image 좌표의 원점을 보통 왼쪽 아래에 둔다고 씁니다. Foundations of Computer Vision 39.3.1절은 image 배열의 원점이 왼쪽 위에 있다고 씁니다.
- 틀린 곳: 2026년 12월 5일에 임의의 카메라와 점으로 다시 계산해 확인했습니다.
  - 노트 3에서 식 (9) 다음 문장의 $F = K'^{-\mathsf T}[T_\times]RK^{-1}$은 $K$와 $K'$이 바뀌었습니다. 노트의 방향으로는 $F = K^{-\mathsf T}[T_\times]RK'^{-1}$입니다. 두 카메라의 $K$가 다를 때 적힌 식의 평균 epipolar 거리는 46.1 pixel이었습니다.
  - 노트 3 식 (11)의 셋째 열은 $u'_i$로 적었지만 식 (10)처럼 $u_i$가 맞습니다.
  - 노트 3 식 (16)의 $F = T'^{\mathsf T}F_qT$는 $T^{\mathsf T}F_qT'$가 맞습니다. 2025년 5강 슬라이드 44쪽은 바르게 적었습니다. 적힌 식의 평균 epipolar 거리는 49.3 pixel, 바른 식은 0.64 pixel이었습니다.
  - 노트 3은 정규화한 점에서 원점까지의 평균 제곱 거리를 "2 pixels"라고 쓰지만, 정규화한 좌표에는 단위가 없습니다.
  - 노트 1은 rigid transformation에 scaling을 넣었습니다. scaling은 거리를 바꾸므로 rigid transformation이 아닙니다. 식 (17)의 $\lambda$는 정의되지 않았습니다. closed-form 분해의 $\rho = \pm$는 부호를 정하지 않았는데, $T_z > 0$이 되도록 고르면 맞습니다.
- 가져오는 방법: 2026년 12월 5일 클라우드 세션에서 curl로 받았습니다.

### textbooks.math.gatech.edu

Georgia Institute of Technology의 공개 교재 사이트입니다.
학습자가 2026년 12월 5일에 보충 자료로 추가했습니다.

- 자료: Dan Margalit, Joseph Rabinoff의 [Interactive Linear Algebra](https://textbooks.math.gatech.edu/ila/)(ILA)입니다. 웹판과 PDF판(455쪽)이 있습니다. 2026년 12월 5일에 받은 PDF판의 날짜는 2019년 6월 3일입니다. 라이선스는 GNU Free Documentation License 1.2 이상입니다. 6장 32절이고, 장 제목은 Systems of Linear Equations: Algebra, Systems of Linear Equations: Geometry, Linear Transformations and Matrix Algebra, Determinants, Eigenvalues and Eigenvectors, Orthogonality입니다.
- 특징: 절마다 화면에서 벡터를 끌어 결과를 보는 데모가 있습니다. 2026년 12월 5일에 센 데모는 156개입니다. 웹판의 예제는 눌러야 펼쳐집니다. 부록 C(Hints and Solutions to Selected Exercises)는 제목만 있고 비어 있습니다.
- 다루지 않는 것: 회전행렬은 평면의 2×2 행렬만 다룹니다. 외적(cross product), symmetric matrix의 성질, 행렬 지수, 미분방정식 $\dot{x} = Ax$는 다루지 않습니다. 이런 내용은 위의 MIT 18.06이나 아래 Erdman의 교재로 보충합니다.
- 쓸 곳: 쪽수는 Modern Robotics 2017년판입니다.
  - 3.1절 예제 3.1.21, 3.2절 예제 3.2.4와 3.2.18: 평면 3관절 로봇 팔을 관절 각도 $(\theta, \phi, \psi)$에서 손의 위치 $(x, y)$로 가는 변환으로 봅니다. 같은 위치에 닿는 관절 각도가 여럿이고, 아주 먼 점에는 닿지 못합니다. 교재 6장 도입부(219쪽)의 해의 개수와 workspace입니다. 수업 1.
  - 3.3절 예제 3.3.8: 평행이동은 원점을 원점으로 보내지 않으므로 linear transformation이 될 수 없습니다. 동차변환행렬(3.3.1절, 정의 3.13, 89쪽)이 성분을 하나 늘리는 이유입니다. 수업 1.
  - 3.4절 정의 3.4.1, 예제 3.4.13, 3.4.27: composition $T \circ U$는 $U$를 먼저 적용하고, 순서를 바꾸면 결과가 달라집니다. 평면 회전 두 개의 composition은 각도를 더한 회전입니다. 수업 1의 식 (4.4)와 수업 2의 $e^{A}e^{B} \ne e^{B}e^{A}$.
  - 4.3절 정리 4.3.14와 Remark 4.3.12: $|\det A|$는 부피의 배율이고, 3×3 행렬식의 부호는 right-hand rule로 정해집니다. 교재 식 (3.20), (3.21)(69쪽). 수업 2.
  - 5.3절 Note 5.3.10, 5.3.11과 5.4절: $A = CBC^{-1}$이면 $A$와 $B$는 좌표계만 다른 같은 작용입니다. 교재 식 (3.45)(81쪽), 명제 3.10 (b)(82쪽), 식 (4.16) 아래의 $[\mathcal{B}_i] = M^{-1}[\mathcal{S}_i]M$(149쪽)의 바탕입니다. 수업 2.
  - 5.1\~5.2절(eigenvalue, eigenvector, characteristic polynomial): 교재 5.4절(197쪽)의 manipulability ellipsoid를 읽기 전에 봅니다. symmetric matrix의 성질은 MIT 18.06의 25강, 27강이나 Erdman의 20장, 26장으로 보충합니다.
  - 5.5절 Note 5.5.13: 벡터의 회전각을 $\tan^{-1}(b/a)$로만 구하면 2사분면과 3사분면에서 틀린다고 경고합니다. 수업 1의 $(-3, 4)$ 예와 교재 219쪽의 atan2. 수업 1.
  - 6.1절과 6.4절: dot product를 $x^{\mathsf T}y$로 쓰고(6.1절), orthonormal set을 다룹니다(6.4절). $R^{\mathsf T}R$의 $(i, j)$ 성분은 $R$의 $i$열과 $j$열의 dot product입니다. 그래서 교재 식 (3.17)\~(3.19)(69쪽)의 $R^{\mathsf T}R = I$는 $R$의 열이 orthonormal set이라는 뜻입니다. 수업 2.
  - 6.3절 예제 6.3.16: 직선 위로의 orthogonal projection입니다. 위키백과 Rodrigues' rotation formula 문서가 벡터를 축에 평행한 성분과 수직인 성분으로 나누는 단계입니다. 수업 2.
  - 6.5절 정리 6.5.11: $A$의 열이 linearly independent이면 least-squares 해는 $(A^{\mathsf T}A)^{-1}A^{\mathsf T}b$ 하나입니다. 교재 6.2절의 tall Jacobian에 쓰는 pseudoinverse $J^\dagger = (J^{\mathsf T}J)^{-1}J^{\mathsf T}$(229쪽)와 부록 D의 식 (D.1)(598쪽).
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
  - LA 2.3절 Problem 6(13쪽): 평면 회전행렬 $A(\theta)$에 대해 $A(\theta_1)A(\theta_2) = A(\theta_1 + \theta_2)$를 확인합니다. 수업 1에서 링크의 각도가 관절 각도의 합이 되는 이유입니다. 수업 1.
  - LA 2.3절 Problem 7: 거듭제곱이 0이 되는 5×5 행렬로 $e^{A}$와 $\ln(I + A)$를 급수로 정의해 보고, $e^{A}e^{A} = e^{2A}$ 같은 성질이 성립하는지 묻습니다. 교재 식 (3.42)의 급수 정의를 손으로 계산해 보는 문제입니다. 수업 2.
  - LA 3장과 정의 24.1.1: 행렬식과 orthogonal matrix($T^{t} = T^{-1}$)입니다. 교재 식 (3.19)\~(3.21)(69\~70쪽).
  - LA 4장: dot product, cross product, 3차원의 직선과 평면입니다. 교재 식 (3.20)(69쪽)의 $\det M = a^{\mathsf T}(b \times c)$와 수업 2의 외적을 읽기 전에 봅니다. 수업 2.
  - LA 정리 15.1.1(97쪽): $A = S\Lambda S^{-1}$이면 $\dot{u} = Au$의 해는 $u(t) = e^{At}u_0 = Se^{\Lambda t}S^{-1}u_0$입니다. 교재 식 (3.41)과 (3.45)(80\~81쪽)를 합친 결과입니다. 수업 2.
  - LA 20장(Quadratic Forms)과 26장(Spectral Theorem for Real Inner Product Spaces): 교재 5.4절(197쪽)의 manipulability ellipsoid.
  - LA 23\~25장(The Four Fundamental Subspaces, Orthogonal Projections, Least Squares Approximation): 교재 6.2절의 pseudoinverse(229쪽)와 부록 D의 식 (D.1)(598쪽).
  - PTAC 27.3절(The Jacobian Matrix), 27.4절(The Chain Rule)과 CALC 28\~29장: 교재 5장 도입부의 자코비안(Jacobian) $J(\theta)$와 식 (5.1), (5.2)(171\~172쪽).
  - CALC 12장(Newton's method 포함)과 PTAC 29장(The Inverse Function Theorem, The Implicit Function Theorem): 교재 6.2.1절의 Newton-Raphson 방법(226\~229쪽).
  - CALC 30.3절 Problems (3)\~(6): Lagrange multiplier 문제입니다. 교재 부록 D(597\~598쪽).
- 틀린 곳:
  - LA 정리 20.1.2(133쪽)는 "$A$가 $n \times n$ 행렬이면" 다섯 조건이 동치라고 씁니다. 바로 위 정의 20.1.1처럼 $A$가 symmetric이어야 합니다. 예를 들어 $A = \begin{pmatrix} 1 & -3 \\ 0 & 1 \end{pmatrix}$의 eigenvalue는 모두 1이지만, $x = (1, 1)$에서 $x^{\mathsf T}Ax = -1$입니다.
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
- [딥러닝 개론 및 연습](https://compmath.korea.ac.kr/deeplearning/index.html): 사이트 맵의 2023년과 2024년에 있습니다. 강의 목표는 파이썬 프로그래밍과 기계학습에 필요한 수학적 배경 지식을 익히는 것입니다. 파이썬과 NumPy, 퍼셉트론(perceptron), 신경망, 경사하강법, 역전파, 컨볼루션 신경망을 다룹니다. 참고 문서로 "밑바닥부터 시작하는 딥러닝"과 오일석의 "기계학습"을 적었습니다. 사이트 맵에는 응용수학(딥러닝 기초) 2019년, 2021년, 2022년 자료도 있습니다. 2022년 자료의 목차는 딥러닝 개론 및 연습과 같습니다.
- [데이터과학](https://compmath.korea.ac.kr/data-science/index.html): 사이트 맵의 2025년과 2026년에 있습니다. 파이썬 기초, 함수, NumPy 배열 연산과 그래프 그리기, 무작위수를 다룹니다.
- 쓰는 곳: Deep Learning 교재의 앞부분(파이썬, NumPy, 신경망 기초)을 준비할 때 찾아봅니다. 아직 쓴 수업은 없습니다.
- 가져오는 방법: 2026년 12월 4일 클라우드 세션에서 curl로 바로 받았습니다.

### jinyongjeong.github.io

Jinyong Jeong의 블로그입니다.
학습자가 2026년 12월 4일에 보충 자료이자 용어 규칙 사이트로 추가했습니다.
`AGENTS.md`의 Sources 절에 학습자가 이름으로 추가한 사이트로 적었습니다.

- 글쓴이: [About](https://jinyongjeong.github.io/about/) 페이지에 KAIST 석사 과정(2012\~2014)과 박사 과정(2016\~2020)이 적혀 있습니다. 관심 분야는 SLAM, Localization, Mapping, Place Recognition, Computer Vision, Sensor Fusion 등입니다. 논문 목록에는 Complex Urban Dataset(International Journal of Robotics Research, 2019)이 있습니다.
- 용어 집계에 쓴 글: SLAM 태그 21편, Math 태그 1편, Paper Review 태그 2편, 모두 24편입니다. 개발 환경 글(Ubuntu, Android, Jekyll 태그)은 세지 않았습니다. 수업에 쓸 글은 그때 끝까지 읽습니다.
- SLAM 강의 정리 15편(2017년 2\~3월): 글마다 첫머리에 University Freiburg의 Robot Mapping 강의를 바탕으로 정리했다고 적었습니다. 차례는 Bayes filter, Motion Model & Observation model, Kalman filter and EKF, EKF 예제, EKF SLAM, UKF, EIF, SEIF 2편, Occupancy Grid Maps, Particle Filter and Monte Carlo Localization, Least Squares, Graph-based SLAM 2편, Robust Graph SLAM입니다.
- [SE(3) and SO(3) transformation](https://jinyongjeong.github.io/2016/06/07/se3_so3_transformation/)(Math 태그, 2016년 6월): $GL(3, \mathbb{R})$, $O(3)$, $SO(3)$, $SE(3)$의 포함 관계를 짧게 정리합니다.
- 그 밖의 SLAM 글: "Bundle Adjustment의 Jacobian 계산", "Camera Models and distortion", "Opencv Camera model 정리", "IMU Filter (AHRS)", KAIST Urban 데이터셋으로 한 Visual SLAM 비교, Ceres Solver 튜토리얼입니다. IMU Filter와 Ceres Solver 글은 슬라이드와 외부 자료를 가리키는 짧은 글입니다.
- 용어: 글 대부분이 용어를 영어 그대로 씁니다. 대소문자를 가리지 않고 세면 24편에서 Kalman은 69회, 칼만은 0회입니다. Jacobian은 78회, 자코비안은 0회입니다. landmark는 145회, 랜드마크는 0회입니다. 한국어 표기 후보와 맞은 횟수는 [용어집](/lessons/glossary)에 더했습니다.
- 쓸 곳 후보: Modern Robotics 13.4절(Odometry, 2017년판 546쪽)은 오도메트리 추정값을 다른 센서와 함께 칼만 필터(Kalman filter)나 파티클 필터(particle filter) 같은 추정 틀에서 다루는 편이 낫다고만 쓰고, 필터는 설명하지 않습니다. 칼만 필터, 파티클 필터, SLAM 주제에서 이 빈 곳을 강의 정리 글로 채웁니다. SE(3) 글은 교재 3.2.1절(식 (3.19)\~(3.21), 69쪽)과 3.3.1절의 정의 3.13(89쪽) 앞에 놓을 선행지식입니다.
- 수업 3에 쓴 글: 2026년 12월 5일에 SLAM 태그의 두 편을 끝까지 읽었습니다. 교재 예제 3.19(2017년판 95\~97쪽)는 카메라가 자세를 잰다고 가정만 하고 카메라의 모델은 다루지 않습니다. 두 글이 그 빈 곳을 채웁니다.
  - [Opencv Camera model 정리](https://jinyongjeong.github.io/2020/06/19/SLAM-Opencv-Camera-model-%EC%A0%95%EB%A6%AC/)(2020년 6월 19일): $[x\ y\ z]^{\mathsf T} = R[X\ Y\ Z]^{\mathsf T} + t$, $x' = x/z$, $u = f_x x' + c_x$, $v = f_y y' + c_y$로 쓰고, image의 원점은 보통 왼쪽 위에 있다고 씁니다. normalized image plane은 원점에서 거리가 1인 평면이라고 설명합니다. 렌즈 왜곡을 넣은 식과 fisheye(equidistant) 모델의 식도 있습니다. 수업 3의 pinhole camera model 절이 축의 방향을 설명하며 인용합니다. 글의 참고 문헌은 OpenCV 문서(docs.opencv.org)입니다.
    - 틀린 곳: 본문 제목이 "[SLAM\} Opencv Camera model 정리"입니다. "global coordinate에서 카메라의 rotation과 translation이 각각 $R$, $t$라면"이라고 쓰지만, 위 식의 $t$는 세계 좌표계의 원점을 카메라 좌표계에서 본 좌표이고 카메라의 위치는 $-R^{\mathsf T}t$입니다. 영문 위키백과 Camera resectioning 문서가 경고하는 혼동과 같습니다. 둘째 식은 $R[X\ Y\ z]^{\mathsf T}$처럼 $Z$를 소문자로 적었습니다. normalized image plane의 $x'$, $y'$을 pixel의 좌표라고 부르는 곳이 있습니다. fisheye 모델의 $u = f_x(x' + ay') + c_x$에서 $a$는 OpenCV의 skew 계수 $\alpha$인데, 같은 절에서 쓴 $a = x/z$와 글자가 같습니다. 오타로 "lay"(ray), "초첨거리", "입시각"이 있습니다.
  - [Camera Models and distortion (Perspective, Fisheye, Omni)](https://jinyongjeong.github.io/2020/06/15/Camera_and_distortion_model/)(2020년 6월 15일): perspective, stereographic, equidistance, equisolid angle, orthogonal 투영의 식($r = f\tan\theta$ 등), unified(omni) 모델, radial distortion과 tangential distortion의 식을 정리합니다. 수업 3의 더 읽을거리에 넣었습니다.
    - 틀린 곳: omni 모델은 새 좌표계의 중심을 $C_\epsilon = (0, 0, \epsilon)$으로 적었지만, 바로 아래 식 $P_\epsilon = (x_s, y_s, z_s + \epsilon)$에 맞는 중심은 $(0, 0, -\epsilon)$입니다. 수업 3의 더 읽을거리에도 적었습니다. $\epsilon$을 정하는 $d$를 conic의 foci라고 부르지만, $d$는 두 초점 사이의 거리입니다. normalized image coordinates의 점을 pixel이라고 부릅니다. 수식의 곱셈 기호 몇 개가 위첨자 별표($k_{1}^{*}$)로 보입니다. 오타로 "VIsual", "Catadioptic", "Pincusion"이 있습니다.
    - 부정확한 곳: radial distortion을 렌즈 중앙부와 바깥 영역의 굴절률 차이로 설명합니다. Stanford CS231A 노트 1의 6절과 2025년 3강 슬라이드는 optical axis에서 멀어질수록 배율이 달라지는 현상으로 설명합니다.
  - 왜곡 모델의 꼴: 두 글은 OpenCV처럼 $x_d = x(1 + k_1r^2 + k_2r^4 + k_3r^6)$으로 곱합니다. CMU 16-385 10강과 Stanford CS231A는 $x'' = x'/\lambda$, $\lambda = 1 + k_1r^2 + \cdots$처럼 나눕니다. 같은 $k_1 > 0$이 두 꼴에서 점을 반대 방향으로 옮깁니다. $k_1 = 0.1$, $r = 0.8$이면 곱하는 꼴은 0.8512, 나누는 꼴은 0.7519입니다. 계수를 옮겨 쓸 때는 어느 꼴인지 먼저 확인합니다.
- 가져오는 방법: 2026년 12월 4일 클라우드 세션에서 curl로 바로 받았습니다. robots.txt는 모든 경로를 허용합니다. `tools/terms/crawl.py`가 태그 페이지(`/tag/SLAM/`, `/tag/math/`, `/tag/paper/`)에서 글 주소를 모읍니다.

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
- 공통: 다섯 페이지 모두 deep learning으로 image를 분류하고 물체를 찾는 일을 중심으로 설명합니다. 카메라의 기하(camera matrix, epipolar geometry)는 거의 다루지 않습니다. 로봇 비전 주제의 기하 부분은 교재와 위의 위키백과 문서로 준비합니다.
- hai.stanford.edu: 컴퓨터 비전을 컴퓨터가 image와 video의 시각 정보를 보고, 알아보고, 이해하게 하는 AI 분야로 정의합니다. machine learning으로 물체를 알아보고, 얼굴을 찾고, 글자를 읽고, 움직임을 따라간다고 씁니다. 나머지는 관련 소식과 연구의 링크입니다. 틀린 곳은 찾지 못했습니다.
- www.ibm.com: 흉부 X선 image로 폐렴 여부를 분류하는 예를 들어 학습의 흐름(data gathering, preprocessing, model selection, model training)을 설명합니다. 이어서 과제, 응용, 도구, 짧은 역사를 다룹니다. 역사 부분의 고양이 실험(1950\~60년대), neocognitron(Fukushima, 1980), AlexNet(2012)은 Deep Learning 교재 9.10절(358쪽, 361쪽)과 9.11절(365\~366쪽)의 서술과 맞습니다.
  - 빠진 곳: CNN의 layer를 convolutional layer, pooling layer, fully connected layer의 세 가지로 듭니다. 교재 9.3절(335쪽)과 그림 9.7(336쪽)은 컨볼루션 단계와 pooling 단계 사이에 활성화 함수(activation function)를 적용하는 detector stage를 둡니다.
  - 틀린 곳: pooling을 "또 다른 filter(another filter)"가 입력 전체를 훑는 일로 적었습니다. 같은 글은 filter를 weights의 행렬로 정의하므로, pooling에도 학습하는 weights가 있는 것처럼 읽힙니다. 교재 9.3절(335쪽)의 pooling 함수는 한 위치의 출력을 주변 출력의 summary statistic(최댓값, 평균 등)으로 바꿉니다.
  - 정의 차이: pose estimation을 몸의 각 부분의 위치를 재는 일로 설명합니다. 같은 문단의 예인 국제우주정거장 로봇 팔의 목표물 잡기는 물체의 자세를 구하는 일입니다. 위키백과 Pose (computer vision) 문서는 자세를 물체의 위치와 방향으로 정의합니다.
  - 참고: filter를 옮겨 가며 곱해 더하는 연산을 convolution이라고 부릅니다. 교재 식 (9.6)(329쪽)은 이 연산을 cross-correlation이라고 하고, 많은 machine learning 라이브러리가 cross-correlation을 컨볼루션이라고 부르며 교재도 이 관례를 따른다고 씁니다.
- azure.microsoft.com: 개요, 기능, 쓰임, 앞으로의 흐름, FAQ로 이루어진 소개 글입니다.
  - 부정확한 곳: deep learning 시스템은 data를 계속 처리하면서 나아지고, image를 많이 분석할수록 정확해진다고 적었습니다. 모델의 weights는 학습할 때 바뀌고, image를 분석하는 동안(inference)에는 바뀌지 않습니다. 그래서 분석한 image가 늘어나는 것만으로 정확해지지 않고, 새 data로 다시 학습하거나 fine-tuning해야 합니다. 같은 날 읽은 Intel 페이지도 학습 단계와 배포 후의 inference를 나누고, 모델은 필요하면 fine-tuning하거나 다시 학습한다고 씁니다.
  - 보충: deep learning을 "a subset of AI"라고만 씁니다. 교재 그림 1.4(9쪽)는 deep learning을 표현 학습(representation learning)의 한 종류로, 표현 학습을 machine learning의 한 종류로 그립니다.
- aws.amazon.com: 학습의 흐름(data gathering, preprocessing, model selection, model training), 쓰임, image processing과의 차이, 과제를 다룹니다.
  - 틀린 곳: 한 페이지에서 "visual transformers (ViTs)"와 "vision transformers (ViTs)"를 섞어 씁니다. ViT라는 이름을 붙인 논문은 Vision Transformer라고 씁니다(Dosovitskiy 외, [arXiv:2010.11929](https://arxiv.org/abs/2010.11929), v2 2021년 6월 3일). 같은 논문은 image를 patch의 sequence로 나눠 transformer에 넣습니다. 이 페이지는 ViT가 image 전체를 한 번에 처리한다고만 씁니다.
  - 틀린 곳: CNN이 윤곽과 질감을 먼저 찾은 뒤 색 같은 세부를 예측한다고 적었습니다. 교재 그림 9.19(365쪽)는 첫 layer에서 배운 kernel이 edge나 특정한 색의 edge를 검출한다고 설명합니다. 색은 첫 layer에서 이미 쓰입니다.
- www.intel.com: 산업별 쓰임, CNN의 역할, 학습과 배포(edge AI)를 다룹니다. 학습은 data center나 cloud에서 하고, 배포한 모델이 inference를 하며, 모델은 필요하면 fine-tuning하거나 다시 학습한다고 구분합니다.
  - 틀린 곳: "medical imagining technology"는 medical imaging의 오타입니다.
  - 부정확한 곳: 컴퓨터 비전 시스템이 CNN 계열의 deep learning 모델을 쓴다고만 씁니다. 위키백과 Feature (computer vision) 문서의 feature detector 표에는 CNN이 아닌 방법(Canny, Harris 등)이 있고, IBM과 AWS 페이지는 vision transformer도 소개합니다.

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
- 쓸 곳 후보: Modern Robotics 10.7절(Nonlinear Optimization, 2017년판 392쪽)은 운동 계획을 식 (10.6)\~(10.12)의 최적화 문제로 쓰고, 이산화한 뒤 수치 해법에 맡깁니다. 이 글은 같은 꼴의 문제에서 필요조건을 직접 유도하므로 그 절을 보충합니다. Lagrange multiplier 자체는 교재 부록 D(Optimization and Lagrange Multipliers, 597쪽)에 있습니다.

### pythonprogramming.net

- 자료: PythonProgramming.net의 영어 튜토리얼 "Robotics with Python Raspberry Pi and GoPiGo" 7편입니다. 소개 페이지가 나머지 6편을 링크합니다.
- 내용: Raspberry Pi(Model B+ 또는 Pi 2)에 GoPiGo 키트를 얹은 바퀴 로봇을 파이썬으로 움직입니다. 부품 목록(2편), `fwd()`, `bwd()` 같은 기본 동작(3편), 키보드 원격 조종(4편), 장난감 폼 미사일 발사기 조종(5편), 초음파 거리 센서 HC-SR04로 벽을 피하는 자율 주행(6편), Raspberry Pi 카메라와 OpenCV Haar cascade 얼굴 검출(7편)을 다룹니다. 2편은 HC-SR04가 소리를 보내고 반사파가 돌아오는 시간으로 거리를 구한다고 설명합니다.
- 주의: 코드는 Python 2 문법입니다(4편의 `import Tkinter`, 5편의 `except Exception, e`, 7편의 괄호 없는 `print`). 지금의 Python 3에서는 고쳐야 실행됩니다.
- 용어: 영어 자료라서 한국어 표기 횟수에 더해진 것이 없습니다. 영어 용어의 쓰임을 확인할 때 씁니다.
- 쓸 곳 후보: Modern Robotics 13.4절(546쪽)이 오도메트리를 보정할 센서로 든 초음파 거리 측정(ultrasonic range sensing)을 2편과 6편이 실제 부품으로 보여 줍니다. 센서 주제와 로봇 비전 주제의 실습 예로 씁니다.
