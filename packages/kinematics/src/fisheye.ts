/**
 * Where a lens places a direction on the image: the pinhole camera and four fisheye mappings.
 *
 * Every mapping has the form r = f R(theta), where theta is the angle from the optical axis and
 * r the distance from the image centre. Formulas: Wikipedia, Fisheye lens (oldid 1386674936),
 * and Kumar et al., arXiv:2205.13281v2, Eqs. (2), (4), (7) and (10). Camera axes as in
 * camera.ts: z along the optical axis, x to the right of the image, y down. Angles in radians.
 */

import type { Vec2 } from "./camera"
import type { Vec3 } from "./se3"

export const MAPPINGS = [
  "pinhole",
  "stereographic",
  "equidistant",
  "equisolid",
  "orthographic",
] as const
export type Mapping = (typeof MAPPINGS)[number]

/** Largest angle of a mapping. The pinhole camera and the stereographic mapping never get there. */
export const REACH: Record<Mapping, number> = {
  pinhole: Math.PI / 2,
  stereographic: Math.PI,
  equidistant: Math.PI,
  equisolid: Math.PI,
  orthographic: Math.PI / 2,
}

/** R(theta), the distance from the image centre over f, or null without an image point. */
export function radius(mapping: Mapping, theta: number): number | null {
  if (theta < 0 || theta > REACH[mapping]) return null
  switch (mapping) {
    case "pinhole":
      return theta < REACH.pinhole ? Math.tan(theta) : null
    case "stereographic":
      return theta < REACH.stereographic ? 2 * Math.tan(theta / 2) : null
    case "equidistant":
      return theta
    case "equisolid":
      return 2 * Math.sin(theta / 2)
    case "orthographic":
      return Math.sin(theta)
  }
}

/** The angle that lands at the distance r (over f), or null outside of the image. */
export function angle(mapping: Mapping, r: number): number | null {
  if (r < 0) return null
  switch (mapping) {
    case "pinhole":
      return Math.atan(r)
    case "stereographic":
      return 2 * Math.atan(r / 2)
    case "equidistant":
      return r <= Math.PI ? r : null
    case "equisolid":
      return r <= 2 ? 2 * Math.asin(r / 2) : null
    case "orthographic":
      return r <= 1 ? Math.asin(r) : null
  }
}

/** Field of view across a sensor that reaches `half` (over f) to both sides of the centre. */
export function fieldOfView(mapping: Mapping, half: number): number {
  return 2 * (angle(mapping, half) ?? REACH[mapping])
}

/**
 * How much larger a small thing appears at theta than at the centre: along the radius, dR/dtheta,
 * around the centre, R/sin(theta), and the product of both, the area.
 */
export function stretch(mapping: Mapping, theta: number) {
  const half = Math.cos(theta / 2)
  const along = {
    pinhole: 1 / Math.cos(theta) ** 2,
    stereographic: 1 / half ** 2,
    equidistant: 1,
    equisolid: half,
    orthographic: Math.cos(theta),
  }[mapping]
  const r = radius(mapping, theta)
  const around =
    r === null ? NaN : theta < 1e-9 ? 1 : r / Math.max(1e-12, Math.sin(theta))
  return { along, around, area: along * around }
}

/** Angle of a point from the optical axis. */
export const offAxis = ([x, y, z]: Vec3) => Math.atan2(Math.hypot(x, y), z)

/** Image point (from the centre, x right and y down) of a point in camera axes. */
export function place(mapping: Mapping, f: number, p: Vec3): Vec2 | null {
  const r = radius(mapping, offAxis(p))
  if (r === null) return null
  const side = Math.hypot(p[0], p[1])
  if (side < 1e-12) return [0, 0]
  return [(f * r * p[0]) / side, (f * r * p[1]) / side]
}

/** Unit vector of the ray that lands on an image point, or null outside of the image. */
export function ray(mapping: Mapping, f: number, [u, v]: Vec2): Vec3 | null {
  const r = Math.hypot(u, v)
  const theta = angle(mapping, r / f)
  if (theta === null) return null
  if (r < 1e-12) return [0, 0, 1]
  const s = Math.sin(theta) / r
  return [s * u, s * v, Math.cos(theta)]
}

/** The part of a flat polygon with z >= near. */
export function clipAhead(polygon: readonly Vec3[], near: number): Vec3[] {
  const kept: Vec3[] = []
  polygon.forEach((a, i) => {
    const b = polygon[(i + 1) % polygon.length]!
    if (a[2] >= near) kept.push(a)
    if (a[2] >= near !== b[2] >= near) {
      const t = (near - a[2]) / (b[2] - a[2])
      kept.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), near])
    }
  })
  return kept
}

/** Image of a straight line in space, sampled at steps + 1 points. */
export function placeLine(
  mapping: Mapping,
  f: number,
  a: Vec3,
  b: Vec3,
  steps: number
): Vec2[] {
  const points: Vec2[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const p = place(mapping, f, [
      a[0] + t * (b[0] - a[0]),
      a[1] + t * (b[1] - a[1]),
      a[2] + t * (b[2] - a[2]),
    ])
    if (p) points.push(p)
  }
  return points
}

/**
 * Image of a flat horizon for a camera that looks `pitch` below it and has turned by `roll`
 * about its optical axis (positive: the picture turns clockwise). Only the points up to
 * `widest` from the optical axis.
 */
export function horizon(
  mapping: Mapping,
  f: number,
  pitch: number,
  roll: number,
  widest = (88 * Math.PI) / 180,
  steps = 180
): Vec2[] {
  const c = Math.cos(roll)
  const s = Math.sin(roll)
  const points: Vec2[] = []
  for (let i = 0; i <= steps; i++) {
    const azimuth = ((i / steps - 0.5) * 2 * 89 * Math.PI) / 180
    const p: Vec3 = [
      Math.sin(azimuth),
      -Math.cos(azimuth) * Math.sin(pitch),
      Math.cos(azimuth) * Math.cos(pitch),
    ]
    if (offAxis(p) > widest) continue
    const at = place(mapping, f, p)
    if (at) points.push([c * at[0] - s * at[1], s * at[0] + c * at[1]])
  }
  return points
}

/**
 * How far a curve that runs from left to right lies below each measured point, in pixels
 * (negative: above it).
 */
export function gaps(
  curve: readonly Vec2[],
  measured: readonly (readonly [number, number])[]
): number[] {
  return measured.map(([u, v]) => {
    let k = curve.findIndex((point) => point[0] >= u)
    if (k < 0) k = curve.length - 1
    k = Math.max(1, k)
    const a = curve[k - 1]!
    const b = curve[k]!
    return a[1] + ((u - a[0]) * (b[1] - a[1])) / (b[0] - a[0]) - v
  })
}

export const meanGap = (each: readonly number[]) =>
  each.reduce((sum, gap) => sum + Math.abs(gap), 0) / each.length

/** Pitch and roll in degrees that a fit to a photographed horizon may take. */
export const POINTING = {
  pitch: { min: 20, max: 32 },
  roll: { min: -10, max: 5 },
  step: 0.5,
} as const

/** The pointing, on that grid, whose horizon comes closest to the measured points. */
export function bestPointing(
  mapping: Mapping,
  f: number,
  measured: readonly (readonly [number, number])[]
) {
  const { pitch, roll, step } = POINTING
  const degree = Math.PI / 180
  let best = { pitch: 0, roll: 0, gap: Infinity }
  for (let p = pitch.min; p <= pitch.max; p += step)
    for (let r = roll.min; r <= roll.max; r += step) {
      const curve = horizon(mapping, f, p * degree, r * degree)
      const gap = meanGap(gaps(curve, measured))
      if (gap < best.gap) best = { pitch: p, roll: r, gap }
    }
  return best
}

/** Share of the image width that the middle `inner` takes when `outer` fills the width. */
export function middleShare(
  mapping: Mapping,
  inner: number,
  outer: number
): number {
  return radius(mapping, inner / 2)! / radius(mapping, outer / 2)!
}
