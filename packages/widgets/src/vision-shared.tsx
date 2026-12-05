"use client"

import type { ReactNode } from "react"

import {
  intrinsicInverse,
  intrinsicMatrix,
  mulVec3,
  transToRp,
  type Mat3,
  type Mat4,
  type Vec2,
  type Vec3,
} from "@workspace/kinematics"

import { fmt } from "./exp-shared"
import expStyles from "./exp-widgets.module.css"
import styles from "./vision-widgets.module.css"

/* ------------------------------ Lesson camera ------------------------------ */

/** Image size in pixels and the principal point of the lesson's camera. */
export const IMAGE_W = 640
export const IMAGE_H = 480
export const CX = 320
export const CY = 240
/** Height of the camera above the floor in metres. */
export const CAMERA_HEIGHT = 0.8

/** K with equal focal lengths f (pixels) and the principal point (320, 240). */
export function lessonK(f: number): Mat3 {
  return intrinsicMatrix({ fx: f, fy: f, cx: CX, cy: CY })
}

/** Pixel of a camera-frame point with z > 0. */
export function pixelOf(k: Mat3, xc: Vec3): Vec2 {
  const h = mulVec3(k, xc)
  return [h[0] / h[2], h[1] / h[2]]
}

export function inImage(p: Vec2 | null, margin = 0): boolean {
  return (
    p !== null &&
    p[0] >= -margin &&
    p[0] <= IMAGE_W + margin &&
    p[1] >= -margin &&
    p[1] <= IMAGE_H + margin
  )
}

/**
 * Clip a camera-frame segment to the half-space z >= zMin, so that edges passing
 * behind the camera are cut where they leave the view instead of wrapping around.
 */
export function clipNear(a: Vec3, b: Vec3, zMin = 0.05): [Vec3, Vec3] | null {
  if (a[2] < zMin && b[2] < zMin) return null
  const cut = (inside: Vec3, outside: Vec3): Vec3 => {
    const t = (zMin - inside[2]) / (outside[2] - inside[2])
    return [
      inside[0] + t * (outside[0] - inside[0]),
      inside[1] + t * (outside[1] - inside[1]),
      zMin,
    ]
  }
  if (a[2] < zMin) return [cut(b, a), b]
  if (b[2] < zMin) return [a, cut(a, b)]
  return [a, b]
}

/** Direction in {s} of the ray through pixel (u, v). */
export function rayDirection(kInv: Mat3, tsc: Mat4, pixel: Vec2): Vec3 {
  const { r } = transToRp(tsc)
  return mulVec3(r, mulVec3(kInv, [pixel[0], pixel[1], 1]))
}

/**
 * The floor area (z_s = 0) that the camera sees, as a polygon in {s} (x, y), cut off
 * at the horizontal distance rMax. Rays that never reach the floor end at rMax, which
 * is where the floor meets the horizon in the drawing.
 */
export function floorFootprint(k: Mat3, tsc: Mat4, rMax: number): Vec2[] {
  const kInv = intrinsicInverse(k)
  const { p } = transToRp(tsc)
  const border: Vec2[] = []
  const n = 24
  for (let i = 0; i < n; i++) border.push([(IMAGE_W * i) / n, 0])
  for (let i = 0; i < n; i++) border.push([IMAGE_W, (IMAGE_H * i) / n])
  for (let i = n; i > 0; i--) border.push([(IMAGE_W * i) / n, IMAGE_H])
  for (let i = n; i > 0; i--) border.push([0, (IMAGE_H * i) / n])
  return border.map((px) => {
    const d = rayDirection(kInv, tsc, px)
    const horizontal = Math.hypot(d[0], d[1])
    let reach = rMax
    if (d[2] < -1e-9) reach = Math.min(rMax, (-p[2] / d[2]) * horizontal)
    return [
      p[0] + (d[0] / horizontal) * reach,
      p[1] + (d[1] / horizontal) * reach,
    ]
  })
}

/* --------------------------------- Drawing --------------------------------- */

/** Top view: x_s points up the screen and y_s to the left (z_s toward the reader). */
export function top(x: number, y: number): [number, number] {
  return [-y, -x]
}

export function polygonAttr(
  points: readonly (readonly [number, number])[]
): string {
  return points.map((q) => `${q[0].toFixed(4)},${q[1].toFixed(4)}`).join(" ")
}

/** Safe element id for clip paths (React ids contain characters url() dislikes). */
export function svgId(reactId: string, suffix: string): string {
  return `v${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}-${suffix}`
}

/** Pointer position in the SVG's own coordinates. */
export function svgPoint(
  svg: SVGSVGElement,
  clientX: number,
  clientY: number
): Vec2 | null {
  const ctm = svg.getScreenCTM()
  if (!ctm) return null
  const q = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse())
  return [q.x, q.y]
}

export const IMAGE_FONT = 22

/** Image frame 640 x 480 with a grid every 80 pixels and the principal point. */
export function ImageFrame({
  clipId,
  children,
}: {
  clipId: string
  children: ReactNode
}) {
  const grid: ReactNode[] = []
  for (let u = 80; u < IMAGE_W; u += 80) {
    grid.push(
      <line
        key={`u${u}`}
        className={styles.grid}
        x1={u}
        y1={0}
        x2={u}
        y2={IMAGE_H}
      />
    )
  }
  for (let v = 80; v < IMAGE_H; v += 80) {
    grid.push(
      <line
        key={`v${v}`}
        className={styles.grid}
        x1={0}
        y1={v}
        x2={IMAGE_W}
        y2={v}
      />
    )
  }
  return (
    <>
      <defs>
        <clipPath id={clipId}>
          <rect x={0} y={0} width={IMAGE_W} height={IMAGE_H} />
        </clipPath>
      </defs>
      <rect
        className={styles.frame}
        x={0}
        y={0}
        width={IMAGE_W}
        height={IMAGE_H}
      />
      {grid}
      <line
        className={styles.principal}
        x1={CX - 14}
        y1={CY}
        x2={CX + 14}
        y2={CY}
      />
      <line
        className={styles.principal}
        x1={CX}
        y1={CY - 14}
        x2={CX}
        y2={CY + 14}
      />
      <text
        className={styles.labelMuted}
        x={6}
        y={IMAGE_FONT}
        fontSize={IMAGE_FONT * 0.8}
      >
        (0, 0)
      </text>
      <text
        className={styles.labelMuted}
        x={IMAGE_W - 6}
        y={IMAGE_H - 8}
        fontSize={IMAGE_FONT * 0.8}
        textAnchor="end"
      >
        (640, 480)
      </text>
      <g clipPath={`url(#${clipId})`}>{children}</g>
    </>
  )
}

/* ---------------------------------- Numbers --------------------------------- */

/** Matrix entry: fixed digits, or 1.23e-4 style for small values that fixed digits would hide. */
export function fmtEntry(x: number, digits = 3): string {
  if (x !== 0 && Math.abs(x) < 0.5 * 10 ** -digits) {
    return Math.abs(x) < 1e-12 ? "0" : x.toExponential(2)
  }
  return fmt(x, digits)
}

/** Integers without decimals, other values with `digits` decimals (for K and P). */
export function fmtInt(x: number, digits = 1): string {
  return Math.abs(x - Math.round(x)) < 1e-9
    ? String(Math.round(x))
    : fmt(x, digits)
}

/** A value that should be zero: "0", a rounding error such as 2.8e-17, or fixed digits. */
export function fmtResidual(x: number): string {
  if (x === 0) return "0"
  return Math.abs(x) < 1e-6 ? x.toExponential(1) : fmt(x, 6)
}

export function fmtPair(p: readonly number[] | null, digits = 1): string {
  return p ? `(${p.map((x) => fmt(x, digits)).join(", ")})` : "없음"
}

/** A matrix in brackets with a custom number format. */
export function MatrixBox({
  name,
  m,
  label,
  format = (x) => fmtEntry(x),
}: {
  name: ReactNode
  m: readonly (readonly number[])[]
  label: string
  format?: (x: number) => string
}) {
  return (
    <div className={expStyles.matrix} role="group" aria-label={label}>
      <span className={expStyles.matrixName}>{name}</span>
      <table>
        <tbody>
          {m.map((row, i) => (
            <tr key={i}>
              {row.map((v, j) => (
                <td key={j}>{format(v)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
