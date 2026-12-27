"use client"

import { useId, useState } from "react"
import { rotateSquare } from "@workspace/kinematics/pivot-square"

import { Choices, fmt, RangeField } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgNum, svgPoints } from "./svg-number"

type Point = [number, number]
const screen = ([x, y]: Point): Point => [
  svgNum(22 + 96 * x),
  svgNum(218 - 96 * y),
]
const initial = rotateSquare(0)
const labels = ["p₁", "p₂", "p₃", "p₄"]
const pivot = "var(--fr-force)"
const fill = "var(--fr-accent)"
const trace = "var(--fr-stick)"
const radius = svgNum(96 * Math.SQRT2)

export function PivotSquare() {
  const id = useId()
  const [degrees, setDegrees] = useState(45)
  const points = rotateSquare(degrees)
  const corners = points.map(screen)
  const [cx, cy] = corners[1]!
  const [dx, dy] = corners[3]!
  const midX = (cx + dx) / 2
  const midY = (cy + dy) / 2
  return (
    <RebuiltFigure
      label="정사각형의 꼭짓점 p₂를 고정한 회전"
      title="p₂에 핀을 꽂고 정사각형을 돌려 보세요."
      source={{
        href: "https://faculty.sites.iastate.edu/jia/files/inline-files/homogeneous-transform.pdf#page=3",
        name: "아이오와주립대 Yan-Bin Jia, Homogeneous Transformations 3쪽 예제 2, 그림 1",
      }}
      note="네 꼭짓점과 45°는 원문 값입니다. 회전각 조절과 p₄의 경로를 추가했습니다."
    >
      <Choices
        label="각도"
        options={["0", "45", "90"].map((value) => ({
          value,
          label: value + "°",
        }))}
        value={String(degrees)}
        onChange={(value) => setDegrees(Number(value))}
      />
      <RangeField
        id={id}
        label="정사각형 회전각"
        min={0}
        max={90}
        step={5}
        value={degrees}
        display={degrees + "°"}
        onChange={setDegrees}
      />
      <div className="pair">
        <svg
          role="img"
          aria-label={`점 (2, 1)을 중심으로 정사각형을 반시계 방향으로 ${degrees}° 돌렸습니다.`}
          viewBox="0 0 270 242"
          textAnchor="middle"
          fill="currentColor"
          fontSize="15"
        >
          <path
            d="M70 26V218M118 26V218M166 26V218M214 26V218M22 170H238M22 122H238M22 74H238M22 26H238"
            stroke="var(--fr-border)"
          />
          <path
            d="M22 12V218H252"
            fill="none"
            stroke="var(--fr-muted)"
            strokeWidth="1.5"
          />
          <path d="M18 14L22 6L26 14ZM250 214L258 218L250 222Z" />
          <text x="258" y="238">
            x
          </text>
          <text x="8" y="14">
            y
          </text>
          <text x="15" y="236">
            0
          </text>
          {[1, 2].map((n) => (
            <g key={n}>
              <text x={22 + n * 96} y="237">
                {n}
              </text>
              <text x="9" y={223 - n * 96}>
                {n}
              </text>
            </g>
          ))}
          <polygon
            points={svgPoints(initial.map(screen))}
            stroke="var(--fr-muted)"
            strokeWidth="2"
            strokeDasharray="6 5"
            fill="none"
          />
          <polygon
            points={svgPoints(corners)}
            fill={fill}
            fillOpacity="0.12"
            stroke={fill}
            strokeLinejoin="round"
            strokeWidth="3"
          />
          {degrees > 0 && (
            <path
              d={`M${screen(initial[3]!)}A${radius} ${radius} 0 0 0 ${dx} ${dy}`}
              stroke={trace}
              fill="none"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="1 5"
            />
          )}
          {corners.map(([x, y], i) => (
            <g key={labels[i]} fill={i === 1 ? pivot : i === 3 ? trace : fill}>
              {i === 1 && (
                <circle
                  cx={cx}
                  cy={cy}
                  r="10"
                  stroke={pivot}
                  fill="var(--fr-gap)"
                  strokeWidth="2"
                />
              )}
              <circle {...svgCircle([x, y], 5)} />
              <text
                x={i === 1 ? cx + 26 : svgNum(x + (midX - x) * 0.38)}
                y={i === 1 ? cy + 5 : svgNum(y + (midY - y) * 0.38 + 5)}
                fontSize="17"
                fontWeight="600"
                stroke="var(--fr-gap)"
                strokeWidth="4"
                paintOrder="stroke"
              >
                {labels[i]}
              </text>
            </g>
          ))}
        </svg>
        <div>
          <div className="legend">
            {degrees === 0
              ? "처음 위치와 겹칩니다. 45°를 누르면 p₄가 지나온 길이 보입니다."
              : "파선은 처음 위치, 실선은 회전 후 위치입니다. 점선은 p₄가 지나온 길입니다."}
          </div>
          <div role="status" aria-atomic="true">
            {points.map(([x, y], i) => (
              <div className="vertex" key={labels[i]}>
                <b>{labels[i]}</b>
                <span>({initial[i]!.join(", ")})</span>
                <span>→</span>
                <b>
                  ({fmt(x, 4)}, {fmt(y, 4)})
                </b>
              </div>
            ))}
          </div>
        </div>
      </div>
      <style jsx>{`
        .pair {
          display: grid;
          gap: 0.8rem;
          align-items: center;
          margin-top: 0.75rem;
        }
        svg {
          display: block;
          width: 100%;
          margin: auto;
          max-width: 23rem;
        }
        .legend {
          margin-bottom: 0.5rem;
        }
        .vertex {
          display: flex;
          flex-wrap: wrap;
          gap: 0.25rem;
          align-items: baseline;
          justify-content: space-between;
          border-bottom: 1px solid var(--fr-border);
          padding: 0.4rem 0;
          font-variant-numeric: tabular-nums;
          color: var(--fr-muted);
        }
        .vertex b {
          color: var(--fr-accent);
        }
        .vertex:nth-child(2) b {
          color: var(--fr-force);
        }
        .vertex:nth-child(4) b {
          color: var(--fr-stick);
        }
        @container (min-width: 530px) {
          .pair {
            grid-template-columns: 1fr 1fr;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
