"use client"

/** Autoware's sample vehicle from above, drawn around the midpoint of its rear axle. */

import {
  FRONT_OVERHANG,
  HALF_WIDTH,
  REAR_OVERHANG,
  TRACK,
  WHEELBASE,
  WHEEL_RADIUS,
  WHEEL_WIDTH,
  curvatureFor,
  wheelAngles,
} from "@workspace/kinematics/pure-pursuit"

import { svgNum } from "./svg-number"

const turned = (radians: number) =>
  `rotate(${svgNum((-radians * 180) / Math.PI)})`

export function CarTop({
  at,
  heading = 0,
  steer,
  scale,
}: {
  /** Rear axle in SVG coordinates. */
  at: readonly [number, number]
  /** Heading and steering angle in radians, positive to the left. */
  heading?: number
  steer: number
  /** SVG units per metre. */
  scale: number
}) {
  const px = (metres: number) => svgNum(metres * scale)
  const [left, right] = wheelAngles(curvatureFor(steer))
  const wheels = [
    [0, TRACK / 2, 0],
    [0, -TRACK / 2, 0],
    [WHEELBASE, TRACK / 2, left],
    [WHEELBASE, -TRACK / 2, right],
  ] as const
  return (
    <g
      transform={`translate(${svgNum(at[0])} ${svgNum(at[1])}) ${turned(heading)}`}
    >
      <rect
        className="body"
        x={px(-REAR_OVERHANG)}
        y={px(-HALF_WIDTH)}
        width={px(REAR_OVERHANG + WHEELBASE + FRONT_OVERHANG)}
        height={px(2 * HALF_WIDTH)}
        rx={px(0.4)}
      />
      <path
        className="glass"
        d={`M${px(2.1)} ${px(-0.72)}L${px(2.65)} ${px(-0.62)}V${px(0.62)}L${px(2.1)} ${px(0.72)}Z`}
      />
      {wheels.map(([x, y, angle], i) => (
        <rect
          key={i}
          className="wheel"
          x={px(-WHEEL_RADIUS)}
          y={px(-WHEEL_WIDTH / 2)}
          width={px(2 * WHEEL_RADIUS)}
          height={px(WHEEL_WIDTH)}
          rx={px(0.06)}
          transform={`translate(${px(x)} ${px(-y)}) ${turned(angle)}`}
        />
      ))}
      <style jsx>{`
        .body {
          fill: color-mix(in srgb, var(--fr-accent) 34%, var(--fr-gap));
          stroke: var(--fr-accent);
          stroke-width: 1.25px;
        }
        .glass {
          fill: color-mix(in srgb, var(--fr-accent) 70%, var(--fr-gap));
        }
        .wheel {
          fill: currentColor;
        }
      `}</style>
    </g>
  )
}
