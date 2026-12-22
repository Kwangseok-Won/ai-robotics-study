"use client"

/**
 * What PathPush and ChompStarts share: the floor with its poles, the path of a disc robot
 * and the place where the robot comes closest to a pole, and the controls that count the
 * updates of that path.
 */

import {
  closest,
  signedDistance,
  whole,
  type Config,
  type Path,
  type Problem,
} from "@workspace/kinematics/chomp"

import { RangeField } from "./friction-shared"
import { svgCircle, svgNum, svgPoints } from "./svg-number"

/** Pixels per metre, and the x at the left edge of the picture. */
const SCALE = 39
const LEFT = 0.4

/** A distance in words: centimetres without the sign, never broken before the unit. */
export const cm = (metres: number) =>
  `${Math.abs(100 * metres).toFixed(1)}\u00a0cm`

export function ChompFloor({
  problem,
  path,
  first,
  top,
  bottom,
  above = false,
  note,
  label,
}: {
  problem: Problem
  path: Path
  /** The path before all updates. */
  first: Path
  /** Upper and lower edge of the picture in metres. */
  top: number
  bottom: number
  /** Write the word for the start above it, out of the way of a path that dips. */
  above?: boolean
  /** Words in the lower right corner. */
  note?: string
  label: string
}) {
  const at = ([x, y]: Config) =>
    [SCALE * (x! - LEFT), SCALE * (top - y!)] as const
  const { start, goal, obstacles, radius } = problem
  const height = SCALE * (top - bottom)
  const near = closest(problem, path)
  const hits = (q: Config) =>
    signedDistance(q[0]!, q[1]!, obstacles, radius).D < 0
  const [startX, startY] = at(start)
  const [goalX, goalY] = at(goal)
  return (
    <svg viewBox={`0 0 324 ${svgNum(height)}`} role="img" aria-label={label}>
      {obstacles.map(({ x, y, r }) => (
        <g key={y}>
          <circle className="pole" {...svgCircle(at([x, y]), SCALE * r)} />
          <circle
            className="ring"
            {...svgCircle(at([x, y]), SCALE * (r + radius))}
          />
        </g>
      ))}
      <polyline
        className="first"
        points={svgPoints(whole(problem, first).map(at))}
      />
      <circle
        className={near.D < 0 ? "robot bad" : "robot"}
        {...svgCircle(at(near.q), SCALE * radius)}
      />
      <polyline
        className="path"
        points={svgPoints(whole(problem, path).map(at))}
      />
      {path.map((q, i) => (
        <circle
          key={i}
          className={hits(q) ? "bad" : "good"}
          {...svgCircle(at(q), 2.6)}
        />
      ))}
      <circle className="end" {...svgCircle(at(start), 4.5)} />
      <circle className="end" {...svgCircle(at(goal), 4.5)} />
      <text
        x={svgNum(startX)}
        y={svgNum(startY + (above ? -12 : 21))}
        textAnchor="middle"
      >
        출발
      </text>
      <text x={svgNum(goalX)} y={svgNum(goalY + 21)} textAnchor="middle">
        도착
      </text>
      <path className="ruler" d={`M6 ${svgNum(height - 14)}v6h${SCALE}v-6`} />
      <text x="51" y={svgNum(height - 6)}>
        1 m
      </text>
      <text x="318" y={svgNum(height - 6)} textAnchor="end">
        {note}
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0.25rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 12.5px;
        }
        .pole {
          fill: color-mix(in srgb, var(--fr-tangent) 45%, transparent);
          stroke: var(--fr-tangent);
          stroke-width: 1.5px;
        }
        .ring {
          fill: none;
          stroke: var(--fr-tangent);
          stroke-dasharray: 3 4;
        }
        .first {
          fill: none;
          stroke: var(--fr-muted);
          stroke-dasharray: 5 4;
        }
        .path {
          fill: none;
          stroke: var(--fr-accent);
          stroke-linejoin: round;
          stroke-width: 2px;
        }
        .robot {
          fill: color-mix(in srgb, var(--fr-accent) 22%, transparent);
          stroke: var(--fr-accent);
          stroke-width: 1.5px;
        }
        .robot.bad {
          fill: color-mix(in srgb, var(--fr-slip) 30%, transparent);
          stroke: var(--fr-slip);
        }
        .good {
          fill: var(--fr-accent);
        }
        .bad {
          fill: var(--fr-slip);
        }
        .end {
          fill: var(--fr-gap);
          stroke: currentColor;
          stroke-width: 2px;
        }
        .ruler {
          fill: none;
          stroke: currentColor;
        }
      `}</style>
    </svg>
  )
}

/** One button per update, a way back to the first path, and a slider for both ways. */
export function UpdateControls({
  id,
  updates,
  most,
  onChange,
}: {
  id: string
  updates: number
  /** How many updates lower the cost of this path: none when it is stuck from the start. */
  most: number
  onChange: (updates: number) => void
}) {
  return (
    <div>
      <div className="row">
        <button
          type="button"
          className="key"
          disabled={updates === most}
          onClick={() => onChange(updates + 1)}
        >
          한 번 고치기
        </button>
        <button
          type="button"
          disabled={updates === 0}
          onClick={() => onChange(0)}
        >
          처음 경로로
        </button>
      </div>
      <RangeField
        id={`${id}-updates`}
        label="고친 횟수"
        value={updates}
        min={0}
        max={most}
        step={1}
        display={`${updates}번`}
        disabled={most === 0}
        onChange={onChange}
      />
      <style jsx>{`
        .row {
          display: flex;
          gap: 0.5rem;
          max-width: 30rem;
          margin: 0.6rem auto;
        }
        button {
          flex: 1 1 0;
          min-height: 2.75rem;
          padding: 0 0.5rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        .key {
          flex-grow: 2;
          border-color: var(--fr-accent);
          background: color-mix(in srgb, var(--fr-accent) 16%, transparent);
          font-weight: 600;
        }
        button:disabled {
          opacity: 0.55;
          cursor: default;
        }
      `}</style>
    </div>
  )
}
