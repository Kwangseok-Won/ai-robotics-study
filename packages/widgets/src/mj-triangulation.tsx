"use client"

import type { MainModule } from "@mujoco/mujoco"
import { LANDMARKS, type Point } from "@workspace/kinematics/triangulation"
import { useMemo, useState } from "react"
import { LessonData } from "./lesson-data"
import {
  LAST,
  NOISE,
  SAMPLE_SECONDS,
  driveAndRange,
  rangeRow,
  rangingXml,
  type RangeSample,
  type Route,
} from "./mj-triangulation-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const orange = "var(--study-orange)"
const ink = "var(--study-ink)"
const soft = "var(--study-muted)"
const grid = "var(--study-grid)"
const SCALE = 66
const columns = [
  { label: "시간", unit: "초", digits: 1 },
  { label: "위치의 오차", unit: "cm", digits: 1 },
  { label: "로봇의 x", unit: "m", digits: 2 },
  { label: "로봇의 y", unit: "m", digits: 2 },
  { label: "구한 x", unit: "m", digits: 2 },
  { label: "구한 y", unit: "m", digits: 2 },
]
const routes: { value: Route; label: string }[] = [
  { value: "stay", label: "선을 넘지 않는 길" },
  { value: "cross", label: "선을 넘는 길" },
]

const text = (value: number, digits = 2) =>
  formatValue(value, digits).replace("-", "−")
const place = ([x, y]: Point) => `(${text(x)}, ${text(y)})`
const at = ([x, y]: Point): Point => [48 + SCALE * x, 232 - SCALE * y]

function Picture({
  samples,
  step,
  pillars,
  label,
}: {
  samples: RangeSample[]
  step: number
  pillars: 2 | 3
  label: string
}) {
  const now = samples[step]!
  const past = samples.slice(0, step + 1)
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 360 372"
      role="img"
      aria-label={label}
      fontSize="14"
      fill={ink}
    >
      <line
        {...svgLine([0, 232], [360, 232])}
        stroke={soft}
        strokeDasharray="5 5"
      />
      {LANDMARKS.slice(0, pillars).map((landmark, i) => (
        <circle
          key={i}
          {...svgCircle(at(landmark), SCALE * Math.max(0, now.distances[i]!))}
          fill="none"
          stroke={grid}
          strokeWidth="1.5"
        />
      ))}
      <polyline
        points={svgPoints(past.map(({ robot }) => at(robot)))}
        fill="none"
        stroke={blue}
        strokeWidth="3"
      />
      {past.map(
        ({ fix }, i) =>
          fix && <circle key={i} {...svgCircle(at(fix), 2.2)} fill={orange} />
      )}
      {LANDMARKS.map((landmark, i) => {
        const [x, y] = at(landmark)
        const used = i < pillars
        return (
          <g key={i} opacity={used ? 1 : 0.35}>
            <rect
              x={svgNum(x - 6)}
              y={svgNum(y - 6)}
              width="12"
              height="12"
              fill={ink}
            />
            <text
              x={svgNum(x + (i === 1 ? 0 : -4))}
              y={svgNum(y + 26)}
              textAnchor="middle"
            >
              기둥 {i + 1}
            </text>
          </g>
        )
      })}
      <circle {...svgCircle(at(now.robot), 7)} fill={blue} />
      <line {...svgLine([12, 358], [34, 358])} stroke={blue} strokeWidth="3" />
      <text x="40" y="363">
        로봇이 간 길
      </text>
      <circle cx="176" cy="358" r="3.5" fill={orange} />
      <text x="186" y="363">
        거리로 구한 위치
      </text>
      {now.fix && (
        <circle
          {...svgCircle(at(now.fix), 10)}
          fill="none"
          stroke={orange}
          strokeWidth="3"
        />
      )}
    </svg>
  )
}

export default function DriveBetweenPillars({ mj }: { mj: MainModule }) {
  const [route, setRoute] = useState<Route>("stay")
  const [pillars, setPillars] = useState<2 | 3>(2)
  const [noise, setNoise] = useState(0)
  const sim = useMjModel(mj, rangingXml)
  const { step, reset, controls, setStep } = usePlayback(LAST, SAMPLE_SECONDS)
  const samples = useMemo(
    () => sim && driveAndRange(mj, sim, route, pillars, noise),
    [mj, sim, route, pillars, noise]
  )
  const rows = useMemo(() => samples?.map(rangeRow) ?? [], [samples])
  if (!samples) return null
  const now = samples[step]!
  const lost = samples.slice(0, step + 1).filter(({ fix }) => !fix).length
  const error = now.fix ? `${text(100 * now.error, 1)} cm` : "구하지 못함"
  const choices = [
    {
      name: "로봇이 가는 길",
      options: routes,
      chosen: route as string | number,
      choose: (value: string | number) => setRoute(value as Route),
    },
    {
      name: "거리를 재는 기둥",
      options: [
        { value: 2, label: "2개" },
        { value: 3, label: "3개" },
      ],
      chosen: pillars,
      choose: (value: string | number) => setPillars(value as 2 | 3),
    },
    {
      name: "거리의 잡음",
      options: [
        { value: 0, label: "없음" },
        { value: NOISE, label: "표준편차 5 cm" },
      ],
      chosen: noise,
      choose: (value: string | number) => setNoise(value as number),
    },
  ]
  return (
    <>
      {choices.map(({ name, options, chosen, choose }) => (
        <div key={name} className="mj-row" role="group" aria-label={name}>
          {name}
          {options.map(({ value, label }) => (
            <button
              type="button"
              key={value}
              aria-pressed={chosen === value}
              onClick={() => {
                choose(value)
                reset()
              }}
            >
              {label}
            </button>
          ))}
        </div>
      ))}
      <Picture
        samples={samples}
        step={step}
        pillars={pillars}
        label={`위에서 본 로봇과 기둥. ${text(now.time, 1)}초에 로봇은 ${place(now.robot)}에 있고, 거리로 구한 위치는 ${now.fix ? place(now.fix) : "없습니다"}. 위치의 오차 ${error}`}
      />
      {controls}
      <div className="mj-readout">
        <strong>
          {text(now.time, 1)}초 · 위치의 오차 {error}
        </strong>
        <div>
          로봇 {place(now.robot)} m · 구한 위치{" "}
          {now.fix ? `${place(now.fix)} m` : "없음"}
        </div>
        <div>
          지금까지 가장 큰 오차 {text(100 * now.worst, 1)} cm · 구하지 못한 횟수{" "}
          {lost}번
        </div>
      </div>
      <LessonData
        title="구한 위치는 언제 로봇에서 가장 멀어질까요?"
        description="거리로 구한 위치와 MuJoCo 속 로봇 사이의 거리입니다. 위치를 구하지 못한 때는 0으로 적었습니다."
        columns={columns}
        rows={rows}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
