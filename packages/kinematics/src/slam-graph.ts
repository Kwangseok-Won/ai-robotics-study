/**
 * The corridor example of the SLAM lesson as a graph. Its nodes are the robot's positions
 * and the two landmarks. Its edges are the drives and the sightings, each of which
 * measured how far one node lies to the right of another.
 *
 * The filter of slam.ts keeps the last position only. Here every position but the start
 * is unknown, and weighted least squares adjusts them all together. The model is linear
 * and the errors are independent and Gaussian, so the last position and the landmarks
 * come out as in the filter.
 */

import { slamDefault, slamUpdate } from "./slam"

/** The robot after 0, 1 and 2 drives, then the landmarks. Edges use these indices. */
export const NODES = ["x0", "x1", "x2", "A", "B"] as const

export interface GraphEdge {
  kind: "drive" | "sighting"
  from: number
  to: number
  /** Measured displacement and the standard deviation of its error, in metres. */
  measured: number
  sd: number
}

/**
 * The positions that the lesson reads off the measurements one after another, and the
 * edges in the order in which the robot measured them. `rStd` is the standard deviation
 * of the second sighting of A.
 */
export function corridorGraph(rStd: number = slamDefault.rStd): {
  before: number[]
  edges: GraphEdge[]
} {
  const { z, qStd } = slamDefault
  const { start, outbound, prior, a, b, v } = slamUpdate({
    ...slamDefault,
    rStd,
  })
  const back = prior[0]!
  const first = Math.sqrt(v)
  return {
    before: [start, outbound, back, a, b],
    edges: [
      { kind: "sighting", from: 0, to: 3, measured: a - start, sd: first },
      { kind: "drive", from: 0, to: 1, measured: outbound - start, sd: qStd },
      { kind: "sighting", from: 1, to: 4, measured: b - outbound, sd: first },
      { kind: "drive", from: 1, to: 2, measured: back - outbound, sd: qStd },
      { kind: "sighting", from: 2, to: 3, measured: z, sd: rStd },
    ],
  }
}

/** The displacement that the positions predict for an edge. */
export const predicted = (edge: GraphEdge, positions: readonly number[]) =>
  positions[edge.to]! - positions[edge.from]!

/** Measured minus predicted, as the lesson writes z minus z hat. */
export const residual = (edge: GraphEdge, positions: readonly number[]) =>
  edge.measured - predicted(edge, positions)

/** The sum that the adjustment makes as small as possible. */
export const squareSum = (
  edges: readonly GraphEdge[],
  positions: readonly number[]
) => edges.reduce((sum, e) => sum + (residual(e, positions) / e.sd) ** 2, 0)

/**
 * The positions with the least squareSum while node 0 stays where it is. The sum is
 * quadratic in the positions, so its derivatives vanish at the solution of linear
 * equations, which one elimination solves from any starting positions.
 */
export function adjust(
  edges: readonly GraphEdge[],
  positions: readonly number[]
): number[] {
  const n = positions.length
  // One equation per node. The last column holds the pull of the residuals on it.
  const rows = positions.map(() => new Array<number>(n + 1).fill(0))
  for (const edge of edges) {
    const weight = 1 / edge.sd ** 2
    const pull = weight * residual(edge, positions)
    const from = rows[edge.from]!
    const to = rows[edge.to]!
    from[edge.from]! += weight
    from[edge.to]! -= weight
    from[n]! -= pull
    to[edge.to]! += weight
    to[edge.from]! -= weight
    to[n]! += pull
  }
  // Leaving node 0 out makes the equations positive definite, so no pivot is zero.
  for (let p = 1; p < n; p++)
    for (let i = 1; i < n; i++) {
      if (i === p) continue
      const factor = rows[i]![p]! / rows[p]![p]!
      for (let j = p; j <= n; j++) rows[i]![j]! -= factor * rows[p]![j]!
    }
  return positions.map((x, i) =>
    i === 0 ? x : x + rows[i]![n]! / rows[i]![i]!
  )
}
