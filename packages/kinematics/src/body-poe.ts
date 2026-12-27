import {
  degToRad,
  planar3rHome,
  planar3rScrewAxes,
  type JointAngles,
  type LinkLengths,
} from "./planar3r"
import {
  fkInSpace,
  matrixExp6,
  mul4,
  vecToSe3,
  type Mat4,
  type Vec6,
} from "./se3"

export const bodyPoeLengths: LinkLengths = [1, 0.8, 0.4]
const home = planar3rHome(bodyPoeLengths)
const spaceAxes = planar3rScrewAxes(bodyPoeLengths)

// The home frames have identical orientations. Each axis passes through
// (q, 0, 0) in {s} and (q - 2.2, 0, 0) in {b}, so v_y gains 2.2.
const bodyAxes = spaceAxes.map(([wx, wy, wz, vx, vy, vz]): Vec6 => [
  wx,
  wy,
  wz,
  vx,
  vy + home[0][3],
  vz,
])

// Modern Robotics (4.16). Start with M and append the three exponentials.
function bodyProduct(axes: Vec6[], radians: number[]): Mat4 {
  return axes.reduce((pose, axis, i) => {
    const twist = axis.map((x) => x * radians[i]!) as Vec6
    return mul4(pose, matrixExp6(vecToSe3(twist)))
  }, home)
}

const tip = (pose: Mat4): [number, number] => [pose[0][3], pose[1][3]]

/** Planar 3R example. Angles and unwrapped phi in degrees, tips in metres. */
export function bodyPoe(angles: JointAngles) {
  const radians = angles.map(degToRad)
  return {
    body: tip(bodyProduct(bodyAxes, radians)),
    space: tip(fkInSpace(home, spaceAxes, radians)),
    // Deliberately move M to the left without changing screw axes.
    wrong: tip(bodyProduct(spaceAxes, radians)),
    phi: angles[0] + angles[1] + angles[2],
  }
}
