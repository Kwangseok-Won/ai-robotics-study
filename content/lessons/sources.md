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
3. 아래 강의 자료 도메인에서 같은 주제를 찾습니다. 같은 강의가 여러 학기에 있으면, 모든 진도의 자료가 올라와 있고 내용이 정확한 학기 가운데 가장 최근 학기를 고릅니다.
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

- 판: 수업의 쪽수와 PDF 링크는 2017년 5월 3일 공개본(`MR.pdf`) 기준입니다. 위키의 [Modern Robotics](https://hades.mech.northwestern.edu/index.php/Modern_Robotics) 페이지가 지금 내려받게 하는 판은 2019년 12월 30일 개정판(`MR-v2.pdf`)입니다. 2026년 12월 4일에 수업 1, 2가 인용한 곳을 두 판에서 비교했습니다. 절, 식, 예제 번호와 PDF의 쪽 번호는 같습니다. 인쇄된 쪽 번호는 개정판이 2쪽 작습니다. 예를 들어 식 (4.14)는 2017년판 142쪽, 개정판 140쪽에 있습니다.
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

- 강의: [8.01SC Classical Mechanics](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/), 2016년 가을. 강사는 Deepto Chakrabarty, Peter Dourmashkin, Michelle Tomasik, Anna Frebel, Vladan Vuletic입니다.
- 고른 이유: 2026년 12월 4일 MIT Learn 검색 기준으로, OCW에 있는 MIT 1학기 역학(8.01 계열) 가운데 가장 최근 학기입니다. 다른 판은 8.012(2008년 가을), 8.01L(2005년 가을), 8.01X(2002년 가을)입니다. 강의 계획, 온라인 교재, 과제, Review: Vectors, 1~12주 차 페이지가 모두 있습니다. 영상마다 자막(transcript) PDF가 있어서 영상의 말을 글로 확인할 수 있습니다.
- 수업 1에 쓴 곳: [Review: Vectors](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/review-vectors/)의 0.5절과 0.6절, [Week 1: Kinematics](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/week-1-kinematics/)의 3.1절입니다.
- 가져오는 방법: 페이지와 자막 PDF는 브라우저 User-Agent를 붙인 curl로 받습니다. 강의 검색은 MIT Learn API(`https://api.learn.mit.edu/api/v1/learning_resources_search/?platform=ocw&resource_type=course&q=<검색어>`)를 씁니다. 결과에 강의 번호와 학기가 함께 나옵니다.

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

## 용어 규칙 사이트

아래 사이트는 한국어 용어의 표기를 정하는 데 씁니다.
표기 횟수와 고르는 규칙은 [용어집](/lessons/glossary)에 있습니다.
2026년 12월 4일부터는 수업 내용에도 씁니다.
교재의 내용이 틀렸거나, 빠졌거나, 어려워서 선행지식이 필요한 곳에 이 사이트의 내용을 함께 넣습니다(찾는 순서 4).

| 도메인                 | 자료                                                                                                                                                                           | 용어 집계               |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------- |
| wikidocs.net           | WikiDocs 책 [22010](https://wikidocs.net/book/22010), [6651](https://wikidocs.net/book/6651), [14021](https://wikidocs.net/book/14021), [9091](https://wikidocs.net/book/9091) | 반영했습니다            |
| ttlab.hopto.org        | [ttlab 블로그 robotics 태그](https://ttlab.hopto.org/blog/tag/robotics)                                                                                                        | 반영했습니다            |
| www.techrraforming.com | [Techrraforming 학습 트랙](https://www.techrraforming.com/tracks)                                                                                                              | 반영했습니다            |
| wikidocs.net           | WikiDocs 책 [5942](https://wikidocs.net/book/5942)                                                                                                                             | 다음 집계 때 확인합니다 |
| pasus.tistory.com      | [pasus 블로그 글 35](https://pasus.tistory.com/m/35)                                                                                                                           | 다음 집계 때 확인합니다 |
| pythonprogramming.net  | [Raspberry Pi와 GoPiGo 로봇 튜토리얼 소개](https://pythonprogramming.net/robotics-raspberry-pi-tutorial-gopigo-introduction/)                                                  | 다음 집계 때 확인합니다 |

마지막 세 곳은 2026년 12월 4일에 추가했습니다.
같은 날 클라우드 세션에서는 세 곳 모두 접속이 막혀서 제목과 내용을 아직 확인하지 못했습니다.
그래서 세 곳의 이름은 주소를 보고 붙였습니다.
