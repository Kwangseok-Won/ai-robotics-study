# 수업별 참고 그림 조사

[조사 시작 시점 b593eb5](https://github.com/Kwangseok-Won/ai-robotics-study/tree/b593eb5/content/lessons)에 있던 수업 65편을 모두 살폈습니다. [첫 조사](initial.md) 뒤에 추가된 14편도 포함합니다. 수업에서 쓴 예제, 식, 실험의 원문을 따라가며 그 대목을 이해하는 데 필요한 그림을 해당 문단에서 볼 수 있는지 확인했습니다. 그림 번호 없이 절이나 쪽수로만 가리킨 설명도 조사했습니다.

| 분야별 대조 기록                                 | 조사한 수업 | 보완한 수업 | 추가 위치 |
| ------------------------------------------------ | ----------: | ----------: | --------: |
| [수학과 기하](math-current.md)                   |          17 |          15 |        20 |
| [로봇·카메라·센서와 기계·물리](robot-current.md) |          16 |          16 |        25 |
| [주행·위치 추정과 학습](nav-current.md)          |          17 |          13 |        17 |
| [제어·역학과 미분방정식](control-current.md)     |          15 |          12 |        27 |
| 합계                                             |          65 |          56 |        89 |

- 71곳에는 수업용 SVG 70종을 새로 만들었습니다. 실험에서 측정한 값, 원문 그래프를 읽은 근삿값, 수업에서 따로 정한 조건을 그림 설명에서 구별했습니다.
- 15곳에는 《Modern Robotics》의 원본을 출처와 함께 실었습니다. 이 중 네 그림은 이번에 교재에서 새로 발췌했습니다. 나머지 세 곳에는 기존의 합성곱 도해 두 곳과 삼각형 작도 실습 한 곳을 다시 배치했습니다.
- 같은 자료를 두 수업에 넣으면 두 곳으로 셉니다. 그림을 바꿔 보는 단추나 그래프에 있는 곡선을 따로 세지 않습니다. 기존 설명과 그림으로 해당 예제를 읽을 수 있는 아홉 편은 그대로 두었습니다.

## 조회 방법과 한계

[주소별 조회표](current-links.tsv)는 변경 전 본문의 외부 Markdown 링크 1,628곳을 주소 695개로 묶은 기록입니다. 마지막 열에서 수업 이름으로 찾을 수 있습니다. 괄호 안의 숫자는 링크가 가리키는 PDF 파일의 쪽수입니다. 인쇄된 쪽수와 다를 수 있습니다.

- 기존에 확보한 원문과 새로 조회한 자료를 합쳐 HTML 472개와 PDF 165개에서 본문을 추출했습니다. arXiv 초록 링크는 논문 PDF를, 위키백과의 일부 판본 링크는 일반 문서를 확인했습니다. 과거 판본과 그림이 다를 수 있습니다. 코드 안의 출처와 첨부 자료는 분야별 기록에서 따로 다룹니다.
- HTML의 그림 후보 수는 본문 이미지와 `figure`를 기준으로 셌습니다. PDF의 면수는 `pdftotext -layout` 결과에 그림 번호가 언급된 페이지 수입니다. 한 그림을 여러 쪽에서 언급할 수도 있고 번호 없는 강의 도해는 빠질 수도 있어 이 숫자로 누락 여부를 판정하지 않았습니다.
- 나머지 58개에는 영상·소프트웨어·보호 자료, 응답 실패와 본문이 없는 페이지 등이 있습니다. 예를 들어 Maki 외 논문의 출판사 PDF와 일부 Springer 장은 서버 오류로 본문 그림을 재확인할 수 없었습니다. 확인하지 못한 원자료를 추측해 채우지 않았습니다. 이번 기록은 수업에서 다룬 대목에 한정되며 각 참고서 전체의 그림 목록은 아닙니다.

## 각 수업에 추가한 위치

아래 이름을 누르면 수업 소스가 열립니다. 마지막 열은 본문에서 검색할 수 있는 그림 번호와 컴포넌트 속성값입니다.

| 수업                                                                                      | 추가 위치 | 그림 번호 또는 속성값                                    |
| ----------------------------------------------------------------------------------------- | --------: | -------------------------------------------------------- |
| [arm-triangles](../../../content/lessons/arm-triangles.mdx)                               |         1 | `ssa`                                                    |
| [autoware](../../../content/lessons/autoware.mdx)                                         |         1 | `planning`                                               |
| [boundary-values](../../../content/lessons/boundary-values.mdx)                           |         2 | `bar` `curvature`                                        |
| [calculus-basics](../../../content/lessons/calculus-basics.mdx)                           |         1 | `joint-path`                                             |
| [chomp](../../../content/lessons/chomp.mdx)                                               |         1 | `signed`                                                 |
| [configuration-space-topology](../../../content/lessons/configuration-space-topology.mdx) |         1 | `translation`                                            |
| [control-basics](../../../content/lessons/control-basics.mdx)                             |         6 | `loops` `decay` `pid` `11.13` `stabilityRoots` `pidLoop` |
| [cylindrical-coordinates](../../../content/lessons/cylindrical-coordinates.mdx)           |         1 | `cylinder-angles`                                        |
| [determinant-gradient](../../../content/lessons/determinant-gradient.mdx)                 |         0 | 기존 그림 유지                                           |
| [differential-equations](../../../content/lessons/differential-equations.mdx)             |         1 | `phaseLine`                                              |
| [directional-derivative](../../../content/lessons/directional-derivative.mdx)             |         1 | `direction-cosines`                                      |
| [eulerian-path](../../../content/lessons/eulerian-path.mdx)                               |         1 | `tiles`                                                  |
| [first-order-ode](../../../content/lessons/first-order-ode.mdx)                           |         1 | `cooling`                                                |
| [fisheye-lens](../../../content/lessons/fisheye-lens.mdx)                                 |         2 | `kb` `corners`                                           |
| [flow-descriptions](../../../content/lessons/flow-descriptions.mdx)                       |         1 | `drifter`                                                |
| [forward-kinematics-3r](../../../content/lessons/forward-kinematics-3r.mdx)               |         1 | `components`                                             |
| [friction-cone](../../../content/lessons/friction-cone.mdx)                               |         1 | `limited`                                                |
| [gaussian-vision](../../../content/lessons/gaussian-vision.mdx)                           |         1 | `mixed-difference`                                       |
| [great-circle](../../../content/lessons/great-circle.mdx)                                 |         1 | `3.13`                                                   |
| [grid-search-heuristics](../../../content/lessons/grid-search-heuristics.mdx)             |         1 | `lowerBound`                                             |
| [hamiltonian-mechanics](../../../content/lessons/hamiltonian-mechanics.mdx)               |         3 | `decelerate` `orbit` `returnMap`                         |
| [harmonic-potential](../../../content/lessons/harmonic-potential.mdx)                     |         1 | `circuit`                                                |
| [heat-and-waves](../../../content/lessons/heat-and-waves.mdx)                             |         3 | `waveStep` `domains` `winding`                           |
| [jacobian-lab](../../../content/lessons/jacobian-lab.mdx)                                 |         2 | `periodic-map` `shoulder-load`                           |
| [kalman-filter](../../../content/lessons/kalman-filter.mdx)                               |         0 | 기존 그림 유지                                           |
| [lagrangian-mechanics](../../../content/lessons/lagrangian-mechanics.mdx)                 |         2 | `tracking` `torqueLoop`                                  |
| [linear-algebra](../../../content/lessons/linear-algebra.mdx)                             |         1 | `subspace-origin`                                        |
| [linear-basics](../../../content/lessons/linear-basics.mdx)                               |         2 | `6.7` `orthogonal-residual`                              |
| [lqr-mpc](../../../content/lessons/lqr-mpc.mdx)                                           |         2 | `predict` `bodyAxes`                                     |
| [machine-basics](../../../content/lessons/machine-basics.mdx)                             |         1 | `lever`                                                  |
| [mahalanobis](../../../content/lessons/mahalanobis.mdx)                                   |         1 | `tracking-box`                                           |
| [manipulation](../../../content/lessons/manipulation.mdx)                                 |         1 | `slip`                                                   |
| [math-basics](../../../content/lessons/math-basics.mdx)                                   |         0 | 기존 그림 유지                                           |
| [matrix-exponential](../../../content/lessons/matrix-exponential.mdx)                     |         1 | `parallel`                                               |
| [ml-basics](../../../content/lessons/ml-basics.mdx)                                       |         1 | `capacity`                                               |
| [mppi-rollout](../../../content/lessons/mppi-rollout.mdx)                                 |         4 | `policy` `rates` `samplingCosts` `stepUp`                |
| [mujoco-mpc](../../../content/lessons/mujoco-mpc.mdx)                                     |         0 | 기존 그림 유지                                           |
| [mujoco-wasm](../../../content/lessons/mujoco-wasm.mdx)                                   |         1 | `workers`                                                |
| [non-euclidean](../../../content/lessons/non-euclidean.mdx)                               |         2 | `torus-edges` `joint-sweep`                              |
| [norm-softmax](../../../content/lessons/norm-softmax.mdx)                                 |         1 | `5.3`                                                    |
| [ode-systems](../../../content/lessons/ode-systems.mdx)                                   |         1 | `springPeriod`                                           |
| [opennav](../../../content/lessons/opennav.mdx)                                           |         3 | `10.10(a)` `10.10(b)` `10.10(c)`                         |
| [orb-slam](../../../content/lessons/orb-slam.mdx)                                         |         3 | `parallax` `adjustment` `closeLoop`                      |
| [osqp](../../../content/lessons/osqp.mdx)                                                 |         0 | 기존 그림 유지                                           |
| [particle-filter](../../../content/lessons/particle-filter.mdx)                           |         1 | `wheel`                                                  |
| [physics-basics](../../../content/lessons/physics-basics.mdx)                             |         1 | `balance`                                                |
| [polar-coordinates](../../../content/lessons/polar-coordinates.mdx)                       |         1 | `chassis-frame`                                          |
| [policy-gradient](../../../content/lessons/policy-gradient.mdx)                           |         0 | 기존 그림 유지                                           |
| [probability-basics](../../../content/lessons/probability-basics.mdx)                     |         1 | `normal`                                                 |
| [reward-design](../../../content/lessons/reward-design.mdx)                               |         1 | `quarterTurn`                                            |
| [riccati](../../../content/lessons/riccati.mdx)                                           |         0 | 기존 그림 유지                                           |
| [robot-digital-twin](../../../content/lessons/robot-digital-twin.mdx)                     |         1 | `handedness`                                             |
| [robot-vision](../../../content/lessons/robot-vision.mdx)                                 |         3 | `extrinsic` `matches` `dl-9.7`                           |
| [ros2-names](../../../content/lessons/ros2-names.mdx)                                     |         0 | 기존 그림 유지                                           |
| [rviz-gazebo](../../../content/lessons/rviz-gazebo.mdx)                                   |         0 | 기존 그림 유지                                           |
| [sensor-angles](../../../content/lessons/sensor-angles.mdx)                               |         2 | `sector` `drift`                                         |
| [slam](../../../content/lessons/slam.mdx)                                                 |         1 | `matrix`                                                 |
| [small-rotations](../../../content/lessons/small-rotations.mdx)                           |         3 | `sector` `errors` `stack`                                |
| [spherical-coordinates](../../../content/lessons/spherical-coordinates.mdx)               |         1 | `sphere-heights`                                         |
| [triangulation](../../../content/lessons/triangulation.mdx)                               |         1 | `bearings`                                               |
| [trigonometry](../../../content/lessons/trigonometry.mdx)                                 |         3 | `tree-height` `inverse-ranges` `inverse-mirror`          |
| [vector-fields](../../../content/lessons/vector-fields.mdx)                               |         1 | `rotation-field`                                         |
| [vibration](../../../content/lessons/vibration.mdx)                                       |         1 | `decay`                                                  |
| [virtual-potential-fields](../../../content/lessons/virtual-potential-fields.mdx)         |         1 | `escape`                                                 |
| [yolo-robot-arm](../../../content/lessons/yolo-robot-arm.mdx)                             |         4 | `dl-9.7` `detection` `anchors` `responses`               |
