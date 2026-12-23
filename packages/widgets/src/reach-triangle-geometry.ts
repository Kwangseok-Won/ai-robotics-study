/**
 * Drawing helpers shared by the widgets of the arm-triangles lesson: a frame from metres to
 * SVG units, arcs for angles and places for their labels. No numbers of the subject are
 * computed here; those come from @workspace/kinematics/arm-triangles.
 */

import { svgNum, svgPoints } from "./svg-number"

export type P = readonly [number, number]

/** Model coordinates in metres (y up) to SVG units (y down). */
export function frame(scale: number, origin: P) {
  return ([x, y]: P): [number, number] => [
    origin[0] + scale * x,
    origin[1] - scale * y,
  ]
}

export const DEG = Math.PI / 180

export const direction = (from: P, to: P) =>
  Math.atan2(to[1] - from[1], to[0] - from[0])

/** The point at the distance r from p in the direction angle. */
export const along = (p: P, angle: number, r: number): [number, number] => [
  p[0] + r * Math.cos(angle),
  p[1] + r * Math.sin(angle),
]

/** The signed turn from the direction a to the direction b, in (-pi, pi]. */
export function turn(a: number, b: number): number {
  return Math.atan2(Math.sin(b - a), Math.cos(b - a))
}

/**
 * Points attribute of an arc around `vertex` (SVG units) with the radius `radius` (SVG units)
 * from the model direction `from` over the signed angle `sweep`.
 */
export function arc(
  vertex: P,
  radius: number,
  from: number,
  sweep: number
): string {
  const steps = Math.max(2, Math.ceil(Math.abs(sweep) / (6 * DEG)))
  return svgPoints(
    Array.from({ length: steps + 1 }, (_, i) => {
      const angle = from + (sweep * i) / steps
      return [
        vertex[0] + radius * Math.cos(angle),
        vertex[1] - radius * Math.sin(angle),
      ] as [number, number]
    })
  )
}

/** A place for a label at the distance r from the vertex in the model direction angle. */
export function labelPlace(vertex: P, angle: number, r: number) {
  const cos = Math.cos(angle)
  const x = svgNum(vertex[0] + r * cos)
  const y = svgNum(vertex[1] - r * Math.sin(angle))
  const textAnchor: "start" | "middle" | "end" =
    cos > 0.35 ? "start" : cos < -0.35 ? "end" : "middle"
  return { x, y, textAnchor }
}

/** "−8.6°" with a real minus sign. */
export const degrees = (radians: number, digits = 1): string => {
  const value = radians / DEG
  const shown = Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value
  return `${shown.toFixed(digits).replace("-", "−")}°`
}

/** A number with a real minus sign. */
export const signed = (value: number, digits = 2): string => {
  const shown = Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value
  return shown.toFixed(digits).replace("-", "−")
}
