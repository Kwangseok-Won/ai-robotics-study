"use client"

/** The plane of angle and momentum that PhasePortrait and PhaseArea draw on. */

import type { PhaseState } from "@workspace/kinematics/hamiltonian"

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

/** A number with a real minus sign. */
export const minus = (text: string) => text.replace("-", "−")

/** The numbers along both axes. */
export function PhaseAxes() {
  return (
    <g>
      {[-8, -4, 0, 4, 8].map((p) => (
        <text
          key={p}
          x="26"
          y={svgNum(onMap({ theta: 0, p })[1] + 4)}
          textAnchor="end"
        >
          {minus(`${p}`)}
        </text>
      ))}
      {[-180, -90, 0, 90, 180].map((angle) => (
        <text
          key={angle}
          x={svgNum(CENTER[0] + (WIDTH * Math.PI * angle) / 180)}
          y="272"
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
