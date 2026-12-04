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
4. 자료에서 틀린 곳을 찾으면 이 명단의 메모에 적습니다. 수업에는 맞는 내용만 옮깁니다.
5. 수업을 고친 뒤 저장소 루트에서 `python tools/sources/check_sources.py`를 실행합니다. 수업에 실린 링크의 도메인이 이 명단에 없으면 실패합니다.

## 교재

| 도메인                          | 자료                                                            | 쓴 수업   |
| ------------------------------- | --------------------------------------------------------------- | --------- |
| hades.mech.northwestern.edu     | Modern Robotics 교재 PDF(2017년 5월 공개본), 영상 목록          | 수업 1, 2 |
| modernrobotics.northwestern.edu | Modern Robotics 강의 사이트                                     | 아직 없음 |
| www.youtube.com, youtu.be       | Modern Robotics 강의 영상(Northwestern 공식 재생목록)           | 수업 1, 2 |
| github.com                      | Modern Robotics 라이브러리(NxRLab/ModernRobotics, MIT 라이선스) | 수업 1, 2 |
| www.deeplearningbook.org        | Deep Learning 교재                                              | 아직 없음 |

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

## 용어 조사에만 쓰는 곳

아래 사이트는 한국어 용어의 표기를 세는 데만 씁니다.
수업 내용의 출처로는 쓰지 않습니다.
자세한 내용은 [용어집](/lessons/glossary)에 있습니다.

| 도메인                 | 자료                                 |
| ---------------------- | ------------------------------------ |
| wikidocs.net           | WikiDocs 책 22010, 6651, 14021, 9091 |
| ttlab.hopto.org        | ttlab 블로그 robotics 태그           |
| www.techrraforming.com | Techrraforming 학습 트랙             |
