"use client"

import { useState } from "react"

import { px100Pose } from "@workspace/kinematics/px100"

import { arrow, fmt, Legend } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const presets = [
  ["영 자세", [0, 0, 0, 0]],
  ["Lab 9", [0, 0, -90, 90]],
  ["Lab 9 + 90°", [90, 0, -90, 90]],
  ["영 자세 + 30°", [30, 0, 0, 0]],
] as const

// This subset keeps the arm in front of the waist and above the table.
const joints = [
  ["허리", 0, 90],
  ["어깨", 0, 20],
  ["팔꿈치", -90, 0],
  ["손목", 0, 90],
] as const
const home = px100Pose(presets[0][1])
// At 30 degrees 248.575/2 = 124.2875. Preserve the fourth decimal when present.
const reading = (value: number) => fmt(value, 4).replace(/0$/, "")
const vector = (values: readonly number[]) =>
  "(" + values.map(reading).join(", ") + ")"

function ArmView({ pose, top }: { pose: typeof home; top: boolean }) {
  // Both views have the same scale. The side camera follows the waist.
  const project = ([x, y, z]: readonly [number, number, number]): [
    number,
    number,
  ] =>
    top
      ? [40 + 0.4 * x, 186 - 0.4 * y]
      : [40 + 0.4 * Math.hypot(x, y), 186 - 0.4 * z]
  const points = pose.points.map(project)
  const tip = points[4]!
  const [x, y, z] = pose.points[4]
  const r = Math.hypot(x, y)
  const [vx, vy] = pose.velocity
  // Show the direction only. Using unit length keeps the arrow legible at small radii.
  const tangent =
    top && r > 0
      ? arrow(tip, [tip[0] + (30 * vx) / r, tip[1] - (30 * vy) / r], 9)
      : null
  const radius = svgNum(0.4 * r)
  const label = top ? "위에서 본 팔" : "옆에서 본 팔"
  const description = top ? "x, y" + vector([x, y]) : "r, z" + vector([r, z])

  return (
    <div>
      <strong>{label}</strong>
      <svg
        viewBox="0 0 200 210"
        role="img"
        aria-label={label + ". " + description + " mm"}
        fill="currentColor"
        fontSize={17}
        textAnchor="middle"
      >
        <path
          d="M40 26H180M40 66H180M40 106H180M40 146H180M80 26V186M120 26V186M160 26V186"
          stroke="var(--fr-border)"
        />
        <path d="M40 8V186H185" stroke="var(--fr-muted)" fill="none" />
        <text x={22} y={21}>
          {top ? "y" : "z"}
        </text>
        <text x={186} y={204}>
          {top ? "x" : "r"}
        </text>
        {top && (
          <path
            d={`M${svgNum(40 + radius)} 186a${radius} ${radius} 0 0 0 ${-radius} ${-radius}`}
            stroke="var(--fr-stick)"
            strokeDasharray="2 3"
            strokeWidth={1.5}
            fill="none"
          />
        )}
        <polyline
          points={svgPoints(home.points.map(project))}
          stroke="var(--fr-muted)"
          strokeDasharray="5 4"
          strokeWidth={2.5}
          fill="none"
        />
        <polyline
          points={svgPoints(points)}
          stroke="var(--fr-accent)"
          strokeWidth={6}
          strokeLinejoin="round"
          fill="none"
        />
        {points.slice(0, 4).map((p, i) => (
          <circle
            key={i}
            {...svgCircle(p, 4)}
            fill="var(--fr-gap)"
            stroke="var(--fr-accent)"
            strokeWidth={2}
          />
        ))}
        {tangent && (
          <g>
            <line {...tangent.line} stroke="var(--fr-stick)" strokeWidth={3} />
            <polygon points={tangent.head} fill="var(--fr-stick)" />
          </g>
        )}
        <circle
          {...svgCircle(tip, 5.5)}
          fill="var(--fr-force)"
          stroke="var(--fr-gap)"
          strokeWidth={1.5}
        />
      </svg>
      <style jsx>{`
        div {
          text-align: center;
          padding-top: 0.4rem;
          background: var(--fr-gap);
          border-radius: 0.5rem;
          font-size: 0.85rem;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 260px;
          margin: 0 auto;
        }
      `}</style>
    </div>
  )
}

export function Px100Lab() {
  const [angles, setAngles] = useState<readonly number[]>(presets[0][1])
  const pose = px100Pose(angles)
  const [x, y] = pose.points[4]
  return (
    <RebuiltFigure
      label="PincherX 100의 네 joint와 End-effector"
      title="허리만 돌리면 어느 그림이 달라질까요?"
      source={{
        name: "Madi Babaiasl · Saint Louis University, Modern Robotics Lab 9",
        href: "https://github.com/madibabaiasl/modern-robotics-course/wiki/Lab-9:-PincherX-100-Robot-Arm's-Forward-Kinematics-Using-Screw-Theory",
      }}
      note="Lab 9의 네 각도에 허리 회전 예제를 더했습니다. 슬라이더는 실습용 범위만 보여 줍니다. 충돌은 계산하지 않습니다."
    >
      <div className="presets" role="group" aria-label="PincherX 100 자세">
        {presets.map(([label, q]) => (
          <button
            key={label}
            type="button"
            aria-pressed={q.every((v, i) => v === angles[i])}
            onClick={() => setAngles(q)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="views">
        <ArmView pose={pose} top={false} />
        <ArmView pose={pose} top />
      </div>
      <Legend
        items={[
          { label: "영 자세", tone: "muted", shape: "dash" },
          { label: "End-effector", tone: "force" },
          { label: "속도 방향", tone: "stick", shape: "line" },
        ]}
      />
      <div className="guide">
        한 칸은 100 mm입니다. 옆 그림은 허리와 함께 돕니다. 위 그림의 점선 호는
        허리만 돌릴 때 끝점이 그리는 경로입니다.
      </div>
      <div className="controls">
        {joints.map(([label, min, max], i) => (
          <label key={label}>
            {label}
            <input
              type="range"
              aria-label={label}
              min={min}
              max={max}
              step={1}
              value={angles[i]}
              aria-valuetext={angles[i] + "°"}
              onChange={(event) => {
                const angle = event.currentTarget.valueAsNumber
                setAngles((previous) =>
                  previous.map((v, j) => (i === j ? angle : v))
                )
              }}
            />
            <span>{angles[i]}°</span>
          </label>
        ))}
      </div>
      <div className="readout" role="status">
        <strong>끝점 (x, y, z) · mm</strong>
        <div className="position">{vector(pose.points[4])}</div>
        <div>회전축에서 잰 수평 거리 r = {reading(Math.hypot(x, y))} mm</div>
        <strong>도구의 x축 방향</strong>
        <div>{vector(pose.rotation.map((row) => row[0]))}</div>
        <strong>끝점 속도 · mm/s</strong>
        <div className="velocity">{vector(pose.velocity)}</div>
      </div>
      <div className="guide">
        허리만 초당 1 rad씩 양의 방향으로 돌릴 때의 순간 속도입니다. 화살표는
        방향만 표시합니다.
      </div>
      <style jsx>{`
        .views,
        .presets,
        .controls {
          display: grid;
          gap: 0.45rem;
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .presets {
          grid-template-columns: repeat(4, minmax(0, 1fr));
          margin-bottom: 0.75rem;
        }
        button {
          font: inherit;
          font-size: 0.85rem;
          color: inherit;
          background: var(--fr-gap);
          border: 1px solid var(--fr-border);
          border-radius: 0.45rem;
          min-height: 2.75rem;
          padding: 0.25rem;
          cursor: pointer;
        }
        button[aria-pressed="true"] {
          border-color: var(--fr-accent);
          background: color-mix(in srgb, var(--fr-accent) 12%, transparent);
          font-weight: 600;
        }
        .guide {
          margin: 0.35rem 0;
          color: var(--fr-muted);
          font-size: 0.85rem;
        }
        .controls {
          column-gap: 1.25rem;
          row-gap: 0;
        }
        label {
          display: grid;
          align-items: center;
          grid-template-columns: 3.1rem minmax(0, 1fr) 3rem;
          font-variant-numeric: tabular-nums;
        }
        input {
          width: 100%;
          margin: 0;
          min-height: 2.75rem;
          accent-color: var(--fr-accent);
        }
        span {
          text-align: right;
        }
        .readout {
          border-top: 1px solid var(--fr-border);
          font-variant-numeric: tabular-nums;
        }
        strong {
          display: block;
          margin-top: 0.45rem;
        }
        .position,
        .velocity {
          font-weight: 600;
          color: var(--fr-force);
        }
        .velocity {
          color: var(--fr-stick);
        }
        @container (max-width: 495px) {
          .presets {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .controls {
            grid-template-columns: minmax(0, 1fr);
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
