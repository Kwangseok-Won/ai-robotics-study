"use client"

import { useId, useState } from "react"
import type { Vec2 } from "@workspace/kinematics"
import { Choices, DEG, RangeField } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

type Case = "point" | "line" | "none"
type Diagram = "oblique" | "slice"

const colors = {
  x: "var(--study-green)",
  y: "var(--study-violet)",
  third: "var(--study-orange)",
  common: "var(--study-blue)",
}
const cases = [
  { value: "point", label: "한 점" },
  { value: "line", label: "한 직선" },
  { value: "none", label: "해 없음" },
] as const

// Clip the vertical planes to 0 ≤ x ≤ 4, 1 ≤ y ≤ 5.
// Each footprint is the segment we also see in any horizontal slice.
type Segment = readonly [Vec2, Vec2]
const first: Segment = [
  [2, 1],
  [2, 5],
]
const second: Segment = [
  [0, 3],
  [4, 3],
]
const box: Vec2[] = [
  [0, 1],
  [4, 1],
  [4, 5],
  [0, 5],
]
const common: Vec2 = [2, 3]

export function checkPlane(kind: Case, z: number) {
  const horizontal = kind === "point"
  const rhs = horizontal ? 1 : kind === "line" ? 5 : 6
  const lhs = horizontal ? z : common[0] + common[1]
  const label = horizontal ? "z" : "x + y"
  const trace: Segment | null = horizontal
    ? null
    : [
        [rhs - 5, 5],
        [4, rhs - 4],
      ]
  return {
    trace,
    equation: label + " = " + rhs,
    check:
      (horizontal ? String(z) : "2 + 3") + (lhs === rhs ? " = " : " ≠ ") + rhs,
    match: lhs === rhs,
  }
}

// Orthographic view about the robot's reference point (2, 3, 1).
const yaw = 32 * DEG
const tilt = 26 * DEG
const project = ([x, y]: Vec2, z: number): Vec2 => {
  const across = (x - 2) * Math.cos(yaw) - (y - 3) * Math.sin(yaw)
  const away = (x - 2) * Math.sin(yaw) + (y - 3) * Math.cos(yaw)
  return [
    160 + 38 * across,
    155 - 38 * (away * Math.sin(tilt) + (z - 1) * Math.cos(tilt)),
  ]
}
function wall([a, b]: Segment) {
  return svgPoints([
    project(a, -1),
    project(b, -1),
    project(b, 3),
    project(a, 3),
  ])
}

function Oblique({ trace }: { trace: Segment | null }) {
  return (
    <>
      <g strokeWidth="2" fillOpacity=".13" strokeLinejoin="round">
        <polygon points={wall(first)} stroke={colors.x} fill={colors.x} />
        <polygon points={wall(second)} stroke={colors.y} fill={colors.y} />
        <polygon
          points={
            trace ? wall(trace) : svgPoints(box.map((p) => project(p, 1)))
          }
          stroke={colors.third}
          fill={colors.third}
          strokeDasharray="6 3"
        />
      </g>
      <line
        {...svgLine(project(common, -1), project(common, 3))}
        stroke="var(--study-bg)"
        strokeWidth="7"
      />
      <line
        {...svgLine(project(common, -1), project(common, 3))}
        stroke={colors.common}
        strokeWidth="4"
      />
      <text x="160" y="280" fill={colors.common}>
        파란 선 위에서 z만 바뀝니다
      </text>
    </>
  )
}

const top = ([x, y]: Vec2): Vec2 => [160 + (x - 2) * 45, 145 - (y - 3) * 45]

function Slice({ trace, match }: { trace: Segment | null; match: boolean }) {
  return (
    <>
      <polygon
        points={svgPoints(box.map(top))}
        stroke="var(--study-border)"
        fill={!trace && match ? colors.third : "var(--study-bg)"}
        fillOpacity=".15"
      />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <path
            d={
              "M" +
              svgPoints([top([i, 1]), top([i, 5])]) +
              "M" +
              svgPoints([top([0, i + 1]), top([4, i + 1])])
            }
            fill="none"
            stroke="var(--study-border)"
            strokeDasharray="3 3"
          />
          <text x={svgNum(top([i, 1])[0])} y="254">
            {i}
          </text>
          <text x="55" y={svgNum(top([0, i + 1])[1] + 5)}>
            {i + 1}
          </text>
        </g>
      ))}
      <text x="270" y="254">
        x
      </text>
      <text x="55" y="42">
        y
      </text>
      <line
        {...svgLine(top(first[0]), top(first[1]))}
        stroke={colors.x}
        strokeWidth="3"
      />
      <line
        {...svgLine(top(second[0]), top(second[1]))}
        stroke={colors.y}
        strokeWidth="3"
      />
      {trace && (
        <line
          {...svgLine(top(trace[0]), top(trace[1]))}
          stroke={colors.third}
          strokeWidth="3"
          strokeDasharray="6 3"
        />
      )}
      <text x="160" y="280" fill={colors.third}>
        {trace
          ? "주황 점선이 셋째 평면의 단면입니다"
          : match
            ? "단면 전체가 셋째 평면입니다"
            : "이 높이에서는 셋째 평면이 없습니다"}
      </text>
    </>
  )
}

export function PlaneIntersectionLab() {
  const [kind, select] = useState<Case>("point")
  const [diagram, show] = useState<Diagram>("oblique")
  const [z, setZ] = useState(1)
  const { trace, equation, check, match } = checkPlane(kind, z)
  const point = diagram === "slice" ? top(common) : project(common, z)
  const result =
    "후보 (2, 3, " +
    z +
    ") · " +
    (match ? "세 식 모두 만족" : "셋째 식과 불일치")
  return (
    <RebuiltFigure
      label="세 평면에 함께 놓이는 점 찾기"
      title="파란 직선에서 셋째 식도 만족하는 점을 찾아보세요"
      source={{
        name: "영문 위키백과 Linear algebra 첫 그림",
        href: "https://en.wikipedia.org/w/index.php?title=Linear_algebra&oldid=1392074793",
      }}
      note="첫 그림처럼 두 평면이 만나는 직선을 파란색으로 그렸습니다. 수업의 첫 이동 명령에 맞춰 세 식을 정했습니다. 평면과 직선은 화면 밖으로도 이어집니다."
    >
      <Choices
        label="공통 부분"
        options={cases}
        value={kind}
        onChange={select}
      />
      <Choices
        label="그림"
        options={[
          { value: "oblique", label: "입체도" },
          { value: "slice", label: "높이별 단면" },
        ]}
        value={diagram}
        onChange={show}
      />
      <svg
        viewBox="0 0 320 295"
        style={{
          display: "block",
          width: "100%",
          maxWidth: 435,
          margin: "0.7rem auto",
          background: "var(--study-panel)",
          borderRadius: 10,
        }}
        role="img"
        aria-label={
          (diagram === "slice" ? "높이 " + z + "의 단면. " : "입체도. ") +
          "x = 2, y = 3, " +
          equation +
          ". " +
          result
        }
        textAnchor="middle"
        fontSize={15}
        fill="var(--study-ink)"
      >
        <g fontWeight="600" fontSize="17">
          <text x="50" y="24" fill={colors.x}>
            x = 2
          </text>
          <text x="140" y="24" fill={colors.y}>
            y = 3
          </text>
          <text x="252" y="24" fill={colors.third}>
            {equation}
          </text>
        </g>
        {diagram === "slice" ? (
          <Slice trace={trace} match={match} />
        ) : (
          <Oblique trace={trace} />
        )}
        <circle
          {...svgCircle(point, 8)}
          stroke="var(--study-bg)"
          strokeWidth="2"
          fill={match ? "var(--study-ink)" : "var(--study-red)"}
        />
        {!match && (
          <path
            d={
              "M" +
              svgPoints([
                [point[0] - 3, point[1] - 3],
                [point[0] + 3, point[1] + 3],
              ]) +
              "M" +
              svgPoints([
                [point[0] - 3, point[1] + 3],
                [point[0] + 3, point[1] - 3],
              ])
            }
            stroke="var(--study-bg)"
            strokeWidth="2"
          />
        )}
      </svg>
      <RangeField
        id={useId()}
        label="후보 높이 z"
        min={-1}
        max={3}
        step={0.5}
        value={z}
        display={z + " cm"}
        onChange={setZ}
      />
      <div aria-live="polite">
        <strong>{check}</strong> · {result}
      </div>
    </RebuiltFigure>
  )
}
