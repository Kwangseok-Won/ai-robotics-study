import { degToRad, radToDeg } from "./planar3r"
import { triangleCandidates } from "./triangle-law"
import { trigCircle } from "./trig-circle"

// Compose two rotations in degrees by projecting the second step on the first frame.
export function sumRotation(alpha: number, beta: number) {
  const { cos: c, sin: s } = trigCircle(alpha, 1)
  const { cos: u, sin: v } = trigCircle(beta, 1)
  const base = [c * u, s * u] as const
  const offset = [-s * v, c * v] as const
  return { base, offset, x: base[0] + offset[0], y: base[1] + offset[1] }
}

// Halve the angle before trigCircle wraps its direction. A complete turn
// in the input moves the half-angle point to the other end of a diameter.
export function angleSigns(theta: number) {
  function point(degrees: number) {
    const { cos, sin, tan } = trigCircle(degrees, 1)
    return { degrees, cos, sin, tan }
  }
  return {
    half: point(theta / 2),
    original: point(theta),
    double: point(2 * theta),
  }
}

// The line through (-1, 0) and (0, t) meets the unit circle again here.
// Null designates the omitted point, which has no finite slope.
export function halfAnglePoint(t: number | null) {
  if (t === null) return { x: -1, y: 0, degrees: 180 }
  if (!Number.isFinite(t))
    throw new RangeError("Expected a finite slope or null")
  // Divide through by t² for steep slopes so squaring never overflows.
  const steep = Math.abs(t) > 1
  const u = steep ? 1 / t : t
  const d = 1 + u * u
  return {
    x: (steep ? u * u - 1 : 1 - u * u) / d,
    y: (2 * u) / d,
    degrees: 2 * radToDeg(Math.atan(t)),
  }
}

// The triangle-law construction returns intersections on the positive
// ray AB, ordered from nearest to farthest. This dial measures A in degrees.
export function baseLengths(a: number, b: number, A: number) {
  const angle = degToRad(A)
  if (!(angle > 0 && angle < Math.PI)) return []
  // Work in units of the longer side so the squared lengths stay bounded.
  const scale = Math.max(a, b)
  if (!(scale > 0 && Math.min(a, b) / scale > 0)) return []
  return triangleCandidates(angle, b / scale, a / scale).solutions.map(
    ({ c }) => c * scale
  )
}
