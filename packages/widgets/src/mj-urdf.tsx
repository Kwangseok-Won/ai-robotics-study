"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo } from "react"
import { LessonData } from "./lesson-data"
import { useMjModel, usePlayback } from "./mj-shared"
import { STEP_DEGREES, urdfSweep, urdfXml } from "./mj-urdf-model"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

type Point = readonly [number, number]
const plot = ([x, y]: Point) => [32 + 140 * x, 146 - 140 * y] as const
const position = ([x, y]: Point) => `(${x.toFixed(4)}, ${y.toFixed(4)}) m`
const base = plot([0, 0])

export default function UrdfExperiment({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, urdfXml)
  const frames = useMemo(() => (sim ? urdfSweep(mj, sim) : []), [mj, sim])
  const { step, controls, setStep } = usePlayback(
    Math.max(0, frames.length - 1),
    0.2
  )
  const frame = frames[step]
  if (!frame) return null
  const elbow = plot(frame.elbow)
  const camera = plot(frame.camera)
  const tip = plot(frame.tip)
  const status = `J1 0° · J2 ${frame.angle}° · tip ${position(frame.tip)} · camera ${position(frame.camera)}`
  return (
    <>
      <div className="mj-row">
        J2
        {[0, 45, 90].map((angle) => (
          <button
            type="button"
            key={angle}
            aria-pressed={frame.angle === angle}
            onClick={() => setStep(angle / STEP_DEGREES)}
          >
            {angle}°
          </button>
        ))}
      </div>
      {controls}
      <svg
        className="mj-plot"
        viewBox="0 0 320 184"
        role="img"
        aria-label={`위에서 본 로봇 팔과 카메라. ${status}`}
        fontSize="14"
        fill="var(--study-ink)"
      >
        <path d="M32 22V146H304" fill="none" stroke="var(--study-line)" />
        <path
          d="M32 34H284M32 118H284M172 34V146M284 34V146"
          fill="none"
          stroke="var(--study-grid)"
        />
        <g textAnchor="middle">
          <text x="32" y="15">
            y (m)
          </text>
          <text x="294" y="176">
            x (m)
          </text>
          <text x="14" y="39">
            0.8
          </text>
          <text x="14" y="123">
            0.2
          </text>
          <text x="32" y="169">
            0 · J1
          </text>
          <text x="172" y="169">
            1 · J2
          </text>
        </g>
        <polyline
          points={svgPoints(frames.map((f) => plot(f.tip)))}
          stroke="var(--study-orange)"
          strokeWidth="2"
          strokeDasharray="5 4"
          fill="none"
        />
        <polyline
          points={svgPoints([base, elbow, tip])}
          stroke="var(--study-blue)"
          strokeWidth="6"
          strokeLinejoin="round"
          fill="none"
        />
        <line
          {...svgLine([camera[0], base[1]], camera)}
          stroke="var(--study-violet)"
          strokeWidth="3"
          strokeDasharray="4 3"
        />
        <circle {...svgCircle(base, 6)} fill="var(--study-blue)" />
        <circle {...svgCircle(elbow, 6)} fill="var(--study-blue)" />
        <circle {...svgCircle(tip, 7)} fill="var(--study-orange)" />
        <text x={svgNum(tip[0] + 7)} y={svgNum(tip[1] - 9)}>
          tip
        </text>
        <rect
          x={svgNum(camera[0] - 7)}
          y={svgNum(camera[1] - 6)}
          width="14"
          height="12"
          rx="2"
          fill="var(--study-violet)"
        />
        <text
          x={svgNum(camera[0])}
          y={svgNum(camera[1] - 14)}
          textAnchor="middle"
        >
          camera
        </text>
      </svg>
      <div role="status" className="mj-readout">
        {status}
      </div>
      <LessonData
        title="J2를 돌릴 때 끝점과 카메라의 위치"
        description="J1을 0°에 고정합니다. J2 아래의 tip만 움직입니다. 표의 좌표는 MuJoCo가 URDF를 읽고 각 자세에서 계산한 값입니다."
        columns={[
          { label: "J2", unit: "°", digits: 0 },
          ...["tip x", "tip y", "camera x", "camera y"].map((label) => ({
            label,
            unit: "m",
            digits: 4,
          })),
        ]}
        rows={frames.map((f) => [f.angle, ...f.tip, ...f.camera])}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
