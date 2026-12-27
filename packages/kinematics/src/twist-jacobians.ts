import { degToRad } from "./planar3r"
import { urdfPose } from "./urdf"

type Pair = [number, number]
type Twist = [number, number, number]
type Jacobian = [Pair, Pair, Pair]

/** The URDF lesson's 2R arm. Angles a,b in degrees; rates u,v in rad/s.
 * Planar twists have row order (omega_z, v_x, v_y). Distances in metres. */
export function twistJacobians(a: number, b: number, u: number, v: number) {
  const { elbow, tip } = urdfPose(a, b)
  const [x, y] = tip
  const beta = degToRad(b)
  const space: Jacobian = [
    [1, 1],
    [0, elbow[1]],
    [0, -elbow[0]],
  ]
  const body: Jacobian = [
    [1, 1],
    [Math.sin(beta), 0],
    [0.8 + Math.cos(beta), 0.8],
  ]
  // The tip velocity in the base frame uses v_s + omega_s cross p.
  const point: [Pair, Pair] = [
    [-y, elbow[1] - y],
    [x, x - elbow[0]],
  ]
  const rate = ([left, right]: Pair) => left * u + right * v
  const twist = ([w, vx, vy]: Jacobian): Twist => [rate(w), rate(vx), rate(vy)]
  const velocity: Pair = [rate(point[0]), rate(point[1])]
  return {
    tip,
    elbow,
    space,
    body,
    point,
    vs: twist(space),
    vb: twist(body),
    velocity,
  }
}
