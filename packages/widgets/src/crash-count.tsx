"use client"

/**
 * Table V of arXiv:2109.01365v6 as flights: 75 dots per controller, the crashed ones in red,
 * and the mean error with and without the 5 m that the paper counts for each crash.
 */

import { useId, useState } from "react"

import {
  CONDITIONS,
  FLIGHTS,
  withoutCrashes,
  type Condition,
} from "@workspace/kinematics/quadrotor-tracking"

import { FrictionFigure, Legend, RadioChoices, fmt } from "./friction-shared"
import { svgNum } from "./svg-number"

const conditions = [
  { value: "ideal", label: "모델과 같음" },
  { value: "late10", label: "10 ms 늦음" },
  { value: "late30", label: "30 ms 늦음" },
  { value: "late50", label: "50 ms 늦음" },
  { value: "mass", label: "30% 무거움" },
  { value: "force", label: "15 N으로 밀림" },
  { value: "moment", label: "0.3 N·m로 비틀림" },
] as const satisfies readonly { value: Condition; label: string }[]

const controllers = [
  { key: "nmpc", name: "NMPC" },
  { key: "dfbc", name: "DFBC" },
] as const

/** Longest bar: the largest mean of the table, in metres. */
const LONGEST = 3.48

function Flights({
  name,
  cell,
}: {
  name: string
  cell: readonly [number, number]
}) {
  const { crashed, mean } = withoutCrashes(cell)
  const bars = [
    { label: "추락을 5 m로 센 평균", value: cell[0], tone: "all" },
    { label: "추락하지 않은 비행의 평균", value: mean, tone: "rest" },
  ]
  return (
    <div className="flights">
      <p>
        <b>{name}</b> 75번 중 <b>{crashed}번</b> 추락
      </p>
      <svg
        viewBox="0 0 300 192"
        role="img"
        aria-label={`${name}: 75번 중 ${crashed}번 추락했습니다. 추락을 5 m로 센 평균 위치 오차는 ${fmt(cell[0])} m, 추락하지 않은 비행의 평균은 ${fmt(mean)} m입니다.`}
      >
        {Array.from({ length: FLIGHTS }, (_, i) => (
          <circle
            key={i}
            className={i < crashed ? "crashed" : "flew"}
            cx={10 + 20 * (i % 15)}
            cy={10 + 20 * Math.floor(i / 15)}
            r="7"
          />
        ))}
        {bars.map(({ label, value, tone }, i) => (
          <g key={tone}>
            <text x="2" y={122 + 40 * i}>
              {label}
            </text>
            <rect
              className={tone}
              x="2"
              y={128 + 40 * i}
              width={svgNum((236 * value) / LONGEST)}
              height="14"
              rx="2"
            />
            <text
              className="value"
              x={svgNum(10 + (236 * value) / LONGEST)}
              y={140 + 40 * i}
            >
              {fmt(value)} m
            </text>
          </g>
        ))}
      </svg>
      <style jsx>{`
        .flights {
          padding: 0.6rem 0.75rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.5rem;
        }
        p {
          margin: 0 0 0.4rem;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 24rem;
          margin: 0 auto;
        }
        text {
          fill: var(--fr-muted);
          font-size: 12.5px;
          font-variant-numeric: tabular-nums;
        }
        .value {
          fill: currentColor;
          font-weight: 600;
        }
        .flew {
          fill: color-mix(in srgb, var(--fr-normal) 35%, var(--fr-gap));
          stroke: var(--fr-normal);
        }
        .crashed {
          fill: var(--fr-slip);
        }
        .all {
          fill: var(--fr-weight);
        }
        .rest {
          fill: var(--fr-normal);
        }
      `}</style>
    </div>
  )
}

export function CrashCount() {
  const id = useId()
  const [condition, setCondition] = useState<Condition>("ideal")
  const row = CONDITIONS[condition]
  return (
    <FrictionFigure label="두 드론 제어기의 추락과 위치 오차 비교">
      <RadioChoices
        name={`${id}-condition`}
        label="조건"
        value={condition}
        options={conditions}
        onChange={setCondition}
      />
      <div className="pair">
        {controllers.map(({ key, name }) => (
          <Flights key={key} name={name} cell={row[key]} />
        ))}
      </div>
      <Legend
        items={[
          { tone: "normal", label: "끝까지 난 비행" },
          { tone: "slip", label: "추락한 비행" },
        ]}
      />
      <style jsx>{`
        .pair {
          display: grid;
          gap: 0.6rem;
          margin-top: 0.6rem;
        }
        .pair > :global(*) {
          min-width: 0;
        }
        @container (min-width: 560px) {
          .pair {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
