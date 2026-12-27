"use client"

import { type ReactNode, useState } from "react"
import { arrow, Choices, DEG } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

type Point = [number, number]
const blue = "var(--study-blue)",
  warm = "var(--study-orange)",
  teal = "var(--study-green)",
  ink = "var(--study-ink)",
  guide = "var(--study-line)"
const mr = "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page="
const cohn =
  "https://groups.csail.mit.edu/robotics-center/public_papers/Cohn24a.pdf#page=13"

function panel(
  title: string,
  description: string,
  name: string,
  href: string,
  note: string,
  height: number,
  children: ReactNode,
  controls?: ReactNode
) {
  return (
    <RebuiltFigure
      label={title}
      title={title}
      source={{ name, href }}
      note={note}
    >
      {controls}
      <svg
        viewBox={"0 0 300 " + height}
        role="img"
        aria-label={description}
        style={{
          display: "block",
          width: "100%",
          maxWidth: 440,
          margin: "0 auto",
        }}
        textAnchor="middle"
        fontSize="16"
        fill={ink}
      >
        <rect width={300} height={height} fill="var(--study-panel)" rx="10" />
        {children}
      </svg>
    </RebuiltFigure>
  )
}
function line(
  a: Point,
  b: Point,
  colour = guide,
  dashed = false,
  weight = 1.6
) {
  return (
    <line
      {...svgLine(a, b)}
      stroke={colour}
      strokeWidth={weight}
      strokeDasharray={dashed ? "4 4" : undefined}
    />
  )
}
function dot(p: Point, colour = blue) {
  return <circle {...svgCircle(p, 4)} fill={colour} />
}
function label(x: number, y: number, words: string, colour = ink) {
  return (
    <text x={svgNum(x)} y={svgNum(y)} fill={colour}>
      {words}
    </text>
  )
}
function vector(a: Point, b: Point, colour = blue) {
  const v = arrow(a, b, 10)
  return (
    v && (
      <g>
        <line {...v.line} stroke={colour} strokeWidth="2.8" />
        <polygon points={v.head} fill={colour} />
      </g>
    )
  )
}
function curve(count: number, xy: (s: number) => Point, colour = blue) {
  return (
    <polyline
      points={svgPoints(
        Array.from({ length: count + 1 }, (_, i) => xy(i / count))
      )}
      fill="none"
      stroke={colour}
      strokeWidth="2.8"
    />
  )
}

function Tree() {
  const height = 10 * Math.tan(30 * DEG)
  const apex: Point = [240, 148 - 19 * height]
  return panel(
    "눈높이에서 위로 얼마나 더 보일까요?",
    "눈에서 나무까지 10 m를 가로로 재고, 30° 위로 본 선이 나무 꼭대기와 만납니다. 눈높이 1.5 m는 삼각형 밖에 있습니다.",
    "Wikiversity, Trigonometry의 경사계 예시",
    "https://en.wikiversity.org/w/index.php?title=Trigonometry&oldid=2714105",
    "거리와 각도는 수업에서 정했습니다. 나무 높이를 구할 때는 점선 위의 세로변에 지면부터 눈높이까지의 1.5 m를 더합니다.",
    212,
    <>
      <path d="M14 176.5H286" stroke={guide} strokeWidth="2" />
      {line([240, 176.5], apex, teal, false, 6)}
      {line([50, 148], apex, blue, false, 2.5)}
      {line([50, 148], [240, 148], blue, true)}
      {line([50, 148], [50, 176.5], warm, false, 3)}
      <path
        d="M220 148v-20h20 M100 148A50 50 0 0 0 93.3 123"
        fill="none"
        stroke={ink}
      />
      {dot([50, 148])}
      {label(40, 132, "눈")}
      {label(119, 136, "30°")}
      {label(145, 168, "10 m")}
      {label(56, 198, "눈높이 1.5 m", warm)}
      {label(206, 28, "꼭대기")}
      {label(195, 106, height.toFixed(2) + " m", teal)}
    </>
  )
}

function AngleRanges() {
  const limit = Math.atan(2) / DEG
  const charts = [
    {
      name: "sin",
      from: -90,
      to: 90,
      w: 180,
      lo: -180,
      hi: 180,
      scale: 34,
      fn: Math.sin,
      sample: 30,
    },
    {
      name: "cos",
      from: 0,
      to: 180,
      w: 180,
      lo: -90,
      hi: 270,
      scale: 34,
      fn: Math.cos,
      sample: 60,
    },
    {
      name: "tan",
      from: -90,
      to: 90,
      w: 90,
      lo: -limit,
      hi: limit,
      scale: 19,
      fn: Math.tan,
      sample: 45,
    },
  ]
  return panel(
    "계산기는 어느 구간에서 각도를 찾을까요?",
    "사인과 탄젠트는 −90도에서 90도 사이, 코사인은 0도에서 180도 사이의 파란 선을 따라 역으로 읽습니다. 탄젠트는 두 끝점이 없습니다.",
    "OpenStax Precalculus 2e 6.3절 그림 2와 3",
    "https://openstax.org/books/precalculus-2e/pages/6-3-inverse-trigonometric-functions#fs-id1165134227892",
    "원문의 라디안을 도로 바꿨습니다. 세로축의 값에서 가로로 주황 점을 찾고 아래로 읽으면 각각 30°, 60°, 45°입니다. 탄젠트는 값이 −2에서 2인 부분까지 보입니다. 점선인 ±90°에는 닿지 않습니다.",
    405,
    <>
      {charts.map(({ name, from, to, w, lo, hi, fn, scale, sample }, i) => {
        const x = (a: number) => 155 + (120 * (a - (to + from) / 2)) / w
        const point = (a: number): Point => [x(a), 64 - scale * fn(a * DEG)]
        return (
          <g key={name} transform={"translate(0 " + 135 * i + ")"}>
            {line([23, 64], [287, 64])}
            {line([x(0), 20], [x(0), 105])}
            {label(30, 19, name)}
            {name === "tan"
              ? [from, to].map((a) => (
                  <g key={a}>{line([x(a), 18], [x(a), 104], guide, true)}</g>
                ))
              : curve(
                  144,
                  (s) => point(lo + (hi - lo) * s),
                  "var(--study-border)"
                )}
            {curve(120, (s) =>
              point(
                Math.max(lo, from) + s * (Math.min(hi, to) - Math.max(lo, from))
              )
            )}
            {line([x(sample), 105], point(sample), warm, true)}
            {line([x(0), point(sample)[1]], point(sample), warm, true)}
            {label(
              x(0) - 20,
              point(sample)[1] - (name === "cos" ? 23 : 7),
              name === "tan" ? "1" : "½",
              warm
            )}
            {dot(point(sample), warm)}
            {label(x(from), 126, from + "°", blue)}
            {label(x(to), 126, to + "°", blue)}
            {label(x(sample), 126, sample + "°", warm)}
          </g>
        )
      })}
    </>
  )
}

const inverseGraphs = {
  sin: {
    lo: -Math.PI / 2,
    hi: Math.PI / 2,
    fn: Math.sin,
    angle: Math.PI / 2,
    name: "π/2",
  },
  cos: { lo: 0, hi: Math.PI, fn: Math.cos, angle: Math.PI, name: "π" },
  tan: {
    lo: -Math.atan(2),
    hi: Math.atan(2),
    fn: Math.tan,
    angle: Math.PI / 4,
    name: "π/4",
  },
}
function InverseGraphs() {
  const [id, setId] = useState<keyof typeof inverseGraphs>("sin")
  const { lo, hi, fn, angle, name } = inverseGraphs[id]
  const ratio = Math.round(fn(angle))
  const centre = id === "cos" ? 1 : 0
  const xy = (x: number, y: number): Point => [
    150 + (x - centre) * 50,
    138 - (y - centre) * 50,
  ]
  const chart = (inverse: boolean) =>
    curve(
      128,
      (s) => {
        const t = lo + s * (hi - lo)
        return inverse ? xy(fn(t), t) : xy(t, fn(t))
      },
      inverse ? warm : blue
    )
  const a = xy(angle, ratio),
    b = xy(ratio, angle)
  return panel(
    "역함수의 그래프는 어떻게 생길까요?",
    id +
      "에서 (" +
      name +
      ", " +
      ratio +
      ")를 지나면 역함수는 (" +
      ratio +
      ", " +
      name +
      ")를 지납니다. 두 점은 대각선에 대해 대칭입니다.",
    "OpenStax Precalculus 2e 6.3절 그림 4, 5, 6",
    "https://openstax.org/books/precalculus-2e/pages/6-3-inverse-trigonometric-functions#fs-id1165135536457",
    "가로와 세로의 눈금 간격을 같게 하고 각도를 라디안으로 씁니다. 점선은 가로와 세로 값이 같은 직선입니다. 탄젠트는 값이 −2부터 2인 부분을 그렸습니다.",
    324,
    <>
      {line([26, xy(0, 0)[1]], [274, xy(0, 0)[1]])}
      {line([xy(0, 0)[0], 13], [xy(0, 0)[0], 258])}
      {line([34, 254], [266, 22], guide, true)}
      {label(281, xy(0, 0)[1] + 5, "x")}
      {label(xy(0, 0)[0] - 17, 21, "y")}
      {label(242, 21, "y = x")}
      {[0, 1].map((t) => (
        <g key={t}>
          {label(xy(t, 0)[0] + (t ? 0 : 13), xy(t, 0)[1] + 18, String(t))}
          {line(xy(t, -0.07), xy(t, 0.07), ink)}
        </g>
      ))}
      {line(xy(-0.07, 1), xy(0.07, 1), ink)}
      {label(xy(0, 1)[0] - 14, xy(0, 1)[1] + 6, "1")}
      {chart(false)}
      {chart(true)}
      {line(a, b, ink, true)}
      {dot(a)}
      {dot(b, warm)}
      {label(150, 285, id + "     (" + name + ", " + ratio + ")", blue)}
      {label(150, 310, "arc" + id + "     (" + ratio + ", " + name + ")", warm)}
    </>,
    <Choices
      label="함수"
      value={id}
      onChange={setId}
      options={[
        { value: "sin", label: "sin" },
        { value: "cos", label: "cos" },
        { value: "tan", label: "tan" },
      ]}
    />
  )
}

function Cosines() {
  const origin: Point = [142, 164]
  const positive: Point = [214, 68]
  const negative: Point = [70, 68]
  return panel(
    "벡터가 왼쪽을 향하면 어느 각이 둔각일까요?",
    "길이 5인 두 화살표는 y축을 사이에 두고 대칭입니다. 양의 x축에서 잰 각이 오른쪽은 53.13도이고 왼쪽은 126.87도입니다.",
    "Purdue ME 270, Direction Angles와 Direction Cosines, PDF 4쪽",
    "https://www.purdue.edu/freeform/statics/wp-content/uploads/sites/13/2018/10/LectureNotes_Period_2-Posted.pdf#page=4",
    "세 성분 중 z를 0으로 놓고 이 수업의 두 벡터를 비교했습니다. 두 벡터 모두 +y축과는 36.87°, +z축과는 90°를 이룹니다.",
    222,
    <>
      {line([17, 164], [275, 164])}
      {line([142, 34], [142, 182])}
      {label(142, 24, "+y")}
      {label(278, 154, "+x")}
      {line(negative, [70, 164], warm, true)}
      {line(positive, [214, 164], blue, true)}
      {label(65, 54, "(−3, 4)", warm)}
      {label(219, 54, "(3, 4)", blue)}
      {vector(origin, positive)}
      {vector(origin, negative, warm)}
      <path
        d="M179 164A37 37 0 0 0 164.2 134.4"
        stroke={blue}
        fill="none"
        strokeWidth="2"
      />
      <path
        d="M204 164A62 62 0 0 0 104.8 114.4"
        stroke={warm}
        fill="none"
        strokeWidth="2"
      />
      {label(59, 206, "126.87°", warm)}
      {label(230, 206, "53.13°", blue)}
      {label(70, 182, "−3")}
      {label(214, 182, "3")}
    </>
  )
}

function CylinderAngles() {
  const phi = Math.atan2(-3, 1)
  const point = (t: number, r: number): Point => [
    132 + r * Math.cos(t),
    103 - r * Math.sin(t),
  ]
  const end = point(phi, 119)
  return panel(
    "어느 쪽으로 돌아도 같은 점입니다",
    "위에서 보면 가로 1, 세로 −3인 점입니다. 양의 x축에서 시계 방향 1.2490 rad과 반시계 방향 5.0341 rad이 같은 반직선에 닿습니다.",
    "OpenStax Calculus 3, 예제 2.61",
    "https://openstax.org/books/calculus-volume-3/pages/2-7-cylindrical-and-spherical-coordinates#fs-id1163723335773",
    "높이 5는 생략했습니다. 파란 호와 주황 호는 회전 방향을 구별하려고 반지름을 달리했습니다. 각도 단위는 rad입니다.",
    259,
    <>
      {line([18, 103], [276, 103])}
      {line([132, 15], [132, 229])}
      {label(276, 94, "x")}
      {label(119, 20, "y")}
      {curve(135, (s) => point(s * (phi + 2 * Math.PI), 74))}
      {curve(45, (s) => point(s * phi, 46), warm)}
      {vector(point(0.08, 74), point(0.25, 74))}
      {vector(point(-0.06, 46), point(-0.36, 46), warm)}
      {line([132, 103], end, ink, false, 2)}
      {dot(end, ink)}
      {label(70, 202, "+5.0341", blue)}
      {label(234, 148, "−1.2490", warm)}
      {label(200, 243, "(1, −3)")}
    </>
  )
}

function Heights() {
  const r = Math.SQRT2
  const origin: Point = [96, 154]
  const pt = (z: number): Point => [96 + 47 * r, 154 - 47 * z]
  const a = pt(Math.sqrt(6)),
    b = pt(-r)
  return panel(
    "같은 방위각으로 올려다볼 때와 내려다볼 때",
    "세로 단면에서 두 점은 모두 축에서 루트 2만큼 떨어져 있습니다. 양의 z축에서 위쪽 점까지는 30도, 아래쪽 점까지는 135도입니다.",
    "OpenStax 미적분학 LibreTexts판 12.7절 예제 12.7.5",
    "https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/12:_Vectors_in_Space/12.07:_Cylindrical_and_Spherical_Coordinates#Spherical_Coordinates",
    "왼쪽 축은 위를 향하는 z축입니다. 파란 점의 높이는 원문에서, 주황 점의 높이는 Lamar 예제 1(b)에서 가져왔습니다.",
    254,
    <>
      {line([96, 19], [96, 232])}
      {label(71, 24, "+z")}
      {line([45, 154], [273, 154])}
      {label(273, 145, "r")}
      {line(a, b, guide, true)}
      {vector(origin, a)}
      {vector(origin, b, warm)}
      <path
        d="M96 114 A40 40 0 0 1 116 119.36"
        fill="none"
        stroke={blue}
        strokeWidth="2"
      />
      <path
        d="M96 98 A56 56 0 0 1 135.598 193.598"
        fill="none"
        stroke={warm}
        strokeWidth="2"
      />
      {label(64, 110, "30°", blue)}
      {label(63, 196, "135°", warm)}
      {label(217, a[1] + 4, "z = √6", blue)}
      {label(223, b[1] + 4, "z = −√2", warm)}
      {label(205, 145, "r = √2")}
      {dot(origin, ink)}
    </>
  )
}

function Chassis() {
  const o: Point = [43, 143],
    base: Point = [124, 224],
    tip: Point = [124, 62]
  return panel(
    "같은 점을 로봇과 지도에서 각각 읽기",
    "로봇의 원점은 지도에서 (1, −1)입니다. 로봇 정면에서 60도 왼쪽인 점은 지도에서 정북쪽으로 2 m에 있습니다.",
    "Lynch와 Park, Modern Robotics 527쪽 그림 13.12",
    mr + "545",
    "교재에서 차체에 고정한 점 대신 측정 순간에만 센서 기준 위치가 정해진 랜드마크를 썼습니다. 이때 위치 변환은 같습니다.",
    278,
    <>
      {line([17, 143], [277, 143])}
      {line([43, 25], [43, 258])}
      {label(43, 18, "+y")}
      {label(277, 132, "+x")}
      {vector(o, base, guide)}
      {label(65, 217, "p")}
      {vector(base, [124 + 132 * Math.cos(Math.PI / 6), 158], warm)}
      {label(238, 184, "전방", warm)}
      {line(base, [264, 224], guide, true)}
      {vector(base, tip)}
      <path
        d="M124 179A45 45 0 0 1 162.971 201.5 M186.354 188A72 72 0 0 1 196 224"
        fill="none"
        stroke={ink}
        strokeWidth="1.5"
      />
      {label(161, 172, "60°")}
      {label(219, 211, "30°")}
      {label(124, 260, "로봇 (1, −1)")}
      {label(168, 44, "랜드마크 (1, 1)", blue)}
      {label(154, 110, "2 m", blue)}
      {dot(base, ink)}
    </>
  )
}

function Subspaces() {
  return panel(
    "평면 두 개 중 어느 쪽에 원점이 있나요?",
    "두 열로 만든 파란 평면에는 원점이 있습니다. 같은 평면을 위로 1 cm 옮긴 주황 평면에는 원점이 없습니다.",
    "Georgia Tech, Interactive Linear Algebra 2.6절 부분 공간의 정의와 예제 2.6.7",
    "https://textbooks.math.gatech.edu/ila/subspaces.html#subspaces-defn-of",
    "교재의 원점을 지나는 평면에 수업의 두 이동 방향을 사용했습니다. 주황 평면에서 주황 점을 0배하면 파란 평면의 원점으로 빠져나갑니다.",
    259,
    <>
      {[0, 125].map((dy, i) => (
        <g key={i} transform={"translate(0 " + dy + ")"}>
          <path
            d="M27 78L114 35H275L188 78Z"
            fill={i ? "var(--study-blue-soft)" : "var(--study-orange-soft)"}
            stroke={i ? blue : warm}
            strokeWidth="1.8"
          />
          {label(
            150,
            23,
            i ? "2x − 3y + 5z = 0" : "2x − 3y + 5z = 5",
            i ? blue : warm
          )}
          {dot([151, 56], i ? blue : warm)}
          {label(191, 60, i ? "원점" : "(0, 0, 1)", i ? blue : warm)}
        </g>
      ))}
      {line([151, 61], [151, 128], guide, true)}
      {line([151, 153], [151, 176], guide, true)}
      {label(95, 105, "1 cm")}
      {label(150, 238, "파란 평면에서 출발합니다", blue)}
    </>
  )
}

function Orthogonal() {
  // A section through the origin, b and its projection. Units agree on both axes.
  const residual = 5 / Math.sqrt(83)
  const az = Math.sqrt(17 - residual ** 2)
  const a: Point = [35 + 54 * az, 147],
    b: Point = [a[0], 147 - 54 * residual]
  return panel(
    "가장 가까운 점에서 수선이 생깁니다",
    "원점에서 b까지 그은 사선의 끝에서 열공간에 수선을 내리면 발이 Az입니다. Az에서 b로 가는 화살표는 잔차와 방향이 반대입니다.",
    "Nicholson, Linear Algebra with Applications 311쪽의 투영 그림과 예제 5.6.1",
    "https://math.emory.edu/~lchen41/teaching/2020_Fall/Nicholson-OpenLAWA-2019A.pdf#page=333",
    "원점과 b, Az를 지나는 단면입니다. 예제의 수치로 두 길이를 같은 비율로 그렸습니다. 원문의 b − Az는 본문의 Az − b와 길이가 같습니다.",
    221,
    <>
      {label(150, 25, "열공간 U의 단면")}
      {line([12, 147], [289, 147], teal, false, 4)}
      {vector([35, 147], b)}
      {vector(a, b, warm)}
      {line([a[0] - 12, 147], [a[0] - 12, 135])}
      {line([a[0] - 12, 135], [a[0], 135])}
      {dot([35, 147], teal)}
      {dot(a, teal)}
      {label(35, 171, "0")}
      {label(a[0], 171, "Az", teal)}
      {label(a[0], b[1] - 9, "b", blue)}
      {label(185, 83, "b − Az", warm)}
      {label(150, 205, "수선의 길이 ≈ " + residual.toFixed(3), warm)}
    </>
  )
}

function JointPath() {
  // Each link has unit length. For theta2 = 120 degrees the endpoint
  // rotates around the shoulder on a unit circle, direction theta1 + 60.
  const tip = (s: number): Point => {
    const angle = (30 + s * 120) * DEG
    return [
      194 + 112 * (Math.cos(angle) + Math.cos(angle + 120 * DEG)),
      159 - 112 * (Math.sin(angle) + Math.sin(angle + 120 * DEG)),
    ]
  }
  const first = tip(0),
    last = tip(1)
  const middle: Point = [(first[0] + last[0]) / 2, (first[1] + last[1]) / 2]
  // The IK branch with non-negative elbow angle. Interpolate in the
  // End-effector plane and unwrap its azimuth through 180 degrees.
  const inverse = (t: number): Point => {
    const x = (-t * Math.sqrt(3)) / 2
    const y = 1 - t * 1.5
    const q2 = (2 * Math.acos(Math.hypot(x, y) / 2)) / DEG
    const q1 = ((Math.atan2(y, x) / DEG + 360) % 360) - q2 / 2
    return [24 + 1.6 * q1, 427 - (q2 - 120) * 3]
  }
  return panel(
    "joint 각도를 일정하게 바꿔도 손끝은 휘어 갑니다",
    "두 링크의 길이는 1입니다. 둘째 각도는 120도에 두고 첫째 각도를 30도부터 150도까지 바꾸면 손끝이 원호 위를 움직입니다. 아래 두 각의 그래프를 보면 위쪽 직선을 따라가려면 둘째 각도가 한도인 150도를 넘겨야 합니다.",
    "Lynch와 Park, Modern Robotics 327쪽 그림 9.1",
    mr + "345",
    "교재의 joint 한도는 유지하고 링크 길이와 자세를 새로 정했습니다. 아래는 두 각을 좌표로 쓴 C-Space의 일부입니다. 파란 원호는 이곳에서 수평선이 됩니다. 주황 직선을 따라가려면 가운데 점에서 둘째 각도가 약 151.04°까지 커집니다.",
    480,
    <>
      <circle
        {...svgCircle([194, 159], 224 * Math.cos(75 * DEG))}
        fill="var(--study-orange-soft)"
        stroke={warm}
        strokeDasharray="3 3"
      />
      {line(first, last, warm, false, 2.5)}
      {line([194, 159], middle, guide, true)}
      {curve(75, tip)}
      {dot(first)}
      {dot(last)}
      {dot(middle, warm)}
      {dot([194, 159], ink)}
      {label(197, 31, "출발")}
      {label(93, 242, "도착")}
      {label(43, 115, "손끝", blue)}
      {label(43, 134, "경로", blue)}
      {label(117, 114, "직선", warm)}
      {label(220, 147, "어깨")}
      {label(197, 185, "접근 불가", warm)}
      {label(150, 278, "θ₁ = 30° → 150°   ·   θ₂ = 120°", blue)}
      {line([20, 293], [280, 293])}
      {label(150, 316, "두 joint 각도 (C-Space)")}
      <rect
        x={65}
        y={324}
        width={206}
        height={13}
        fill="var(--study-orange-soft)"
      />
      {line([65, 337], [271, 337], warm, true)}
      {line([65, 324], [65, 442])}
      {curve(120, inverse, warm)}
      {line(inverse(0), inverse(1), blue, false, 3)}
      {dot(inverse(0))}
      {dot(inverse(1))}
      {dot(inverse(0.5), warm)}
      {label(29, 316, "θ₂")}
      {label(33, 342, "150°", warm)}
      {label(33, 432, "120°", blue)}
      {label(73, 459, "30°")}
      {label(262, 459, "150°")}
      {label(167, 459, "θ₁")}
    </>
  )
}

function Torus() {
  return panel(
    "정사각형의 양 끝은 같은 자리입니다",
    "가로 좌표 0.9에서 출발해 오른쪽 경계 1을 지나 0으로 이어지고 0.1에 도착합니다. 중앙을 가로지르는 경로는 장애물과 겹칩니다.",
    "Cohn 등, 2024년 학술지판 13쪽 그림 5",
    cohn,
    "원문과 같은 단위 정사각형입니다. 장애물과 두 점은 새로 정했습니다. 옅은 하늘색 두 띠는 경계를 넘나드는 하나의 안전한 영역입니다. 위아래 변도 이어져 있지만 이 경로에서는 세로 좌표를 0.5로 유지합니다.",
    262,
    <>
      <path d="M42 25H258V241H42Z" fill="var(--study-bg)" stroke={guide} />
      <path
        d="M42 93H96V174H42Z M258 93H204V174H258Z"
        fill="var(--study-blue-soft)"
      />
      <path d="M42 25V241 M258 25V241" stroke={teal} strokeWidth="4" />
      <rect
        x="108"
        y="82"
        width="84"
        height="80"
        fill="var(--study-orange-soft)"
        stroke={warm}
      />
      {label(150, 111, "장애물", warm)}
      {line([63.6, 133], [236.4, 133], warm, true)}
      {dot([236.4, 133])}
      {dot([63.6, 133])}
      {vector([236.4, 133], [258, 133])}
      {vector([42, 133], [63.6, 133])}
      {label(224, 116, "출발", blue)}
      {label(76, 116, "도착", blue)}
      {label(224, 160, "0.9", blue)}
      {label(76, 160, "0.1", blue)}
      {label(23, 138, "0", teal)}
      {label(277, 138, "1", teal)}
      {label(150, 60, "0.1 + 0.1 = 0.2", blue)}
      {label(150, 211, "이쪽과 반대쪽도 이어집니다")}
    </>
  )
}

function Sweep() {
  const centre: Point = [122, 118]
  const arm = (degrees: number) => {
    const a = DEG * degrees
    const path: Point[] = [[19, 118], [70, 118], centre]
    let [x, y] = centre
    for (const offset of [0, 60, -30]) {
      x += 36 * Math.cos(a + offset * DEG)
      y -= 36 * Math.sin(a + offset * DEG)
      path.push([x, y])
    }
    return path
  }
  const end = arm(0)[5]!
  return panel(
    "가운데 joint가 한 바퀴를 넘겨 돌면",
    "고정된 두 링크가 가운데 joint와 연결됩니다. 오른쪽의 세 링크가 함께 420도 회전합니다. 360도에서 처음 자세가 다시 나타나고 끝 자세는 60도 회전한 자세와 같습니다.",
    "Cohn 등, 학술지판 13쪽 그림 6과 22쪽 부록 B.1",
    cohn,
    "원문은 장애물을 피해 움직이는 5R 팔입니다. 회전량만 구분하려고 수업에서는 장애물과 자체 충돌을 제외하고 가운데 joint만 돌렸습니다. 420°는 수업에서 정한 값입니다. 옅은 원은 이 예에서 뒤쪽 세 링크가 지나가는 영역입니다.",
    280,
    <>
      <circle
        {...svgCircle(
          centre,
          Math.hypot(end[0] - centre[0], end[1] - centre[1])
        )}
        fill="var(--study-blue-soft)"
        stroke={guide}
        strokeDasharray="4 4"
      />
      {[120, 180, 240, 300].map((t) => (
        <polyline
          key={t}
          points={svgPoints(arm(t).slice(2))}
          fill="none"
          stroke={guide}
          strokeWidth="1.5"
        />
      ))}
      {[0, 60].map((t) => (
        <g key={t}>
          <polyline
            points={svgPoints(arm(t))}
            stroke={t === 0 ? blue : warm}
            fill="none"
            strokeWidth="3.5"
          />
          {arm(t).map((p, i) => (
            <g key={i}>{dot(p, i < 3 ? ink : t === 0 ? blue : warm)}</g>
          ))}
        </g>
      ))}
      {label(67, 21, "420°", warm)}
      {label(242, 139, "0° · 360°", blue)}
      {label(150, 240, "한 바퀴 + 60° = 420°", warm)}
      {label(150, 266, "시작과 끝만 보면 60°입니다")}
    </>
  )
}

function Shoulder() {
  return panel(
    "세 무게가 어깨를 어떻게 돌릴까요?",
    "어깨 오른쪽 10, 30, 42 cm에서 아래로 39.2, 29.4, 9.8 N이 걸립니다. 손의 무게는 가장 작지만 어깨에서 가장 멉니다.",
    "Whittlesey와 Robertson, 113쪽 예제 5.6",
    "https://people.umass.edu/~gc/protected/Robertson_InverseDynamics2D.pdf#page=11",
    "원문의 질량과 거리에 수업의 중력가속도를 적용했습니다. 위쪽 숫자는 어깨까지의 거리입니다. 점은 질량 중심이고 화살표 길이는 힘에 비례합니다.",
    247,
    <>
      {line([23, 81], [276, 81], guide, false, 7)}
      {label(33, 26, "어깨")}
      {dot([23, 81], ink)}
      {(
        [
          [10, 4],
          [30, 3],
          [42, 1],
        ] as const
      ).map(([cm, kg]) => {
        const x = 23 + 5.4 * cm,
          f = 9.8 * kg
        return (
          <g key={cm}>
            {label(x, 60, cm + " cm")}
            {dot([x, 81], ink)}
            {vector([x, 85], [x, 85 + 2.7 * f], warm)}
            {label(x, 108 + 2.7 * f, f.toFixed(1) + " N", warm)}
          </g>
        )
      })}
      {label(150, 237, "받치는 방향은 반시계입니다", blue)}
    </>
  )
}

function Periodic() {
  return panel(
    "여러 입력이 같은 점에 닿을 수 있습니다",
    "u를 0으로 고정합니다. 입력의 v가 0과 2π인 두 점은 원 위에서 (1, 0) 하나에 겹칩니다. 두 점 주변의 짧은 구간도 같은 호에 대응합니다.",
    "영문 위키백과, Inverse function theorem의 Example 절",
    "https://en.wikipedia.org/w/index.php?title=Inverse_function_theorem&oldid=1393275948#Example",
    "원문의 식에서 u를 0으로 두어 반지름 1을 얻었습니다. 왼쪽의 색칠한 두 구간은 각각 원의 오른쪽 끝을 지나는 같은 호로 갑니다.",
    208,
    <>
      {line([50, 24], [50, 184])}
      {label(32, 24, "v")}
      {[48, 155].map((y, i) => (
        <g key={i}>
          {line([50, y - 10], [50, y + 10], i ? blue : warm, false, 6)}
          {dot([50, y], ink)}
          {label(27, y + 5, i ? "0" : "2π")}
          {vector([61, y], [120, 87 + 31 * i], i ? blue : warm)}
        </g>
      ))}
      <circle
        cx={198}
        cy={102}
        r={66}
        stroke={guide}
        strokeWidth="2"
        fill="none"
      />
      {curve(
        32,
        (s) => [
          198 + 66 * Math.cos(((2 * s - 1) * 20 * Math.PI) / 107),
          102 - 66 * Math.sin(((2 * s - 1) * 20 * Math.PI) / 107),
        ],
        teal
      )}
      {line([198, 102], [264, 102], ink, true)}
      {dot([264, 102], teal)}
      {label(220, 92, "(1, 0)", teal)}
      {label(198, 194, "u = 0")}
    </>
  )
}

function Mixed() {
  return panel(
    "두 방향의 차를 어느 순서로 구할까요?",
    "왼쪽 아래부터 시계 방향으로 1, 3, 8, 2를 적습니다. 위와 아래의 가로 차를 빼면 4이고 오른쪽과 왼쪽의 세로 차를 빼도 4입니다.",
    "Harvard Math S-21A 9.4절과 9.5절, PDF 1쪽과 2쪽",
    "https://abel.math.harvard.edu/~knill/teaching/summer2024/handouts/lecture09.pdf#page=1",
    "원문에서 네 함숫값을 빼는 순서를 비교합니다. 계산이 잘 보이도록 간격 1, 높이 1, 2, 3, 8을 썼습니다. 가로 차끼리 빼면 5 − 1이고 세로 차끼리 빼면 6 − 2입니다.",
    221,
    <>
      {vector([101, 47], [199, 47])}
      {vector([101, 159], [199, 159])}
      {vector([94, 152], [94, 54], warm)}
      {vector([206, 152], [206, 54], warm)}
      {label(94, 39, "3")}
      {label(206, 39, "8")}
      {label(94, 181, "1")}
      {label(206, 181, "2")}
      {label(150, 35, "+5", blue)}
      {label(150, 147, "+1", blue)}
      {label(66, 106, "+2", warm)}
      {label(233, 106, "+6", warm)}
      {label(150, 210, "두 순서 모두 4")}
    </>
  )
}

function TrackingBox() {
  return panel(
    "상자 하나를 어떤 숫자 네 개로 나타낼까요?",
    "두 물체의 상자가 겹칩니다. 가로 40, 세로 80픽셀인 파란 상자의 중심 좌표는 (60, 50)입니다. 가로를 세로로 나누면 0.5입니다.",
    "Wojke 등, Deep SORT 그림 1과 2쪽 식 (1), (2)",
    "https://arxiv.org/pdf/1703.07402#page=1",
    "원문은 사람이 자주 가려지는 영상의 추적 결과입니다. 상자가 겹칠 때 어느 사람의 관측인지 가려내야 합니다. 수업에서 정한 두 상자 중 파란 상자만 잽니다. 왼쪽 위가 원점이며 가로 u는 오른쪽, 세로 v는 아래로 늘어납니다.",
    284,
    <>
      {vector([27, 31], [280, 31], ink)}
      {vector([27, 31], [27, 251], ink)}
      {label(273, 21, "u")}
      {label(15, 253, "v")}
      <rect
        x="111"
        y="52"
        width="84"
        height="168"
        fill="var(--study-blue-soft)"
        stroke={blue}
        strokeWidth="2"
      />
      <rect
        x="70"
        y="69"
        width="61"
        height="126"
        fill="var(--study-cyan)"
        fillOpacity={0.16}
        stroke={teal}
        strokeWidth="2"
        strokeDasharray="6 3"
      />
      {line([153, 31], [153, 136], ink, true)}
      {line([27, 136], [153, 136], ink, true)}
      {label(153, 23, "60")}
      {label(51, 127, "50")}
      {dot([153, 136], warm)}
      {label(153, 189, "중심", warm)}
      {line([111, 230], [195, 230], blue, false, 2)}
      {label(153, 251, "40 px", blue)}
      {line([207, 52], [207, 220], blue, false, 2)}
      {label(244, 144, "80 px", blue)}
    </>
  )
}

function RotationField() {
  const samples = [-1, 0, 1]
  return panel(
    "네 방향에서 읽는 시계 방향 회전",
    "오른쪽에서는 아래로, 위에서는 오른쪽으로 향합니다. 원점의 속도는 0이지만 이웃한 화살표의 차이로 계산한 회전은 0이 아닙니다.",
    "영문 위키백과, Curl 예제 2",
    "https://en.wikipedia.org/w/index.php?title=Curl_(mathematics)&oldid=1377736611#Example_2",
    "성분 (y, −x)를 아홉 점에서 계산했습니다. 원점에서 네 모서리까지의 거리는 네 변의 가운데까지 거리의 √2배입니다. 속력도 그만큼 큽니다.",
    249,
    <>
      <circle
        cx={147}
        cy={126}
        r={71}
        fill="none"
        stroke={guide}
        strokeDasharray="3 3"
      />
      {samples.map((x) => (
        <g key={x}>
          {samples.map((y) => {
            const a: Point = [147 + 71 * x, 126 - 71 * y]
            const b: Point = [a[0] + 30 * y, a[1] + 30 * x]
            return (
              <g key={y}>
                {vector(a, b)}
                {dot(a, ink)}
              </g>
            )
          })}
        </g>
      ))}
      {label(147, 34, "(0, 1)")}
      {label(255, 120, "(1, 0)")}
      {label(147, 230, "(0, −1)")}
      {label(39, 145, "(−1, 0)")}
      {label(146, 154, "원점")}
    </>
  )
}

export const sectionDrawings = {
  "tree-height": Tree,
  "inverse-ranges": AngleRanges,
  "inverse-mirror": InverseGraphs,
  "direction-cosines": Cosines,
  "cylinder-angles": CylinderAngles,
  "sphere-heights": Heights,
  "chassis-frame": Chassis,
  "subspace-origin": Subspaces,
  "orthogonal-residual": Orthogonal,
  "joint-path": JointPath,
  "torus-edges": Torus,
  "joint-sweep": Sweep,
  "shoulder-load": Shoulder,
  "periodic-map": Periodic,
  "mixed-difference": Mixed,
  "tracking-box": TrackingBox,
  "rotation-field": RotationField,
}
