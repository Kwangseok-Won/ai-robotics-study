"use client"

import { useId, useState } from "react"
import { springField, springState } from "@workspace/kinematics/ode-systems"
import {
  arrow,
  Choices,
  fmt,
  Playback,
  RangeField,
  Values,
} from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const paper = {
  width: "100%",
  maxWidth: 420,
  display: "block",
  margin: "0.6rem auto",
  background: "var(--study-panel)",
  borderRadius: 10,
}
const ink = "var(--study-ink)"
const blue = "var(--study-blue)"
const rust = "var(--study-orange)"
const green = "var(--study-cyan)"
const wiki =
  "https://en.wikibooks.org/w/index.php?title=Ordinary_Differential_Equations/Linear_Systems&oldid=4669133#Complex_Eigenvalues"
type Spring = ReturnType<typeof springState>
type Model = { state: Spring; at: (time: number) => Spring }

function TimePlot({ state, at, time }: Model & { time: number }) {
  const point = (t: number, x: number) => [32 + 26 * t, 159 - 63 * x] as const
  const path = Array.from({ length: 401 }, (_, i) =>
    point(i / 40, at(i / 40).x)
  )
  const rail = (x: number) => 157 + 100 * x
  const springEnd = rail(state.x) - 17
  const coil = Array.from(
    { length: 19 },
    (_, i) =>
      [
        24 + ((springEnd - 24) * i) / 18,
        i === 0 || i === 18 ? 26 : i % 2 ? 18 : 34,
      ] as const
  )
  return (
    <svg
      style={paper}
      viewBox="0 0 320 260"
      role="img"
      aria-label={`스프링 끝 질량의 현재 위치는 ${fmt(state.x, 4)} m입니다. 파란 선은 10초 동안의 위치입니다.`}
    >
      <g fontSize="14" fill={ink} textAnchor="middle">
        <path d="M24 9V48H298" fill="none" stroke={ink} strokeWidth="3" />
        <polyline
          points={svgPoints(coil)}
          fill="none"
          stroke={ink}
          strokeWidth="2"
        />
        <rect
          x={svgNum(springEnd)}
          y="10"
          width="34"
          height="34"
          rx="5"
          fill={blue}
        />
        <text
          x={svgNum(rail(state.x))}
          y="31"
          fill="var(--study-bg)"
          fontSize="12"
        >
          2 kg
        </text>
        <line
          {...svgLine([rail(state.center), 6], [rail(state.center), 54])}
          stroke={green}
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        {[-1, 0, 1].map((x) => (
          <text x={rail(x)} y="67" key={x}>
            {x}
          </text>
        ))}
        <text x="292" y="67">
          x (m)
        </text>
        <text x="32" y="87">
          x (m)
        </text>
        {[-1, 0, 1].map((x) => (
          <g key={x}>
            <line
              {...svgLine(point(0, x), point(10, x))}
              stroke="var(--study-border)"
            />
            <text x="15" y={point(0, x)[1] + 5}>
              {x}
            </text>
          </g>
        ))}
        {[0, 2.5, 5, 7.5, 10].map((t) => (
          <g key={t}>
            <line
              {...svgLine(point(t, -1), point(t, 1))}
              stroke="var(--study-grid)"
            />
            <text x={point(t, 0)[0]} y="243">
              {t}
            </text>
          </g>
        ))}
        <text x="312" y="243" textAnchor="end">
          s
        </text>
        <line
          {...svgLine(point(0, state.center), point(10, state.center))}
          stroke={green}
          strokeDasharray="5 3"
          strokeWidth="2"
        />
        <polyline
          points={svgPoints(path)}
          fill="none"
          stroke={blue}
          strokeWidth="2.5"
        />
        <line
          {...svgLine(point(time, -1), point(time, 1))}
          stroke={rust}
          strokeDasharray="3 3"
        />
        <circle
          {...svgCircle(point(time, state.x), 5)}
          fill={rust}
          stroke="var(--study-bg)"
        />
      </g>
    </svg>
  )
}

// Unit-length arrows communicate direction only. Reverse the vertical
// component for the downward SVG axis, in both coordinate conventions.
function Direction({
  x,
  y,
  dx,
  dy,
  length = 16,
}: {
  x: number
  y: number
  dx: number
  dy: number
  length?: number
}) {
  const norm = Math.hypot(dx, dy)
  if (norm < 1e-9) return null
  const shape = arrow(
    [x, y],
    [x + (length * dx) / norm, y - (length * dy) / norm],
    length / 3
  )
  return (
    shape && (
      <>
        <line
          {...shape.line}
          stroke="currentColor"
          strokeWidth={length > 20 ? 2.8 : 1.4}
        />
        <polygon points={shape.head} fill="currentColor" />
      </>
    )
  )
}

function PhasePlot({
  state,
  at,
  force,
  normalized,
}: Model & { force: number; normalized: boolean }) {
  const coords = ({ x, v, center }: Spring) =>
    normalized ? ([x - center, -v / 2] as const) : ([x, v] as const)
  const point = (x: number, y: number) => [160 + 77 * x, 142 - 77 * y] as const
  const path = Array.from({ length: 121 }, (_, i) =>
    point(...coords(at((Math.PI * i) / 120)))
  )
  const [px, py] = point(...coords(state))
  const [dx, dy] = springField(...coords(state), force, normalized)
  const ticks = [-1, -0.5, 0, 0.5, 1]
  return (
    <svg
      style={paper}
      viewBox="0 0 320 286"
      role="img"
      aria-label={
        normalized
          ? "가로축 X, 세로축 Y인 위상 평면입니다. 원점의 오른쪽에서 화살표는 위를 향합니다."
          : "가로축 위치, 세로축 속도인 위상 평면입니다. 평형점 오른쪽에서 속도가 0이면 화살표는 아래를 향합니다."
      }
    >
      <g fontSize="14" fill={ink} textAnchor="middle">
        <path
          d="M160 18V266 M42 142H278"
          stroke="var(--study-border)"
          fill="none"
        />
        <text x="160" y="15">
          {normalized ? "Y" : "v (m/s)"}
        </text>
        <text x="297" y="147">
          {normalized ? "X" : "x (m)"}
        </text>
        {[-1, 0, 1].map((x) => (
          <g key={x}>
            <text x={point(x, 0)[0]} y="278">
              {x}
            </text>
            <text x="25" y={point(0, x)[1] + 5}>
              {x}
            </text>
            <line
              {...svgLine(point(x, -1.5), point(x, 1.5))}
              stroke="var(--study-border)"
              strokeDasharray="2 4"
            />
            <line
              {...svgLine(point(-1.5, x), point(1.5, x))}
              stroke="var(--study-border)"
              strokeDasharray="2 4"
            />
          </g>
        ))}
        <g color="var(--study-line)">
          {ticks.map((x) => (
            <g key={x}>
              {ticks.map((y) => {
                const [dx, dy] = springField(x, y, force, normalized)
                const [sx, sy] = point(x, y)
                return <Direction key={y} x={sx} y={sy} dx={dx} dy={dy} />
              })}
            </g>
          ))}
        </g>
        <polyline
          points={svgPoints(path)}
          stroke={blue}
          strokeWidth="2.5"
          fill="none"
        />
        <circle
          {...svgCircle(point(normalized ? 0 : state.center, 0), 6)}
          stroke={green}
          strokeWidth="2.5"
          fill="none"
        />
        <g color={rust}>
          <Direction x={px} y={py} dx={dx} dy={dy} length={26} />
        </g>
        <circle
          {...svgCircle([px, py], 4.5)}
          fill={rust}
          stroke="var(--study-bg)"
        />
      </g>
    </svg>
  )
}

export function OdeSystemsLab() {
  const id = useId()
  const [v0, setV0] = useState("1")
  const [force, setForce] = useState("0")
  const [time, setTime] = useState(0.5)
  const [plane, setPlane] = useState("physical")
  const normalized = plane === "wiki"
  const at = (t: number) => springState(t, Number(v0), Number(force))
  const state = at(time)
  const { x, v, a, center } = state
  return (
    <RebuiltFigure
      label="스프링 운동의 시간 그래프와 위상 평면"
      title="같은 위치에서 출발하는 물체를 비교하세요"
      source={{
        name: "Rutgers 예제 2.4.1, 그림 2.4",
        href: "https://sites.math.rutgers.edu/~mpc163/Files/EngODE_Book_current.pdf#page=142",
      }}
      note={
        <>
          원문의 위치 그래프에 시간 눈금과 움직이는 질량을 연결했습니다. 출발
          속도를 바꾸고 모터를 켜는 실험은 수업에서 추가했습니다. 두 번째 좌표는{" "}
          <a href={wiki}>Wikibooks의 회전 방정식</a>으로 방향을 확인합니다.
        </>
      }
    >
      <Choices
        label="출발 속도"
        options={[
          { value: "-1", label: "−1 m/s" },
          { value: "0", label: "0 m/s" },
          { value: "1", label: "1 m/s" },
        ]}
        value={v0}
        onChange={setV0}
      />
      <Choices
        label="모터"
        options={[
          { value: "0", label: "0 N" },
          { value: "4", label: "4 N" },
        ]}
        value={force}
        onChange={setForce}
      />
      <TimePlot state={state} at={at} time={time} />
      <RangeField
        id={id}
        label="시각"
        min={0}
        max={10}
        step={0.01}
        value={time}
        onChange={setTime}
        display={fmt(time) + " s"}
      />
      <Playback>
        {[0, 0.5, 1, 2].map((t) => (
          <button key={t} type="button" onClick={() => setTime(t)}>
            {t}초
          </button>
        ))}
      </Playback>
      <Values
        items={[
          ["위치 x", fmt(x, 4) + " m"],
          ["속도 v", fmt(v, 4) + " m/s"],
          ["가속도", fmt(a, 4) + " m/s²"],
        ]}
      />
      <Choices
        label="위상 평면"
        value={plane}
        onChange={setPlane}
        options={[
          { value: "physical", label: "위치와 속도" },
          { value: "wiki", label: "Wikibooks" },
        ]}
      />
      <PhasePlot
        state={state}
        at={at}
        force={Number(force)}
        normalized={normalized}
      />
      {normalized && (
        <Values
          items={[
            ["X", fmt(x - center, 4)],
            ["Y", fmt(-v / 2, 4)],
          ]}
        />
      )}
      <p>
        {v0 === "0" && force === "4"
          ? "처음부터 힘이 균형을 이루고 속도가 0이므로 주황 점이 초록 원 안에 머뭅니다."
          : normalized
            ? "세로축을 뒤집고 크기를 바꾸었습니다. 주황 점이 반시계 방향으로 돕니다."
            : "주황 점이 초록색 평형점 둘레를 시계 방향으로 돕니다. 화살표는 움직이는 방향만 표시합니다."}
      </p>
      <Playback>
        <button
          type="button"
          onClick={() => {
            setTime(0.5)
            setV0("1")
            setForce("0")
            setPlane("physical")
          }}
        >
          처음 설정으로
        </button>
      </Playback>
    </RebuiltFigure>
  )
}
