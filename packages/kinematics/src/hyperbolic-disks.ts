/**
 * Two pictures of the hyperbolic plane of curvature -1 inside the unit disk, for the
 * lesson on non-Euclidean geometry. A point at the distance d from the centre O is drawn
 *
 *   Klein disk     at the radius tanh(d),      where geodesics are straight chords,
 *   Poincare disk  at the radius tanh(d / 2),  where they are arcs that meet the edge at
 *                                              right angles, or diameters.
 *
 * Both pictures keep the direction seen from O, and a geodesic has the same two ends on
 * the edge in both. Angles are in radians and y points up.
 * Pure math; the figure lives in @workspace/widgets.
 */

export type Point2 = [number, number]
export type DiskModel = "poincare" | "klein"

/** A point of the hyperbolic plane by its distance and direction from O. */
export interface HyperbolicPoint {
  distance: number
  angle: number
}

/** Radius in the picture of a point at the distance d from O. */
export const diskRadius = (model: DiskModel, d: number): number =>
  Math.tanh(model === "klein" ? d : d / 2)

/** Distance from O of a point drawn at the radius r < 1. */
export const distanceAtRadius = (model: DiskModel, r: number): number =>
  (model === "klein" ? 1 : 2) * Math.atanh(r)

export function onDisk(model: DiskModel, p: HyperbolicPoint): Point2 {
  const r = diskRadius(model, p.distance)
  return [r * Math.cos(p.angle), r * Math.sin(p.angle)]
}

/** The point drawn at (x, y), which lies inside the unit circle. */
export function fromDisk(model: DiskModel, [x, y]: Point2): HyperbolicPoint {
  return {
    distance: distanceAtRadius(model, Math.hypot(x, y)),
    angle: Math.atan2(y, x),
  }
}

/** Hyperbolic distance, from the law of cosines in a form that keeps small distances. */
export function hyperbolicDistance(
  a: HyperbolicPoint,
  b: HyperbolicPoint
): number {
  const along = Math.sinh((a.distance - b.distance) / 2)
  const across = Math.sin((a.angle - b.angle) / 2)
  return (
    2 *
    Math.asinh(
      Math.sqrt(
        along * along +
          Math.sinh(a.distance) * Math.sinh(b.distance) * across * across
      )
    )
  )
}

export interface Geodesic {
  /** The two ends on the edge of both disks, first the one beyond a. */
  ends: [Point2, Point2]
  /** Distance of the Klein chord from the centre, in the picture; 0 for a diameter. */
  offset: number
  /** Unit vector from the centre to the chord, perpendicular to it. */
  normal: Point2
  /** Positions of the two points: distances along the line from its point nearest to O. */
  from: number
  to: number
  /** The point of the line at a position, in either picture. */
  at: (model: DiskModel, position: number) => Point2
}

/** The geodesic through two different points, or null when they coincide. */
export function geodesicThrough(
  a: HyperbolicPoint,
  b: HyperbolicPoint
): Geodesic | null {
  const [p, q] = [onDisk("klein", a), onDisk("klein", b)]
  const [dx, dy] = [q[0] - p[0], q[1] - p[1]]
  const length = Math.hypot(dx, dy)
  if (length < 1e-12) return null
  const e: Point2 = [dx / length, dy / length]
  // Signed distance of the chord from O along the left-hand normal of a -> b.
  const signed = p[1] * e[0] - p[0] * e[1]
  const offset = Math.abs(signed) < 1e-12 ? 0 : Math.abs(signed)
  const side = signed < 0 ? -1 : 1
  const normal: Point2 = [-side * e[1], side * e[0]]
  const half = Math.sqrt(1 - offset * offset)
  const chordPoint = (t: number): Point2 => [
    offset * normal[0] + t * half * e[0],
    offset * normal[1] + t * half * e[1],
  ]
  const position = (k: Point2) => Math.atanh((k[0] * e[0] + k[1] * e[1]) / half)
  return {
    ends: [chordPoint(-1), chordPoint(1)],
    offset,
    normal,
    from: position(p),
    to: position(q),
    at: (model, s) => {
      const [x, y] = chordPoint(Math.tanh(s))
      // 1 - |k|^2 = (half / cosh s)^2 on the chord; then the map Klein -> Poincare.
      const shrink = model === "klein" ? 1 : 1 + half / Math.cosh(s)
      return [x / shrink, y / shrink]
    },
  }
}

/** Angle between a geodesic and the edge of the disk, in the picture. */
export const edgeAngle = (model: DiskModel, offset: number): number =>
  model === "klein" ? Math.acos(offset) : Math.PI / 2
