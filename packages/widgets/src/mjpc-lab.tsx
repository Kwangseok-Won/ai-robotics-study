"use client"

import { useId, useState } from "react"
import {
  dt,
  examplePlans,
  goal,
  planLabels,
  rollout,
} from "@workspace/kinematics/mujoco-mpc"
import { svgNum, svgPoints } from "./svg-number"
import styles from "./mjpc-lab.module.css"

const inks = [
  "var(--study-muted)",
  "var(--study-green)",
  "var(--study-blue)",
  "var(--study-orange)",
]
const maxWeight = 0.2
// A common fixed scale keeps an unchanged cost bar still as the weight moves.
const ceiling = Math.max(
  ...examplePlans.map((plan) => rollout(plan, maxWeight).total)
)
const times = [0, ...examplePlans[0].map((_, i) => dt * (i + 1))]
const px = (t: number) => svgNum(44 + 252 * t)
const py = (x: number) => svgNum(203 - 280 * x)
const paths = examplePlans.map((plan, i) => {
  const positions = [0, ...rollout(plan).steps.map((step) => step.x)]
  const points = positions.map((x, j) => [px(times[j]!), py(x)] as const)
  // Separate the labels for A and B, whose endpoints are only 4 cm apart.
  const endY = points.at(-1)![1]
  const labelY = svgNum(endY + [0, -10, 6, 0][i]!)
  return { points, endY, labelY }
})

function Predictions({ selected }: { selected: number }) {
  return (
    <svg
      className={styles.plot}
      viewBox="0 0 344 249"
      role="img"
      aria-label={`시간에 따른 네 후보의 위치. 강조한 후보는 ${planLabels[selected]}입니다. 목표는 ${goal} m입니다.`}
    >
      <rect width="344" height="249" fill="var(--study-bg)" />
      <g fill="var(--study-muted)" fontSize="13" textAnchor="end">
        <text x="12" y="19" textAnchor="start" fontWeight="600">
          위치 (m)
        </text>
        {[0, 0.15, 0.3, 0.45, 0.6].map((value) => (
          <g key={value} transform={`translate(0,${py(value)})`}>
            <line x1="44" x2="296" stroke="var(--study-grid)" />
            <text x="36" y="4">
              {value === 0 ? 0 : value.toFixed(2)}
            </text>
          </g>
        ))}
        {times.map((t) => (
          <g key={t} transform={`translate(${px(t)},0)`}>
            <line y1="35" y2="203" stroke="var(--study-grid)" />
            <text y="224" textAnchor="middle">
              {t === 0 ? 0 : t.toFixed(1)}
            </text>
          </g>
        ))}
        <text x="170" y="241" textAnchor="middle" fontWeight="600">
          시간 (초)
        </text>
      </g>
      <g transform={`translate(0,${py(goal)})`}>
        <line
          x1="44"
          x2="296"
          stroke="var(--study-pink)"
          strokeDasharray="5 4"
          strokeWidth="1.75"
        />
        <rect
          x="51"
          y="-11"
          width="84"
          height="22"
          rx="5"
          fill="var(--study-pink-soft)"
        />
        <text
          x="93"
          y="5"
          fill="var(--study-pink)"
          fontSize="13"
          fontWeight="600"
          textAnchor="middle"
        >
          목표 {goal} m
        </text>
      </g>
      {/* Draw the highlighted trajectory last where several inputs coincide. */}
      {[...paths.keys()]
        .filter((i) => i !== selected)
        .concat(selected)
        .map((i) => {
          const { points, labelY, endY } = paths[i]!
          const active = selected === i
          return (
            <g key={i} color={inks[i]}>
              <polyline
                points={svgPoints(points)}
                fill="none"
                stroke="currentColor"
                strokeWidth={active ? 3.5 : 2}
                strokeLinejoin="round"
              />
              <path
                d={`M296 ${endY} L310 ${labelY} h5`}
                fill="none"
                stroke="currentColor"
              />
              {points.map(([x, y]) => (
                <circle
                  key={x}
                  cx={x}
                  cy={y}
                  r={active ? 4 : 2.5}
                  fill={active ? "currentColor" : "var(--study-bg)"}
                  stroke={active ? "var(--study-bg)" : "currentColor"}
                  strokeWidth="1.5"
                />
              ))}
              <text
                x="326"
                y={labelY}
                dy="5"
                textAnchor="middle"
                fontWeight="700"
                fontSize="15"
                fill="currentColor"
              >
                {planLabels[i]}
              </text>
            </g>
          )
        })}
    </svg>
  )
}

export function MjpcLab() {
  const id = useId()
  const [weight, setWeight] = useState(0.1)
  const [selected, setSelected] = useState(2)
  const results = examplePlans.map((plan) => rollout(plan, weight))
  const best = results.reduce(
    (winner, row, i) => (row.total < results[winner]!.total ? i : winner),
    0
  )
  const current = results[selected]!
  const last = current.steps.at(-1)!
  return (
    <section
      className={`${styles.root} not-prose`}
      aria-label="네 가지 힘 계획 비교"
    >
      <div className={styles.controls}>
        <label>
          <span>
            힘의 가중치 <i>r</i>
          </span>
          <b aria-hidden="true">{weight.toFixed(2)}</b>
          <input
            type="range"
            min="0"
            max={maxWeight}
            step="0.01"
            value={weight}
            onChange={(e) => setWeight(e.currentTarget.valueAsNumber)}
          />
        </label>
        <div>
          <button
            type="button"
            onClick={() => {
              setWeight(0)
              setSelected(1)
            }}
          >
            힘 비용 끄기
          </button>
          <button
            type="button"
            onClick={() => {
              setWeight(0.1)
              setSelected(2)
            }}
          >
            처음으로
          </button>
        </div>
      </div>
      <div className={styles.columns}>
        <Predictions selected={selected} />
        <div className={styles.scores} role="group" aria-label="후보별 총비용">
          <div className={styles.summary} aria-live="polite">
            <b>총비용 J</b>
            <span>최소 비용 후보 {planLabels[best]}</span>
          </div>
          {results.map(({ total }, i) => (
            <button
              type="button"
              key={i}
              aria-label={`후보 ${planLabels[i]}`}
              aria-describedby={`${id}-cost-${i}`}
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
            >
              <b className={styles.tag} style={{ backgroundColor: inks[i] }}>
                {planLabels[i]}
              </b>
              <span className={styles.track}>
                <span
                  style={{
                    backgroundColor: inks[i],
                    width: `${svgNum((100 * total) / ceiling)}%`,
                  }}
                />
              </span>
              <span id={`${id}-cost-${i}`} className={styles.value}>
                {i === best && <b>최소</b>}
                {total.toFixed(4)}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className={styles.detail} aria-live="polite">
        <div className={styles.summary}>
          <strong>후보 {planLabels[selected]}</strong>
          <span>
            힘 (N) · {examplePlans[selected]!.join(", ").replaceAll("-", "−")}
          </span>
        </div>
        <div>
          1초 뒤 위치 {last.x.toFixed(2)} m · 속도 {last.v.toFixed(2)} m/s
        </div>
        <div className={styles.sum}>
          <span>
            위치 비용<b>{current.positionCost.toFixed(4)}</b>
          </span>
          <span>
            속도 비용<b>{current.speedCost.toFixed(4)}</b>
          </span>
          <span>
            힘 비용<b>{current.forceCost.toFixed(4)}</b>
          </span>
          <span>
            총비용<b>{current.total.toFixed(4)}</b>
          </span>
        </div>
      </div>
    </section>
  )
}
