/**
 * Pinhole camera and two-view (epipolar) geometry for the robot vision lesson.
 *
 * Frames follow Modern Robotics notation. T_sc = (R_sc, p_sc) is the camera frame {c}
 * seen from {s}, and a point with coordinates x_s in {s} has x_c = T_cs x_s with
 * T_cs = T_sc^{-1} (Eqs. 3.64 and 3.65). Camera axes: z along the optical axis,
 * x to the right of the image and y down the image. Pixel coordinates (u, v) start
 * at the top-left corner of the image, u to the right and v down.
 */

import { cross3, dot3, transpose3 } from "./matrix-exp"
import {
  matrixExp3,
  mul3,
  mulVec3,
  rpToTrans,
  transInv,
  transToRp,
  vecToSo3,
  type Mat3,
  type Mat4,
  type Row4,
  type Vec3,
} from "./se3"

export type Vec2 = [number, number]
/** A 3x4 camera matrix P = K [R | p]. */
export type Mat34 = [Row4, Row4, Row4]

export interface Intrinsics {
  /** Focal length in pixels along u. */
  fx: number
  /** Focal length in pixels along v. */
  fy: number
  /** Principal point. */
  cx: number
  cy: number
  /** Skew; 0 for the cameras in the lesson. */
  skew?: number
}

/** K = [[fx, s, cx], [0, fy, cy], [0, 0, 1]]. */
export function intrinsicMatrix({
  fx,
  fy,
  cx,
  cy,
  skew = 0,
}: Intrinsics): Mat3 {
  return [
    [fx, skew, cx],
    [0, fy, cy],
    [0, 0, 1],
  ]
}

/** Inverse of an upper-triangular intrinsic matrix K. */
export function intrinsicInverse(k: Mat3): Mat3 {
  const fx = k[0][0]
  const s = k[0][1]
  const cx = k[0][2]
  const fy = k[1][1]
  const cy = k[1][2]
  return [
    [1 / fx, -s / (fx * fy), (s * cy - cx * fy) / (fx * fy)],
    [0, 1 / fy, -cy / fy],
    [0, 0, 1],
  ]
}

/** T [x; 1] without the trailing 1 (Eq. 3.65): R x + p. */
export function transformPoint(t: Mat4, x: Vec3): Vec3 {
  return [
    t[0][0] * x[0] + t[0][1] * x[1] + t[0][2] * x[2] + t[0][3],
    t[1][0] * x[0] + t[1][1] * x[1] + t[1][2] * x[2] + t[1][3],
    t[2][0] * x[0] + t[2][1] * x[1] + t[2][2] * x[2] + t[2][3],
  ]
}

export interface PointProjection {
  /** The point in the camera frame, x_c = T_cs x_s. */
  xc: Vec3
  /** True when the point is in front of the camera (z_c > 0). */
  inFront: boolean
  /** Normalized image coordinates (x_c / z_c, y_c / z_c). */
  normalized: Vec2
  /** Pixel coordinates (u, v) = K (x_c / z_c, y_c / z_c, 1). */
  pixel: Vec2
}

/** Project a point given in {s} into the camera with pose T_sc and intrinsic matrix K. */
export function projectPoint(k: Mat3, tsc: Mat4, xs: Vec3): PointProjection {
  const xc = transformPoint(transInv(tsc), xs)
  return projectCameraPoint(k, xc)
}

/** Project a point already given in the camera frame. */
export function projectCameraPoint(k: Mat3, xc: Vec3): PointProjection {
  const z = xc[2]
  const normalized: Vec2 = [xc[0] / z, xc[1] / z]
  const h = mulVec3(k, [normalized[0], normalized[1], 1])
  return { xc, inFront: z > 0, normalized, pixel: [h[0], h[1]] }
}

/** Camera matrix P = K [R_cs | p_cs] with T_cs = T_sc^{-1}. */
export function cameraMatrix(k: Mat3, tsc: Mat4): Mat34 {
  const { r, p } = transToRp(transInv(tsc))
  const kr = mul3(k, r)
  const kp = mulVec3(k, p)
  return [
    [kr[0][0], kr[0][1], kr[0][2], kp[0]],
    [kr[1][0], kr[1][1], kr[1][2], kp[1]],
    [kr[2][0], kr[2][1], kr[2][2], kp[2]],
  ]
}

/** P [x; 1]: homogeneous pixel coordinates (w u, w v, w) with w = z_c. */
export function applyCameraMatrix(pm: Mat34, x: Vec3): Vec3 {
  return [0, 1, 2].map(
    (i) => pm[i]![0] * x[0] + pm[i]![1] * x[1] + pm[i]![2] * x[2] + pm[i]![3]
  ) as Vec3
}

/** The point at depth z_c on the ray through pixel (u, v): z_c K^{-1} (u, v, 1). */
export function backProject(kInv: Mat3, pixel: Vec2, depth: number): Vec3 {
  const ray = mulVec3(kInv, [pixel[0], pixel[1], 1])
  return [ray[0] * depth, ray[1] * depth, ray[2] * depth]
}

export interface PixelRay {
  /** The camera's origin p_sc, where every ray starts. */
  origin: Vec3
  /** R_sc K^{-1} (u, v, 1): the ray direction in {s}, scaled so that its z_c is 1. */
  direction: Vec3
  /** K^{-1} (u, v, 1): the same direction in {c}. */
  directionCamera: Vec3
}

/**
 * The ray of points that project to pixel (u, v): x_s = p_sc + t R_sc K^{-1} (u, v, 1)
 * for t > 0. Because the third entry of K^{-1} (u, v, 1) is 1, t is the depth z_c.
 */
export function pixelRay(kInv: Mat3, tsc: Mat4, pixel: Vec2): PixelRay {
  const { r, p } = transToRp(tsc)
  const directionCamera = mulVec3(kInv, [pixel[0], pixel[1], 1])
  return { origin: p, direction: mulVec3(r, directionCamera), directionCamera }
}

/**
 * Where the ray meets the plane z_s = height: t = (height - p_z) / d_z. Returns null
 * when the ray is parallel to the plane or meets it behind the camera (t <= 0).
 */
export function intersectPlaneZ(
  ray: PixelRay,
  height: number
): { point: Vec3; t: number } | null {
  const dz = ray.direction[2]
  if (Math.abs(dz) < 1e-12) return null
  const t = (height - ray.origin[2]) / dz
  if (!(t > 0)) return null
  return {
    point: [
      ray.origin[0] + t * ray.direction[0],
      ray.origin[1] + t * ray.direction[1],
      ray.origin[2] + t * ray.direction[2],
    ],
    t,
  }
}

/**
 * Pose T_sc of a camera standing in a floor frame {s} (z_s up). With pan = tilt = 0 the
 * camera looks along x_s, the image x axis points along -y_s and the image y axis along
 * -z_s. Pan turns the camera about z_s (positive toward +y_s, to the camera's left) and
 * tilt turns it about its own x axis (positive looks down):
 * R_sc = Rot(z, pan) R_0 Rot(x, -tilt).
 */
export function floorCameraPose(p: Vec3, pan: number, tilt: number): Mat4 {
  const r0: Mat3 = [
    [0, 0, 1],
    [-1, 0, 0],
    [0, -1, 0],
  ]
  const r = mul3(
    mul3(matrixExp3(vecToSo3([0, 0, pan])), r0),
    matrixExp3(vecToSo3([-tilt, 0, 0]))
  )
  return rpToTrans(r, p)
}

/** E = [p] R for T_{c2c1} = (R, p), so that x_{c2}^T E x_{c1} = 0. */
export function essentialMatrix(t21: Mat4): Mat3 {
  const { r, p } = transToRp(t21)
  return mul3(vecToSo3(p), r)
}

/** F = K2^{-T} E K1^{-1}, so that (u2, v2, 1) F (u1, v1, 1)^T = 0. */
export function fundamentalMatrix(k1: Mat3, k2: Mat3, e: Mat3): Mat3 {
  return mul3(mul3(transpose3(intrinsicInverse(k2)), e), intrinsicInverse(k1))
}

/** Epipolar line in image 2, l2 = F (u1, v1, 1): the points with l2 . (u, v, 1) = 0. */
export function epipolarLine(f: Mat3, x1: Vec2): Vec3 {
  return mulVec3(f, [x1[0], x1[1], 1])
}

/** Epipolar line in image 1, l1 = F^T (u2, v2, 1). */
export function epipolarLineInFirst(f: Mat3, x2: Vec2): Vec3 {
  return mulVec3(transpose3(f), [x2[0], x2[1], 1])
}

/** (u2, v2, 1) F (u1, v1, 1)^T: zero for a corresponding pair. */
export function epipolarResidual(f: Mat3, x1: Vec2, x2: Vec2): number {
  return dot3([x2[0], x2[1], 1], epipolarLine(f, x1))
}

/**
 * Epipoles in homogeneous pixel coordinates. e2 is the image of camera 1's center in
 * camera 2 (K2 p) and e1 the image of camera 2's center in camera 1 (K1 (-R^T p)), so
 * F e1 = 0 and F^T e2 = 0. A third component of 0 means the epipole is at infinity.
 */
export function epipoles(
  k1: Mat3,
  k2: Mat3,
  t21: Mat4
): { e1: Vec3; e2: Vec3 } {
  const { r, p } = transToRp(t21)
  const c2In1 = mulVec3(transpose3(r), p)
  return {
    e1: mulVec3(k1, [-c2In1[0], -c2In1[1], -c2In1[2]]),
    e2: mulVec3(k2, p),
  }
}

/** Divide homogeneous coordinates by their last entry; null for a point at infinity. */
export function dehomogenize(h: Vec3, eps = 1e-12): Vec2 | null {
  if (Math.abs(h[2]) < eps * Math.max(1, Math.abs(h[0]), Math.abs(h[1]))) {
    return null
  }
  return [h[0] / h[2], h[1] / h[2]]
}

/**
 * Clip the line a u + b v + c = 0 to the rectangle [0, width] x [0, height].
 * Returns the two end points, or null when the line misses the rectangle.
 */
export function clipLineToRect(
  line: Vec3,
  width: number,
  height: number
): [Vec2, Vec2] | null {
  const [a, b, c] = line
  const points: Vec2[] = []
  const add = (u: number, v: number) => {
    const tol = 1e-9 * Math.max(width, height)
    if (u < -tol || u > width + tol || v < -tol || v > height + tol) return
    if (points.some((q) => Math.hypot(q[0] - u, q[1] - v) < 1e-9)) return
    points.push([u, v])
  }
  if (Math.abs(b) > 1e-15) {
    add(0, -c / b)
    add(width, -(a * width + c) / b)
  }
  if (Math.abs(a) > 1e-15) {
    add(-c / a, 0)
    add(-(b * height + c) / a, height)
  }
  if (points.length < 2) return null
  // Keep the two points farthest apart (a line through a corner can add three).
  let best: [Vec2, Vec2] = [points[0]!, points[1]!]
  let bestDist = -1
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const d = Math.hypot(
        points[i]![0] - points[j]![0],
        points[i]![1] - points[j]![1]
      )
      if (d > bestDist) {
        bestDist = d
        best = [points[i]!, points[j]!]
      }
    }
  }
  return best
}

/** Distance in pixels from (u, v) to the line a u + b v + c = 0. */
export function pointLineDistance(line: Vec3, x: Vec2): number {
  return (
    Math.abs(line[0] * x[0] + line[1] * x[1] + line[2]) /
    Math.hypot(line[0], line[1])
  )
}

/** Singular values of a 3x3 matrix, largest first (eigenvalues of M^T M). */
export function singularValues3(m: Mat3): Vec3 {
  const a = mul3(transpose3(m), m)
  // Symmetric 3x3 eigenvalues by the trigonometric method.
  const p1 = a[0][1] ** 2 + a[0][2] ** 2 + a[1][2] ** 2
  const q = (a[0][0] + a[1][1] + a[2][2]) / 3
  let eig: number[]
  if (p1 < 1e-30) {
    eig = [a[0][0], a[1][1], a[2][2]]
  } else {
    const p2 =
      (a[0][0] - q) ** 2 + (a[1][1] - q) ** 2 + (a[2][2] - q) ** 2 + 2 * p1
    const p = Math.sqrt(p2 / 6)
    const b = a.map((row, i) =>
      row.map((x, j) => (x - (i === j ? q : 0)) / p)
    ) as Mat3
    const detB = dot3(b[0], cross3(b[1], b[2]))
    const r = Math.min(1, Math.max(-1, detB / 2))
    const phi = Math.acos(r) / 3
    const e1 = q + 2 * p * Math.cos(phi)
    const e3 = q + 2 * p * Math.cos(phi + (2 * Math.PI) / 3)
    eig = [e1, 3 * q - e1 - e3, e3]
  }
  const s = eig.map((x) => Math.sqrt(Math.max(0, x))).sort((x, y) => y - x)
  return [s[0]!, s[1]!, s[2]!]
}

export const pinholeSpacingMm = 10

/**
 * Ideal projection of a distant disk onto a screen normal to the central ray.
 * Use a rounded full angular diameter of 0.5 degrees for the classroom model.
 */
export function pinholeScreen(distanceCm: number, threeHoles: boolean) {
  if (!Number.isFinite(distanceCm) || distanceCm <= 0) {
    throw new RangeError("Screen distance must be finite and positive.")
  }
  const diameterMm = 2 * (10 * distanceCm) * Math.tan((0.25 * Math.PI) / 180)
  const centersMm = threeHoles ? [-pinholeSpacingMm, 0, pinholeSpacingMm] : [0]
  return {
    diameterMm,
    centersMm,
    overlap: threeHoles && diameterMm > pinholeSpacingMm,
  }
}
