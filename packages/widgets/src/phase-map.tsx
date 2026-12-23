"use client"

/** The plane of angle and momentum that PhasePortrait, PhaseArea and StopOrTurn draw on. */

import { wrapAngle, type PhaseState } from "@workspace/kinematics/hamiltonian"

import { svgNum } from "./svg-number"

/** SVG units per radian and per kg m^2/s, and the place of angle 0 and momentum 0. */
export const WIDTH = 46
export const HEIGHT = 15.5
export const CENTER = [175, 132] as const
/** Size of the drawing in SVG units; the map itself is MAP. */
export const SIZE = "0 0 324 278"
export const MAP = {
  x: svgNum(CENTER[0] - Math.PI * WIDTH),
  y: 8,
  width: svgNum(2 * Math.PI * WIDTH),
  height: 248,
}

export const onMap = ({ theta, p }: PhaseState): [number, number] => [
  CENTER[0] + WIDTH * theta,
  CENTER[1] - HEIGHT * p,
]

/** Splits a path where it leaves the map on one side and comes back on the other. */
export function pieces(states: readonly PhaseState[]): PhaseState[][] {
  const result: PhaseState[][] = [[]]
  states.forEach(({ theta, p }, i) => {
    const state = { theta: wrapAngle(theta), p }
    const before = result.at(-1)!.at(-1)
    if (i > 0 && Math.abs(state.theta - before!.theta) > Math.PI)
      result.push([])
    result.at(-1)!.push(state)
  })
  return result
}

/** A number with a real minus sign. */
export const minus = (text: string) => text.replace("-", "−")

/** The numbers along both axes. */
export function PhaseAxes({
  momenta = [-8, -4, 0, 4, 8],
  place = onMap,
  bottom = 272,
}: {
  momenta?: readonly number[]
  /** The map of the widget, when it shows another range of momenta. */
  place?: typeof onMap
  /** Baseline of the angles. */
  bottom?: number
}) {
  return (
    <g>
      {momenta.map((p) => (
        <text
          key={p}
          x="26"
          y={svgNum(place({ theta: 0, p })[1] + 4)}
          textAnchor="end"
        >
          {minus(`${p}`)}
        </text>
      ))}
      {[-180, -90, 0, 90, 180].map((angle) => (
        <text
          key={angle}
          x={svgNum(CENTER[0] + (WIDTH * Math.PI * angle) / 180)}
          y={bottom}
          textAnchor={
            angle === 180 ? "end" : angle === -180 ? "start" : "middle"
          }
        >
          {minus(`${angle}°`)}
        </text>
      ))}
      <style jsx>{`
        text {
          fill: var(--fr-muted);
          font-size: 12px;
          font-variant-numeric: tabular-nums;
        }
      `}</style>
    </g>
  )
}

/** What the axes show, above the map. */
export function AxisNote() {
  return (
    <p>
      세로는 운동량 (kg·m²/s), 가로는 각도
      <style jsx>{`
        p {
          margin: 0.75rem 0 0;
          font-size: 0.8rem;
          color: var(--fr-muted);
        }
      `}</style>
    </p>
  )
}
