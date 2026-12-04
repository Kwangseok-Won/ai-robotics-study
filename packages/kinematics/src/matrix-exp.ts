/**
 * Matrix exponential helpers for Modern Robotics Sections 3.2.3 and 3.3.3.
 * screwToAxis is ported from ScrewToAxis.m in the Modern Robotics MATLAB library
 * (third_party/modern-robotics/matlab, MIT License).
 */

import {
  matrixExp3,
  mulVec3,
  vecToSo3,
  type Mat3,
  type Mat4,
  type Vec3,
  type Vec6,
} from "./se3"

export function cross3(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
}

export function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

export function transpose3(m: Mat3): Mat3 {
  return [
    [m[0][0], m[1][0], m[2][0]],
    [m[0][1], m[1][1], m[2][1]],
    [m[0][2], m[1][2], m[2][2]],
  ]
}

export function det3(m: Mat3): number {
  return dot3(m[0], cross3(m[1], m[2]))
}

/** Largest absolute entry of a - b for two matrices of the same shape. */
export function maxAbsDiff(
  a: readonly number[][],
  b: readonly number[][]
): number {
  let max = 0
  a.forEach((row, i) =>
    row.forEach((x, j) => {
      max = Math.max(max, Math.abs(x - b[i]![j]!))
    })
  )
  return max
}

function matMul(a: readonly number[][], b: readonly number[][]): number[][] {
  return a.map((row) =>
    b[0]!.map((_, j) => row.reduce((sum, x, k) => sum + x * b[k]![j]!, 0))
  )
}

/**
 * Partial sum I + A + A^2/2! + ... + A^order/order! of the series (3.42) with t = 1.
 * Each term is the previous term times A/k, so no factorial is computed directly.
 */
function expSeries(a: readonly number[][], order: number): number[][] {
  const eye: number[][] = a.map((row, i) =>
    row.map((_, j) => (i === j ? 1 : 0))
  )
  let term = eye
  let sum = eye
  for (let k = 1; k <= order; k++) {
    term = matMul(term, a).map((row) => row.map((x) => x / k))
    sum = sum.map((row, i) => row.map((x, j) => x + term[i]![j]!))
  }
  return sum
}

export function expSeries3(a: Mat3, order: number): Mat3 {
  return expSeries(a, order) as Mat3
}

export function expSeries4(a: Mat4, order: number): Mat4 {
  return expSeries(a, order) as Mat4
}

/** Rot(omegaHat, theta) = exp([omegaHat] theta) by Rodrigues' formula (3.51). */
export function rotAxisAngle(omegaHat: Vec3, theta: number): Mat3 {
  return matrixExp3(
    vecToSo3([omegaHat[0] * theta, omegaHat[1] * theta, omegaHat[2] * theta])
  )
}

/**
 * ScrewToAxis.m: the screw axis S = (s, q x s + h s) through the point q with unit
 * direction s and pitch h. q x s equals -s x q, so v = -omega x q + h omega (Definition 3.24).
 */
export function screwToAxis(q: Vec3, s: Vec3, h: number): Vec6 {
  const qxs = cross3(q, s)
  return [
    s[0],
    s[1],
    s[2],
    qxs[0] + h * s[0],
    qxs[1] + h * s[1],
    qxs[2] + h * s[2],
  ]
}

/**
 * The same screw motion built from geometry instead of Equation (3.88): rotate by theta
 * about the line through q along the unit vector s, then move h * theta along s.
 * A point x goes to R (x - q) + q + h theta s, so p = (I - R) q + h theta s.
 */
export function screwMotionGeometric(
  q: Vec3,
  s: Vec3,
  h: number,
  theta: number
): Mat4 {
  const r = rotAxisAngle(s, theta)
  const rq = mulVec3(r, q)
  const p: Vec3 = [
    q[0] - rq[0] + h * theta * s[0],
    q[1] - rq[1] + h * theta * s[1],
    q[2] - rq[2] + h * theta * s[2],
  ]
  return [
    [r[0][0], r[0][1], r[0][2], p[0]],
    [r[1][0], r[1][1], r[1][2], p[1]],
    [r[2][0], r[2][1], r[2][2], p[2]],
    [0, 0, 0, 1],
  ]
}

/** Pure translation by the distance theta along the unit vector v (Equation 3.89). */
export function translationAlong(v: Vec3, theta: number): Mat4 {
  return [
    [1, 0, 0, v[0] * theta],
    [0, 1, 0, v[1] * theta],
    [0, 0, 1, v[2] * theta],
    [0, 0, 0, 1],
  ]
}
