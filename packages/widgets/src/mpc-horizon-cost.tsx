"use client"

/**
 * LQR and MPC lesson, section on limits and end conditions. PDF page 9 of the MPC slides
 * of Stanford EE364b draws the least cost against the number of intervals T: nothing up
 * to T = 9, then a curve that falls towards the dashed infinite-horizon cost. The slides
 * may not be copied and their random matrices are not given, so this figure solves the
 * same experiment for the lesson's joint (horizon-cost.ts).
 *
 * Both graphs share the horizontal scale: the chosen T of the upper graph stands over the
 * interval in which its plan has to end in the lower one.
 */

import { useId, useState } from "react"

import {
  HORIZON_LIMITS,
  MAX_HORIZON,
  endlessCost,
  horizonPlan,
  shortestHorizon,
} from "@workspace/kinematics/horizon-cost"

import {
  Legend,
  RadioChoices,
  RangeField,
  Verdict,
  decimalsApart,
  fmt,
} from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

type Limit = (typeof HORIZON_LIMITS)[number]

/** An error in degrees: whole numbers without decimals, others with two. */
const angle = (x: number) => fmt(x, Math.abs(x - Math.round(x)) < 1e-9 ? 0 : 2)

const LENGTHS = Array.from({ length: MAX_HORIZON }, (_, i) => i + 1)

/* --------------------------------- Picture --------------------------------- */

const at = (k: number) => 36 + 33 * k
const RIGHT = 314
/** The upper graph starts at a cost of 28, because every cost here is above 30. */
const COST_BASE = 150
const costY = (cost: number) => COST_BASE - 5.6 * (cost - 28)
const ERROR_BASE = 298
const errorY = (x: number) => ERROR_BASE - 20 * x

function cross(x: number, y: number, r: number) {
  const [left, right] = [svgNum(x - r), svgNum(x + r)]
  const [top, bottom] = [svgNum(y - r), svgNum(y + r)]
  return `M${left} ${top}L${right} ${bottom}M${left} ${bottom}L${right} ${top}`
}

function HorizonGraphs({ limit, steps }: { limit: Limit; steps: number }) {
  const shortest = shortestHorizon(limit)
  const endless = endlessCost(limit)
  const costs = LENGTHS.map((t) => horizonPlan(limit, t).cost)
  const plan = horizonPlan(limit, steps)
  const digits =
    plan.cost === null ? 2 : decimalsApart(plan.cost, endless, 2, 4)
  const shorter = steps > shortest ? horizonPlan(limit, steps - 1).states : null
  const left = plan.states[steps]!
  const path = plan.states.map((x) => angle(x)).join("°, ")
  const result =
    plan.cost === null
      ? `계획이 없습니다. 매번 ${limit}°씩 되돌려도 ${angle(left)}°가 남습니다.`
      : `최소 비용은 ${fmt(plan.cost, digits)}이고 오차는 ${path}° 순서로 줄어듭니다.`
  return (
    <svg
      viewBox="0 0 324 320"
      role="img"
      aria-label={`이동 한도 ${limit}°, 구간 수 ${steps}. ${result} 이 한도에서는 ${shortest}구간부터 계획이 있고, 무한 구간의 최소 비용은 ${endless}입니다.`}
    >
      <text className="title" x={0} y={13}>
        구간 수 T에 따른 최소 비용
      </text>
      {[28, 38, 48].map((cost) => (
        <g key={cost}>
          <line
            className="grid"
            {...svgLine([46, costY(cost)], [RIGHT, costY(cost)])}
          />
          <text
            className="tick"
            x={34}
            y={svgNum(costY(cost) + 4)}
            textAnchor="end"
          >
            {cost}
          </text>
        </g>
      ))}
      {shortest > 1 && (
        <>
          <rect
            className="none"
            x={at(0.5)}
            y={26}
            width={svgNum(at(shortest - 0.5) - at(0.5))}
            height={COST_BASE - 26}
          />
          <text x={svgNum(at(shortest / 2))} y={78} textAnchor="middle">
            계획 없음
          </text>
        </>
      )}
      <line className="axis" x1={46} y1={COST_BASE} x2={RIGHT} y2={COST_BASE} />
      <line
        className="endless"
        {...svgLine([46, costY(endless)], [RIGHT, costY(endless)])}
      />
      <text x={RIGHT} y={svgNum(costY(endless) + 17)} textAnchor="end">
        무한 구간 {endless}
      </text>
      <polyline
        className="curve"
        points={svgPoints(
          LENGTHS.flatMap((t, i) =>
            costs[i] === null
              ? []
              : [[at(t), costY(costs[i]!)] as [number, number]]
          )
        )}
      />
      {LENGTHS.map((t, i) => {
        const cost = costs[i]
        return (
          <g key={t}>
            {cost === null || cost === undefined ? (
              <path
                className={t === steps ? "cross chosen" : "cross"}
                d={cross(at(t), 139, t === steps ? 6 : 4)}
              />
            ) : (
              <circle
                className="dot"
                {...svgCircle([at(t), costY(cost)], t === steps ? 6.5 : 4)}
              />
            )}
            <text
              className={t === steps ? "strong" : "tick"}
              x={at(t)}
              y={167}
              textAnchor="middle"
            >
              {t === 1 ? "T = 1" : t}
            </text>
          </g>
        )
      })}
      {plan.cost !== null && (
        // The graph falls to the right, so the free side of a dot is up and right.
        <text
          className="strong"
          x={svgNum(at(steps) + (steps < 8 ? 7 : 12))}
          y={svgNum(costY(plan.cost) - 9)}
          textAnchor={steps < 8 ? "start" : "end"}
        >
          {fmt(plan.cost, digits)}
        </text>
      )}

      <text className="title" x={0} y={199}>
        T = {steps}의 계획 (끝 오차 0° 필수)
      </text>
      {[0, 2, 4].map((x) => (
        <g key={x}>
          <line
            className={x === 0 ? "axis" : "grid"}
            {...svgLine([at(0), errorY(x)], [RIGHT, errorY(x)])}
          />
          <text className="tick" x={26} y={errorY(x) + 4} textAnchor="end">
            {x}°
          </text>
        </g>
      ))}
      {[0, ...LENGTHS].map((k) => (
        <text key={k} className="tick" x={at(k)} y={316} textAnchor="middle">
          {k === 0 ? "k = 0" : k}
        </text>
      ))}
      <line
        className="end"
        x1={at(steps)}
        y1={207}
        x2={at(steps)}
        y2={ERROR_BASE}
      />
      <circle className="goal" {...svgCircle([at(steps), ERROR_BASE], 8)} />
      {shorter && (
        <polyline
          className="padded"
          points={svgPoints([...shorter, 0].map((x, k) => [at(k), errorY(x)]))}
        />
      )}
      <polyline
        className={plan.cost === null ? "plan failed" : "plan"}
        points={svgPoints(plan.states.map((x, k) => [at(k), errorY(x)]))}
      />
      {plan.states.map((x, k) => (
        <g key={k}>
          <circle
            className={plan.cost === null ? "state failed" : "state"}
            {...svgCircle([at(k), errorY(x)], 4)}
          />
          {k > 0 && k < steps && (
            <text x={at(k) + 3} y={svgNum(errorY(x) - 7)}>
              {angle(x)}
            </text>
          )}
        </g>
      ))}
      <text
        className={plan.cost === null ? "strong" : undefined}
        x={at(steps) + 11}
        y={svgNum(errorY(left / 2) - (plan.cost === null ? -1 : 5))}
      >
        {plan.cost === null ? `${angle(left)}° 남음` : "0"}
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 26rem;
          margin: 0 auto;
        }
        text {
          fill: currentColor;
          font-size: 12.5px;
          font-variant-numeric: tabular-nums;
        }
        .title {
          font-weight: 600;
        }
        .strong {
          font-weight: 700;
        }
        .tick {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .axis {
          stroke: var(--fr-muted);
        }
        .none {
          fill: var(--fr-body);
        }
        .endless {
          stroke: currentColor;
          stroke-width: 1.5px;
          stroke-dasharray: 6 4;
        }
        .curve,
        .plan,
        .padded {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 2.25px;
          stroke-linejoin: round;
        }
        .padded {
          stroke: var(--fr-muted);
          stroke-dasharray: 5 4;
        }
        .plan.failed {
          stroke: var(--fr-slip);
        }
        .dot,
        .state {
          fill: var(--fr-accent);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .state.failed {
          fill: var(--fr-slip);
        }
        .cross {
          fill: none;
          stroke: var(--fr-slip);
          stroke-width: 2px;
          stroke-linecap: round;
        }
        .chosen {
          stroke-width: 3px;
        }
        .end {
          stroke: var(--fr-muted);
          stroke-dasharray: 3 3;
        }
        .goal {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.5px;
        }
      `}</style>
    </svg>
  )
}

/* ---------------------------------- Figure --------------------------------- */

export function MpcHorizonCost() {
  const id = useId()
  const [limit, setLimit] = useState<Limit>(1)
  const [steps, setSteps] = useState(5)
  const { cost, states } = horizonPlan(limit, steps)
  const before = steps > 1 ? horizonPlan(limit, steps - 1).cost : null
  let verdict: string
  if (cost === null) {
    verdict = `${steps}구간에는 계획이 없습니다. 매번 ${limit}°씩 되돌려도 ${angle(states[steps]!)}°가 남습니다.`
  } else if (before === null) {
    verdict = `최소 비용은 ${fmt(cost)}입니다. 이 한도로 끝낼 수 있는 가장 짧은 계획입니다.`
  } else {
    const digits = Math.max(
      decimalsApart(cost, before, 2, 4),
      decimalsApart(cost, endlessCost(limit), 2, 4)
    )
    verdict = `최소 비용은 ${fmt(cost, digits)}입니다. 짧은 계획에 입력 0을 붙인 ${fmt(before, digits)}보다 ${fmt(before - cost, digits)} 낮습니다.`
  }
  return (
    <RebuiltFigure
      label="구간 수에 따른 최소 비용"
      title="구간을 늘리면 최소 비용이 얼마나 내려갈까요?"
      source={{
        name: "Stanford EE364b, Model Predictive Control, PDF 9쪽",
        href: "https://web.stanford.edu/class/ee364b/lectures/mpc_slides.pdf#page=9",
      }}
      note="원본은 무작위로 고른 행렬을 쓰고 그 값을 싣지 않았습니다. 이 그림은 수업의 joint로 새로 계산했습니다. 4°에서 출발하고, 한 구간 비용은 x² + 2u²입니다. 위 그래프의 세로축은 28부터 시작합니다."
    >
      <div className="layout">
        <HorizonGraphs limit={limit} steps={steps} />
        <div className="panel">
          <RangeField
            id={`${id}-steps`}
            label="구간 수 T"
            value={steps}
            min={1}
            max={MAX_HORIZON}
            step={1}
            display={`${steps}구간`}
            onChange={setSteps}
          />
          <RadioChoices
            name={`${id}-limit`}
            label="이동 한도"
            value={String(limit)}
            options={HORIZON_LIMITS.map((u) => ({
              value: String(u),
              label: `${u}°`,
            }))}
            onChange={(v) => setLimit(Number(v) as Limit)}
          />
          <Verdict tone={cost === null ? "slip" : "neutral"}>{verdict}</Verdict>
          <Legend
            items={[
              { tone: "accent", shape: "line", label: "새로 구한 계획" },
              {
                tone: "muted",
                shape: "dash",
                label: "한 구간 짧은 계획 끝에 입력 0을 붙인 것",
              },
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
        .panel {
          container-type: inline-size;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
