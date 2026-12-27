"use client"

import type { MainModule } from "@mujoco/mujoco"
import type { StepRule } from "@workspace/kinematics/small-rotations"
import { useMemo, useState } from "react"
import { arrow } from "./friction-shared"
import { LessonData } from "./lesson-data"
import {
  LAST,
  SAMPLE_SECONDS,
  gyroRow,
  gyroXml,
  readGyro,
  type GyroSample,
} from "./mj-gyro-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const orange = "var(--study-orange)"
const ink = "var(--study-ink)"
const grid = "var(--study-line)"
const DEG = Math.PI / 180
const rates = [100, 1000] as const
const rules: { value: StepRule; label: string }[] = [
  { value: "simple", label: "직각으로 옮기기" },
  { value: "exact", label: "정확한 회전" },
]
const biases = [0, 0.5]
const columns = [
  { label: "시간", unit: "초", digits: 2 },
  { label: "화살표의 길이", unit: "", digits: 4 },
  { label: "각도의 차이", unit: "°", digits: 2 },
  { label: "실제로 돈 각도", unit: "°", digits: 1 },
  { label: "자이로가 읽은 값", unit: "°/s", digits: 1 },
]
/** Pixels for the length 1 and the centre of the picture. */
const UNIT = 104
const MID: [number, number] = [180, 138]

const text = (value: number, digits = 2) =>
  formatValue(value, digits).replace("-", "−")
const at = (x: number, y: number): [number, number] => [
  MID[0] + UNIT * x,
  MID[1] - UNIT * y,
]

function Picture({
  samples,
  step,
  label,
}: {
  samples: GyroSample[]
  step: number
  label: string
}) {
  const now = samples[step]!
  const real = at(Math.cos(now.angle), Math.sin(now.angle))
  const kept = arrow(MID, at(now.arrow[0], now.arrow[1]), 12)
  const trail = samples
    .slice(0, step + 1)
    .map((sample) => at(sample.arrow[0], sample.arrow[1]))
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 360 276"
      role="img"
      aria-label={label}
      fontSize="14"
      fill={ink}
    >
      <circle
        {...svgCircle(MID, UNIT)}
        fill="none"
        stroke={grid}
        strokeWidth="1.5"
        strokeDasharray="5 5"
      />
      <circle
        {...svgCircle(MID, 0.55 * UNIT)}
        fill="var(--study-soft)"
        stroke={ink}
        strokeWidth="1.5"
      />
      <polyline
        points={svgPoints(trail)}
        fill="none"
        stroke={blue}
        strokeWidth="1.5"
        opacity="0.55"
      />
      <line {...svgLine(MID, real)} stroke={orange} strokeWidth="6" />
      <circle {...svgCircle(real, 6)} fill={orange} />
      {kept && (
        <g fill={blue} stroke={blue}>
          <line {...kept.line} strokeWidth="3" />
          <polygon points={kept.head} stroke="none" />
        </g>
      )}
      <circle {...svgCircle(MID, 3.5)} />
    </svg>
  )
}

export default function GyroArrow({ mj }: { mj: MainModule }) {
  const [hertz, setHertz] = useState<(typeof rates)[number]>(100)
  const [rule, setRule] = useState<StepRule>("simple")
  const [bias, setBias] = useState(0)
  const sim = useMjModel(mj, gyroXml)
  const { step, reset, controls, setStep } = usePlayback(LAST, SAMPLE_SECONDS)
  const samples = useMemo(
    () => sim && readGyro(mj, sim, hertz, rule, bias * DEG),
    [mj, sim, hertz, rule, bias]
  )
  const rows = useMemo(() => samples?.map(gyroRow) ?? [], [samples])
  if (!samples) return null
  const [time, length, apart, turned, reading] = rows[step]!
  const end = rows[LAST]!
  const choices = [
    {
      name: "자이로를 읽는 횟수",
      options: rates.map((value) => ({ value, label: `1초에 ${value}번` })),
      chosen: hertz,
      choose: (value: number) => setHertz(value as 100 | 1000),
    },
    {
      name: "화살표를 돌리는 규칙",
      options: rules,
      chosen: rule,
      choose: (value: string) => setRule(value as StepRule),
    },
    {
      name: "자이로의 바이어스",
      options: biases.map((value) => ({ value, label: `${value} °/s` })),
      chosen: bias,
      choose: (value: number) => setBias(value),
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
                ;(choose as (value: number | string) => void)(value)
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
        label={`위에서 본 회전하는 로봇. ${text(time!)}초에 실제로 ${text(turned!, 1)}° 돌았고, 프로그램의 화살표는 길이가 ${text(length!, 4)}이며 각도는 ${text(apart!)}° 다릅니다.`}
      />
      <p className="key">
        <span className="real">굵은 선</span>은 MuJoCo의 로봇이 실제로 보는
        방향, <span className="kept">화살표</span>는 프로그램이 자이로로 계산한
        방향입니다.
      </p>
      {controls}
      <div className="mj-readout">
        <strong>
          {text(time!)}초 · 실제로 돈 각도 {text(turned!, 1)}°
        </strong>
        <dl>
          {(
            [
              ["자이로가 읽은 값", `${text(reading!, 1)} °/s`],
              ["화살표의 길이", text(length!, 4)],
              ["화살표의 각도 − 실제 각도", `${text(apart!)}°`],
              ["10초 뒤 화살표의 길이", text(end[1]!, 4)],
              ["10초 뒤 각도의 차이", `${text(end[2]!)}°`],
            ] as const
          ).map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <LessonData
        title="화살표는 언제 1 % 길어질까요?"
        description="프로그램이 계산한 화살표의 길이를 시간에 따라 표시합니다. 처음 길이는 1입니다."
        columns={columns}
        rows={rows}
        step={step}
        onSeek={setStep}
      />
      <style jsx>{`
        .key {
          margin: 0;
          font-size: 0.88rem;
        }
        .real {
          color: var(--study-orange);
          font-weight: 600;
        }
        .kept {
          color: var(--study-blue);
          font-weight: 600;
        }
        dl {
          margin: 0.25rem 0 0;
        }
        dl div {
          display: flex;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0.12rem 0;
        }
        dd {
          margin: 0;
          font-weight: 600;
          white-space: nowrap;
        }
      `}</style>
    </>
  )
}
