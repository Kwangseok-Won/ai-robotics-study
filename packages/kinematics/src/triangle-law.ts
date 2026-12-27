import { triangleAngles } from "./arm-triangles"

// A = origin, B = (c, 0), C = (d, h). Angles in radians, opposite sides in
// the same units. A reflected copy below AB counts as the same triangle.
export function triangleBySides(a: number, b: number, c: number) {
  // A straight or fully folded arm is useful in inverse kinematics but has
  // zero area. Its three lengths do not form an ordinary triangle.
  if (!(a > Math.abs(b - c) && a < b + c)) return null
  const angles = triangleAngles(a, b, c)
  if (!angles) return null
  const [A, B, C] = angles
  return { a, b, c, A, B, C, d: b * Math.cos(A), h: b * Math.sin(A) }
}

function project(A: number, b: number) {
  if (!(A > 0 && A < Math.PI && b > 0 && Number.isFinite(b))) {
    throw new RangeError(
      "A must be an interior angle and b must be positive and finite"
    )
  }
  return { d: b * Math.cos(A), h: b * Math.sin(A) }
}

export function triangleByAngle(A: number, b: number, c: number) {
  if (!(c > 0 && Number.isFinite(c)))
    throw new RangeError("c must be positive and finite")
  const { d, h } = project(A, b)
  const a = Math.hypot(c - d, h)
  const B = Math.atan2(h, c - d)
  return { a, b, c, A, B, C: Math.PI - A - B, d, h }
}

// Intersect the circle at C (radius a) with the open positive horizontal ray.
// Keep the right-angle case as a single solution despite sin(π/6) rounding.
export function triangleCandidates(A: number, b: number, a: number) {
  if (!(a > 0 && Number.isFinite(a)))
    throw new RangeError("a must be positive and finite")
  const { d, h } = project(A, b)
  const tol = 16 * Number.EPSILON * Math.max(a, b)
  const offset = Math.sqrt(Math.max(0, (a - h) * (a + h)))
  const roots =
    a < h - tol ? [] : Math.abs(a - h) <= tol ? [d] : [d - offset, d + offset]
  const solutions = roots
    .filter((c) => c > tol)
    .map((c) => triangleByAngle(A, b, c))
  return { A, b, a, d, h, solutions }
}

// Cosumnes River College, §13.1, Examples 1 and 2. Keep the original units.
const deg = Math.PI / 180
const sinDeg = (degrees: number) => Math.sin(degrees * deg)
export const sineExamples = {
  stage: triangleByAngle(
    48 * deg,
    (22 * sinDeg(61)) / sinDeg(180 - 48 - 61),
    22
  ),
  exterior: triangleByAngle(
    29 * deg,
    20,
    (20 * sinDeg(180 - 29 - 112)) / sinDeg(112)
  ),
}

// Orient the requested angle at A in every SSS example.
export const cosineExamples = {
  openstax: triangleBySides(20, 25, 18)!,
  right: triangleBySides(5, 3, 4)!,
  obtuse: triangleBySides(19, 14, 8)!,
  supplement: triangleBySides(14, 3, 12)!,
}
