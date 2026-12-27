"use client"

import { useId, useState } from "react"
import { sensorPoint } from "@workspace/kinematics/math-basics"
import { arrow, RangeField, Values } from "./friction-shared"
import { formatValue as fmt } from "./sample-data"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine } from "./svg-number"

const ticks = Array.from({ length: 13 }, (_, i) => i - 6)
const at = (x: number, y: number): [number, number] => [
  128 + x * 20,
  160 - y * 20,
]
export function PointPlot({
  x,
  y,
  cornerX,
  cornerY,
}: Pick<ReturnType<typeof sensorPoint>, "x" | "y" | "cornerX" | "cornerY">) {
  const p = at(2, 1),
    a = at(cornerX, cornerY),
    b = at(x, y)
  return (
    <svg
      viewBox="0 0 336 284"
      role="img"
      aria-label={`센서 (2, 1)에서 출발한 두 성분의 합이 (${fmt(x, 2)}, ${fmt(y, 2)})에 닿습니다.`}
      style={{ width: "100%", maxWidth: 460, display: "block", margin: "auto" }}
    >
      <rect width="336" height="284" rx="10" fill="var(--study-panel)" />
      {ticks.map((i) => (
        <g key={i} stroke={i === 0 ? "var(--study-line)" : "var(--study-grid)"}>
          <line
            {...svgLine(at(i + 2, -5), at(i + 2, 7))}
            stroke={i === -2 ? "var(--study-line)" : "var(--study-grid)"}
          />
          <line
            {...svgLine(at(-4, i + 1), at(8, i + 1))}
            stroke={i === -1 ? "var(--study-line)" : "var(--study-grid)"}
          />
        </g>
      ))}
      <g fill="var(--study-ink)" fontSize="13" textAnchor="middle">
        <text x="128" y="278">
          0
        </text>
        <text x="168" y="278">
          2
        </text>
        <text x="302" y="278">
          동 (m)
        </text>
        <text x="21" y="16">
          북 (m)
        </text>
        <text x="31" y="165">
          0
        </text>
        <text x="31" y="145">
          1
        </text>
      </g>
      <line
        {...svgLine(p, b)}
        stroke="var(--study-muted)"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      {[
        [p, a],
        [a, b],
      ].map(([from, to], index) => {
        const shape = arrow(from!, to!, 11)
        return (
          shape && (
            <g
              key={index}
              color={index ? "var(--study-orange)" : "var(--study-blue)"}
            >
              <line {...shape.line} stroke="currentColor" strokeWidth="3" />
              <polygon points={shape.head} fill="currentColor" />
            </g>
          )
        )
      })}
      <circle {...svgCircle(p, 5)} fill="var(--study-ink)" />
      <circle
        {...svgCircle(b, 4)}
        stroke="var(--study-cyan)"
        strokeWidth="2.5"
        fill="var(--study-bg)"
      />
    </svg>
  )
}

export function MathBasicsLab() {
  const id = useId()
  const [degrees, turn] = useState(90)
  const [forward, setForward] = useState(3)
  const [left, setLeft] = useState(4)
  const q = sensorPoint(degrees, forward, left)
  return (
    <RebuiltFigure
      label="센서 좌표와 월드 좌표"
      title="센서가 북쪽을 보면 왼쪽은 어디일까요?"
      source={{
        name: "Modern Robotics 90쪽 식 (3.65)",
        href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=108",
      }}
      note="센서의 위치와 평면에서 잰 두 성분은 이 수업에서 정했습니다."
    >
      <PointPlot {...q} />
      <p>
        검은 점은 센서, 초록 고리는 물체입니다. 한 칸은 1 m입니다. 파란 화살표
        다음에 주황 화살표를 이으면 두 점 사이의 점선과 같은 변위를 얻습니다.
      </p>
      <RangeField
        id={id + "-angle"}
        label="동쪽부터 반시계 방향"
        min={0}
        max={360}
        step={5}
        value={degrees}
        display={degrees + "°"}
        onChange={turn}
      />
      <RangeField
        id={id + "-forward"}
        label="앞 성분 (파랑)"
        min={-4}
        max={4}
        step={1}
        value={forward}
        display={forward + " m"}
        onChange={setForward}
      />
      <RangeField
        id={id + "-left"}
        label="왼쪽 성분 (주황)"
        min={-4}
        max={4}
        step={1}
        value={left}
        display={left + " m"}
        onChange={setLeft}
      />
      <div aria-live="polite">
        <Values
          items={[
            ["변위 (동, 북)", `(${fmt(q.dx, 2)}, ${fmt(q.dy, 2)}) m`],
            ["물체의 월드 좌표", `(${fmt(q.x, 2)}, ${fmt(q.y, 2)}) m`],
            ["두 점 사이 거리", fmt(q.length, 2) + " m"],
            ["내적으로 구한 앞 성분", fmt(q.projection, 2) + " m"],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}
