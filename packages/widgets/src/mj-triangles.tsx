"use client"

import type { MainModule } from "@mujoco/mujoco"
import { forward } from "@workspace/kinematics/arm-triangles"
import { useMemo, useState } from "react"
import { LessonData } from "./lesson-data"
import {
  CUP_DIRECTION,
  FORE_RADIUS,
  FRAME,
  LAST,
  POST_RADIUS,
  UPPER_RADIUS,
  cup,
  l1,
  l2,
  reachCup,
  target,
  trianglesRow,
  trianglesXml,
  type Side,
} from "./mj-triangles-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgCircle, svgNum, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const orange = "var(--study-orange)"
const ink = "var(--study-ink)"
const sides: { value: Side; label: string }[] = [
  { value: "righty", label: "오른쪽 (righty)" },
  { value: "lefty", label: "왼쪽 (lefty)" },
]
const columns = [
  { label: "시간", unit: "초", digits: 2 },
  { label: "손과 컵의 거리", unit: "cm", digits: 1 },
  { label: "기둥이 미는 힘", unit: "N", digits: 1 },
  { label: "어깨", unit: "°", digits: 1 },
  { label: "팔꿈치", unit: "°", digits: 1 },
]

/** Pixels per metre. */
const SCALE = 600
const at = ([x, y]: readonly number[]) =>
  [SCALE * x! + 60, 216 - SCALE * y!] as const
const signed = (value: number, digits = 1) =>
  formatValue(value, digits).replace("-", "−")
const degrees = (radians: number) => `${signed((radians * 180) / Math.PI)}°`
const start = forward(l1, l2, { theta1: CUP_DIRECTION, theta2: 0 })

export default function TwoPostures({ mj }: { mj: MainModule }) {
  const [side, setSide] = useState<Side>("righty")
  const [blocked, setBlocked] = useState<Side>("lefty")
  const sim = useMjModel(mj, trianglesXml)
  const result = useMemo(
    () => sim && reachCup(mj, sim, side, blocked),
    [mj, sim, side, blocked]
  )
  const { step, reset, controls, setStep } = usePlayback(LAST, FRAME)
  const rows = useMemo(() => result?.samples.map(trianglesRow) ?? [], [result])
  if (!result) return null
  const { samples, post } = result
  const now = samples[step]!
  const end = samples[LAST]!
  const goal = forward(l1, l2, target(side))
  const touching = now.force > 0
  const arrived = end.miss < 0.002
  const after = `${formatValue(end.time, 0)}초`
  const verdict = arrived
    ? `${after} 뒤에 손이 컵에 닿습니다. 팔은 기둥을 건드리지 않습니다.`
    : `위팔이 기둥에 걸려 ${after} 뒤에도 손이 컵에서 ${formatValue(100 * end.miss, 1)} cm 떨어져 있습니다.`
  const pick = (change: () => void) => () => {
    change()
    reset()
  }
  return (
    <>
      <div className="mj-row" role="group" aria-label="팔꿈치를 두는 쪽">
        팔꿈치
        {sides.map(({ value, label }) => (
          <button
            type="button"
            key={value}
            aria-pressed={side === value}
            onClick={pick(() => setSide(value))}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mj-row" role="group" aria-label="기둥이 서 있는 쪽">
        기둥
        {sides.map(({ value }) => (
          <button
            type="button"
            key={value}
            aria-pressed={blocked === value}
            onClick={pick(() => setBlocked(value))}
          >
            {value === "righty" ? "오른쪽에" : "왼쪽에"}
          </button>
        ))}
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 360 314"
        role="img"
        aria-label={`위에서 본 두 링크 팔, 컵과 기둥. 팔꿈치는 ${side === "righty" ? "오른쪽" : "왼쪽"}, 기둥은 ${blocked === "righty" ? "오른쪽" : "왼쪽"}에 있습니다. ${verdict}`}
        fontSize="14"
        fill={ink}
      >
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polyline
            points={svgPoints([[0, 0], start.hand].map(at))}
            stroke="var(--study-grid)"
            strokeWidth="3"
          />
          <polyline
            points={svgPoints([[0, 0], goal.elbow, goal.hand].map(at))}
            stroke={orange}
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          <polyline
            points={svgPoints([[0, 0], now.elbow].map(at))}
            stroke={blue}
            strokeOpacity="0.6"
            strokeWidth={svgNum(2 * SCALE * UPPER_RADIUS)}
          />
          <polyline
            points={svgPoints([now.elbow, now.hand].map(at))}
            stroke={blue}
            strokeOpacity="0.6"
            strokeWidth={svgNum(2 * SCALE * FORE_RADIUS)}
          />
          <path
            d="M12 276h30"
            stroke={orange}
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          <path
            d="M192 276h30"
            stroke={blue}
            strokeOpacity="0.6"
            strokeWidth="11"
          />
        </g>
        <circle
          {...svgCircle(at(post), SCALE * POST_RADIUS)}
          fill={touching ? "var(--study-red-soft)" : "var(--study-soft)"}
          stroke={touching ? "var(--study-red)" : "var(--study-muted)"}
          strokeWidth="2"
        />
        <circle
          {...svgCircle(at(cup), 9)}
          fill="var(--study-orange-soft)"
          stroke={orange}
          strokeWidth="2"
        />
        {[[0, 0], now.elbow].map((joint, i) => (
          <circle
            key={i}
            {...svgCircle(at(joint), 4)}
            fill="var(--study-bg)"
            stroke={ink}
            strokeWidth="2"
          />
        ))}
        <circle {...svgCircle(at(now.hand), 4)} fill={blue} />
        <text x="50" y="281">
          식으로 구한 자세
        </text>
        <text x="230" y="281">
          MuJoCo의 팔
        </text>
        <circle
          cx="27"
          cy="300"
          r="9"
          fill="var(--study-orange-soft)"
          stroke={orange}
          strokeWidth="2"
        />
        <text x="50" y="305">
          컵
        </text>
        <circle
          cx="207"
          cy="300"
          r="9"
          fill="var(--study-soft)"
          stroke="var(--study-muted)"
          strokeWidth="2"
        />
        <text x="230" y="305">
          기둥 ({touching ? "닿음" : "닿지 않음"})
        </text>
      </svg>
      {controls}
      <div className="mj-readout">
        <strong>{verdict}</strong>
        <div>
          {formatValue(now.time, 2)}초 · 손과 컵의 거리{" "}
          {formatValue(100 * now.miss, 1)} cm
        </div>
        <div style={{ color: orange }}>
          식으로 구한 각도: 어깨 {degrees(target(side).theta1)}, 팔꿈치{" "}
          {degrees(target(side).theta2)}
        </div>
        <div style={{ color: blue }}>
          MuJoCo의 각도: 어깨 {degrees(now.theta1)}, 팔꿈치{" "}
          {degrees(now.theta2)}
        </div>
        <div>
          기둥이 팔을 미는 힘 {formatValue(now.force, 1)} N · 어깨 모터의 토크{" "}
          {signed(now.torque)} N·m
        </div>
      </div>
      <LessonData
        title="손은 컵까지 얼마나 남았을까요?"
        description="MuJoCo가 0.02초마다 계산한 값입니다. 힘이 0보다 크면 팔이 기둥에 닿아 있습니다."
        columns={columns}
        rows={rows}
        step={step}
        onSeek={setStep}
        highlight="min"
      />
    </>
  )
}
