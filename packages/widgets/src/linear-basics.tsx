"use client"

import { useId, useState } from "react"
import { observeAxes } from "@workspace/kinematics/linear-basics"
import { RangeField, Values, arrow } from "./friction-shared"
import { formatValue as fmt } from "./sample-data"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine } from "./svg-number"

const xy = (x: number, y: number): [number, number] => [
  62 + 50 * x,
  196 - 50 * y,
]
export function AxisPlot({ q }: { q: ReturnType<typeof observeAxes> }) {
  const origin = xy(0, 0),
    target = xy(2, 1),
    estimate = xy(q.x, q.y)
  return (
    <svg
      role="img"
      aria-label={
        `실제 (2, 1)과 추정 위치 (` + fmt(q.x, 2) + ", " + fmt(q.y, 2) + ") m"
      }
      viewBox="0 0 314 364"
      style={{ width: "100%", maxWidth: 380, display: "block", margin: "auto" }}
    >
      <rect width="314" height="364" rx="10" fill="var(--study-panel)" />
      {[-2, -1, 0, 1, 2, 3].map((i) => (
        <g key={i} stroke={i === 0 ? "var(--study-line)" : "var(--study-grid)"}>
          <line {...svgLine(xy(-0.5, i), xy(4.5, i))} />
          {i >= 0 && <line {...svgLine(xy(i, -2.6), xy(i, 3.6))} />}
        </g>
      ))}
      <g fontSize="14" fill="var(--study-muted)" textAnchor="middle">
        <text x="21" y="22">
          북
        </text>
        <text x="295" y="215">
          동
        </text>
        {[-2, -1, 0, 1, 2, 3].map((i) => (
          <text key={i} x="16" y={xy(0, i)[1] + 5}>
            {i}
          </text>
        ))}
        <text x="162" y="350">
          2 m
        </text>
      </g>
      {([1, -1] as const).map((sign) => {
        const direction = arrow(origin, xy(2.5 * q.c, sign * 2.5 * q.s), 12)!
        const reading = sign === 1 ? q.first : q.second
        const projection = xy(q.c * reading, sign * q.s * reading)
        return (
          <g
            key={sign}
            color={sign === 1 ? "var(--study-blue)" : "var(--study-orange)"}
          >
            <line {...direction.line} strokeWidth="2.5" stroke="currentColor" />
            <polygon points={direction.head} fill="currentColor" />
            <line
              {...svgLine(projection, estimate)}
              strokeDasharray="5 3"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <circle {...svgCircle(projection, 4)} fill="currentColor" />
          </g>
        )
      })}
      <circle {...svgCircle(target, 4)} fill="var(--study-ink)" />
      <circle
        {...svgCircle(estimate, 7)}
        fill="none"
        strokeWidth="2.5"
        stroke="var(--study-cyan)"
      />
    </svg>
  )
}

export function LinearBasicsLab() {
  const id = useId()
  const [angle, setAngle] = useState(30)
  const [bias, setBias] = useState(10)
  const q = observeAxes(angle, bias / 100)
  return (
    <RebuiltFigure
      label="두 센서의 축과 추정 위치"
      title="센서가 서로 다른 정보를 줄까요?"
      source={{
        name: "Modern Robotics 6.2절 229쪽",
        href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=247",
      }}
      note="교재의 최소제곱 풀이를 이 수업에서 정한 두 센서와 표지에 적용했습니다."
    >
      <AxisPlot q={q} />
      <p>
        검은 점은 실제 위치, 초록 고리는 추정 위치입니다. 두 축에 찍힌 점은
        편향이 섞인 측정값입니다. 한 칸은 1 m입니다.
      </p>
      <RangeField
        id={id + "-deg"}
        label="동쪽과 각 축 사이의 각도"
        min={0}
        max={90}
        step={5}
        value={angle}
        display={angle + "°"}
        onChange={setAngle}
      />
      <RangeField
        id={id + "-bias"}
        label="첫째 센서에 더하고 둘째에서 뺄 길이"
        min={0}
        max={20}
        step={5}
        value={bias}
        display={bias + " cm"}
        onChange={setBias}
      />
      <div aria-live="polite">
        <Values
          items={[
            [
              "파란 축과 주황 축의 측정값",
              fmt(q.first, 3) + " m, " + fmt(q.second, 3) + " m",
            ],
            [
              "추정 위치 (동, 북)",
              "(" + fmt(q.x, 3) + ", " + fmt(q.y, 3) + ") m",
            ],
            ["행렬식", fmt(q.det, 3)],
            ["동쪽과 북쪽의 가중치", fmt(q.east, 3) + ", " + fmt(q.north, 3)],
          ]}
        />
        {q.det === 0 && (
          <p>
            두 축이 나란해 {angle === 0 ? "북" : "동"}쪽 성분을 알 수 없습니다.
            의사역행렬은 그 성분을 0으로 둡니다.
          </p>
        )}
      </div>
    </RebuiltFigure>
  )
}
