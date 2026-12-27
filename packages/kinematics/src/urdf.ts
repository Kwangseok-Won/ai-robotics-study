import { degToRad } from "./planar3r"
import { mul3, mulVec3, type Mat3, type Vec3 } from "./se3"

// In this planar tree every joint origin has zero RPY. Translate to the
// origin in the parent frame, then rotate the child frame about its own z.
function joint(x: number, degrees: number): Mat3 {
  const t = degToRad(degrees)
  const c = Math.cos(t)
  const s = Math.sin(t)
  return [
    [c, -s, x],
    [s, c, 0],
    [0, 0, 1],
  ]
}

function point(frame: Mat3, local: Vec3): [number, number] {
  const [x, y] = mulVec3(frame, local)
  return [x, y]
}

/** Two revolute joints in degrees. All three origins are in base coordinates (m). */
export function urdfPose(a: number, b: number) {
  const upper = joint(0, a)
  const forearm = mul3(upper, joint(1, b))
  return {
    elbow: point(forearm, [0, 0, 1]),
    tip: point(forearm, [0.8, 0, 1]),
    camera: point(upper, [0.5, 0.2, 1]),
  }
}
