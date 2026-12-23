"use client"

/**
 * Two rotors on one elastic shaft, turned by hand and let go. Released in the shape of a mode
 * both follow one cosine; released any other way the motion is the sum of two cosines with two
 * frequencies (vibration.ts, x'' = -A x and x(t) = cos(sqrt(A) t) x0).
 */

import { useMemo, useState } from "react"

import {
  freeRotors,
  modeParts,
  modeWeights,
  modes,
  rotorMatrix,
  type Vec2,
} from "@workspace/kinematics/vibration"

import {
  Choices,
  DEG,
  FrictionFigure,
  Legend,
  Playback,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"
import { text } from "./vibration-parts"

const A = rotorMatrix()
const { omegas, ratios } = modes(A)
const PERIODS = [(2 * Math.PI) / omegas[0], (2 * Math.PI) / omegas[1]] as const

const SECONDS = 2
const STEP = 0.01
const COUNT = SECONDS / STEP
/** The dials show the angles this many times larger. */
const ZOOM = 3

const STARTS = {
  one: { label: "1번만 10°", x0: [10, 0] },
  slow: { label: "모드 1", x0: [5, 5 * ratios[0]] },
  fast: { label: "모드 2", x0: [5, 5 * ratios[1]] },
} as const satisfies Record<string, { label: string; x0: Vec2 }>
type Start = keyof typeof STARTS
const START_CHOICES = (Object.keys(STARTS) as Start[]).map((value) => ({
  value,
  label: STARTS[value].label,
}))

const MOMENTS = ["0.25", "0.39", "0.50", "1.02"] as const
const MOMENT_CHOICES = MOMENTS.map((value) => ({
  value,
  label: `${value}초`,
}))

type Pair = [number, number]
type Trace = readonly Pair[]

/* --------------------------------- The two dials --------------------------------- */

const CENTERS: readonly Pair[] = [
  [118, 74],
  [252, 74],
]
const RADIUS = 46

function Dials({ angles, label }: { angles: Vec2; label: string }) {
  const tip = (center: Pair, degrees: number, radius: number): Pair => [
    center[0] - radius * Math.sin(ZOOM * degrees * DEG),
    center[1] - radius * Math.cos(ZOOM * degrees * DEG),
  ]
  return (
    <svg viewBox="0 0 340 152" role="img" aria-label={label}>
      <text className="hint" x={332} y={13} textAnchor="end">
        바늘은 각도를 {ZOOM}배로 키운 그림
      </text>
      <rect className="wall" x={10} y={38} width={12} height={72} />
      <line
        className="shaft"
        {...svgLine([22, 74], [CENTERS[0]![0] - RADIUS, 74])}
      />
      <line
        className="shaft"
        {...svgLine(
          [CENTERS[0]![0] + RADIUS, 74],
          [CENTERS[1]![0] - RADIUS, 74]
        )}
      />
      {CENTERS.map((center, i) => (
        <g key={i}>
          <circle className="disc" {...svgCircle(center, RADIUS)} />
          <line
            className="zero"
            {...svgLine(
              [center[0], center[1] - RADIUS - 5],
              [center[0], center[1] - RADIUS + 9]
            )}
          />
          <line
            className={i === 0 ? "hand first" : "hand second"}
            {...svgLine(center, tip(center, angles[i]!, RADIUS - 5))}
          />
          <circle className="hub" {...svgCircle(center, 4)} />
          <text x={center[0]} y={144} textAnchor="middle">
            {i + 1}번 {text(angles[i]!, 2)}°
          </text>
        </g>
      ))}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 26rem;
          margin: 0.25rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
        .hint {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        .wall {
          fill: var(--fr-faint);
        }
        .shaft {
          stroke: var(--fr-weight);
          stroke-width: 5px;
        }
        .disc {
          fill: color-mix(in srgb, var(--fr-faint) 30%, transparent);
          stroke: var(--fr-weight);
          stroke-width: 1.5px;
        }
        .zero {
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
        }
        .hand {
          stroke-width: 5px;
          stroke-linecap: round;
        }
        .first {
          stroke: var(--fr-accent);
        }
        .second {
          stroke: var(--fr-tangent);
        }
        .hub {
          fill: var(--fr-weight);
        }
      `}</style>
    </svg>
  )
}

/* ------------------------------ Angles against time ------------------------------ */

const LEFT = 40
const RIGHT = 332
const TOP = 8
const BOTTOM = 122
const SPAN = 11

function Chart({
  first,
  second,
  time,
  dashed,
  label,
}: {
  first: Trace
  second: Trace
  time: number
  /** Parts of one angle: both curves take its colour, and the second one is dashed. */
  dashed?: boolean
  label: string
}) {
  const x = (t: number) => LEFT + ((RIGHT - LEFT) * t) / SECONDS
  const y = (degrees: number) =>
    (TOP + BOTTOM) / 2 - ((BOTTOM - TOP) / 2) * (degrees / SPAN)
  const line = (trace: Trace) =>
    svgPoints(trace.map(([t, degrees]): Pair => [x(t), y(degrees)]))
  const at = Math.round(time / STEP)
  return (
    <svg viewBox="0 0 340 146" role="img" aria-label={label}>
      {[-10, 0, 10].map((degrees) => (
        <g key={degrees}>
          <line
            className="grid"
            {...svgLine([LEFT, y(degrees)], [RIGHT, y(degrees)])}
          />
          <text x={LEFT - 5} y={svgNum(y(degrees) + 4.5)} textAnchor="end">
            {text(degrees, 0)}°
          </text>
        </g>
      ))}
      {[0, 0.5, 1, 1.5, 2].map((t) => (
        <text
          key={t}
          x={svgNum(x(t))}
          y={BOTTOM + 18}
          textAnchor={t === 2 ? "end" : "middle"}
        >
          {t === 2 ? "2초" : t}
        </text>
      ))}
      <polyline
        className={dashed ? "first dashed" : "second"}
        points={line(second)}
      />
      <polyline className="first" points={line(first)} />
      <line
        className="cursor"
        {...svgLine([x(time), TOP], [x(time), BOTTOM])}
      />
      <circle
        className={dashed ? "dot first-dot" : "dot second-dot"}
        {...svgCircle([x(time), y(second[at]![1])], 4.5)}
      />
      <circle
        className="dot first-dot"
        {...svgCircle([x(time), y(first[at]![1])], 4.5)}
      />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0.25rem auto 0;
        }
        text {
          fill: var(--fr-muted);
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
        .grid {
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        polyline {
          fill: none;
          stroke-width: 2.25px;
          stroke-linejoin: round;
        }
        .first {
          stroke: var(--fr-accent);
        }
        .second {
          stroke: var(--fr-tangent);
        }
        .dashed {
          stroke-dasharray: 5 4;
        }
        .cursor {
          stroke: var(--fr-muted);
          stroke-width: 1px;
        }
        .dot {
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        .first-dot {
          fill: var(--fr-accent);
        }
        .second-dot {
          fill: var(--fr-tangent);
        }
      `}</style>
    </svg>
  )
}

/* ---------------------------------- The exercise ---------------------------------- */

export function ModeShapes() {
  const [start, setStart] = useState<Start>("one")
  const { step, reset, setStep, controls } = usePlayback(COUNT, 2 * STEP)
  const x0: Vec2 = STARTS[start].x0
  const traces = useMemo(() => {
    const times = Array.from({ length: COUNT + 1 }, (_, i) => i * STEP)
    const parts = times.map((t) => modeParts(A, x0, t))
    return {
      first: times.map((t): Pair => [t, freeRotors(A, x0, t)[0]]),
      second: times.map((t): Pair => [t, freeRotors(A, x0, t)[1]]),
      slow: times.map((t, i): Pair => [t, parts[i]![0][0]]),
      fast: times.map((t, i): Pair => [t, parts[i]![1][0]]),
    }
  }, [x0])

  const time = step * STEP
  const now = freeRotors(A, x0, time)
  const [slow, fast] = modeParts(A, x0, time)
  const weights = modeWeights(A, x0)
  const moment = MOMENTS.find((value) => Number(value) === time) ?? null
  const verdict =
    start === "one"
      ? `두 회전체가 서로 다른 박자로 움직입니다. 이 운동은 ${fmt(PERIODS[0])}초마다 되풀이되는 모드 1과 ${fmt(PERIODS[1])}초마다 되풀이되는 모드 2의 합입니다.`
      : start === "slow"
        ? `두 회전체가 같은 쪽으로 함께 움직이고, ${fmt(PERIODS[0])}초마다 처음 모양으로 돌아옵니다. 2번은 언제나 1번의 ${fmt(ratios[0], 3)}배입니다.`
        : `두 회전체가 반대쪽으로 움직이고, ${fmt(PERIODS[1])}초마다 처음 모양으로 돌아옵니다. 2번은 언제나 1번의 ${text(ratios[1], 3)}배입니다.`
  return (
    <FrictionFigure label="두 회전체의 진동 모드 실습">
      <Choices
        label="놓는 모양"
        value={start}
        options={START_CHOICES}
        onChange={(value) => {
          setStart(value)
          reset()
        }}
      />
      <Choices
        label="시각"
        value={moment}
        options={MOMENT_CHOICES}
        onChange={(value) => setStep(Math.round(Number(value) / STEP))}
      />
      <div className="layout">
        <div>
          <Dials
            angles={now}
            label={`축 방향에서 본 두 회전체. ${fmt(time)}초에 1번은 ${text(now[0], 2)}°, 2번은 ${text(now[1], 2)}°입니다. 바늘은 각도를 ${ZOOM}배로 키워 그렸습니다.`}
          />
          <Chart
            first={traces.first}
            second={traces.second}
            time={time}
            label={`두 회전체의 각도를 시간에 따라 그린 그래프. ${verdict}`}
          />
          <Legend
            items={[
              { tone: "accent", label: "1번 회전체", shape: "line" },
              { tone: "tangent", label: "2번 회전체", shape: "line" },
            ]}
          />
          {start === "one" && (
            <>
              <Chart
                first={traces.slow}
                second={traces.fast}
                time={time}
                dashed
                label={`1번 회전체의 각도를 이루는 두 부분. ${fmt(time)}초에 모드 1의 몫은 ${text(slow[0], 2)}°, 모드 2의 몫은 ${text(fast[0], 2)}°입니다.`}
              />
              <Legend
                items={[
                  { tone: "accent", label: "1번의 모드 1 몫", shape: "line" },
                  { tone: "accent", label: "1번의 모드 2 몫", shape: "dash" },
                ]}
              />
            </>
          )}
          <Playback>{controls}</Playback>
        </div>
        <div>
          <Verdict tone="neutral">{verdict}</Verdict>
          <Values
            items={[
              ["시각", `${fmt(time)}초`],
              ["1번 회전체", `${text(now[0], 2)}°`],
              ["2번 회전체", `${text(now[1], 2)}°`],
              [
                "모드 1의 몫 (1번, 2번)",
                `${text(slow[0], 2)}°, ${text(slow[1], 2)}°`,
              ],
              [
                "모드 2의 몫 (1번, 2번)",
                `${text(fast[0], 2)}°, ${text(fast[1], 2)}°`,
              ],
              [
                "처음에 든 양 (모드 1, 모드 2)",
                `${text(weights[0], 2)}°, ${text(weights[1], 2)}°`,
              ],
            ]}
          />
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.75rem;
          margin-top: 0.25rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
            align-items: center;
            column-gap: 1.5rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
