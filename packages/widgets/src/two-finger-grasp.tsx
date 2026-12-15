"use client"

import { frictionAngle } from "@workspace/kinematics"

import { FrictionFigure } from "./friction-shared"
import { svgLine, svgViewBox } from "./svg-number"

/** Placeholder until the widget is built (Lesson 7). */
export function TwoFingerGrasp() {
  const alpha = frictionAngle(0.5)
  return (
    <FrictionFigure label="두 손가락 파지와 force closure 실습">
      <svg
        viewBox={svgViewBox(-1, -1, 2, 2)}
        role="img"
        aria-label="두 손가락 파지와 force closure 실습"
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
