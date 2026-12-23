"use client"

/**
 * What the first exercise of the lesson held back: motor 1 is switched off while motor 2
 * folds the elbow. The two masses share the angular momentum about joint 1 in a new way,
 * but its sum stays. When motor 1 holds the speed instead, the slope of the sum is its torque.
 */

import { useId, useMemo, useState } from "react"

import {
  foldArm,
  kineticEnergy,
  massPositions,
  unitArm,
  type FoldSample,
  type Pair,
} from "@workspace/kinematics/lagrangian"

import { ArmDrawing, Ledger, TorqueArc } from "./arm-parts"
import {
  DEG,
  FrictionFigure,
  Playback,
  RadioChoices,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { PointLegend } from "./point-legend"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const motors = { off: "끔", held: "1 rad/s로 지킴" } as const
type Motor = keyof typeof motors

/** Speed of joint 2 in rad/s, and the momentum that gives joint 1 the speed 1 at 90 degrees. */
const ELBOW_SPEED = 1
const MOMENTUM = 4
/** Pictures from the straight arm to the folded one: 2 degrees each. */
const COUNT = 90
const SECONDS = Math.PI / ELBOW_SPEED

const runs: Record<Motor, FoldSample[]> = {
  off: foldArm({ momentum: MOMENTUM }, ELBOW_SPEED, COUNT, unitArm),
  held: foldArm({ held: 1 }, ELBOW_SPEED, COUNT, unitArm),
}

const text = (value: number, digits = 2) => fmt(value, digits).replace("-", "−")
const total = ({ momenta: [first, second] }: FoldSample) => first + second

const SCALE = 58
const at = ([x, y]: Pair): [number, number] => [82 + SCALE * x, 124 - SCALE * y]
const poseOf = ({ theta }: FoldSample) => [
  at([0, 0]),
  ...massPositions(theta, unitArm).map(at),
]

/** The arm from above, with faint arms at every 30 degrees of the elbow so far. */
function Picture({
  run,
  step,
  motor,
}: {
  run: readonly FoldSample[]
  step: number
  motor: Motor
}) {
  const now = run[step]!
  const path = run.slice(0, step + 1).map((sample) => poseOf(sample)[2]!)
  return (
    <svg
      viewBox="0 0 340 204"
      role="img"
      aria-label={`위에서 본 책상 위의 팔. 팔꿈치 각도 ${2 * step}도, joint 1의 각도 ${fmt(now.theta[0] / DEG, 0)}도, 속도 ${fmt(now.speed[0])} rad/s, 모터 1의 토크 ${text(now.torque)} N·m.`}
    >
      <rect className="table" x="3" y="3" width="334" height="198" rx="12" />
      {run
        .filter((_, i) => i % 15 === 0 && i < step)
        .map((sample) => (
          <ArmDrawing key={sample.t} points={poseOf(sample)} opacity={0.16} />
        ))}
      <polyline className="path" points={svgPoints(path)} />
      <ArmDrawing points={poseOf(now)} />
      <TorqueArc center={at([0, 0])} torque={now.torque} />
      <text className="view" x="326" y="24" textAnchor="end">
        위에서 본 책상
      </text>
      <text className="name" x="226" y="62">
        joint 1
      </text>
      <text className="value" x="226" y="82">
        {fmt(now.speed[0])} rad/s
      </text>
      <text className="torque" x="226" y="102">
        {motor === "off" ? "모터 꺼짐" : `${text(now.torque)} N·m`}
      </text>
      <text className="name" x="226" y="142">
        joint 2
      </text>
      <text className="value" x="226" y="162">
        {fmt(ELBOW_SPEED)} rad/s
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0.5rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
        .table {
          fill: color-mix(in srgb, currentColor 5%, transparent);
          stroke: var(--fr-border);
        }
        .path {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
          stroke-dasharray: 2 4;
        }
        .view {
          fill: var(--fr-muted);
        }
        .name {
          font-weight: 600;
        }
        .value {
          font-size: 15px;
          font-weight: 700;
        }
        .torque {
          fill: var(--fr-accent);
          font-size: 15px;
          font-weight: 700;
        }
      `}</style>
    </svg>
  )
}

const plotX = (degrees: number) => 36 + (292 * degrees) / 180
const plotY = (momentum: number) => 156 - 15.5 * momentum

/** The part of each mass, one above the other. The upper edge is the sum. */
function Shares({
  run,
  step,
  motor,
}: {
  run: readonly FoldSample[]
  step: number
  motor: Motor
}) {
  const place = (i: number, momentum: number) =>
    [plotX((180 * i) / COUNT), plotY(momentum)] as const
  const first = run.map(({ momenta }, i) => place(i, momenta[0]))
  const sum = run.map((sample, i) => place(i, total(sample)))
  const floor = run.map((_, i) => place(i, 0))
  const area = (
    upper: readonly (readonly [number, number])[],
    lower: readonly (readonly [number, number])[],
    end: number
  ) => svgPoints([...upper.slice(0, end), ...lower.slice(0, end).reverse()])
  const now = run[step]!
  const [x, top] = sum[step]!
  // The elbow turns 1 rad in 1 s, so the slope over its angle is the change in 1 s.
  const steep =
    (now.torque * (plotY(0) - plotY(1))) /
    ((plotX(1 / DEG) - plotX(0)) * ELBOW_SPEED)
  const half = 52 / Math.hypot(1, steep)
  const ends = [Math.max(plotX(0), x - half), Math.min(plotX(180), x + half)]
  return (
    <svg
      viewBox="0 0 340 196"
      role="img"
      aria-label={`joint 1 둘레의 각운동량. 추 1은 ${text(now.momenta[0])}, 추 2는 ${text(now.momenta[1])}, 합은 ${text(total(now))} kg·m²/s입니다.`}
    >
      <text className="title" x="8" y="16">
        각운동량 (kg·m²/s)
      </text>
      {[0, 2, 4, 6, 8].map((value) => (
        <g key={value}>
          <line
            className="grid"
            {...svgLine([plotX(0), plotY(value)], [plotX(180), plotY(value)])}
          />
          <text className="tick" x="28" y={plotY(value) + 4} textAnchor="end">
            {value}
          </text>
        </g>
      ))}
      {[0, 90, 180].map((degrees) => (
        <text
          key={degrees}
          className="tick"
          x={svgNum(plotX(degrees))}
          y="173"
          textAnchor={
            degrees === 0 ? "start" : degrees === 180 ? "end" : "middle"
          }
        >
          {degrees}°
        </text>
      ))}
      <text className="tick" x={plotX(90)} y="190" textAnchor="middle">
        팔꿈치 각도
      </text>
      <g className="ahead">
        <polygon className="first" points={area(first, floor, COUNT + 1)} />
        <polygon className="second" points={area(sum, first, COUNT + 1)} />
      </g>
      <polygon className="first" points={area(first, floor, step + 1)} />
      <polygon className="second" points={area(sum, first, step + 1)} />
      <polyline className="sum" points={svgPoints(sum)} />
      {motor === "held" && (
        <line
          className="slope"
          {...svgLine(
            [ends[0]!, top + steep * (x - ends[0]!)],
            [ends[1]!, top - steep * (ends[1]! - x)]
          )}
        />
      )}
      <line className="now" {...svgLine([x, top], [x, plotY(0)])} />
      <circle className="point" {...svgCircle([x, top], 5)} />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0.5rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
        .title {
          font-weight: 600;
        }
        .tick {
          fill: var(--fr-muted);
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .first {
          fill: color-mix(in srgb, var(--fr-cone) 52%, var(--fr-gap));
        }
        .second {
          fill: color-mix(in srgb, var(--fr-tangent) 52%, var(--fr-gap));
        }
        .ahead {
          opacity: 0.35;
        }
        .sum {
          fill: none;
          stroke: currentColor;
          stroke-width: 2.5px;
        }
        .slope {
          stroke: var(--fr-accent);
          stroke-width: 4px;
          stroke-linecap: round;
        }
        .now {
          stroke: currentColor;
          stroke-width: 1.5px;
        }
        .point {
          fill: currentColor;
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
      `}</style>
    </svg>
  )
}

export function FreeShoulder() {
  const id = useId()
  const [motor, setMotor] = useState<Motor>("off")
  const run = runs[motor]
  const { step, reset, controls } = usePlayback(COUNT, SECONDS / COUNT)
  const now = run[step]!
  const energy = useMemo(
    () => kineticEnergy(now.theta, now.speed, unitArm),
    [now]
  )
  return (
    <FrictionFigure label="모터 1을 끈 팔 실습">
      <RadioChoices
        name={`${id}-motor`}
        label="모터 1"
        value={motor}
        options={(Object.keys(motors) as Motor[]).map((value) => ({
          value,
          label: motors[value],
        }))}
        onChange={(next) => {
          setMotor(next)
          reset()
        }}
      />
      <div className="layout">
        <Picture run={run} step={step} motor={motor} />
        <div>
          <Shares run={run} step={step} motor={motor} />
          <PointLegend
            items={[
              { tone: "cone", label: "추 1의 몫" },
              { tone: "tangent", label: "추 2의 몫" },
              ...(motor === "held"
                ? [
                    {
                      tone: "accent" as const,
                      label: "합의 기울기",
                      shape: "line" as const,
                    },
                  ]
                : []),
            ]}
          />
        </div>
      </div>
      <Playback>{controls}</Playback>
      <Ledger
        items={[
          { term: "추 1", value: text(now.momenta[0]), tone: "cone" },
          "+",
          { term: "추 2", value: text(now.momenta[1]), tone: "tangent" },
          "=",
          { term: "합 (kg·m²/s)", value: text(total(now)) },
        ]}
      />
      <div className="numbers">
        <Verdict tone="neutral">
          {motor === "off"
            ? "합이 변하지 않습니다. 추 2가 잃은 만큼 추 1이 얻습니다."
            : `합이 1초에 ${text(now.torque)}씩 변합니다. 모터 1의 토크와 같습니다.`}
        </Verdict>
        <Values
          items={[
            ["시각", `${fmt(now.t)}초`],
            ["팔꿈치 각도", `${2 * step}°`],
            ["joint 1의 각도", `${fmt(now.theta[0] / DEG, 0)}°`],
            ["운동에너지", `${fmt(energy)} J`],
          ]}
        />
      </div>
      <style jsx>{`
        .numbers {
          margin-top: 0.75rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        @container (min-width: 640px) {
          .layout {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            align-items: start;
            gap: 1.25rem;
          }
          .numbers {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            align-items: center;
            gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
