import { planeMotion } from "./linear-algebra"

export type CommandCount = 2 | 3 | 4

// The first two laser columns are independent. The third is their sum.
// The fourth points down and is outside their plane.
export function laserSpaces(inputs: CommandCount) {
  const rank = inputs === 4 ? 3 : 2
  return { rank, nullity: inputs - rank, leftNullity: 3 - rank }
}

// Column j of R gives the weights of a1, a2 and a4 in column j of D = CR.
export const combinations = [
  [1, 0, 0],
  [0, 1, 0],
  [1, 1, 0],
  [0, 0, 1],
] as const

export function laserColumn(j: 0 | 1 | 2 | 3) {
  const [c, d, down] = combinations[j]
  const [x, y, z] = planeMotion(c, d, 0).point
  return [x, y, z - down] as const
}

// All commands to (5,10,4) differ by a multiple of (-1,-1,1).
export function equivalentCommand(t: number) {
  const { command, point } = planeMotion(2, 1, t)
  const [u, v, w] = command
  return { command, point, cost: u * u + v * v + w * w, dot: -u - v + w }
}

// Orthogonal projection of b=(0,0,1) on the output plane. The signed
// difference b-p is a multiple of the normal (2,-3,5).
export function laserProjection(scale: number) {
  const normal = [2, -3, 5] as const
  const factor = normal[2] / normal.reduce((sum, v) => sum + v * v, 0)
  const x = -normal[0] * factor
  const z = 1 - normal[2] * factor
  const c = (2 * x - z) / 3
  const d = (2 * z - x) / 3
  const point = planeMotion(c, d, 0).point
  const trial = planeMotion(c * scale, d * scale, 0).point
  const error = Math.hypot(trial[0], trial[1], 1 - trial[2])
  const minimum = Math.hypot(point[0], point[1], 1 - point[2])
  return { point, trial, c, d, error, minimum }
}
