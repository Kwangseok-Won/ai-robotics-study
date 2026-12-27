import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { expect, it } from "vitest"

import { createLessonAnchors, formerFragments } from "../src/lesson-anchors.mjs"
import { buildSearchIndex } from "../src/search-index.mjs"
import { localSearch } from "../src/search"
import { parseSections } from "../src/search-client"

const lessons = fileURLToPath(
  new URL("../../../content/lessons/", import.meta.url)
)
const index = buildSearchIndex(lessons)

it("uses the API section schema for every entry of the full static index", () => {
  expect(parseSections(index)).toEqual(index)
})

it("finds one lesson heading for every fragment from before a rewording", () => {
  for (const [name, fragment] of formerFragments) {
    const headings = index.filter(({ anchor }) => anchor === name)
    expect(headings, name).toHaveLength(1)
    const { legacy } = createLessonAnchors()(headings[0].heading, 2)
    expect(fragment, name).not.toBe(legacy)
  }
})

it("links the symbol guide in each practical lesson to the same fragment", () => {
  const guides = index.filter((record) => record.heading === "수식과 기호 읽기")
  const slugs = readdirSync(lessons)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.slice(0, -4))
  expect(guides.map(({ slug }) => slug).sort()).toEqual(slugs.sort())
  for (const guide of guides) {
    expect(guide.anchor, guide.slug).toBe("math-guide")
    expect(guide.text, guide.slug).toContain("이 수업에서의 뜻")
  }
})

it("offers a spatial view and NumPy in every practical lesson", () => {
  for (const file of readdirSync(lessons).filter((f) => f.endsWith(".mdx"))) {
    const slug = file.slice(0, -4)
    const source = readFileSync(join(lessons, file), "utf8")
    const rover = slug === "robot-digital-twin"
    const sections = index.filter(
      (item) =>
        item.slug === slug && item.anchor === (rover ? "views" : "spatial")
    )
    expect(sections, slug).toHaveLength(1)
    const earth = rover || slug === "great-circle"
    expect(sections[0].text, slug).toContain(earth ? "CesiumJS" : "Rapier")
    if (!earth) expect(source, slug).not.toMatch(/CesiumJS|ECEF|지구 전체/)
    expect(
      source.match(/<(SpatialLab|RobotDigitalTwin)\b[^>]*>/g),
      slug
    ).toEqual([
      rover ? "<RobotDigitalTwin />" : '<SpatialLab lesson="' + slug + '" />',
    ])
    expect(source, slug).toContain("import numpy as np")
  }
})

it("links every practical lesson to its Python example", () => {
  const slugs = readdirSync(lessons)
    .filter((name) => name.endsWith(".mdx"))
    .map((name) => name.slice(0, -4))
  const examples = index.filter((section) => section.anchor === "python")
  expect(examples.map(({ slug }) => slug).sort()).toEqual(slugs.sort())
  for (const section of examples) {
    expect(section.heading).toBe("Python으로 직접 실행하기")
  }
})

it("uses ASCII fragments in every lesson, including links to another page", () => {
  const addresses = new Set()
  for (const { slug, anchor, heading } of index) {
    if (!heading) continue
    expect(anchor, heading).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    addresses.add(slug + "#" + anchor)
  }
  for (const name of readdirSync(lessons).filter((f) => /\.mdx?$/.test(f))) {
    const text = readFileSync(join(lessons, name), "utf8")
    const own = name === "intro.md" ? "" : name.replace(/\.mdx?$/, "")
    for (const [, page, anchor] of text.matchAll(
      /\]\((?:\/lessons\/([^\s#/?]*)\/?)?#([^\s)]+)\)/g
    )) {
      const target = (page ?? own) + "#" + anchor
      expect(addresses.has(target), name + " → " + target).toBe(true)
    }
  }
})

it("keeps the Korean secant heading and indexes the preferred trigonometry terms", () => {
  const section = index.find(
    ({ slug, anchor }) => slug === "trigonometry" && anchor === "tangent-secant"
  )
  expect(section?.heading).toBe("접선과 할선의 길이")
  expect(section?.text).toContain("secant")
  const inverseNames = /(?:역|아크)(?:사인|코사인|탄젠트)/
  for (const { slug, anchor, heading, text } of index) {
    const key = slug + "#" + anchor
    expect(text, key).not.toContain("할선")
    expect(heading, key).not.toMatch(inverseNames)
    expect(text, key).not.toMatch(inverseNames)
  }
})

it("indexes lesson prose, glossary tables, citations and example code", () => {
  const pages = new Map(index.map((s) => [s.slug + "#" + s.anchor, s]))
  expect(pages.size).toBe(index.length)
  expect(pages.get("#")).toMatchObject({ title: "학습 안내", heading: "" })
  expect(pages.get("#geolite")?.text).toContain("AS29518")
  expect(pages.get("lqr-mpc#mit-response")?.text).toContain(
    "Squaring penalizes"
  )
  expect(pages.get("lqr-mpc#berkeley-discretization")?.text).toContain(
    "Euler Integration"
  )
  expect(pages.get("lqr-mpc#stanford-bellman")?.text).toContain(
    "value function is quadratic"
  )
  expect(pages.get("lqr-mpc#future-cost")?.text).toContain("미래까지 합산")
  expect(pages.get("lqr-mpc#cost-code")?.text).toContain("비용")
  expect(pages.get("lqr-mpc#backward-recursion")?.text).toContain(
    "Riccati difference equation"
  )
  expect(pages.get("lqr-mpc#uw-backward")?.text).toContain("Kalman Gain")
  expect(pages.get("mujoco-mpc#sampling")?.text).toContain(
    "Predictive Sampling"
  )
  expect(pages.get("osqp#qp")?.text).toContain("OSQP")
  expect(pages.get("osqp#iterations")?.text).toContain("ADMM")
  expect(pages.get("opennav#nav2")?.text).toContain("getPath")
  expect(pages.get("opennav#cvat")?.text).toContain("annotations.xml")
  expect(pages.get("opennav#cloudcompare")?.text).toContain("warehouse.ply")
  expect(pages.get("autoware#look-ahead-rule")?.text).toContain("4.35 m")
  expect(pages.get("autoware#steering-command")?.text).toContain(
    "steering_tire_angle"
  )
  expect(pages.get("lagrangian-mechanics#line-of-force")?.text).toContain(
    "토크를 구할 때 곱하는 거리는 joint에서 힘의 선까지 잰 가장 짧은 거리입니다"
  )
  expect(pages.get("lagrangian-mechanics#stationary-action")?.text).toContain(
    "정류값(stationary value)"
  )
  expect(
    pages.get("lagrangian-mechanics#mujoco-missing-torque")?.text
  ).toContain("이름에 중력이 보이지 않아도")
  expect(pages.get("hamiltonian-mechanics#order-of-two-lines")?.text).toContain(
    "반암시적 오일러"
  )
  expect(pages.get("hamiltonian-mechanics#energy-map")?.text).toContain(
    "등고선"
  )
  expect(pages.get("hamiltonian-mechanics#patch-of-states")?.text).toContain(
    "리우빌 정리"
  )
  expect(pages.get("eulerian-path#odd-nodes")?.text).toContain(
    "다리가 홀수 개인 땅에는 짝이 없는 다리가 하나 남습니다"
  )
  expect(pages.get("eulerian-path#pair-odd-nodes")?.text).toContain(
    "가장 가까운 두 곳부터 잇는 방법은 그럴듯하지만 이 건물에서는 손해입니다"
  )
  expect(pages.get("eulerian-path#spanning-tree-coverage")?.text).toContain(
    "가지에 한 손을 댄 채 걷는다고 생각해 보세요"
  )
  expect(pages.get("flow-descriptions#two-descriptions")?.text).toContain(
    "라그랑주 관점(Lagrangian description)"
  )
  expect(pages.get("flow-descriptions#following-a-smell")?.text).toContain(
    "유맥선 위에 있고"
  )
  expect(pages.get("flow-descriptions#material-derivative")?.text).toContain(
    "물질 도함수"
  )
  expect(pages.get("chomp#two-costs")?.text).toContain(
    "출발점과 목표 사이에 고무줄을 걸고"
  )
  expect(pages.get("chomp#hill")?.text).toContain("국소 최소점(local minimum)")
  expect(pages.get("chomp#moveit-parameters")?.text).toContain(
    "No input trajectory specified"
  )
  expect(pages.get("mppi-rollout#five-values")?.text).toContain("truncated")
  expect(pages.get("mppi-rollout#late-plans")?.text).toContain(
    "스레드(thread)는 계산을 나눠 맡는 일꾼"
  )
  expect(pages.get("mppi-rollout#install-gymnasium")?.text).toContain(
    "gymnasium[mujoco]"
  )
  expect(pages.get("ros2-names#one-slash")?.text).toContain(
    "두 로봇이 듣는 토픽의 전체 이름이 같으면"
  )
  expect(pages.get("ros2-names#frame-names")?.text).toContain("frame_prefix")
  expect(pages.get("ros2-names#rep-144")?.text).toContain(
    "wavefront_planner_launch"
  )
  expect(pages.get("manipulation#stick-slip")?.text).toContain(
    "스틱슬립(stick-slip)"
  )
  expect(pages.get("manipulation#inertial-force")?.text).toContain(
    "동적 파지(dynamic grasp)"
  )
  expect(pages.get("manipulation#readme-errors")?.text).toContain(
    "CuboidCollider"
  )
  expect(pages.get("arm-triangles#three-sides")?.text).toContain(
    "컵의 방향은 세 변 어디에도 들어 있지 않습니다"
  )
  expect(pages.get("arm-triangles#arcsin-trap")?.text).toContain(
    "틀린 식이 시험을 통과한 것입니다"
  )
  expect(pages.get("arm-triangles#mujoco-two-postures")?.text).toContain(
    "어느 쪽을 쓸 수 있는지는 주변이 정합니다"
  )
  expect(pages.get("triangulation#two-bearings-distance")?.text).toContain(
    "기둥이 열 배 멀어지면 오차는 약 백 배가 됩니다"
  )
  expect(pages.get("triangulation#ranges-to-landmarks")?.text).toContain(
    "거리 두 개로는 후보가 둘 남습니다"
  )
  expect(pages.get("triangulation#lost-digits")?.text).toContain(
    "거의 같은 두 수를 빼면 앞자리는 지워지고 끝자리만 남습니다"
  )
  expect(pages.get("small-rotations#hypotenuse")?.text).toContain(
    "새 화살표는 이 삼각형의 빗변입니다"
  )
  expect(pages.get("small-rotations#one-percent-angles")?.text).toContain(
    "오차가 1 %를 넘는 각도는 근사마다 다릅니다"
  )
  expect(pages.get("small-rotations#chord-for-arc")?.text).toContain(
    "실제로 이동한 직선 거리는 호의 양 끝을 잇는 현이고 호보다 짧습니다"
  )
  expect(pages.get("harmonic-potential#laplace-equation")?.text).toContain(
    "라플라스 방정식(Laplace's equation)"
  )
  expect(pages.get("harmonic-potential#float-limits")?.text).toContain(
    "반올림 오차(rounding error)"
  )
  expect(pages.get("harmonic-potential#hitting-probability")?.text).toContain(
    "랜덤 워크(random walk)"
  )
  expect(pages.get("sensor-angles#tilt-from-accelerometer")?.text).toContain(
    "평지에서는 0.57°가 틀리고"
  )
  expect(pages.get("sensor-angles#short-arrow")?.text).toContain(
    "atan2는 받은 두 수의 방향을 정확히 돌려줍니다"
  )
  expect(pages.get("sensor-angles#arrow-mean")?.text).toContain(
    "세로 성분끼리 평균을 내면 화살표 하나가 나옵니다"
  )
  expect(pages.get("great-circle#bearing-along-shortest-path")?.text).toContain(
    "방위각 92.16°를 끝까지 지키는 길은 10402.69 km"
  )
  expect(pages.get("great-circle#formulas-that-fail-nearby")?.text).toContain(
    "6.7 cm보다 짧으면"
  )
  expect(pages.get("great-circle#two-rotations-as-one")?.text).toContain(
    "새 축에 있는 꼭짓점의 각은"
  )
  expect(pages.get("vibration#two-part-command")?.text).toContain(
    "이 방법을 input shaping이라고 합니다"
  )
  expect(pages.get("vibration#damping-ratio")?.text).toContain(
    "감쇠비(damping ratio)"
  )
  expect(pages.get("vibration#modes-as-eigenvectors")?.text).toContain(
    "v는 A의 고유벡터이고"
  )
  expect(pages.get("heat-and-waves#same-bump-two-rules")?.text).toContain(
    "파동은 높이 0.500인 상자 두 개로 갈라져"
  )
  expect(pages.get("heat-and-waves#thermal-pad-thickness")?.text).toContain(
    "두께는 두 배인데 시간은 네 배입니다"
  )
  expect(pages.get("heat-and-waves#step-size-limit")?.text).toContain(
    "한계를 0.01만 넘어도 계산이 터집니다"
  )
  expect(pages.get("fisheye-lens#bend-the-light")?.text).toContain(
    "맨 앞의 유리가 비스듬히 온 빛을 가운데 쪽으로 꺾고"
  )
  expect(pages.get("fisheye-lens#mars-horizon")?.text).toContain("Perseverance")
  expect(pages.get("fisheye-lens#eye-of-a-fish")?.text).toContain("스넬의 창")
  expect(pages.get("gaussian-vision#gaussian-pyramid")?.text).toContain(
    "짝수 열"
  )
  expect(pages.get("gaussian-vision#hessian")?.text).toContain("혼합 편미분")
  expect(pages.get("vector-fields#curl")?.text).toContain("각속도")
  expect(pages.get("vector-fields#tensor")?.text).toContain("공분산")
  expect(pages.get("jacobian-lab#inverse-function-theorem")?.text).toContain(
    "국소 역함수"
  )
  expect(pages.get("jacobian-lab#damped-least-squares")?.text).toContain(
    "감쇠 최소제곱법"
  )
  expect(pages.get("homogeneous-transforms#origin-test")?.text).toContain(
    "원점"
  )
  expect(pages.get("homogeneous-transforms#point-vector")?.text).toContain(
    "변위"
  )
  expect(pages.get("homogeneous-transforms#three-frames")?.text).toContain(
    "정오표"
  )
  expect(pages.get("modern-robotics-course#course-map")?.text).toContain(
    "프로젝트 2"
  )
  expect(pages.get("modern-robotics-course#tool-speed")?.text).toContain(
    "148.575"
  )
  expect(pages.get("modern-robotics-course#px-poe")?.text).toContain(
    "스크류 축"
  )
  expect(pages.get("trigonometry#sum-difference")?.text).toContain("합차공식")
  expect(pages.get("trigonometry#double-angle")?.text).toContain("이등변삼각형")
  expect(pages.get("trigonometry#half-angle")?.text).toContain("제2사분면")
  expect(pages.get("trigonometry#trig-cheatsheet")?.text).toContain("A4 공식표")
  expect(pages.get("jacobian-lab#gimbal-lock")?.text).toContain("Gimbal lock")
  expect(pages.get("jacobian-lab#inverse-dynamics")?.text).toContain("역동역학")
  expect(pages.get("directional-derivative#normalization")?.text).toContain(
    "단위벡터"
  )
  expect(pages.get("directional-derivative#dot-product")?.text).toContain(
    "방향 미분"
  )
  expect(
    pages.get("directional-derivative#central-difference")?.text
  ).toContain("중앙 차분")
  expect(pages.get("directional-derivative#speed")?.text).toContain("연쇄법칙")
  expect(pages.get("policy-gradient#td-learning")?.text).toContain("모델 프리")
  expect(pages.get("policy-gradient#score-function")?.text).toContain("기준선")
  expect(pages.get("policy-gradient#d3-scale")?.text).toContain("D3.js")
  expect(pages.get("policy-gradient#signed-advantage")?.text).toContain(
    "확률비"
  )
  expect(pages.get("orb-slam#match-features")?.text).toContain("세로 좌표")
  expect(pages.get("orb-slam#choose-model")?.text).toContain("0.45")
  expect(pages.get("orb-slam#loop-candidates")?.text).toContain("축척")
  expect(pages.get("orb-slam#nav2-checklist")?.text).toContain("OccupancyGrid")
  expect(pages.get("reward-design#boat-race")?.text).toContain(
    "보트는 다섯 바퀴를 돈 뒤"
  )
  expect(pages.get("reward-design#potential-shaping")?.text).toContain(
    "같은 논문의 정리 1은 더 강한 사실을 증명합니다"
  )
  expect(pages.get("reward-design#fooled-camera")?.text).toContain(
    "손은 허공을 쥐고 올라갑니다"
  )
  expect(pages.get("#geolite")?.text).not.toContain("GeoLiteLookup")
  expect(pages.get("robot-digital-twin#views")?.text).toContain("Babylon.js")
  expect(pages.get("rviz-gazebo#laser-scan")?.text).toContain("angle_increment")
  expect(pages.get("rviz-gazebo#ros2-desktop")?.text).toContain("tf2_echo")
  expect(pages.get("robot-digital-twin#enu-to-ecef")?.text).toContain(
    "CesiumJS"
  )
  expect(pages.get("yolo-robot-arm#rrrp-arm")).toMatchObject({
    heading: "RRRP 로봇 팔",
    text: expect.stringContaining("SCARA"),
  })
  expect(pages.get("glossary#robotics").text).toContain(
    "Kalman filter 칼만 필터"
  )
  expect(pages.get("sources#enwikipediaorg").text).toContain(
    "Non-Euclidean geometry"
  )
  expect(pages.get("matrix-exponential#octave-scilab").text).toContain(
    "MatrixExp3"
  )
  for (const { text } of index) {
    expect(text).not.toMatch(/https?:\/\/|<TextbookFigure|:::|\\begin\{|\]\(/)
  }
})

it("uses real headings for navigation and keeps snippets free of markup", () => {
  const directory = mkdtempSync(join(tmpdir(), "lesson-index-"))
  try {
    writeFileSync(join(directory, "notes.txt"), "Do not include")
    writeFileSync(
      join(directory, "example.mdx"),
      `---
title: Search test
description: Intro
---

# Search test

:::info[Example]
[Robot](https://example.org/) and ![arm](arm.png)
:::

## A\\* search
### Motion

<Scene hidden="ignored" />

**Joint** at $30^\\circ$ and $|f| = 1$ with \`MatrixExp3\`.

$$
\\begin{aligned}a &= b\\end{aligned}
$$

\`\`\`matlab
## not a heading
x = 2;
\`\`\`

### Motion

<details>
<summary>Explanation</summary>

Read the answer.

</details>`
    )
    const index = buildSearchIndex(directory)
    expect(index.map(({ anchor }) => anchor)).toEqual([
      "",
      "a-search",
      "motion",
      "motion-1",
    ])
    expect(index.map(({ text }) => text)).toEqual([
      "Intro Example Robot and arm",
      "Motion · Motion",
      "Joint at 30° and |f| = 1 with MatrixExp3. ## not a heading x = 2;",
      "Explanation Read the answer.",
    ])
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

it("ranks lesson titles and explanations of numbered figures ahead of incidental citations", () => {
  const search = localSearch(index)
  for (const query of ["칼만 필터", "칼만필터"]) {
    expect(search(query)[0]).toMatchObject({
      slug: "kalman-filter",
      anchor: "",
    })
  }
  for (const query of ["그림 2.13", "연습문제 4.2", "rrrp"]) {
    expect(search(query)[0]).toMatchObject({
      slug: "yolo-robot-arm",
      anchor: "rrrp-arm",
    })
  }
})
