"use client"

/**
 * An arrow of length 1 is turned once around in equal small steps. The reader chooses the size
 * of a step and the rule of a step, and sees the tip leave the circle with the simplest rule:
 * each step is one leg of a right triangle, so the new arrow is its longest side.
 */

import { useId, useMemo, useState } from "react"
import {
  turnBySteps,
  type StepRule,
  type Vec2,
} from "@workspace/kinematics/small-rotations"
import {
  DEG,
  FrictionFigure,
  Legend,
  Playback,
  RadioChoices,
  Values,
  Verdict,
  arrow,
  fmt,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const SIZES = [
  { value: "10", label: "10°씩 36걸음" },
  { value: "1", label: "1°씩 360걸음" },
  { value: "0.1", label: "0.1°씩 3600걸음" },
] as const
type Size = (typeof SIZES)[number]["value"]

const RULES: { value: StepRule; label: string }[] = [
  { value: "simple", label: "직각으로 옮기기" },
  { value: "normalized", label: "길이만 다시 1로" },
  { value: "half", label: "반각 걸음" },
  { value: "exact", label: "정확한 회전" },
]

/** Pixels for the length 1, and the place of the centre. */
const UNIT = 84
const MID = 170
const at = ([x, y]: Vec2): [number, number] => [MID + UNIT * x, MID - UNIT * y]
/** Seconds that one turn takes on the screen. */
const TURN_SECONDS = 9

function Drawing({
  points,
  step,
  rightAngle,
  label,
}: {
  points: Vec2[]
  step: number
  /** Mark the right angle between the old arrow and the step. */
  rightAngle: boolean
  label: string
}) {
  const origin = at([0, 0])
  const tip = points[step]!
  const before = step > 0 ? points[step - 1]! : null
  const end = points[points.length - 1]!
  const shape = arrow(origin, at(tip), 11)
  // A small square at the old tip, between the old arrow and the step.
  const corner =
    before &&
    (() => {
      const length = Math.hypot(before[0], before[1])
      const back: Vec2 = [-before[0] / length, -before[1] / length]
      const side: Vec2 = [-back[1], back[0]]
      const s = 9 / UNIT
      const p = (a: number, b: number): Vec2 => [
        before[0] + s * (a * back[0] + b * side[0]),
        before[1] + s * (a * back[1] + b * side[1]),
      ]
      return svgPoints([p(1, 0), p(1, -1), p(0, -1)].map(at))
    })()
  return (
    <svg viewBox="0 0 340 340" role="img" aria-label={label}>
      <line className="axis" {...svgLine([12, MID], [328, MID])} />
      <line className="axis" {...svgLine([MID, 12], [MID, 328])} />
      <circle className="unit" {...svgCircle(origin, UNIT)} />
      <polyline className="later" points={svgPoints(points.map(at))} />
      <polyline
        className="trail"
        points={svgPoints(points.slice(0, step + 1).map(at))}
      />
      <circle className="end" {...svgCircle(at(end), 5.5)} />
      {before && (
        <>
          <line className="old" {...svgLine(origin, at(before))} />
          <line className="hop" {...svgLine(at(before), at(tip))} />
          {rightAngle && corner && (
            <polyline className="corner" points={corner} />
          )}
        </>
      )}
      {shape && (
        <g className="now">
          <line {...shape.line} />
          <polygon points={shape.head} />
        </g>
      )}
      <circle className="hub" cx={MID} cy={MID} r="3" />
      <text x={svgNum(MID + UNIT - 7)} y={MID + 17} textAnchor="end">
        출발
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 26rem;
          margin: 0.5rem auto 0;
        }
        text {
          fill: var(--fr-muted);
          font-size: 13px;
        }
        .axis {
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .unit {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
          stroke-dasharray: 5 5;
        }
        polyline {
          fill: none;
          stroke-linejoin: round;
          stroke-linecap: round;
        }
        .later {
          stroke: color-mix(in srgb, var(--fr-cone) 50%, transparent);
          stroke-width: 1.5px;
        }
        .trail {
          stroke: var(--fr-cone);
          stroke-width: 3px;
        }
        .end {
          fill: var(--fr-gap);
          stroke: var(--fr-cone);
          stroke-width: 2.5px;
        }
        .old {
          stroke: var(--fr-weight);
          stroke-width: 2px;
        }
        .hop {
          stroke: var(--fr-slip);
          stroke-width: 3px;
          stroke-linecap: round;
        }
        .corner {
          stroke: var(--fr-weight);
          stroke-width: 1.5px;
        }
        .now line {
          stroke: var(--fr-accent);
          stroke-width: 3px;
        }
        .now polygon,
        .hub {
          fill: var(--fr-accent);
        }
      `}</style>
    </svg>
  )
}

export function RotationSteps() {
  const id = useId()
  const [size, setSize] = useState<Size>("10")
  const [rule, setRule] = useState<StepRule>("simple")
  const steps = Math.round(360 / Number(size))
  const run = useMemo(
    () => turnBySteps(2 * Math.PI, steps, rule),
    [steps, rule]
  )
  const { step, reset, controls } = usePlayback(steps, TURN_SECONDS / steps)
  const length = run.lengths[step]!
  const turned = run.angles[step]! / DEG
  const finalLength = run.lengths[steps]!
  const finalAngle = run.angles[steps]! / DEG
  const short = 360 - finalAngle
  const grown = finalLength > 1.00005
  const late = short > 0.005
  const [from, to] = [run.points[Math.max(0, step - 1)]!, run.points[step]!]
  const hop = Math.hypot(to[0] - from[0], to[1] - from[1])
  const verdict = grown
    ? `한 바퀴 뒤 화살표의 길이는 ${fmt(finalLength, 4)}입니다. 처음보다 ${fmt(100 * (finalLength - 1), finalLength < 1.01 ? 2 : 1)} % 깁니다.`
    : late
      ? `길이는 1 그대로인데 한 바퀴에서 ${fmt(short, 2)}°가 모자랍니다.`
      : "길이도 각도도 맞습니다. 한 바퀴 뒤 출발한 자리로 돌아옵니다."
  return (
    <FrictionFigure label="작은 걸음으로 화살표를 한 바퀴 돌리는 실습">
      <RadioChoices
        name={`${id}-size`}
        label="한 걸음"
        value={size}
        options={SIZES}
        onChange={(value) => {
          setSize(value)
          reset()
        }}
      />
      <RadioChoices
        name={`${id}-rule`}
        label="규칙"
        value={rule}
        options={RULES}
        onChange={(value) => {
          setRule(value)
          reset()
        }}
      />
      <div className="layout">
        <div>
          <Drawing
            points={run.points}
            step={step}
            rightAngle={rule === "simple" || rule === "normalized"}
            label={`길이 1인 화살표를 ${size}°씩 ${steps}걸음 돌리는 그림. ${step}걸음 뒤 길이는 ${fmt(length, 4)}, 돈 각도는 ${fmt(turned, 2)}°입니다. ${verdict}`}
          />
          <Playback>{controls}</Playback>
          <Legend
            items={[
              { tone: "accent", label: "지금 화살표", shape: "line" },
              { tone: "slip", label: "방금 옮긴 걸음", shape: "line" },
              { tone: "cone", label: "끝이 지나는 길", shape: "line" },
              { tone: "muted", label: "길이 1인 원", shape: "dash" },
            ]}
          />
        </div>
        <div>
          <Verdict tone={grown ? "slip" : late ? "neutral" : "stick"}>
            {verdict}
          </Verdict>
          <Values
            items={[
              ["걸음", `${step} / ${steps}`],
              ["방금 옮긴 거리", fmt(hop, 4)],
              ["화살표의 길이", fmt(length, 4)],
              ["돈 각도", `${fmt(turned, 2)}°`],
              ["한 바퀴 뒤의 길이", fmt(finalLength, 4)],
              ["한 바퀴 뒤 돈 각도", `${fmt(finalAngle, 2)}°`],
            ]}
          />
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.75rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
