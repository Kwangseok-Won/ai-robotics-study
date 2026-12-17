import { intrinsicMatrix, projectCameraPoint } from "./camera"
import type { Vec3 } from "./se3"

export type Space = "torus" | "sphere" | "plane" | "cylinder"
export type CriticalPoint = "maximum" | "saddle" | "minimum"

// Angles on the controls are in degrees. Only the display radii are arbitrary.
// World y points up. The plane and the domain of the potential lie in x, -z.
export function configurationPoint(
  space: Space,
  first: number,
  second: number
): Vec3 {
  const u = (first * Math.PI) / 180
  const v = (second * Math.PI) / 180
  switch (space) {
    case "plane":
      return [first, 0, -second]
    case "cylinder":
      return [first, 1.5 * Math.sin(v), 1.5 * Math.cos(v)]
    case "sphere":
      return [
        2 * Math.cos(v) * Math.sin(u),
        2 * Math.sin(v),
        2 * Math.cos(v) * Math.cos(u),
      ]
    case "torus": {
      const radius = 1.7 + 0.65 * Math.cos(v)
      return [radius * Math.sin(u), 0.65 * Math.sin(v), radius * Math.cos(u)]
    }
  }
}

export function potentialHeight(kind: CriticalPoint, x: number, y: number) {
  return (
    (kind === "maximum" ? -1 : 1) * x * x +
    (kind === "minimum" ? 1 : -1) * y * y
  )
}

// MIT 39.5 uses left/up/forward. Negate both transverse axes to use the
// right/down/forward camera convention of projectCameraPoint.
export function imageCoordinates(depth: number) {
  const point: Vec3 = [-6, -3, depth]
  const {
    pixel: [column, row],
  } = projectCameraPoint(intrinsicMatrix({ fx: 2, fy: 2, cx: 3, cy: 2 }), point)
  return { column, row, bottomRow: 4 - row, x: 3 - column, y: 2 - row }
}
