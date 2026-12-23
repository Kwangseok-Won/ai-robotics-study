"use client"

/** Drawings shared by the widgets of the MPPI lesson: the cart with its pole, and charts. */

import { useId } from "react"

import {
  FALLEN,
  POLE_LENGTH,
  type PoleState,
} from "@workspace/kinematics/cart-pole-mppi"

import { DEG, arrow, svgId, type Tone } from "./friction-shared"
import { svgLine, svgNum, svgPoints } from "./svg-number"

const SCALE = 140
const place = (x: number, z: number) =>
  [180 + SCALE * x, 156 - SCALE * z] as const
/** Pixels per newton, up to 80 pixels. */
const push = (force: number) => Math.max(-80, Math.min(80, 0.8 * force))

/** Side view: the rail from -1 to 1 m, the cart, its pole and the force on the cart. */
export function PoleScene({
  state: [x, lean],
  force,
  label,
}: {
  state: Readonly<PoleState>
  force: number
  label: string
}) {
  const hinge = place(x, 0)
  const end = (angle: number, length: number) =>
    place(x + length * Math.sin(angle), length * Math.cos(angle))
  const side = Math.sign(force) * 30
  const pushed = arrow(
    [hinge[0] + side, hinge[1] + 4],
    [hinge[0] + side + push(force), hinge[1] + 4],
    11
  )
  return (
    <svg viewBox="0 0 360 200" role="img" aria-label={label}>
      <line className="rail" {...svgLine(place(-1, -0.13), place(1, -0.13))} />
      {[-1, 0, 1].map((metres) => (
        <text key={metres} x={180 + SCALE * metres} y="194" textAnchor="middle">
          {metres === 0 ? "0" : `${metres < 0 ? "−" : ""}1 m`}
        </text>
      ))}
      {[-FALLEN, FALLEN].map((angle) => (
        <line
          key={angle}
          className="limit"
          {...svgLine(hinge, end(angle, 0.75))}
        />
      ))}
      <g transform={`translate(${svgNum(hinge[0])} ${svgNum(hinge[1])})`}>
        <rect className="cart" x="-29" y="-10" width="58" height="24" rx="5" />
        <circle className="wheel" cx="-17" cy="14" r="4.5" />
        <circle className="wheel" cx="17" cy="14" r="4.5" />
      </g>
      <line
        className={Math.abs(lean) > FALLEN ? "pole fallen" : "pole"}
        {...svgLine(hinge, end(lean, POLE_LENGTH))}
      />
      {pushed && (
        <g className="force">
          <line {...pushed.line} />
          <polygon points={pushed.head} />
        </g>
      )}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 26rem;
          margin: 0 auto;
        }
        text {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        .rail {
          stroke: var(--fr-muted);
          stroke-width: 2px;
        }
        .limit {
          stroke: var(--fr-slip);
          stroke-width: 1.5px;
          stroke-dasharray: 5 5;
        }
        .cart {
          fill: color-mix(in srgb, var(--fr-weight) 30%, var(--fr-gap));
          stroke: var(--fr-weight);
          stroke-width: 1.5px;
        }
        .wheel {
          fill: var(--fr-weight);
        }
        .pole {
          stroke: var(--fr-cone);
          stroke-width: 11px;
          stroke-linecap: round;
        }
        .fallen {
          stroke: var(--fr-slip);
        }
        .force line {
          stroke: var(--fr-tangent);
          stroke-width: 4px;
        }
        .force polygon {
          fill: var(--fr-tangent);
        }
      `}</style>
    </svg>
  )
}

export interface LeanLine {
  /** Horizontal value and lean in radians. */
  points: readonly (readonly [number, number])[]
  tone: Tone
  width?: number
  opacity?: number
  dash?: boolean
}

const LEFT = 40
const RIGHT = 350
const TOP = 22
const BOTTOM = 148

/** Lean of the pole in degrees over time or steps. Lines leave the frame at its edge. */
export function LeanChart({
  lines,
  until,
  ticks,
  unit,
  top,
  limit = false,
  now,
  label,
}: {
  lines: readonly LeanLine[]
  until: number
  ticks: readonly number[]
  unit: string
  /** Largest lean of the frame, in degrees. */
  top: number
  /** Mark the lean at which the episode ends. */
  limit?: boolean
  now?: number
  label: string
}) {
  const clip = svgId(useId(), "lean")
  const x = (value: number) => LEFT + ((RIGHT - LEFT) * value) / until
  const y = (degrees: number) =>
    (TOP + BOTTOM) / 2 - ((BOTTOM - TOP) / 2 / top) * degrees
  const marks = [-10, 0, 10]
  return (
    <svg viewBox="0 0 360 180" role="img" aria-label={label}>
      <clipPath id={clip}>
        <rect x={LEFT} y={TOP} width={RIGHT - LEFT} height={BOTTOM - TOP} />
      </clipPath>
      <text className="title" x="0" y="12">
        막대가 기운 각도
      </text>
      {marks.map((degrees) => (
        <g key={degrees}>
          <line
            className="grid"
            {...svgLine([LEFT, y(degrees)], [RIGHT, y(degrees)])}
          />
          <text x={LEFT - 6} y={svgNum(y(degrees) + 4)} textAnchor="end">
            {degrees < 0 ? `−${-degrees}°` : `${degrees}°`}
          </text>
        </g>
      ))}
      {limit &&
        [-FALLEN, FALLEN].map((angle) => (
          <line
            key={angle}
            className="limit"
            {...svgLine([LEFT, y(angle / DEG)], [RIGHT, y(angle / DEG)])}
          />
        ))}
      {ticks.map((tick) => (
        <text
          key={tick}
          x={svgNum(x(tick))}
          y={BOTTOM + 16}
          textAnchor={tick === until ? "end" : "middle"}
        >
          {tick === ticks.at(-1) ? `${tick}${unit}` : tick}
        </text>
      ))}
      <g clipPath={`url(#${clip})`}>
        {lines.map(({ points, tone, width = 2, opacity = 1, dash }, i) => (
          <polyline
            key={i}
            points={svgPoints(points.map(([t, a]) => [x(t), y(a / DEG)]))}
            stroke={`var(--fr-${tone})`}
            strokeWidth={width}
            strokeDasharray={dash ? "6 5" : undefined}
            opacity={svgNum(opacity)}
          />
        ))}
      </g>
      {now !== undefined && (
        <line className="now" {...svgLine([x(now), TOP], [x(now), BOTTOM])} />
      )}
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
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .limit {
          stroke: var(--fr-slip);
          stroke-width: 1.5px;
          stroke-dasharray: 5 5;
        }
        .now {
          stroke: currentColor;
          stroke-width: 1.5px;
        }
        polyline {
          fill: none;
          stroke-linejoin: round;
          stroke-linecap: round;
        }
      `}</style>
    </svg>
  )
}
