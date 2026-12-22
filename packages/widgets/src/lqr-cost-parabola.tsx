"use client"

/**
 * LQR and MPC lesson, "워싱턴대학교 강의의 여섯 장을 두 구간에 대입하기". Slides 20 to 23
 * of the UW CSE 478 lecture draw the least cost of the last interval as a parabola and
 * then a steeper one for the interval before it. The slides may not be copied, so this
 * figure computes both parabolas for the lesson's joint (cost-parabola.ts).
 *
 * The slides run time to the right and lay the parabolas on their side. Here the error
 * runs to the right and time downwards, so that a cost is a height. The bar over the
 * first error stacks the three costs of a plan, and its top can only rest on the upper
 * parabola or float above it.
 */

import { useId, useState } from "react"

import { PARABOLAS, twoIntervalCost } from "@workspace/kinematics/cost-parabola"

import { Facts, RangeField, Verdict, arrow, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

type Plan = ReturnType<typeof twoIntervalCost>

/** A readout number with a real minus sign. */
const num = (value: number, digits = 2) => fmt(value, digits).replace("-", "−")

/** The ratio slider moves by thirtieths, so that it can stop at exactly 1/3. */
const RATIO_STEPS = 30
const BEST_STEP = Math.round(PARABOLAS.gain * RATIO_STEPS)

/* --------------------------------- Picture --------------------------------- */

const WIDTH = 324
const CENTER = WIDTH / 2
/** Pixels per degree of error, shared by both graphs. */
const DEGREE = 22
/** Pixels per unit of cost, shared by both graphs. */
const COST = 3.1
/** Baselines of the graphs of V₀ and V₁, and the height of the move between them. */
const UPPER = 192
const LOWER = 296
const MOVE = 219
const BAR = 14

const at = (error: number) => CENTER + DEGREE * error

function curve(coefficient: number, base: number) {
  const points: [number, number][] = []
  for (let i = -44; i <= 44; i++) {
    const x = i / 10
    points.push([at(x), base - COST * coefficient * x * x])
  }
  return svgPoints(points)
}

const CURVES = {
  now: curve(PARABOLAS.now, UPPER),
  last: curve(PARABOLAS.last, LOWER),
}

function Parabolas({ x0, plan }: { x0: number; plan: Plan }) {
  // A negative error mirrors the layout: labels of the bar stay on its outer side.
  const side = x0 < 0 ? -1 : 1
  const outward = side > 0 ? "start" : "end"
  const inward = side > 0 ? "end" : "start"
  const across = (distance: number) => svgNum(CENTER - side * distance)
  const top = UPPER - COST * plan.total
  const pieces = [
    { key: "error", name: "오차", from: 0, cost: plan.error },
    { key: "input", name: "입력", from: plan.error, cost: plan.input },
    {
      key: "rest",
      name: "나중",
      from: plan.error + plan.input,
      cost: plan.rest,
    },
  ]
  const move = arrow([at(x0), MOVE], [at(plan.x1), MOVE], 9)
  const over = plan.total - plan.least
  return (
    <svg
      viewBox="0 0 324 316"
      role="img"
      aria-label={`처음 오차 ${num(x0, 1)}°에서 입력 ${num(plan.a)}°를 쓰면 다음 오차는 ${num(plan.x1)}°입니다. 비용은 오차 ${num(plan.error)}, 입력 ${num(plan.input)}, 나중 ${num(plan.rest)}이고 합은 ${num(plan.total)}입니다. ${over < 1e-9 ? "합이 포물선 V₀에 닿습니다." : `합이 포물선 V₀보다 ${num(over)} 높습니다.`}`}
    >
      {[
        { base: UPPER, ticks: [16, 32, 48] },
        { base: LOWER, ticks: [16] },
      ].map(({ base, ticks }) => (
        <g key={base}>
          {ticks.map((cost) => (
            <g key={cost}>
              <line
                className="grid"
                {...svgLine(
                  [at(-4.5), base - COST * cost],
                  [at(4.5), base - COST * cost]
                )}
              />
              <text
                className="tick"
                x={across(DEGREE * 4.5 + 5)}
                y={svgNum(base - COST * cost + 4)}
                textAnchor={inward}
              >
                {cost}
              </text>
            </g>
          ))}
          <line
            className="axis"
            {...svgLine([at(-4.5), base], [at(4.5), base])}
          />
          {[-4, -2, 0, 2, 4].map((x) => (
            <line
              key={x}
              className="axis"
              {...svgLine([at(x), base], [at(x), base + 4])}
            />
          ))}
        </g>
      ))}
      {[-4, -2, 0, 2, 4].map((x) => (
        <text
          key={x}
          className="tick"
          x={at(x)}
          y={LOWER + 16}
          textAnchor="middle"
        >
          {num(x, 0)}
        </text>
      ))}
      <text className="tick" x={WIDTH} y={LOWER + 16} textAnchor="end">
        오차 (°)
      </text>

      <text className="title" x={across(CENTER)} y={14} textAnchor={outward}>
        한 구간 앞 (k = 0)
      </text>
      <text className="title" x={across(CENTER)} y={207} textAnchor={outward}>
        마지막 구간 (k = 1)
      </text>

      <line className="guide" {...svgLine([at(x0), UPPER], [at(x0), MOVE])} />
      <line
        className="guide"
        {...svgLine(
          [at(plan.x1), MOVE],
          [at(plan.x1), LOWER - COST * plan.rest]
        )}
      />

      {pieces.map((piece) => (
        <g key={piece.key}>
          <rect
            className={piece.key}
            x={svgNum(at(x0) - BAR / 2)}
            y={svgNum(UPPER - COST * (piece.from + piece.cost))}
            width={BAR}
            height={svgNum(COST * piece.cost)}
          />
          {COST * piece.cost > 11 && (
            <text
              x={svgNum(at(x0) + side * (BAR / 2 + 5))}
              y={svgNum(UPPER - COST * (piece.from + piece.cost / 2) + 4)}
              textAnchor={outward}
            >
              {piece.name} {num(piece.cost)}
            </text>
          )}
        </g>
      ))}
      <rect
        className="rest"
        x={svgNum(at(plan.x1) - BAR / 2)}
        y={svgNum(LOWER - COST * plan.rest)}
        width={BAR}
        height={svgNum(COST * plan.rest)}
      />

      <polyline className="now" points={CURVES.now} />
      <polyline className="last" points={CURVES.last} />
      {/* Both names stand below the free branch, clear of the arrow and its label. */}
      <text className="name" x={across(117)} y={183} textAnchor={outward}>
        V₀ = (5/3)x²
      </text>
      <text className="name" x={across(117)} y={287} textAnchor={outward}>
        V₁ = x²
      </text>

      {move ? (
        <>
          <line className="shaft" {...move.line} />
          <polygon className="head" points={move.head} />
        </>
      ) : (
        <circle className="stay" {...svgCircle([at(x0), MOVE], 3.5)} />
      )}
      <text x={svgNum(at(plan.x1) - side * 9)} y={MOVE + 4} textAnchor={inward}>
        a = {num(plan.a)}°
      </text>
      <text
        x={svgNum(at(plan.x1) - side * 7)}
        y={svgNum(LOWER - Math.max(COST * plan.rest, 18) - 8)}
        textAnchor={inward}
      >
        나중 {num(plan.rest)}
      </text>
      <circle
        className="dot last-dot"
        {...svgCircle([at(plan.x1), LOWER - COST * plan.rest], 4.5)}
      />
      <circle className="dot" {...svgCircle([at(x0), top], 5)} />
      <text
        className="total"
        x={svgNum(at(x0))}
        y={svgNum(Math.min(top, UPPER - 24) - 10)}
        textAnchor={inward}
      >
        합 {num(plan.total)}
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
          font-size: 12px;
          font-variant-numeric: tabular-nums;
        }
        .title {
          font-weight: 600;
        }
        .name {
          font-size: 13px;
        }
        .total {
          font-size: 13px;
          font-weight: 700;
        }
        .tick {
          fill: var(--fr-muted);
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .axis {
          stroke: var(--fr-muted);
        }
        .guide {
          stroke: var(--fr-muted);
          stroke-dasharray: 3 3;
        }
        rect {
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .error {
          fill: var(--fr-accent);
        }
        .input,
        .head {
          fill: var(--fr-tangent);
        }
        .rest {
          fill: var(--fr-cone);
        }
        polyline {
          fill: none;
          stroke-width: 2.25px;
          stroke-linejoin: round;
        }
        .now {
          stroke: currentColor;
        }
        .last {
          stroke: var(--fr-cone);
        }
        .shaft {
          stroke: var(--fr-tangent);
          stroke-width: 2.25px;
        }
        .stay {
          fill: var(--fr-tangent);
        }
        .dot {
          fill: currentColor;
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        .last-dot {
          fill: var(--fr-cone);
        }
      `}</style>
    </svg>
  )
}

/* ---------------------------------- Figure --------------------------------- */

export function LqrCostParabola() {
  const id = useId()
  const [x0, setX0] = useState(4)
  const [step, setStep] = useState(BEST_STEP)
  // At the best step the exact gain is used, so that the sum meets V₀ exactly.
  const best = step === BEST_STEP
  const plan = twoIntervalCost(x0, best ? PARABOLAS.gain : step / RATIO_STEPS)
  const parts = [plan.error, plan.input, plan.rest].map((cost) => fmt(cost))
  const rounded = parts.reduce((sum, part) => sum + Number(part), 0)
  // Rounded parts can miss the rounded sum by 0.01. The sign says so.
  const equals = fmt(rounded) === fmt(plan.total) ? "=" : "≈"
  return (
    <RebuiltFigure
      label="마지막 구간의 포물선과 한 구간 앞의 포물선"
      title="얼마나 되돌려야 비용의 합이 가장 낮을까요?"
      source={{
        name: "UW CSE 478, Linear Quadratic Regulator, 슬라이드 20~23쪽",
        href: "https://courses.cs.washington.edu/courses/cse478/20wi/site/resources/lec15_lqr.pdf#page=23",
      }}
      note="원본은 Q와 R을 기호로만 씁니다. 이 그림은 수업의 joint에 Q = 1, R = 2, 끝 비용 0을 넣어 계산했습니다. 원본은 시간을 가로로 놓아 포물선이 옆으로 누워 있고, 여기서는 오차를 가로로 놓아 비용이 높이가 됩니다."
    >
      <div className="layout">
        <Parabolas x0={x0} plan={plan} />
        <div className="panel">
          <RangeField
            id={`${id}-error`}
            label="처음 오차 x₀"
            value={x0}
            min={-4}
            max={4}
            step={0.5}
            display={`${num(x0, 1)}°`}
            onChange={setX0}
          />
          <RangeField
            id={`${id}-ratio`}
            label="되돌릴 비율 K₀"
            value={step / RATIO_STEPS}
            min={0}
            max={1}
            step={1 / RATIO_STEPS}
            display={best ? "1/3" : fmt(step / RATIO_STEPS)}
            onChange={(ratio) => setStep(Math.round(ratio * RATIO_STEPS))}
          />
          <button type="button" onClick={() => setStep(BEST_STEP)}>
            가장 싼 비율
          </button>
          <Verdict tone={best || x0 === 0 ? "stick" : "neutral"}>
            {x0 === 0
              ? "오차가 0이면 움직일 것도 없고 비용도 0입니다."
              : best
                ? `합 ${num(plan.total)}이 V₀에 닿았습니다. 이 오차에서 가장 낮은 비용입니다.`
                : `합이 V₀보다 ${num(plan.total - plan.least)} 높습니다. 더 싼 비율이 있습니다.`}
          </Verdict>
          <Facts
            items={[
              {
                term: "오차",
                value: `${num(x0)}° → ${num(plan.x1)}° → ${num(plan.x2)}°`,
              },
              {
                term: "비용",
                value: `${parts.join(" + ")} ${equals} ${fmt(plan.total)}`,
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
        button {
          margin: 0.35rem 0 0.75rem;
          padding: 0.25rem 0.7rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          font-size: 0.85rem;
          cursor: pointer;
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
