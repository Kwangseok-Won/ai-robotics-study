"use client"

/**
 * Two drawings shared by the exercises on vibration: the arm seen along its joint, with the
 * direction that the motor holds, and the angle of the arm against time.
 */

import { DEG, fmt } from "./friction-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

export const minus = (value: string) => value.replace("-", "−")
/** A number for the reader: fixed decimals and a real minus sign. */
export const text = (value: number, digits = 1) => minus(fmt(value, digits))

type Pair = [number, number]

/* ---------------------------------- The arm ---------------------------------- */

const PIVOT: Pair = [170, 124]
const REACH = 100
const polar = (degrees: number, radius: number): Pair => [
  PIVOT[0] + radius * Math.cos(degrees * DEG),
  PIVOT[1] - radius * Math.sin(degrees * DEG),
]
const arc = (from: number, to: number, radius: number) => {
  const count = Math.max(2, Math.ceil(Math.abs(to - from) / 3) + 1)
  return svgPoints(
    Array.from({ length: count }, (_, i) =>
      polar(from + ((to - from) * i) / (count - 1), radius)
    )
  )
}

/**
 * The arm from the side of its joint. The dashed line is the direction that the motor holds;
 * the short arc between it and the arm is the twist of the elastic gear.
 */
export function ArmView({
  angle,
  command,
  target,
  band,
  label,
}: {
  /** Angle of the arm and of the motor in degrees, counted from the right, anticlockwise. */
  angle: number
  command: number
  target: number
  /** Half width of the band around the target in degrees. */
  band: number
  label: string
}) {
  return (
    <svg viewBox="0 0 340 140" role="img" aria-label={label}>
      <polyline className="guide" points={arc(-6, 126, REACH)} />
      {[0, target, 2 * target].map((mark) => (
        <line
          key={mark}
          className="guide"
          {...svgLine(polar(mark, REACH - 5), polar(mark, REACH + 5))}
        />
      ))}
      {[target - band, target + band].map((edge) => (
        <line
          key={edge}
          className="gate"
          {...svgLine(polar(edge, REACH - 9), polar(edge, REACH + 9))}
        />
      ))}
      <text x={svgNum(PIVOT[0] + REACH + 9)} y={PIVOT[1] + 5}>
        0°
      </text>
      <text {...at(polar(target, REACH + 13), 4, 2)}>{target}°</text>
      <text {...at(polar(2 * target, REACH + 13), -4, 2)} textAnchor="end">
        {2 * target}°
      </text>
      <polyline className="twist" points={arc(command, angle, 30)} />
      <line className="motor" {...svgLine(PIVOT, polar(command, REACH - 14))} />
      <line className="arm" {...svgLine(PIVOT, polar(angle, REACH))} />
      <circle className="tip" {...svgCircle(polar(angle, REACH), 6.5)} />
      <circle className="hub" {...svgCircle(PIVOT, 5)} />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 26rem;
          margin: 0.25rem auto 0;
        }
        text {
          fill: var(--fr-muted);
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
        line,
        polyline {
          fill: none;
          stroke-linecap: round;
        }
        .guide {
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .gate {
          stroke: var(--fr-stick);
          stroke-width: 1.5px;
        }
        .twist {
          stroke: var(--fr-tangent);
          stroke-width: 2.5px;
        }
        .motor {
          stroke: var(--fr-weight);
          stroke-width: 2px;
          stroke-dasharray: 5 5;
        }
        .arm {
          stroke: var(--fr-accent);
          stroke-width: 7px;
        }
        .tip {
          fill: var(--fr-accent);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        .hub {
          fill: var(--fr-weight);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
      `}</style>
    </svg>
  )
}

const at = ([x, y]: Pair, dx: number, dy: number) => ({
  x: svgNum(x + dx),
  y: svgNum(y + dy),
})

/* ------------------------------ Angle against time ------------------------------ */

const LEFT = 36
const RIGHT = 332
const TOP = 10
const BOTTOM = 166
/** The plot shows these angles in degrees. */
const LOW = -8
const HIGH = 140

export type Trace = readonly (readonly [seconds: number, degrees: number])[]

export function TimeChart({
  seconds,
  tick,
  curve,
  reference,
  command,
  target,
  band,
  now,
  peak,
  settle,
  label,
}: {
  /** Length of the time axis, and the distance of its labels. */
  seconds: number
  tick: number
  /** The arm, an optional thin curve to compare with, and the command as corner points. */
  curve: Trace
  reference?: Trace
  command?: Trace
  target: number
  band: number
  now: readonly [number, number]
  /** The highest point and the settling time, when they are to be marked. */
  peak?: readonly [seconds: number, degrees: number, text: string]
  settle?: number
  label: string
}) {
  const x = (t: number) => LEFT + ((RIGHT - LEFT) * t) / seconds
  const y = (degrees: number) =>
    BOTTOM - ((BOTTOM - TOP) * (degrees - LOW)) / (HIGH - LOW)
  const line = (trace: Trace) =>
    svgPoints(trace.map(([t, degrees]): Pair => [x(t), y(degrees)]))
  const ticks = Array.from(
    { length: Math.round(seconds / tick) + 1 },
    (_, i) => i * tick
  )
  const late = settle !== undefined && settle > 0.62 * seconds
  return (
    <svg viewBox="0 0 340 194" role="img" aria-label={label}>
      <rect
        className="band"
        x={LEFT}
        width={RIGHT - LEFT}
        y={svgNum(y(target + band))}
        height={svgNum(y(target - band) - y(target + band))}
      />
      {[0, target, 2 * target].map((degrees) => (
        <g key={degrees}>
          <line
            className="grid"
            {...svgLine([LEFT, y(degrees)], [RIGHT, y(degrees)])}
          />
          <text x={LEFT - 5} y={svgNum(y(degrees) + 4.5)} textAnchor="end">
            {degrees}°
          </text>
        </g>
      ))}
      {ticks.map((t, i) => (
        <g key={t}>
          <line
            className="grid"
            {...svgLine([x(t), BOTTOM], [x(t), BOTTOM + 4])}
          />
          <text
            x={svgNum(x(t))}
            y={BOTTOM + 18}
            textAnchor={i === ticks.length - 1 ? "end" : "middle"}
          >
            {i === ticks.length - 1 ? `${t}초` : t}
          </text>
        </g>
      ))}
      {command && <polyline className="command" points={line(command)} />}
      {reference && <polyline className="reference" points={line(reference)} />}
      <polyline className="curve" points={line(curve)} />
      {settle !== undefined && settle <= seconds && (
        <g>
          <line
            className="settle"
            {...svgLine([x(settle), TOP], [x(settle), BOTTOM])}
          />
          <text
            className="note"
            x={svgNum(x(settle) + (late ? -5 : 5))}
            y={svgNum(y(target + 0.62 * target))}
            textAnchor={late ? "end" : "start"}
          >
            정착 {fmt(settle)}초
          </text>
        </g>
      )}
      {peak && (
        <g>
          <circle
            className="peak"
            {...svgCircle([x(peak[0]), y(peak[1])], 4)}
          />
          <text
            className="note"
            x={svgNum(x(peak[0]))}
            y={svgNum(y(peak[1]) - 9)}
            textAnchor="middle"
          >
            {peak[2]}
          </text>
        </g>
      )}
      <line
        className="cursor"
        {...svgLine([x(now[0]), TOP], [x(now[0]), BOTTOM])}
      />
      <circle className="now" {...svgCircle([x(now[0]), y(now[1])], 5.5)} />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0.25rem auto 0;
        }
        text {
          fill: var(--fr-muted);
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
        .note {
          fill: currentColor;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 4px;
          stroke-linejoin: round;
        }
        .band {
          fill: color-mix(in srgb, var(--fr-stick) 38%, transparent);
        }
        .grid {
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        polyline {
          fill: none;
          stroke-linejoin: round;
          stroke-linecap: round;
        }
        .command {
          stroke: var(--fr-weight);
          stroke-width: 1.5px;
          stroke-dasharray: 5 4;
        }
        .reference {
          stroke: var(--fr-muted);
          stroke-width: 1.25px;
        }
        .curve {
          stroke: var(--fr-accent);
          stroke-width: 2.5px;
        }
        .settle {
          stroke: var(--fr-stick);
          stroke-width: 1.5px;
          stroke-dasharray: 3 3;
        }
        .peak {
          fill: var(--fr-gap);
          stroke: var(--fr-accent);
          stroke-width: 2px;
        }
        .cursor {
          stroke: color-mix(in srgb, var(--fr-tangent) 55%, transparent);
          stroke-width: 1px;
        }
        .now {
          fill: var(--fr-tangent);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
      `}</style>
    </svg>
  )
}
