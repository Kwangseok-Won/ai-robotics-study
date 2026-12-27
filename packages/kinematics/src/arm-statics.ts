import { degToRad } from "./planar3r"
import { twistJacobians } from "./twist-jacobians"

type Pair = [number, number]
type Wrench = [number, number, number]

function transposeProduct(j: [Pair, Pair, Pair], [mz, fx, fy]: Wrench): Pair {
  const at = (i: 0 | 1) => j[0][i] * mz + j[1][i] * fx + j[2][i] * fy
  return [at(0), at(1)]
}

/** Desired wrench applied by the tip to the environment. Angles in degrees,
 * world force components in N, free moment at the tip and torques in N m. */
export function armStatics(
  a: number,
  b: number,
  fx: number,
  fy: number,
  m: number
) {
  const { tip, elbow, point, space, body } = twistJacobians(a, b, 0, 0)
  const phi = degToRad(a + b)
  const c = Math.cos(phi)
  const s = Math.sin(phi)
  const spaceWrench: Wrench = [m + tip[0] * fy - tip[1] * fx, fx, fy]
  const bodyWrench: Wrench = [m, c * fx + s * fy, -s * fx + c * fy]
  const torques: Pair = [
    point[0][0] * fx + point[1][0] * fy + m,
    point[0][1] * fx + point[1][1] * fy + m,
  ]
  return {
    tip,
    elbow,
    torques,
    spaceWrench,
    bodyWrench,
    fromSpace: transposeProduct(space, spaceWrench),
    fromBody: transposeProduct(body, bodyWrench),
  }
}
