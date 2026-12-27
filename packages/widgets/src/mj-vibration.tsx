"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState } from "react"
import { LessonData } from "./lesson-data"
import {
  LAST,
  SAMPLE_SECONDS,
  TARGET,
  plans,
  runShaft,
  shaftRow,
  shaftXml,
  toolRange,
  type Plan,
  type ShaftSample,
} from "./mj-vibration-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const orange = "var(--study-orange)"
const ink = "var(--study-ink)"
const grid = "var(--study-line)"
const faint = "var(--study-grid)"
const DEG = Math.PI / 180
const choices: { value: Plan; label: string }[] = [
  { value: "once", label: "한 번에 60°" },
  { value: "twice", label: "30°씩 두 번" },
  { value: "four", label: "15°씩 네 번" },
]
const columns = [
  { label: "시간", unit: "초", digits: 2 },
  { label: "공구의 각도", unit: "°", digits: 1 },
  { label: "팔의 각도", unit: "°", digits: 1 },
  { label: "명령", unit: "°", digits: 0 },
]

const text = (value: number, digits = 1) =>
  formatValue(value, digits).replace("-", "−")

type Pair = [number, number]
/** The dial: its centre and the length of the longest hand. */
const HUB: Pair = [180, 122]
const REACH = 96
const hand = (degrees: number, length: number): Pair => [
  HUB[0] + length * Math.cos(degrees * DEG),
  HUB[1] - length * Math.sin(degrees * DEG),
]
/** The plot below the dial: 0 to 3 s and -30 to 150 degrees. */
const LEFT = 44
const RIGHT = 350
const TOP = 150
const BOTTOM = 300
const px = (seconds: number) => LEFT + ((RIGHT - LEFT) * seconds) / 3
const py = (degrees: number) => BOTTOM - ((BOTTOM - TOP) * (degrees + 30)) / 180

function Picture({
  samples,
  step,
  label,
}: {
  samples: ShaftSample[]
  step: number
  label: string
}) {
  const now = samples[step]!
  const trace = (pick: (sample: ShaftSample) => number) =>
    svgPoints(
      samples.map((sample): Pair => [px(sample.time), py(pick(sample))])
    )
  // The command jumps, so its line has a corner at every change.
  const stairs: Pair[] = []
  samples.forEach((sample, i) => {
    if (i > 0 && sample.command !== samples[i - 1]!.command)
      stairs.push([px(samples[i - 1]!.time), py(sample.command)])
    stairs.push([px(sample.time), py(sample.command)])
  })
  const arc = Array.from({ length: 41 }, (_, i) => hand(-10 + 4 * i, REACH + 6))
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 360 326"
      role="img"
      aria-label={label}
      fontSize="13"
      fill={ink}
    >
      <polyline
        points={svgPoints(arc)}
        fill="none"
        stroke={grid}
        strokeWidth="1"
      />
      {[0, 60, 120].map((mark) => (
        <g key={mark}>
          <line
            {...svgLine(hand(mark, REACH), hand(mark, REACH + 12))}
            stroke={grid}
            strokeWidth="1.5"
          />
          <text
            x={svgNum(hand(mark, REACH + 24)[0])}
            y={svgNum(hand(mark, REACH + 24)[1] + 5)}
            textAnchor="middle"
          >
            {mark}°
          </text>
        </g>
      ))}
      <line
        {...svgLine(HUB, hand(now.command, REACH))}
        stroke={ink}
        strokeWidth="2"
        strokeDasharray="5 5"
      />
      <line
        {...svgLine(HUB, hand(now.arm, 0.62 * REACH))}
        stroke={blue}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <line
        {...svgLine(HUB, hand(now.tool, REACH))}
        stroke={orange}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle {...svgCircle(hand(now.tool, REACH), 5.5)} fill={orange} />
      <circle {...svgCircle(HUB, 5)} />
      {[0, 60, 120].map((degrees) => (
        <g key={degrees}>
          <line
            {...svgLine([LEFT, py(degrees)], [RIGHT, py(degrees)])}
            stroke={degrees === 60 ? grid : faint}
            strokeWidth="1"
          />
          <text x={LEFT - 6} y={svgNum(py(degrees) + 4.5)} textAnchor="end">
            {degrees}°
          </text>
        </g>
      ))}
      {[0, 1, 2, 3].map((seconds) => (
        <text
          key={seconds}
          x={svgNum(px(seconds))}
          y={BOTTOM + 18}
          textAnchor={seconds === 3 ? "end" : "middle"}
        >
          {seconds === 3 ? "3초" : seconds}
        </text>
      ))}
      <polyline
        points={svgPoints(stairs)}
        fill="none"
        stroke={ink}
        strokeWidth="1.5"
        strokeDasharray="5 4"
      />
      <polyline
        points={trace((sample) => sample.arm)}
        fill="none"
        stroke={blue}
        strokeWidth="1.5"
      />
      <polyline
        points={trace((sample) => sample.tool)}
        fill="none"
        stroke={orange}
        strokeWidth="2.5"
      />
      <line
        {...svgLine([px(now.time), TOP], [px(now.time), BOTTOM])}
        stroke={grid}
        strokeWidth="1"
      />
      <circle
        {...svgCircle([px(now.time), py(now.tool)], 5)}
        fill={orange}
        stroke="var(--study-bg)"
        strokeWidth="1.5"
      />
    </svg>
  )
}

export default function ShaftCommand({ mj }: { mj: MainModule }) {
  const [plan, setPlan] = useState<Plan>("once")
  const sim = useMjModel(mj, shaftXml)
  const { step, reset, controls, setStep } = usePlayback(LAST, SAMPLE_SECONDS)
  const samples = useMemo(() => sim && runShaft(mj, sim, plan), [mj, sim, plan])
  const rows = useMemo(() => samples?.map(shaftRow) ?? [], [samples])
  if (!samples) return null
  const now = samples[step]!
  const { from, low, high } = toolRange(samples, plan)
  const times = plans[plan].map(({ time }) => formatValue(time, 3)).join(", ")
  return (
    <>
      <div className="mj-row" role="group" aria-label="명령을 보내는 방법">
        명령
        {choices.map(({ value, label }) => (
          <button
            type="button"
            key={value}
            aria-pressed={plan === value}
            onClick={() => {
              setPlan(value)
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
        label={`축 방향에서 본 팔과 공구, 그리고 3초 동안의 각도 그래프. ${text(now.time, 2)}초에 명령은 ${text(now.command, 0)}°, 팔은 ${text(now.arm)}°, 공구는 ${text(now.tool)}°입니다. 마지막 명령 뒤 공구는 ${text(low)}°와 ${text(high)}° 사이에 있습니다.`}
      />
      <p className="key">
        <span className="tool">주황색</span>은 공구,{" "}
        <span className="arm">파란색</span>은 팔, 점선은 명령입니다.
      </p>
      {controls}
      <div className="mj-readout">
        <strong>
          {text(now.time, 2)}초 · 공구 {text(now.tool)}°
        </strong>
        <dl>
          {(
            [
              ["명령 시각", `${times}초`],
              ["지금의 명령", `${text(now.command, 0)}°`],
              ["팔의 각도", `${text(now.arm)}°`],
              [
                `${formatValue(from, 3)}초부터 공구의 범위`,
                `${text(low)}° ~ ${text(high)}°`,
              ],
              [
                `${TARGET}°에서 가장 멀어진 양`,
                `${text(Math.max(high - TARGET, TARGET - low))}°`,
              ],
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
        title="공구는 언제 60°에 머물까요?"
        description="MuJoCo가 계산한 공구의 각도, 팔의 각도와 명령을 3초 동안 표시합니다."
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
        .tool {
          color: var(--study-orange);
          font-weight: 600;
        }
        .arm {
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
          text-align: right;
        }
      `}</style>
    </>
  )
}
