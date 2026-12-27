"use client"

import { useId, useState } from "react"
import { trigCircle } from "@workspace/kinematics/trig-circle"
import { Choices, DEG, fmt, RangeField, Values } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

type Point = [number, number]
const chartStyle = {
  width: "100%",
  maxWidth: 420,
  display: "block",
  margin: "auto",
}
const blue = "var(--fr-accent)"
const red = "var(--fr-force)"
const green = "var(--fr-stick)"
const grid = "var(--fr-faint)"
const calculusSource =
  "https://en.wikipedia.org/w/index.php?title=Differentiation_of_trigonometric_functions&oldid=1391592887"

function sample(start: number, end: number, at: (t: number) => Point) {
  return Array.from({ length: 91 }, (_, i) =>
    at(start + (end - start) * (i / 90))
  )
}

// Heights and velocities are in SI units for a 2 m arm turning at 1 rad/s.
export function verticalMotion(degrees: number) {
  const { angle, cos, sin, y } = trigCircle(degrees, 2)
  const ascent = degrees < 90 ? y : 2
  return {
    time: angle,
    cos,
    sin,
    height: y,
    velocity: 2 * cos,
    ascent,
    descent: y - ascent,
  }
}

const end = Math.PI
const top = end / 2
const timeX = (t: number) => 38 + (258 * t) / end
const heightPoint = (t: number): Point => [timeX(t), 188 - 68 * Math.sin(t)]
const speedPoint = (t: number): Point => [timeX(t), 285 - 54 * Math.cos(t)]
const heightPath = svgPoints(sample(0, end, heightPoint))
const speedPath = svgPoints(sample(0, end, speedPoint))
const presets = [0, 30, 90, 150, 180].map((deg) => ({
  value: String(deg),
  label: deg + "°",
}))

function Motion() {
  const id = useId()
  const [degrees, setDegrees] = useState(30)
  const { time, cos, sin, height, velocity, ascent, descent } =
    verticalMotion(degrees)
  const tip: Point = [64 + 46 * cos, 66 - 46 * sin]
  const cursor = timeX(time)
  const tangent = (t: number): Point => [
    timeX(t),
    188 - 34 * (height + (t - time) * velocity),
  ]
  const patch = (a: number, b: number) =>
    svgPoints([[timeX(a), 285], ...sample(a, b, speedPoint), [timeX(b), 285]])
  const yText = fmt(height, 3) + " m"
  const vText = fmt(velocity, 3) + " m/s"
  return (
    <RebuiltFigure
      label="회전하는 팔의 높이와 세로 속도"
      title="높이는 같아도 어느 쪽으로 움직일까요?"
      source={{
        name: "영문 위키백과, 사인 함수의 미분",
        href: calculusSource + "#Derivative_of_the_sine_function",
      }}
      note="팔 길이 2 m와 각속도 1 rad/s는 이 수업에서 정했습니다. 위 그래프의 접선 기울기를 아래 그래프의 같은 시각에 점으로 표시했습니다."
    >
      <Choices
        label="각도"
        options={presets}
        value={String(degrees)}
        onChange={(value) => setDegrees(Number(value))}
      />
      <svg
        role="img"
        aria-label={
          degrees +
          "°에서 높이 " +
          yText +
          ", 높이 그래프의 기울기와 세로 속도는 " +
          vText
        }
        viewBox="0 0 328 372"
        fontSize="14"
        fill="currentColor"
        style={chartStyle}
      >
        <path
          d="M18 66A46 46 0 0 1 110 66H18"
          stroke={grid}
          strokeDasharray="4 3"
          fill="none"
        />
        <line {...svgLine([tip[0], 66], tip)} stroke={blue} strokeWidth="2.5" />
        <line
          {...svgLine([64, 66], tip)}
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="64" cy="66" r="4" />
        <circle {...svgCircle(tip, 5)} fill={blue} />
        <text x="141" y="28">
          시각 {fmt(time, 3)} s
        </text>
        <text x="141" y="50" fill={blue}>
          높이 {yText}
        </text>
        <text x="141" y="72" fill={red}>
          세로 속도 {vText}
        </text>
        <text x="37" y="99" fill={blue}>
          높이 (m)
        </text>
        <text x="294" y="99" textAnchor="end" fill={red}>
          짧은 선은 접선
        </text>
        <path
          d="M38 112V188H296 M38 120H296 M38 228V339 M38 231H296 M38 285H296 M38 339H296"
          stroke={grid}
          fill="none"
        />
        <g textAnchor="end">
          <text x="29" y="125">
            2
          </text>
          <text x="29" y="193">
            0
          </text>
          <text x="29" y="236">
            2
          </text>
          <text x="29" y="290">
            0
          </text>
          <text x="29" y="344">
            −2
          </text>
        </g>
        <polyline
          points={heightPath}
          stroke={blue}
          strokeWidth="2.5"
          fill="none"
        />
        <line
          {...svgLine(
            tangent(Math.max(0, time - 0.45)),
            tangent(Math.min(end, time + 0.45))
          )}
          stroke={red}
          strokeWidth="3"
        />
        <text x="37" y="215">
          세로 속도 (m/s)
        </text>
        {time > 0 && (
          <polygon
            points={patch(0, Math.min(time, top))}
            fill={green}
            fillOpacity=".24"
          />
        )}
        {time > top && (
          <polygon points={patch(top, time)} fill={red} fillOpacity=".24" />
        )}
        <polyline
          points={speedPath}
          stroke={red}
          strokeWidth="2.5"
          fill="none"
        />
        <path
          d="M167 111V188 M167 225V339"
          stroke={grid}
          strokeDasharray="3 4"
        />
        <line
          {...svgLine([cursor, 111], [cursor, 188])}
          stroke="currentColor"
          strokeDasharray="5 4"
        />
        <line
          {...svgLine([cursor, 225], [cursor, 339])}
          stroke="currentColor"
          strokeDasharray="5 4"
        />
        <circle {...svgCircle(heightPoint(time), 5)} fill={blue} />
        <circle {...svgCircle(speedPoint(time), 5)} fill={red} />
        <g textAnchor="middle">
          <text x="38" y="362">
            0 s
          </text>
          <text x="167" y="362">
            π/2 s
          </text>
          <text x="296" y="362">
            π s
          </text>
        </g>
      </svg>
      <RangeField
        id={id}
        label="회전각 θ"
        min={0}
        max={180}
        step={1}
        value={degrees}
        display={degrees + "°"}
        onChange={setDegrees}
      />
      <div aria-live="polite">
        <Values
          items={[
            ["세로 속도", vText],
            ["초록 · 올라간 양", fmt(ascent, 3) + " m"],
            ["빨강 · 하강분", fmt(descent, 3) + " m"],
            ["부호를 넣은 합", yText],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}

// Limit diagram: top-left wedge shows the fixed example h = π/4.
// The quotient curve is open at the origin, where only the limit exists.
function LimitProof() {
  const point = (h: number, y: number): Point => [238 + 44 * h, 145 - 102 * y]
  const h = Math.PI / 4
  const tip: Point = [23 + 112 * Math.cos(h), 146 - 112 * Math.sin(h)]
  return (
    <RebuiltFigure
      label="두 삼각형과 부채꼴의 넓이 비교"
      title="사인 값을 작은 각으로 나누면 왜 1에 가까워질까요?"
      source={{
        name: "영문 위키백과, 삼각함수 미분의 두 극한 그림",
        href:
          calculusSource + "#Proofs_of_derivatives_of_trigonometric_functions",
      }}
      note="원문의 θ를 h로 바꿨습니다. 왼쪽은 h가 45°인 경우입니다. 오른쪽 가운데 빈 원은 극한값을 표시합니다."
    >
      <svg
        role="img"
        aria-label="삼각형 OAB가 부채꼴 OAB에 들어가고 부채꼴은 삼각형 OAC에 들어갑니다. 오른쪽에서 사인을 각으로 나눈 값은 코사인과 1 사이에 있습니다."
        viewBox="0 0 328 218"
        fontSize="14"
        fill="currentColor"
        style={chartStyle}
      >
        <path
          d="M23 146H135V34Z"
          fill={red}
          fillOpacity=".14"
          stroke={red}
          strokeWidth="1.8"
        />
        <path
          d="M23 146H135A112 112 0 0 0 23 34Z"
          fill="none"
          stroke={grid}
          strokeDasharray="3 3"
        />
        <polygon
          points={svgPoints([
            [23, 146],
            ...sample(0, h, (a) => [
              23 + 112 * Math.cos(a),
              146 - 112 * Math.sin(a),
            ]),
          ])}
          fill={green}
          fillOpacity=".35"
          stroke={green}
          strokeWidth="2"
        />
        <polygon
          points={svgPoints([[23, 146], [135, 146], tip])}
          fill={blue}
          fillOpacity=".42"
          stroke={blue}
          strokeWidth="2"
        />
        <text x="9" y="162">
          O
        </text>
        <text x="133" y="162">
          A
        </text>
        <text x="87" y="61">
          B
        </text>
        <text x="132" y="25">
          C
        </text>
        <text x="56" y="135">
          h
        </text>
        <text x="80" y="162">
          1
        </text>
        <text x="80" y="192" textAnchor="middle">
          h = π/4
        </text>
        <path d="M166 145H310 M238 27V145" fill="none" stroke={grid} />
        <line
          {...svgLine(point(-top, 1), point(top, 1))}
          stroke={red}
          strokeWidth="2"
        />
        <polyline
          points={svgPoints(sample(-top, top, (a) => point(a, Math.cos(a))))}
          stroke={green}
          strokeWidth="2.5"
          fill="none"
        />
        <polyline
          points={svgPoints(
            sample(-top, top, (a) => point(a, a === 0 ? 1 : Math.sin(a) / a))
          )}
          stroke={blue}
          strokeWidth="2.5"
          fill="none"
        />
        <circle
          {...svgCircle(point(0, 1), 4)}
          stroke={blue}
          fill="var(--fr-gap)"
          strokeWidth="2"
        />
        <text fill={red} x="169" y="32">
          1
        </text>
        <text x="216" y="136" fill={green} textAnchor="end">
          cos h
        </text>
        <text x="238" y="25" textAnchor="middle" fill={blue}>
          sin h / h
        </text>
        <text x="238" y="162" textAnchor="middle">
          0
        </text>
        <text x="169" y="162" textAnchor="middle">
          −π/2
        </text>
        <text x="307" y="162" textAnchor="middle">
          π/2
        </text>
        <text x="238" y="192" textAnchor="middle">
          h (rad)
        </text>
      </svg>
    </RebuiltFigure>
  )
}

function PowerProof() {
  const theta = 30 * DEG
  const a: Point = [30, 143]
  const b: Point = [156, 143]
  const d: Point = [
    b[0] + 126 * Math.cos(2 * theta),
    b[1] - 126 * Math.sin(2 * theta),
  ]
  const e: Point = [d[0], 143]
  const middle: Point = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2]
  return (
    <RebuiltFigure
      label="두 단위 선분의 가로 길이와 코사인 제곱"
      title="같은 밑변 AE를 두 방법으로 읽어 보세요"
      source={{
        name: "영문 위키백과, 코사인 제곱의 차수를 낮추는 공식",
        href: "https://en.wikipedia.org/w/index.php?title=List_of_trigonometric_identities&oldid=1390079999#Power-reduction_formula",
      }}
      note="원문의 보조선을 줄이고 꼭짓점의 이름을 다시 붙였습니다. 그림은 θ가 30°일 때입니다. AB와 BD는 각각 길이가 1입니다."
    >
      <svg
        role="img"
        aria-label="A에서 가로로 1만큼 가면 B입니다. B에서 60도 방향으로 1만큼 뻗어 D에 닿습니다. D에서 내린 수선의 발 E까지의 가로 길이 AE는 1.5입니다."
        viewBox="0 0 328 218"
        fontSize="15"
        fill="currentColor"
        style={chartStyle}
      >
        <polygon points={svgPoints([a, b, d])} fill={blue} fillOpacity=".09" />
        <polygon points={svgPoints([b, e, d])} fill={green} fillOpacity=".12" />
        <polyline
          points={svgPoints([a, b, d])}
          stroke={red}
          strokeWidth="3"
          fill="none"
        />
        <line {...svgLine(a, d)} stroke={blue} strokeWidth="3" />
        <line
          {...svgLine(b, middle)}
          stroke="currentColor"
          strokeDasharray="3 3"
        />
        <path
          d="M133.1603 83.4404l5 8.6603-8.6603 5"
          stroke="currentColor"
          fill="none"
        />
        <line {...svgLine(b, e)} stroke={green} strokeWidth="3" />
        <line
          {...svgLine(d, e)}
          stroke={grid}
          strokeWidth="2"
          strokeDasharray="5 3"
        />
        <path
          d="M207 143V131H219 M73 143A43 43 0 0 0 67.2391 121.5 M181 143A25 25 0 0 0 168.5 121.3494"
          stroke="currentColor"
          fill="none"
        />
        <text x="12" y="149">
          A
        </text>
        <text x="150" y="162">
          B
        </text>
        <text x="218" y="24">
          D
        </text>
        <text x="226" y="149">
          E
        </text>
        <text x="88" y="133">
          θ
        </text>
        <text x="181" y="124">
          2θ
        </text>
        <text x="234" y="77" fill={red}>
          BD = 1
        </text>
        <path d="M228 74H196" stroke={red} />
        <text x="83" y="68" fill={blue}>
          2 cos θ
        </text>
        <text x="90" y="163" fill={red}>
          1
        </text>
        <text x="197" y="164" fill={green} textAnchor="middle">
          cos 2θ
        </text>
        <path d="M30 175V182H219V175" fill="none" stroke="currentColor" />
        <text x="124" y="205" textAnchor="middle">
          AE = 1.5
        </text>
      </svg>
    </RebuiltFigure>
  )
}

export function TrigMotionLab({
  mode = "motion",
}: {
  mode?: "motion" | "limit" | "power"
}) {
  if (mode === "limit") return <LimitProof />
  if (mode === "power") return <PowerProof />
  return <Motion />
}
