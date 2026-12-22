/**
 * Vanishing point of parallel edges (robot vision lesson). The camera and the cube are
 * those of the lesson's first exercise at its start: f = 500 px, the principal point
 * (320, 240), a level camera 0.8 m above the floor that looks along x_s, and a cube of
 * 0.5 m whose near face stands 2 m ahead.
 */
import {
  dehomogenize,
  floorCameraPose,
  intrinsicMatrix,
  projectPoint,
  type Vec2,
} from "./camera"
import {
  mulVec3,
  transInv,
  transToRp,
  type Mat3,
  type Mat4,
  type Vec3,
} from "./se3"

export const VANISHING_SCENE = {
  f: 500,
  cx: 320,
  cy: 240,
  width: 640,
  height: 480,
  cameraHeight: 0.8,
  near: 2,
  side: 0.5,
} as const

export interface LevelCamera {
  k: Mat3
  tsc: Mat4
}

/** The camera turned to its left by `pan` radians and standing at (0, y) on the floor. */
export function levelCamera(pan: number, y: number): LevelCamera {
  const { f, cx, cy, cameraHeight } = VANISHING_SCENE
  return {
    k: intrinsicMatrix({ fx: f, fy: f, cx, cy }),
    tsc: floorCameraPose([0, y, cameraHeight], pan, 0),
  }
}

/**
 * Where lines with direction d in {s} meet in the image: P (d, 0) = K R_cs d. The fourth
 * column of P, and with it the camera's position, drops out. null when the lines are
 * parallel to the image plane.
 */
export function vanishingPoint({ k, tsc }: LevelCamera, d: Vec3): Vec2 | null {
  return dehomogenize(mulVec3(k, mulVec3(transToRp(transInv(tsc)).r, d)))
}

/** The cube's edges along x_s, named as the camera sees them at the start. */
export const DEPTH_EDGES = [
  { side: "left", level: "bottom" },
  { side: "right", level: "bottom" },
  { side: "left", level: "top" },
  { side: "right", level: "top" },
] as const
export type DepthEdge = (typeof DEPTH_EDGES)[number]

/** The point at x_s = x on an edge along x_s, or on its extension beyond the cube. */
export function edgePoint({ side, level }: DepthEdge, x: number): Vec3 {
  const { side: length } = VANISHING_SCENE
  return [
    x,
    side === "left" ? length / 2 : -length / 2,
    level === "top" ? length : 0,
  ]
}

/** Pixel of the point at x_s = x on an edge along x_s; every x > 1 m is in front. */
export function edgePixel(
  { k, tsc }: LevelCamera,
  edge: DepthEdge,
  x: number
): Vec2 {
  return projectPoint(k, tsc, edgePoint(edge, x)).pixel
}

/** Range of the two sliders: degrees to the left and metres to the left. */
export const VANISHING_LIMITS = {
  pan: { min: -20, max: 20, step: 1 },
  move: { min: -0.4, max: 0.4, step: 0.1 },
} as const

/** The rows of the figure's table: points on the upper left edge, in metres. */
export const VANISHING_ROWS = [2, 5, 10, 50] as const
