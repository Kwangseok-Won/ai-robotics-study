import { mulVec3, type Mat3, type Vec3 } from "./se3"

/** Planar (x, y, w) columns, in cm. Positive angles turn counterclockwise. */
export function wristTransform(degrees: number, shifted: boolean) {
  const angle = (degrees * Math.PI) / 180
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const offset: Vec3 = shifted ? [3, 1, 0] : [0, 0, 0]
  const transform: Mat3 = [
    [c, -s, offset[0]],
    [s, c, offset[1]],
    [0, 0, 1],
  ]
  const start: Vec3 = [2, 0, 1]
  const point = mulVec3(transform, start)
  const displacement = mulVec3(transform, [start[0], start[1], 0])

  // Compare active operations about the same fixed origin, with the same inputs.
  const translated: Vec3 = [start[0] + offset[0], start[1] + offset[1], 1]
  const rotation: Mat3 = [
    [c, -s, 0],
    [s, c, 0],
    [0, 0, 1],
  ]
  const reversed = mulVec3(rotation, translated)
  return { start, point, displacement, translated, reversed }
}
