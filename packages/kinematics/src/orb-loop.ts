import type { Vec2 } from "./camera"

/** A planar slice of the loop test in ORB-SLAM §VII.B. All lengths are in map units. */
export type OrbCandidate = "first" | "second"
type Landmarks = readonly [Vec2, Vec2, Vec2]

const current: Landmarks = [
  [5, 2],
  [5, 10],
  [1, 2],
]

function distance(p: Vec2, q: Vec2) {
  return Math.hypot(p[0] - q[0], p[1] - q[1])
}

/** Fit the directed segment AB and keep C independent for validation. */
export function orbLoop(candidate: OrbCandidate, scale: number) {
  const previous: Landmarks = [
    [0, 0],
    [6, 0],
    [candidate === "first" ? 0 : 2, 3],
  ]
  const [a, b, c] = current
  const [origin, end, check] = previous
  // AB points up in the current map and right in both earlier maps.
  // Translate A to the origin, rotate clockwise by 90 degrees and scale.
  const align = ([x, y]: Vec2): Vec2 => [
    origin[0] + scale * (y - a[1]),
    origin[1] - scale * (x - a[0]),
  ]
  const aligned: Landmarks = [align(a), align(b), align(c)]
  const errorB = distance(aligned[1], end)
  const errorC = distance(aligned[2], check)
  return {
    current,
    previous,
    aligned,
    fitScale: distance(origin, end) / distance(a, b),
    lengthAB: distance(aligned[0], aligned[1]),
    errorB,
    errorC,
    // Exact correspondences without measurement noise in this exercise only.
    verdict: errorB > 1e-9 ? "adjust" : errorC > 1e-9 ? "reject" : "agree",
  }
}
