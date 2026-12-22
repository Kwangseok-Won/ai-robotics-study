"use client"

/**
 * LQR and MPC lesson, "네 개의 숫자에서 한 개의 힘을 구하기". Page 5 of the UT Arlington
 * LQR notes shows two drawings: a block diagram that separates the design of the gain K
 * (off-line) from the control loop (on-line), and the cart with its force f. They may not
 * be copied, so this figure joins both and runs the loop with the numbers of pages 6 and
 * 7 (cart-loop.ts): a button takes the next measurement, everything in the loop changes,
 * and K stays.
 */

import { useState } from "react"

import {
  CART_FACTORS,
  CART_TICKS,
  cartLoopTick,
} from "@workspace/kinematics/cart-loop"

import { Verdict, arrow, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum } from "./svg-number"

type Tick = ReturnType<typeof cartLoopTick>

const VALUES = [
  { name: "수레 위치", unit: "m" },
  { name: "수레 속도", unit: "m/s" },
  { name: "막대 기울기", unit: "rad" },
  { name: "막대 각속도", unit: "rad/s" },
] as const

/** A readout number with a real minus sign. */
const num = (value: number, digits: number) =>
  fmt(value, digits).replace("-", "−")

const side = (force: number) => (force > 0 ? "오른쪽" : "왼쪽")

/* --------------------------------- Diagram --------------------------------- */

const RAIL = 160
const cartX = (position: number) => 146 + 224 * position
const POLE = 58
/** Pixels per newton of the force arrow. */
const NEWTON = 5
/** Half the width of the cart. */
const HALF = 19

function Loop({ tick, now }: { tick: number; now: Tick }) {
  const [position, , tilt] = now.state
  const x = cartX(position)
  const pivot = [x, RAIL - 20] as const
  const tip = [
    x + POLE * Math.sin(tilt),
    pivot[1] - POLE * Math.cos(tilt),
  ] as const
  const way = now.force > 0 ? 1 : -1
  const push = arrow(
    [x + way * HALF, RAIL - 14],
    [x + way * HALF + NEWTON * now.force, RAIL - 14],
    10
  )
  return (
    <svg
      viewBox="0 0 324 214"
      role="img"
      aria-label={`이득 K는 움직이기 전에 한 번 구합니다. ${tick + 1}번째 반복, ${fmt(now.time)}초: 상태를 재고 K를 곱해 ${side(now.force)}으로 ${fmt(Math.abs(now.force), 3)} N의 힘으로 수레를 밉니다.`}
    >
      <rect className="design" x={1} y={1} width={322} height={46} rx={6} />
      <text className="strong" x={10} y={19}>
        움직이기 전에 한 번만
      </text>
      <text x={10} y={37}>
        모델 A, B와 비용 Q, R로 이득 K를 구한다
      </text>
      <line className="gain" x1={47} y1={47} x2={47} y2={70} />
      <polygon className="gain-head" points="47,79 42,69 52,69" />
      <text className="strong" x={55} y={67}>
        K
      </text>

      <rect className="block" x={2} y={80} width={90} height={54} rx={6} />
      <text x={47} y={103} textAnchor="middle">
        ② −K를 곱해
      </text>
      <text x={47} y={121} textAnchor="middle">
        힘 u를 구한다
      </text>
      <line className="wire" x1={92} y1={107} x2={114} y2={107} />
      <polygon className="wire-head" points="124,107 114,102 114,112" />
      <text className="strong" x={101} y={101}>
        u
      </text>

      <text x={125} y={62}>
        ③ 그 힘으로 수레를 민다
      </text>
      <rect className="block" x={125} y={70} width={198} height={111} rx={6} />
      <line className="rail" x1={131} y1={RAIL} x2={317} y2={RAIL} />
      {[0, 0.5].map((p) => (
        <g key={p}>
          <line
            className="rail"
            {...svgLine([cartX(p), RAIL], [cartX(p), RAIL + 5])}
          />
          <text
            className="small"
            x={cartX(p)}
            y={RAIL + 17}
            textAnchor="middle"
          >
            {p === 0 ? "목표" : `${p} m`}
          </text>
        </g>
      ))}
      <line
        className="upright"
        {...svgLine(pivot, [pivot[0], pivot[1] - POLE - 4])}
      />
      <line className="pole" {...svgLine(pivot, tip)} />
      <circle className="mass" {...svgCircle(tip, 5)} />
      <rect
        className="cart"
        x={svgNum(x - HALF)}
        y={RAIL - 20}
        width={2 * HALF}
        height={12}
        rx={3}
      />
      {[-11, 11].map((d) => (
        <circle
          key={d}
          className="mass"
          {...svgCircle([x + d, RAIL - 4.5], 4.5)}
        />
      ))}
      {push && (
        <>
          <line className="push" {...push.line} />
          <polygon className="push-head" points={push.head} />
        </>
      )}
      <text
        className="strong"
        x={svgNum(x + way * (HALF + 5))}
        y={RAIL - 26}
        textAnchor={way > 0 ? "start" : "end"}
      >
        {num(now.force, 3)} N
      </text>

      <path className="wire" d="M224 181V204H47V145" />
      <polygon className="wire-head" points="47,135 42,145 52,145" />
      <text x={56} y={198}>
        ① 지금 상태를 잰다
      </text>
      <text className="strong" x={323} y={208} textAnchor="end">
        {tick + 1}번째, {fmt(now.time)}초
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
        .strong {
          font-weight: 700;
        }
        .small {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        .design {
          fill: color-mix(in srgb, var(--fr-accent) 12%, transparent);
          stroke: var(--fr-accent);
          stroke-dasharray: 5 3;
        }
        .gain {
          stroke: var(--fr-accent);
          stroke-width: 2px;
        }
        .gain-head {
          fill: var(--fr-accent);
        }
        .block {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 1.25px;
        }
        .wire {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.75px;
          stroke-linejoin: round;
        }
        .wire-head,
        .mass {
          fill: currentColor;
        }
        .rail {
          stroke: var(--fr-muted);
        }
        .upright {
          stroke: var(--fr-muted);
          stroke-dasharray: 3 3;
        }
        .pole {
          stroke: currentColor;
          stroke-width: 3px;
        }
        .cart {
          fill: var(--fr-weight);
        }
        .push {
          stroke: var(--fr-force);
          stroke-width: 3px;
        }
        .push-head {
          fill: var(--fr-force);
        }
      `}</style>
    </svg>
  )
}

/* ---------------------------------- Table ---------------------------------- */

function Products({ now }: { now: Tick }) {
  return (
    <table className="products">
      <thead>
        <tr>
          <th scope="col">상태</th>
          <th scope="col">① 잰 값</th>
          <th scope="col" className="fixed">
            −K (고정)
          </th>
          <th scope="col">② 곱 (N)</th>
        </tr>
      </thead>
      <tbody>
        {VALUES.map(({ name, unit }, i) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td>
              {num(now.state[i]!, 4)} {unit}
            </td>
            <td className="fixed">{num(CART_FACTORS[i]!, 4)}</td>
            <td>{num(now.parts[i]!, 3)}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row" colSpan={3}>
            네 곱의 합 = 힘 u
          </th>
          <td>{num(now.force, 3)}</td>
        </tr>
      </tfoot>
      <style jsx>{`
        /* The class comes first to outrank the table styles of both sites. */
        .products {
          display: table;
          width: 100%;
          margin: 0;
          border-collapse: collapse;
          font-size: 0.82rem;
          font-variant-numeric: tabular-nums;
        }
        .products thead,
        .products tr {
          background: transparent;
          border: 0;
        }
        .products th,
        .products td {
          padding: 0.3rem;
          border: 0;
          border-bottom: 1px solid var(--fr-border);
          background: transparent;
          color: inherit;
          font-weight: 400;
          text-align: right;
          white-space: nowrap;
        }
        .products thead th {
          color: var(--fr-muted);
        }
        .products th:first-child {
          text-align: left;
        }
        .products .fixed {
          background: color-mix(in srgb, var(--fr-accent) 12%, transparent);
        }
        .products tfoot th,
        .products tfoot td {
          border-bottom: 0;
          font-weight: 700;
        }
      `}</style>
    </table>
  )
}

/* ---------------------------------- Figure --------------------------------- */

export function CartLoop() {
  const [tick, setTick] = useState(0)
  const now = cartLoopTick(tick)
  const sizes = now.parts.map(Math.abs)
  const largest = sizes.indexOf(Math.max(...sizes))
  return (
    <RebuiltFigure
      label="상태 피드백이 되풀이하는 일"
      title="K는 한 번 구하고, 힘은 잴 때마다 새로 구합니다"
      source={{
        name: "UT Arlington, Linear Quadratic Regulator, 5쪽",
        href: "https://lewisgroup.uta.edu/Lectures/lqr.pdf#page=5",
      }}
      note="원본의 위쪽 블록 그림과 아래쪽 수레 그림을 하나로 합쳤습니다. 원본의 화살표 f가 여기서 힘 u입니다. 모델, 비용과 출발 상태는 같은 강의 6~7쪽의 값이고, 0.25초 간격은 수업에서 정했습니다. 표의 수는 반올림한 값입니다."
    >
      <div className="layout">
        <Loop tick={tick} now={now} />
        <div className="panel">
          <div className="buttons">
            <button
              type="button"
              disabled={tick === CART_TICKS}
              onClick={() => setTick(tick + 1)}
            >
              다음 측정
            </button>
            <button
              type="button"
              disabled={tick === 0}
              onClick={() => setTick(0)}
            >
              처음으로
            </button>
          </div>
          <div aria-live="polite">
            <Verdict tone="neutral">
              힘은 {side(now.force)}으로 {fmt(Math.abs(now.force), 3)} N입니다.
              가장 큰 몫은 {VALUES[largest]!.name}의{" "}
              {num(now.parts[largest]!, 3)} N입니다.
            </Verdict>
          </div>
          <Products now={now} />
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
        .buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-bottom: 0.6rem;
        }
        button {
          padding: 0.3rem 0.8rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          font-size: 0.88rem;
          cursor: pointer;
        }
        button:first-child {
          border-color: var(--fr-accent);
          background: color-mix(in srgb, var(--fr-accent) 16%, transparent);
          font-weight: 600;
        }
        button:disabled {
          opacity: 0.5;
          cursor: default;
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
