"use client"

import { frictionAngle } from "@workspace/kinematics"

import { FrictionFigure } from "./friction-shared"
import { svgLine, svgViewBox } from "./svg-number"

/** Placeholder until the widget is built (Lesson 7). */
export function WrenchCone() {
  const alpha = frictionAngle(0.5)
  return (
    <FrictionFigure label="렌치 원뿔 실습">
      <svg
        viewBox={svgViewBox(-1, -1, 2, 2)}
        role="img"
        aria-label="렌치 원뿔 실습"
      >
        <line
          {...svgLine([0, 0], [Math.sin(alpha), -Math.cos(alpha)])}
          stroke="currentColor"
          strokeWidth={0.02}
        />
      </svg>
    </FrictionFigure>
  )
}
