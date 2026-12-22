"use client"

/**
 * Pieces that the widgets of the Lagrangian lesson share: an arm, a motor's torque, and
 * the bar that adds the numbers up.
 */

import { DEG } from "./friction-shared"
import { svgCircle, svgNum, svgPoints } from "./svg-number"

type Point = readonly [number, number]

/**
 * Links with a disc for the mass at each end and a ring for each motor. The first
 * point is the fixed joint, every later one carries a mass. SVG coordinates.
 */
export function ArmDrawing({
  points,
  opacity = 1,
}: {
  points: readonly Point[]
  opacity?: number
}) {
  const solid = opacity === 1
  return (
    <g opacity={opacity}>
      {solid && <circle className="base" {...svgCircle(points[0]!, 15)} />}
      <polyline points={svgPoints(points)} />
      {points.slice(1).map((point, i) => (
        <circle key={i} className="mass" {...svgCircle(point, 10)} />
      ))}
      {solid &&
        points
          .slice(0, -1)
          .map((point, i) => (
            <circle key={i} className="motor" {...svgCircle(point, 5)} />
          ))}
      <style jsx>{`
        .base {
          fill: color-mix(in srgb, currentColor 22%, var(--fr-gap));
        }
        polyline {
          fill: none;
          stroke: var(--fr-weight);
          stroke-width: 7px;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .mass {
          fill: var(--fr-weight);
        }
        .motor {
          fill: var(--fr-gap);
          stroke: currentColor;
          stroke-width: 2px;
        }
      `}</style>
    </g>
  )
}

/**
 * The torque of a motor as an arc arrow around its joint, open at the top. A larger
 * torque makes a longer arc, up to almost a full turn; without torque there is none.
 */
export function TorqueArc({
  center,
  torque,
  radius = 24,
}: {
  center: Point
  /** N m, positive when it turns counterclockwise. */
  torque: number
  radius?: number
}) {
  if (Math.abs(torque) < 0.005) return null
  const sign = Math.sign(torque)
  const extent = DEG * (45 + 235 * (1 - Math.exp(-Math.abs(torque) / 4)))
  const from = -Math.PI / 2 - (sign * extent) / 2
  const to = from + sign * extent
  const on = (angle: number): Point => [
    center[0] + radius * Math.cos(angle),
    center[1] - radius * Math.sin(angle),
  ]
  const [x, y] = on(to)
  const along = [-sign * Math.sin(to), -sign * Math.cos(to)] as const
  const start = on(from)
  return (
    <g>
      <path
        d={`M${svgNum(start[0])} ${svgNum(start[1])}A${radius} ${radius} 0 ${extent > Math.PI ? 1 : 0} ${sign > 0 ? 0 : 1} ${svgNum(x)} ${svgNum(y)}`}
      />
      <polygon
        points={svgPoints([
          [x + 11 * along[0], y + 11 * along[1]],
          [x - 6 * along[1], y + 6 * along[0]],
          [x + 6 * along[1], y - 6 * along[0]],
        ])}
      />
      <style jsx>{`
        path {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 4px;
        }
        polygon {
          fill: var(--fr-accent);
        }
      `}</style>
    </g>
  )
}

/** Something drawn that a label must not touch: a line of this half width, or a disc. */
export type Stroke = readonly [from: Point, to: Point, half: number]

/** Free space in px between a label's box and the nearest of the strokes. */
function clearance(center: Point, half: Point, strokes: readonly Stroke[]) {
  let least = Infinity
  for (const [from, to, width] of strokes)
    for (let i = 0; i <= 40; i++) {
      const x = from[0] + ((to[0] - from[0]) * i) / 40
      const y = from[1] + ((to[1] - from[1]) * i) / 40
      const dx = Math.max(Math.abs(x - center[0]) - half[0], 0)
      const dy = Math.max(Math.abs(y - center[1]) - half[1], 0)
      least = Math.min(least, Math.hypot(dx, dy) - width)
    }
  return least
}

/** The first place for a label that keeps 3.5 px free all around, or else the best one. */
export function freePlace(
  places: readonly Point[],
  half: Point,
  strokes: readonly Stroke[]
): Point {
  let best = places[0]!
  let most = -Infinity
  for (const place of places) {
    const free = clearance(place, half, strokes)
    if (free > 3.5) return place
    if (free > most) {
      best = place
      most = free
    }
  }
  return best
}

interface LedgerEntry {
  term: string
  value: string
  /** The longest value that can appear: its width stays free, so nothing moves. */
  widest?: string
  tone?: "cone" | "tangent" | "accent"
}

/** Numbers side by side with the words or signs that join them. */
export function Ledger({
  items,
}: {
  items: readonly (LedgerEntry | string)[]
}) {
  return (
    <div className="ledger">
      {items.map((item) =>
        typeof item === "string" ? (
          <span key={item} className={item.length === 1 ? "sign" : undefined}>
            {item}
          </span>
        ) : (
          <div key={item.term}>
            <span>{item.term}</span>
            <strong className={item.tone} data-widest={item.widest}>
              {item.value}
            </strong>
          </div>
        )
      )}
      <style jsx>{`
        .ledger {
          display: flex;
          justify-content: center;
          align-items: flex-end;
          align-items: last baseline;
          gap: 0.7rem;
          margin-top: 0.75rem;
          padding: 0.5rem 0.4rem;
          border: 1px solid color-mix(in srgb, currentColor 10%, transparent);
          border-radius: 0.5rem;
          background: var(--fr-gap);
          font-variant-numeric: tabular-nums;
        }
        div > div {
          display: grid;
          justify-items: center;
          text-align: center;
        }
        div > div + div {
          margin-left: 1rem;
        }
        span {
          color: var(--fr-muted);
          font-size: 0.8rem;
        }
        .sign {
          font-size: 1.05rem;
        }
        strong {
          font-size: 1.05rem;
          white-space: nowrap;
        }
        strong::before {
          content: attr(data-widest);
          display: block;
          height: 0;
          overflow: hidden;
          visibility: hidden;
        }
        .cone {
          color: color-mix(in srgb, var(--fr-cone) 70%, currentColor);
        }
        .tangent {
          color: color-mix(in srgb, var(--fr-tangent) 70%, currentColor);
        }
        .accent {
          color: var(--fr-accent);
        }
        @container (min-width: 640px) {
          .ledger {
            gap: 1.25rem;
          }
        }
      `}</style>
    </div>
  )
}
