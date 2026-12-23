"use client"

/**
 * Three kinds of limits on a predicted output: Fig. 6 of Qin and Badgwell (2003, p. 754).
 * The figure may not be copied. This one calculates the penalties of its definitions for a
 * plan that heats a tank (packages/kinematics/src/output-limits.ts).
 */

import { useId, useState } from "react"

import {
  LIMIT,
  LIMIT_KINDS,
  MINUTES,
  NOW,
  counted,
  judgePlan,
  temperature,
  type LimitKind,
} from "@workspace/kinematics/output-limits"

import { Legend, RangeField, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgLine, svgNum, svgPoints } from "./svg-number"

const names: Record<LimitKind, string> = {
  hard: "하드 제약",
  soft: "소프트 제약",
  setpoint: "한도를 목표값처럼 쓰기",
}

const PAST = 3
const x = (minutes: number) => 40 + 24 * (minutes + PAST - 1)
const y = (degrees: number) => 14 + 9 * (85 - degrees)
const minutes = Array.from({ length: MINUTES }, (_, i) => i + 1)
const fine = Array.from({ length: 8 * MINUTES + 1 }, (_, i) => i / 8)

function Panel({ kind, peak }: { kind: LimitKind; peak: number }) {
  const { allowed, penalty } = judgePlan(kind, peak)
  const verdict = !allowed
    ? "쓸 수 없는 계획"
    : kind === "hard"
      ? "쓸 수 있는 계획"
      : `벌점 ${fmt(penalty, 1)}`
  const path = fine.map(
    (time) => [x(time), y(temperature(time, peak))] as const
  )
  return (
    <div className="panel">
      <p>
        <b>{names[kind]}</b>
        <span className={allowed ? "" : "refused"}>{verdict}</span>
      </p>
      <svg
        viewBox="0 0 340 134"
        role="img"
        aria-label={`${names[kind]}. 한도는 ${LIMIT}°C이고 예측한 가장 높은 온도는 ${fmt(peak, 1)}°C입니다. ${verdict}.`}
      >
        {minutes.map((time) => {
          const value = temperature(time, peak)
          const part = counted(kind, value)
          if (part === 0) return null
          return (
            <line
              key={time}
              className="penalty"
              {...svgLine([x(time), y(LIMIT)], [x(time), y(value)])}
            />
          )
        })}
        {[75, 80, 85].map((degrees) => (
          <text
            key={degrees}
            x="32"
            y={svgNum(y(degrees) + 4)}
            textAnchor="end"
          >
            {degrees}
          </text>
        ))}
        <line className="now" {...svgLine([x(0), 8], [x(0), 112])} />
        <line
          className="limit"
          {...svgLine([x(1 - PAST), y(LIMIT)], [x(MINUTES), y(LIMIT)])}
        />
        <line
          className="past"
          {...svgLine([x(1 - PAST), y(NOW)], [x(0), y(NOW)])}
        />
        <polyline className="future" points={svgPoints(path)} />
        {minutes.map((time) => (
          <circle
            key={time}
            cx={svgNum(x(time))}
            cy={svgNum(y(temperature(time, peak)))}
            r="3.5"
          />
        ))}
        <text x={x(0)} y="128" textAnchor="middle">
          지금
        </text>
        <text x={x(5)} y="128" textAnchor="middle">
          5분
        </text>
        <text x="340" y="128" textAnchor="end">
          10분 뒤
        </text>
      </svg>
      <style jsx>{`
        .panel {
          min-width: 0;
        }
        p {
          display: flex;
          justify-content: space-between;
          gap: 0.5rem;
          margin: 0 0 0.2rem;
          font-size: 0.9rem;
          font-variant-numeric: tabular-nums;
        }
        .refused {
          color: var(--fr-slip);
          font-weight: 600;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 24rem;
          margin: 0 auto;
        }
        text {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        .penalty {
          stroke: color-mix(in srgb, var(--fr-slip) 38%, transparent);
          stroke-width: 15px;
        }
        .now {
          stroke: var(--fr-muted);
          stroke-dasharray: 2 4;
        }
        .limit {
          stroke: var(--fr-slip);
          stroke-width: 2px;
          stroke-dasharray: 6 4;
        }
        .past,
        .future {
          fill: none;
          stroke: var(--fr-normal);
          stroke-width: 2.25px;
        }
        .past {
          stroke: var(--fr-muted);
        }
        circle {
          fill: var(--fr-normal);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        /* Three small panels stand side by side here, so the letters grow. */
        @container (min-width: 700px) {
          text {
            font-size: 17px;
          }
        }
      `}</style>
    </div>
  )
}

export function ConstraintTypes() {
  const id = useId()
  const [peak, setPeak] = useState(82)
  return (
    <RebuiltFigure
      label="한도를 다루는 세 방법"
      title="탱크의 온도가 80°C를 넘으면 안 된다면"
      source={{
        name: "Qin과 Badgwell, A survey of industrial model predictive control technology, 754쪽 그림 6",
        href: "https://utw10249.utweb.utexas.edu/edgar_group/che391/Lecture%20Notes/qinbadgwellMPC.pdf#page=22",
      }}
      note="원본에는 숫자가 없습니다. 탱크의 온도와 한도는 수업에서 정했고, 벌점은 본문의 정의대로 1분마다 한도와의 차이를 제곱해 더했습니다."
    >
      <RangeField
        id={`${id}-peak`}
        label="예측한 가장 높은 온도"
        value={peak}
        min={78}
        max={84}
        step={0.5}
        display={`${fmt(peak, 1)}°C`}
        onChange={setPeak}
      />
      <div className="panels">
        {LIMIT_KINDS.map((kind) => (
          <Panel key={kind} kind={kind} peak={peak} />
        ))}
      </div>
      <Legend
        items={[
          { tone: "normal", label: "예측한 온도", shape: "line" },
          { tone: "slip", label: "한도 80°C", shape: "dash" },
          { tone: "slip", label: "벌점으로 세는 차이" },
        ]}
      />
      <style jsx>{`
        .panels {
          display: grid;
          gap: 0.75rem;
          margin: 0.6rem 0;
        }
        @container (min-width: 700px) {
          .panels {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            column-gap: 1.5rem;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
