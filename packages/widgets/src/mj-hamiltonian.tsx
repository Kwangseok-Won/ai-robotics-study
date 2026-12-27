"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState, type CSSProperties } from "react"
import { LessonData } from "./lesson-data"
import {
  DURATION,
  FRAME,
  energyRow,
  holds,
  pendulumXml,
  powerRow,
  steps,
  swing,
  torques,
  type Method,
  type Swing,
} from "./mj-hamiltonian-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { PendulumShape } from "./pendulum-shape"
import { formatValue } from "./sample-data"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const orange = "var(--study-orange)"
const ink = "var(--study-ink)"
const grey = "var(--study-muted)"
/** Energy in J that lifts the bob from the bottom to the top: 2 m g l. */
const TOP = 19.62
const JOINT = [92, 98] as const

type Scene = "off" | "motor"
const plots = {
  off: { title: "에너지 변화 (J)", ticks: [-0.5, 0, 0.5], span: [-0.8, 0.8] },
  motor: { title: "얻은 에너지 (J)", ticks: [0, 10, TOP], span: [-1, 27] },
} as const
const seconds = { off: DURATION, motor: 25 } as const
const state = [
  { label: "각도", unit: "°", digits: 1 },
  { label: "각속도", unit: "rad/s", digits: 2 },
]
const tables = {
  off: {
    title: "에너지가 처음 값에서 가장 멀어지는 때는 언제일까요?",
    description: "모터와 마찰이 없으므로 정확한 계산에서는 늘 0입니다.",
    columns: [
      { label: "시간", unit: "초", digits: 2 },
      { label: "에너지 변화", unit: "J", digits: 4 },
      ...state,
    ],
    highlight: "absolute",
  },
  motor: {
    title: "모터는 언제 에너지를 가장 빨리 보탤까요?",
    description: "모터의 일률은 토크와 각속도의 곱입니다.",
    columns: [
      { label: "시간", unit: "초", digits: 2 },
      { label: "모터의 일률", unit: "W", digits: 2 },
      ...state,
      { label: "얻은 에너지", unit: "J", digits: 2 },
    ],
    highlight: "max",
  },
} as const

const minus = (text: string) => text.replace("-", "−")
const joules = (value: number, digits: number) => {
  const text = minus(formatValue(value, digits))
  return `${value > 0 && Number(value.toFixed(digits)) !== 0 ? "+" : ""}${text} J`
}

function Plot({
  scene,
  samples,
  step,
}: {
  scene: Scene
  samples: Swing["samples"]
  step: number
}) {
  const { title, ticks, span } = plots[scene]
  const last = seconds[scene]
  const x = (t: number) => 52 + (290 * t) / last
  const y = (value: number) =>
    352 - (128 * (value - span[0])) / (span[1] - span[0])
  const line = (part: Swing["samples"]) =>
    svgPoints(part.map(({ t, energy }) => [x(t), y(energy)]))
  const now = samples[step]!
  return (
    <g>
      <text x="8" y="212" fontWeight="600">
        {title}
      </text>
      {ticks.map((value) => (
        <g key={value}>
          <line
            {...svgLine([x(0), y(value)], [x(last), y(value)])}
            stroke={value === TOP ? grey : "var(--study-grid)"}
            strokeDasharray={value === TOP ? "6 4" : undefined}
            strokeWidth="1.5"
          />
          <text x="46" y={svgNum(y(value) + 5)} textAnchor="end" fill={grey}>
            {minus(`${value}`)}
          </text>
        </g>
      ))}
      {[0, 5, 10, 15, 20].map((t) => (
        <text
          key={t}
          x={svgNum(x(t))}
          y="374"
          textAnchor={t === last ? "end" : "middle"}
          fill={grey}
        >
          {t === 20 ? "20초" : t}
        </text>
      ))}
      <g fill="none" stroke={blue} strokeLinejoin="round">
        <polyline points={line(samples)} strokeWidth="1.5" opacity="0.4" />
        <polyline points={line(samples.slice(0, step + 1))} strokeWidth="2.5" />
      </g>
      <circle
        {...svgCircle([x(now.t), y(now.energy)], 5)}
        fill={blue}
        stroke="var(--study-bg)"
        strokeWidth="2"
      />
    </g>
  )
}

export default function Hamiltonian({ mj }: { mj: MainModule }) {
  const [scene, setScene] = useState<Scene>("off")
  const [method, setMethod] = useState<Method>("Euler")
  const [h, setH] = useState<number>(0.04)
  const [torque, setTorque] = useState<number>(1)
  const sim = useMjModel(mj, pendulumXml)
  const result = useMemo(
    () =>
      sim &&
      swing(
        mj,
        sim,
        scene === "off"
          ? { angle: Math.PI / 2, method, h }
          : { angle: 0, torque, duration: seconds.motor }
      ),
    [mj, sim, scene, method, h, torque]
  )
  const { step, reset, controls, setStep } = usePlayback(
    (result?.samples.length ?? 1) - 1,
    FRAME
  )
  const rows = useMemo(
    () =>
      result?.samples.map(scene === "off" ? energyRow : powerRow(torque)) ?? [],
    [result, scene, torque]
  )
  if (!result) return null
  const { samples, lowest, highest, turns } = result
  const now = samples[step]!
  const end = samples.at(-1)!
  const digits = Math.max(-lowest, highest) < 0.05 ? 4 : 2
  const verdict =
    scene === "off"
      ? `에너지 변화는 ${joules(lowest, digits)}과 ${joules(highest, digits)} 사이입니다.`
      : `${turns}번 방향을 바꾼 뒤 ${formatValue(end.t, 2)}초에 맨 위를 넘어갑니다.`
  const row = <T extends string | number>(
    label: string,
    options: readonly T[],
    value: T,
    pick: (next: T) => void,
    text: (option: T) => string
  ) => (
    <div className="mj-row" role="group" aria-label={label}>
      {label}
      {options.map((option) => (
        <button
          type="button"
          key={option}
          aria-pressed={option === value}
          onClick={() => {
            pick(option)
            reset()
          }}
        >
          {text(option)}
        </button>
      ))}
    </div>
  )
  return (
    <>
      {row<Scene>("실험", ["off", "motor"], scene, setScene, (name) =>
        name === "off" ? "모터 끔" : "약한 모터"
      )}
      {scene === "off" ? (
        <>
          {row<Method>(
            "적분 방법",
            ["Euler", "RK4"],
            method,
            setMethod,
            (name) => name
          )}
          {row("시간 간격", steps, h, setH, (value) => `${value}초`)}
        </>
      ) : (
        row("토크", torques, torque, setTorque, (value) => `${value} N·m`)
      )}
      <svg
        className="mj-plot"
        viewBox="0 0 360 382"
        role="img"
        aria-label={`MuJoCo 진자. ${formatValue(now.t, 2)}초에 각도 ${minus(formatValue((now.theta * 180) / Math.PI, 1))}°, 에너지 변화 ${joules(now.energy, digits)}. ${verdict}`}
        fontSize="14"
        fill={ink}
      >
        <circle
          {...svgCircle(JOINT, 74)}
          fill="none"
          stroke="var(--study-grid)"
          strokeWidth="1.5"
        />
        <text x={JOINT[0]} y="12" textAnchor="middle" fill={grey}>
          맨 위
        </text>
        <g
          style={
            {
              "--fr-weight": grey,
              "--fr-gap": "var(--study-bg)",
              "--fr-tangent": orange,
            } as CSSProperties
          }
        >
          <PendulumShape joint={JOINT} reach={74} theta={now.theta} bob={9} />
        </g>
        {[
          ["시각", `${formatValue(now.t, 2)}초`],
          ["각도", `${minus(formatValue((now.theta * 180) / Math.PI, 1))}°`],
          ["각속도", `${minus(formatValue(now.speed, 2))} rad/s`],
          ["에너지 변화", joules(now.energy, digits)],
          ...(scene === "motor"
            ? [["모터가 한 일", joules(now.work, digits)] as const]
            : []),
        ].map(([name, value], i) => (
          <g key={name}>
            <text x="196" y={29 + 36 * i} fill={grey} fontSize="13">
              {name}
            </text>
            <text x="196" y={45 + 36 * i} fontWeight="600">
              {value}
            </text>
          </g>
        ))}
        <Plot scene={scene} samples={samples} step={step} />
      </svg>
      {controls}
      <div className="mj-readout">
        <strong>{verdict}</strong>
        {scene === "motor" && (
          <>
            <div>
              토크 {torque} N·m로 가만히 버틸 수 있는 각도는{" "}
              {/* The word joiner keeps the particle next to the degree sign. */}
              {formatValue(holds(torque), 1)}°{"\u2060"}입니다.
            </div>
            <div style={{ color: blue }}>
              모터가 한 일 {joules(end.work, 2)}, 얻은 에너지{" "}
              {joules(end.energy, 2)}
            </div>
          </>
        )}
      </div>
      <LessonData
        key={scene}
        {...tables[scene]}
        rows={rows}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
