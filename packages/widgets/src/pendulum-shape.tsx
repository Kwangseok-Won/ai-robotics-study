"use client"

/** A pendulum inside an SVG: the joint, a rod and a bob. The angle is 0 when it hangs down. */

import { svgCircle, svgLine } from "./svg-number"

type Point = readonly [number, number]

/** The place of the bob; a positive angle swings to the right. */
export const bobAt = (joint: Point, reach: number, theta: number): Point => [
  joint[0] + reach * Math.sin(theta),
  joint[1] + reach * Math.cos(theta),
]

export function PendulumShape({
  joint,
  reach,
  theta,
  bob = 9,
  rod = 6,
}: {
  joint: Point
  reach: number
  theta: number
  /** Radius of the bob and thickness of the rod in SVG units. */
  bob?: number
  rod?: number
}) {
  const tip = bobAt(joint, reach, theta)
  return (
    <g>
      <line className="rod" strokeWidth={rod} {...svgLine(joint, tip)} />
      <circle className="joint" {...svgCircle(joint, 0.62 * bob)} />
      <circle className="bob" {...svgCircle(tip, bob)} />
      <style jsx>{`
        .rod {
          stroke: var(--fr-weight);
          stroke-linecap: round;
        }
        .joint {
          fill: var(--fr-gap);
          stroke: var(--fr-weight);
          stroke-width: 2px;
        }
        .bob {
          fill: var(--fr-tangent);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
      `}</style>
    </g>
  )
}
