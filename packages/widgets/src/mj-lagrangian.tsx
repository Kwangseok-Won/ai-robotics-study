"use client"

import type { MainModule } from "@mujoco/mujoco"
import { massPositions, unitArm } from "@workspace/kinematics/lagrangian"
import { useMemo, useState, type CSSProperties } from "react"
import { ArmDrawing } from "./arm-parts"
import { LessonData } from "./lesson-data"
import {
  DURATION,
  FRAME,
  armXml,
  elbowDegrees,
  elbowRow,
  holdElbow,
  type Parts,
  type Sample,
} from "./mj-lagrangian-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const orange = "var(--study-orange)"
const ink = "var(--study-ink)"
const grey = "var(--study-muted)"
const speeds = [1, 2]
/** What motor 2 gives of the torque in equation (8.10). */
const torques: readonly (Parts & { label: string })[] = [
  { label: "두 항 모두", velocity: true, gravity: true },
  { label: "속도 항 없이", velocity: false, gravity: true },
  { label: "중력 항 없이", velocity: true, gravity: false },
  { label: "둘 다 없이", velocity: false, gravity: false },
]
const columns = [
  { label: "시간", unit: "초", digits: 2 },
  { label: "모자란 토크", unit: "N·m", digits: 2 },
  { label: "팔꿈치 각도", unit: "°", digits: 1 },
  { label: "식 (8.10)", unit: "N·m", digits: 2 },
  { label: "mj_inverse", unit: "N·m", digits: 2 },
  { label: "모터 2가 낸 토크", unit: "N·m", digits: 2 },
]

const text = (value: number, digits = 2) =>
  formatValue(value, digits).replace("-", "−")
const at = ([x, y]: readonly [number, number]) =>
  [120 + 49 * x, 122 - 49 * y] as const
const plotX = (t: number) => 44 + (296 * t) / DURATION
const plotY = (degrees: number) => 366 - 1.05 * degrees

function Picture({
  samples,
  step,
  label,
}: {
  samples: Sample[]
  step: number
  label: string
}) {
  const now = samples[step]!
  const [elbow, hand] = massPositions(now.theta, unitArm)
  const seen = samples.slice(0, step + 1)
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 360 390"
      role="img"
      aria-label={label}
      fontSize="14"
      fill={ink}
    >
      <text x="8" y="18" fontWeight="600">
        옆에서 본 팔
      </text>
      <circle
        {...svgCircle(at([0, 0]), 98)}
        fill="var(--study-panel)"
        stroke="var(--study-grid)"
      />
      <polyline
        points={svgPoints(
          seen.map(({ theta }) => at(massPositions(theta, unitArm)[1]))
        )}
        fill="none"
        stroke={blue}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <g
        color={ink}
        style={
          { "--fr-weight": ink, "--fr-gap": "var(--study-bg)" } as CSSProperties
        }
      >
        <ArmDrawing points={[at([0, 0]), at(elbow), at(hand)]} />
      </g>
      <g stroke={ink} strokeWidth="3">
        <path d="M250 34v26" />
        <path d="M250 72l-5 -12h10z" fill={ink} stroke="none" />
      </g>
      <text x="264" y="58">
        중력
      </text>
      <g strokeWidth="3" fill="none">
        <path d="M232 104h26" stroke={blue} strokeWidth="2.5" />
        <path d="M232 130h26" stroke={orange} strokeDasharray="6 4" />
      </g>
      <text x="264" y="109">
        추 2가 간 길
      </text>
      <text x="264" y="135">
        지키려는 90°
      </text>

      <text x="8" y="252" fontWeight="600">
        팔꿈치 각도
      </text>
      {[0, 45, 90].map((degrees) => (
        <g key={degrees}>
          <line
            {...svgLine(
              [plotX(0), plotY(degrees)],
              [plotX(DURATION), plotY(degrees)]
            )}
            stroke="var(--study-grid)"
          />
          <text
            x="34"
            y={svgNum(plotY(degrees) + 5)}
            textAnchor="end"
            fill={grey}
          >
            {degrees}°
          </text>
        </g>
      ))}
      {[0, 0.5, 1, 1.5, 2].map((t) => (
        <text
          key={t}
          x={svgNum(plotX(t))}
          y="385"
          textAnchor={t === DURATION ? "end" : "middle"}
          fill={grey}
        >
          {t === DURATION ? `${t}초` : t}
        </text>
      ))}
      <g fill="none" stroke={blue} strokeLinejoin="round">
        {[samples, seen].map((part, i) => (
          <polyline
            key={i}
            points={svgPoints(
              part.map((sample) => [
                plotX(sample.t),
                plotY(elbowDegrees(sample)),
              ])
            )}
            strokeWidth={i ? 3 : 1.5}
            opacity={i ? 1 : 0.4}
          />
        ))}
      </g>
      <line
        {...svgLine([plotX(0), plotY(90)], [plotX(DURATION), plotY(90)])}
        stroke={orange}
        strokeWidth="2"
        strokeDasharray="6 4"
      />
      <circle
        {...svgCircle([plotX(now.t), plotY(elbowDegrees(now))], 5)}
        fill={blue}
        stroke="var(--study-bg)"
        strokeWidth="2"
      />
    </svg>
  )
}

export default function Lagrangian({ mj }: { mj: MainModule }) {
  const [speed, setSpeed] = useState(1)
  const [choice, setChoice] = useState(0)
  const sim = useMjModel(mj, armXml)
  const result = useMemo(
    () => sim && holdElbow(mj, sim, speed, torques[choice]!),
    [mj, sim, speed, choice]
  )
  const last = (result?.samples.length ?? 1) - 1
  const { step, reset, controls, setStep } = usePlayback(last, FRAME)
  const rows = useMemo(() => result?.samples.map(elbowRow) ?? [], [result])
  if (!result) return null
  const { samples, straight } = result
  const now = samples[step]!
  const verdict = straight
    ? `${text(samples[last]!.t)}초에 팔꿈치가 다 펴집니다.`
    : `2초 동안 팔꿈치가 ${text(elbowDegrees(samples[last]!), 1)}°를 지킵니다.`
  return (
    <>
      <div className="mj-row" role="group" aria-label="joint 1의 속도">
        joint 1의 속도
        {speeds.map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={speed === value}
            onClick={() => {
              setSpeed(value)
              reset()
            }}
          >
            {value} rad/s
          </button>
        ))}
      </div>
      <div className="mj-row" role="group" aria-label="모터 2의 토크">
        모터 2의 토크
        {torques.map(({ label }, i) => (
          <button
            type="button"
            key={label}
            aria-pressed={choice === i}
            onClick={() => {
              setChoice(i)
              reset()
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <Picture
        samples={samples}
        step={step}
        label={`수직으로 세운 팔과 팔꿈치 각도의 그래프. ${verdict}`}
      />
      {controls}
      <div className="mj-readout">
        <strong>{verdict}</strong>
        <div>
          {text(now.t)}초 · 팔꿈치 각도 {text(elbowDegrees(now), 1)}°
        </div>
        <div style={{ color: orange }}>
          필요한 토크, 식 (8.10): {text(now.needed)} N·m
        </div>
        <div>필요한 토크, mj_inverse: {text(now.inverse)} N·m</div>
        <div style={{ color: blue }}>
          모터 2가 낸 토크: {text(now.given)} N·m
        </div>
      </div>
      <LessonData
        title="모자란 토크는 언제 가장 클까요?"
        description="모터 2에 필요한 토크에서 모터 2가 낸 토크를 뺀 값입니다. 두 항을 모두 넣으면 늘 0입니다."
        columns={columns}
        rows={rows}
        highlight="absolute"
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
