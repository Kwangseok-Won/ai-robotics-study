"use client"

import type { MainModule } from "@mujoco/mujoco"
import {
  buoyArrival,
  buoyPlace,
  channelSpeed,
  channelWidth,
  river,
} from "@workspace/kinematics/flow"
import { useMemo, useState } from "react"
import { LessonData } from "./lesson-data"
import {
  FRAME,
  POST,
  RADIUS,
  airPlace,
  ballRow,
  ballXml,
  letGo,
  postSpeed,
} from "./mj-flow-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const orange = "var(--study-orange)"
const ink = "var(--study-ink)"
const grey = "var(--study-muted)"
const masses = [5, 10, 20]
const starts = [
  { withAir: true, label: "공기와 같은 속도" },
  { withAir: false, label: "정지" },
]
const columns = [
  { label: "시간", unit: "초", digits: 2 },
  { label: "속도 차이", unit: "m/s", digits: 3 },
  { label: "공", unit: "m/s", digits: 3 },
  { label: "그 자리의 공기", unit: "m/s", digits: 3 },
  { label: "공의 위치", unit: "m", digits: 2 },
  { label: "공기의 위치", unit: "m", digits: 2 },
]

const UNIT = 76
const X = (metres: number) => 24 + UNIT * metres
const Y = (metres: number) => 102 - UNIT * metres
const V = (speed: number) => 316 - 88 * speed
const speedText = (speed: number) => `${formatValue(speed, 2)} m/s`

/** The air that starts with the ball leaves the channel after six seconds. */
const airTime = buoyArrival(river.length)
const airCurve = Array.from({ length: 61 }, (_, i) => {
  const t = (i * airTime) / 60
  return [t, channelSpeed(buoyPlace(t))] as const
})

export default function BallInTheWind({ mj }: { mj: MainModule }) {
  const [grams, setGrams] = useState(5)
  const [withAir, setWithAir] = useState(true)
  const sim = useMjModel(mj, ballXml(grams))
  const result = useMemo(
    () => sim && letGo(mj, sim, withAir),
    [mj, sim, withAir]
  )
  const last = (result?.samples.length ?? 1) - 1
  const { step, reset, controls, setStep } = usePlayback(last, FRAME)
  const rows = useMemo(() => result?.samples.map(ballRow) ?? [], [result])
  if (!result) return null
  const { samples, atPost } = result
  const now = samples[step]!
  const end = samples[last]!.t
  const seconds = Math.ceil(end)
  const T = (t: number) => 40 + (300 * t) / seconds
  const curve = samples.map(({ t, speed }) => [T(t), V(speed)] as const)
  const verdict = `${grams} g 공은 ${formatValue(end, 2)}초에 통로를 빠져나갑니다. 공기는 ${formatValue(airTime, 2)}초가 걸립니다.`
  const bank = (side: 1 | -1) =>
    [0, river.length].map(
      (x) => [X(x), Y((side * channelWidth(x)) / 2)] as const
    )
  const pick = (change: () => void) => () => {
    change()
    reset()
  }
  return (
    <>
      <div className="mj-row" role="group" aria-label="공의 질량">
        공의 질량
        {masses.map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={grams === value}
            onClick={pick(() => setGrams(value))}
          >
            {value} g
          </button>
        ))}
      </div>
      <div className="mj-row" role="group" aria-label="출발할 때의 속도">
        출발
        {starts.map((start) => (
          <button
            type="button"
            key={start.label}
            aria-pressed={withAir === start.withAir}
            onClick={pick(() => setWithAir(start.withAir))}
          >
            {start.label}
          </button>
        ))}
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 360 398"
        role="img"
        aria-label={`위에서 본 바람 통로와 속도 그래프. ${verdict} 말뚝 옆을 지날 때 공의 속도는 ${speedText(atPost)}, 말뚝의 값은 ${speedText(postSpeed)}입니다.`}
        fontSize="14"
        fill={ink}
      >
        <polygon
          points={svgPoints([...bank(1), ...bank(-1).reverse()])}
          fill="var(--study-blue-soft)"
        />
        <g stroke={ink} strokeWidth="2">
          {([1, -1] as const).map((side) => {
            const [from, to] = bank(side)
            return <line key={side} {...svgLine(from!, to!)} />
          })}
        </g>
        <line
          {...svgLine(
            [X(POST), Y(channelWidth(POST) / 2)],
            [X(POST), Y(-channelWidth(POST) / 2)]
          )}
          stroke={grey}
          strokeDasharray="3 4"
          strokeWidth="1.5"
        />
        <circle {...svgCircle([X(POST), Y(0)], 5.5)} fill={grey} />
        <text
          x={X(POST)}
          y={svgNum(Y(channelWidth(POST) / 2) - 7)}
          textAnchor="middle"
        >
          말뚝
        </text>
        {now.t <= airTime && (
          <circle
            {...svgCircle(
              [X(airPlace(now.t)[0]), Y(airPlace(now.t)[1])],
              UNIT * RADIUS
            )}
            fill="none"
            stroke={orange}
            strokeWidth="2.5"
            strokeDasharray="4 3"
          />
        )}
        <circle
          {...svgCircle([X(now.x), Y(now.y)], UNIT * RADIUS)}
          fill={blue}
          stroke="var(--study-bg)"
        />
        <text x="352" y="20" textAnchor="end" fontWeight="600">
          {formatValue(now.t, 1)}초
        </text>

        <text x="8" y="208" fontWeight="600">
          속도 (m/s)
        </text>
        {[0, 0.5, 1].map((speed) => (
          <g key={speed}>
            <line
              {...svgLine([40, V(speed)], [340, V(speed)])}
              stroke="var(--study-grid)"
            />
            <text x="32" y={svgNum(V(speed) + 5)} textAnchor="end" fill={grey}>
              {formatValue(speed, 1)}
            </text>
          </g>
        ))}
        {Array.from(
          { length: Math.floor(seconds / 2) + 1 },
          (_, i) => 2 * i
        ).map((t) => (
          <text
            key={t}
            x={svgNum(T(t))}
            y="335"
            textAnchor="middle"
            fill={grey}
          >
            {t + 2 > seconds ? `${t}초` : t}
          </text>
        ))}
        <g fill="none" strokeLinejoin="round">
          <line
            {...svgLine([40, V(postSpeed)], [340, V(postSpeed)])}
            stroke={grey}
            strokeWidth="2"
            strokeDasharray="2 4"
          />
          <polyline
            points={svgPoints(airCurve.map(([t, speed]) => [T(t), V(speed)]))}
            stroke={orange}
            strokeWidth="2.5"
            strokeDasharray="7 5"
          />
          <polyline
            points={svgPoints(curve)}
            stroke="var(--study-grid)"
            strokeWidth="2.5"
          />
          <polyline
            points={svgPoints(curve.slice(0, step + 1))}
            stroke={blue}
            strokeWidth="3"
          />
        </g>
        <circle
          {...svgCircle(curve[step]!, 5)}
          fill={blue}
          stroke="var(--study-bg)"
          strokeWidth="1.5"
        />
        <g fill="none" strokeWidth="3">
          <path d="M12 358h24" stroke={blue} />
          <path d="M136 358h24" stroke={orange} strokeDasharray="7 5" />
          <path d="M12 380h24" stroke={grey} strokeDasharray="2 4" />
        </g>
        <text x="42" y="363">
          MuJoCo의 공
        </text>
        <text x="166" y="363">
          함께 출발한 공기
        </text>
        <text x="42" y="385">
          말뚝의 풍속계
        </text>
      </svg>
      {controls}
      <div className="mj-readout">
        <strong>{verdict}</strong>
        <div>
          {formatValue(now.t, 1)}초에 공은 {speedText(now.speed)}, 그 자리의
          공기는 {speedText(now.air)}입니다.
        </div>
        <div>
          말뚝 옆을 지날 때 공은 {speedText(atPost)}, 말뚝의 값은{" "}
          {speedText(postSpeed)}입니다.
        </div>
      </div>
      <LessonData
        title="공과 공기의 속도는 언제 가장 크게 다를까요?"
        description="공이 있는 자리의 공기 속도에서 공의 속도를 뺀 값입니다. 공기는 이 차이가 있을 때만 공을 밉니다."
        columns={columns}
        rows={rows}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
