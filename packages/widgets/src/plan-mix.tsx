"use client"

/**
 * One planning round of MPPI: thirty candidate plans, their weights at the chosen
 * temperature, and the plan that comes out when they are averaged.
 */

import { useId, useMemo, useState } from "react"

import {
  STEP,
  STEPS,
  blendPlans,
  costOf,
  effectiveCount,
  leansOf,
  planWeights,
  samplePlans,
  type PoleState,
} from "@workspace/kinematics/cart-pole-mppi"

import {
  FrictionFigure,
  Legend,
  RangeField,
  Values,
  fmt,
} from "./friction-shared"
import { LeanChart } from "./pole-scene"
import { svgNum } from "./svg-number"

export const TEMPERATURES = [0.01, 0.03, 0.1, 0.3, 1, 3, 10] as const
const start: PoleState = [0, 0.05, 0, 0]
const still: number[] = Array(STEPS).fill(0)
const COUNT = 30

const over = (forces: readonly number[]) =>
  leansOf(start, forces).map((lean, i) => [i * STEP, lean] as const)

/** Weights from the cheapest plan to the most expensive one. */
function Weights({ sorted }: { sorted: readonly number[] }) {
  const most = sorted[0]!
  return (
    <svg
      viewBox="0 0 360 122"
      role="img"
      aria-label={`비용이 낮은 순서로 놓은 후보 ${COUNT}개의 가중치. 첫째 후보의 가중치는 ${fmt(100 * most, 0)}%입니다.`}
    >
      <text className="title" x="0" y="12">
        후보마다 받은 가중치
      </text>
      {sorted.map((weight, i) => {
        const height = Math.max(1, (66 * weight) / most)
        return (
          <rect
            key={i}
            x={svgNum(10 + 11.4 * i)}
            y={svgNum(100 - height)}
            width="8.6"
            height={svgNum(height)}
          />
        )
      })}
      <text x="10" y="117">
        비용이 낮은 후보
      </text>
      <text x="350" y="117" textAnchor="end">
        높은 후보
      </text>
      <text x="10" y="30">
        {fmt(100 * most, most < 0.1 ? 1 : 0)}%
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 28rem;
          margin: 0.5rem auto 0;
        }
        text {
          fill: var(--fr-muted);
          font-size: 12px;
          font-variant-numeric: tabular-nums;
        }
        .title {
          fill: currentColor;
          font-size: 12.5px;
          font-weight: 600;
        }
        rect {
          fill: var(--fr-tangent);
        }
      `}</style>
    </svg>
  )
}

export function PlanMix() {
  const id = useId()
  const [index, setIndex] = useState(2)
  const [seed, setSeed] = useState(1)
  const temperature = TEMPERATURES[index]!
  const plans = useMemo(
    () =>
      samplePlans(start, still, COUNT, seed)
        .map((plan) => ({ ...plan, leans: over(plan.forces) }))
        .sort((a, b) => a.cost - b.cost),
    [seed]
  )
  const weights = planWeights(
    plans.map(({ cost }) => cost),
    temperature
  )
  const blend = blendPlans(plans, weights)
  const path = over(blend)
  const best = plans[0]!
  const degrees = (path.at(-1)![1] * 180) / Math.PI
  return (
    <FrictionFigure label="후보 30개를 섞어 한 계획을 만드는 실습">
      <RangeField
        id={`${id}-temperature`}
        label="온도 λ"
        value={index}
        min={0}
        max={TEMPERATURES.length - 1}
        step={1}
        display={String(temperature)}
        onChange={setIndex}
      />
      <div className="layout">
        <div>
          <LeanChart
            lines={[
              ...plans
                .map(({ leans }, i) => ({
                  points: leans,
                  tone: "muted" as const,
                  width: 1.5,
                  opacity: 0.18 + (0.62 * weights[i]!) / weights[0]!,
                }))
                .reverse(),
              { points: best.leans, tone: "normal", width: 2.5, dash: true },
              { points: path, tone: "tangent", width: 4 },
            ]}
            until={STEP * STEPS}
            ticks={[0, 0.1, 0.2, 0.3, 0.4]}
            unit="초"
            top={18}
            label={`2.9° 기운 막대가 후보 ${COUNT}개에 따라 0.4초 동안 움직이는 모습. 섞은 계획은 0.4초 뒤 ${fmt(degrees, 1).replace("-", "−")}°가 됩니다.`}
          />
          <Legend
            items={[
              { tone: "muted", label: "후보 30개", shape: "line" },
              { tone: "normal", label: "비용이 가장 낮은 후보", shape: "dash" },
              { tone: "tangent", label: "섞은 계획", shape: "line" },
            ]}
          />
        </div>
        <div>
          <Weights sorted={weights} />
          <Values
            items={[
              ["아무 힘도 주지 않을 때의 비용", fmt(costOf(start, still), 1)],
              ["가장 좋은 후보의 비용", fmt(best.cost, 1)],
              ["섞은 계획의 비용", fmt(costOf(start, blend), 1)],
              ["사실상 섞인 후보 수", `${fmt(effectiveCount(weights), 1)}개`],
              ["지금 줄 첫 힘", `${fmt(blend[0]!, 1).replace("-", "−")} N`],
            ]}
          />
        </div>
      </div>
      <button type="button" onClick={() => setSeed(seed + 1)}>
        다른 후보 30개 뽑기
      </button>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.5rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        button {
          min-height: 2.75rem;
          margin-top: 0.6rem;
          padding: 0 0.8rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        @container (min-width: 620px) {
          .layout {
            grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
