"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState } from "react"
import { LessonData } from "./lesson-data"
import {
  BLOCK,
  CELL,
  FRAME,
  HALF,
  ROOM,
  plannedTime,
  raceRow,
  robotXml,
  routes,
  sweep,
  type Sample,
  type Spot,
} from "./mj-routes-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgNum, svgPoints } from "./svg-number"

const ink = "var(--study-ink)"
const speeds = [0.25, 0.5, 1]
const FASTER = 5
const SCALE = 96
const HEIGHT = 2 * ROOM.y * SCALE
const columns = [
  { label: "시간", unit: "초", digits: 1 },
  { label: "앞선 거리", unit: "m", digits: 2 },
  { label: "12번 꺾는 로봇", unit: "m", digits: 2 },
  { label: "18번 꺾는 로봇", unit: "m", digits: 2 },
  { label: "12번 길에서 꺾은", unit: "번", digits: 0 },
  { label: "18번 길에서 꺾은", unit: "번", digits: 0 },
]
const lanes = [
  { name: "few", color: "var(--study-blue)", top: 8 },
  { name: "many", color: "var(--study-orange)", top: 16 + HEIGHT },
] as const
const seconds = (value: number) => `${formatValue(value, 1)}초`

function Floor({
  spots,
  samples,
  step,
  color,
  top,
}: {
  spots: readonly Spot[]
  samples: Sample[]
  step: number
  color: string
  top: number
}) {
  const last = samples.length - 1
  const now = samples[Math.min(step, last)]!
  const at = (x: number, y: number) =>
    [8 + SCALE * (x + ROOM.x), top + SCALE * (ROOM.y - y)] as const
  const [x, y] = at(now.x, now.y)
  const [left, up] = at(-ROOM.x, ROOM.y)
  const [blockX, blockY] = at(BLOCK.x - BLOCK.half, BLOCK.y + BLOCK.half)
  const big = 2 * CELL * SCALE
  return (
    <g>
      <rect
        x={left}
        y={up}
        width={svgNum(2 * ROOM.x * SCALE)}
        height={svgNum(HEIGHT)}
        fill="var(--study-panel)"
        stroke="var(--study-line)"
        strokeWidth="3"
      />
      <path
        d={[1, 2, 3]
          .map((i) => `M${svgNum(left + i * big)} ${up}v${svgNum(HEIGHT)}`)
          .concat(
            [1, 2].map(
              (i) => `M${left} ${svgNum(up + i * big)}h${svgNum(4 * big)}`
            )
          )
          .join("")}
        stroke="var(--study-grid)"
      />
      <rect
        x={svgNum(blockX)}
        y={svgNum(blockY)}
        width={svgNum(big)}
        height={svgNum(big)}
        fill="var(--study-line)"
      />
      <polygon
        points={svgPoints(spots.map(([a, b]) => at(a, b)))}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeDasharray="3 4"
      />
      <polyline
        points={svgPoints(
          samples.slice(0, step + 1).map((sample) => at(sample.x, sample.y))
        )}
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <g
        transform={`translate(${svgNum(x)} ${svgNum(y)}) rotate(${svgNum((-now.phi * 180) / Math.PI)})`}
      >
        <rect
          x={-HALF * SCALE}
          y={-HALF * SCALE}
          width={2 * HALF * SCALE}
          height={2 * HALF * SCALE}
          rx="3"
          fill={color}
          stroke="var(--study-bg)"
          strokeWidth="2"
        />
        <path d="M-3 -4L4 0L-3 4Z" fill="var(--study-bg)" />
      </g>
      <text x="252" y={top + 20} fontWeight="700" fill={color}>
        {spots.length}번 꺾는 길
      </text>
      <text x="252" y={top + 50} fontSize="20" fontWeight="700">
        {seconds(now.t)}
      </text>
      <text x="252" y={top + 76}>
        {formatValue(now.metres, 1)} m
      </text>
      <text x="252" y={top + 98}>
        {now.turns}번 꺾음
      </text>
      {step >= last && (
        <text x="252" y={top + 124} fontWeight="700">
          도착
        </text>
      )}
    </g>
  )
}

export default function Routes({ mj }: { mj: MainModule }) {
  const [speed, setSpeed] = useState(0.5)
  const sim = useMjModel(mj, robotXml)
  const runs = useMemo(
    () => sim && lanes.map(({ name }) => sweep(mj, sim, routes[name], speed)),
    [mj, sim, speed]
  )
  const last = runs ? Math.max(...runs.map((run) => run.length)) - 1 : 0
  const { step, reset, controls, setStep } = usePlayback(last, FRAME / FASTER)
  const rows = useMemo(
    () =>
      runs
        ? Array.from({ length: last + 1 }, (_, k) =>
            raceRow(runs[0]!, runs[1]!, k)
          )
        : [],
    [runs, last]
  )
  if (!runs) return null
  const [few, many] = runs.map((run) => run.at(-1)!.t) as [number, number]
  const planned = lanes.map(({ name }) =>
    seconds(plannedTime(routes[name], speed))
  )
  const verdict = `12번 꺾는 로봇이 ${seconds(many - few)} 먼저 도착합니다.`
  return (
    <>
      <div className="mj-row" role="group" aria-label="최고 속력">
        최고 속력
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
            {value} m/s
          </button>
        ))}
      </div>
      <svg
        className="mj-plot"
        viewBox={`0 0 360 ${svgNum(2 * HEIGHT + 24)}`}
        role="img"
        aria-label={`같은 바닥을 다른 길로 도는 두 로봇. 최고 속력 ${speed} m/s. ${verdict}`}
        fontSize="14"
        fill={ink}
      >
        {lanes.map(({ name, color, top }, i) => (
          <Floor
            key={name}
            spots={routes[name]}
            samples={runs[i]!}
            step={step}
            color={color}
            top={top}
          />
        ))}
      </svg>
      {controls}
      <div className="mj-readout">
        <strong>{verdict}</strong>
        <div>
          시뮬레이션 {seconds(few)}와 {seconds(many)}
        </div>
        <div>
          식으로 계산 {planned[0]}와 {planned[1]}
        </div>
        <div>재생은 실제보다 {FASTER}배 빠릅니다.</div>
      </div>
      <LessonData
        title="12번 꺾는 로봇은 언제 가장 많이 앞설까요?"
        description="두 로봇이 같은 시각까지 간 거리를 비교합니다."
        columns={columns}
        rows={rows}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
