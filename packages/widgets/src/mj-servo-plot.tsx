"use client"

import { useMemo } from "react"
import type { ServoRow } from "./servo-data"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const orange = "var(--study-orange)"

function point(time: number, angle: number) {
  return [34 + 134 * time, 186 - 36 * angle] as const
}

// The Riccati and OSQP experiments use the same two seconds and 4° initial error.
export function ServoPlot({ rows, step }: { rows: ServoRow[]; step: number }) {
  const plot = useMemo(
    () => ({
      actual: svgPoints(rows.map((f) => point(f.time, f.angle))),
      ideal: svgPoints(rows.map((f) => point(f.time, f.ideal))),
    }),
    [rows]
  )
  const { time, angle, ideal } = rows[step]!
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 320 216"
      role="img"
      aria-label="2초 동안의 joint 오차입니다. 파란 실선은 MuJoCo, 주황색 점선은 이상적인 속도 제어입니다."
    >
      <g fill="var(--study-muted)" fontSize="14">
        <text x="10" y="22">
          오차 (°)
        </text>
        <path d="M83 17H107" stroke={blue} strokeWidth="3" />
        <text x="112" y="22">
          MuJoCo
        </text>
        <path
          d="M184 17H210"
          stroke={orange}
          strokeWidth="3"
          strokeDasharray="5 4"
        />
        <text x="215" y="22">
          이상적 모델
        </text>
        {[0, 1, 2, 3, 4].map((n) => (
          <g key={n}>
            <text x="12" y={191 - 36 * n}>
              {n}
            </text>
            <line
              {...svgLine(point(0, n), point(2, n))}
              stroke="var(--study-grid)"
            />
            <text x={34 + 67 * n} y="206" textAnchor="middle">
              {n / 2}초
            </text>
          </g>
        ))}
      </g>
      <line
        {...svgLine(point(time, 0), point(time, 4))}
        stroke="var(--study-muted)"
      />
      <polyline
        points={plot.ideal}
        stroke={orange}
        strokeWidth="2.5"
        strokeDasharray="5 4"
        fill="none"
      />
      <polyline
        points={plot.actual}
        stroke={blue}
        strokeWidth="2.5"
        fill="none"
      />
      <circle
        {...svgCircle(point(time, ideal), 6)}
        stroke={orange}
        fill="var(--study-bg)"
        strokeWidth="2"
      />
      <circle {...svgCircle(point(time, angle), 4)} fill={blue} />
    </svg>
  )
}
