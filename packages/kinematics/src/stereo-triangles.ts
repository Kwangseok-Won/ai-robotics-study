/**
 * Depth from two equal cameras that look the same way and stand side by side, for the
 * robot vision lesson (Foundations of Computer Vision, Section 40.3.1, Eq. 40.1). The
 * axes are those of camera.ts: x to the right of the image and z forward, so camera 2
 * stands at x = baseline and sees the point farther to the left than camera 1 does.
 */
import {
  intrinsicMatrix,
  projectCameraPoint,
  type Intrinsics,
  type Vec2,
} from "./camera"

/** The camera of the lesson, with the width of its image in pixels. */
export const STEREO_CAMERA: Intrinsics & { width: number } = {
  fx: 500,
  fy: 500,
  cx: 320,
  cy: 240,
  width: 640,
}

/** The lesson's corner of the cube, 0.25 m to the left of camera 1 and 0.3 m below it. */
export const STEREO_POINT = { x: -0.25, y: 0.3 }

/** Metres: camera 2 half a metre to the right and the corner 2 m away. */
export const STEREO_START = { baseline: 0.5, depth: 2 }

/** Metres. Every pair of values keeps the point inside both images. */
export const STEREO_LIMITS = {
  baseline: { min: 0.2, max: 0.7, step: 0.05 },
  depth: { min: 1.5, max: 4, step: 0.1 },
}

export interface StereoColumns {
  /** Horizontal pixel coordinates u1 and u2 of the point in the two images. */
  u: Vec2
  /** The same, measured from the principal point: negative to the left of it. */
  offset: Vec2
  /** u1 - u2 in pixels. */
  disparity: number
}

/** Where the two cameras see the lesson's corner when it is `depth` metres away. */
export function stereoColumns(baseline: number, depth: number): StereoColumns {
  const k = intrinsicMatrix(STEREO_CAMERA)
  const { x, y } = STEREO_POINT
  const u1 = projectCameraPoint(k, [x, y, depth]).pixel[0]
  const u2 = projectCameraPoint(k, [x - baseline, y, depth]).pixel[0]
  return {
    u: [u1, u2],
    offset: [u1 - STEREO_CAMERA.cx, u2 - STEREO_CAMERA.cx],
    disparity: u1 - u2,
  }
}

/** Eq. (40.1): z = f b / (u1 - u2), in the unit of the baseline. */
export function depthFromDisparity(
  f: number,
  baseline: number,
  disparity: number
): number {
  return (f * baseline) / disparity
}

/** The pair seen from above. Points are (x, z) in metres. */
export interface StereoPlan {
  cameras: [Vec2, Vec2]
  point: Vec2
  /** Where the rays to the point cross the image planes. */
  hits: [Vec2, Vec2]
  /**
   * Where the ray of camera 2 would cross the plane if it started at camera 1. The
   * triangle camera 1, hits[0], copy has the sides of the triangle point, camera 1,
   * camera 2 turned by half a turn, so the two are similar. Its base is the disparity
   * and its height f.
   */
  copy: Vec2
}

/**
 * The drawing of the pair with an enlarged image plane `plane` metres in front of the
 * cameras. An image plane at any distance shows the same pixels: there f pixels are as
 * long as `plane` metres.
 */
export function stereoPlan(
  baseline: number,
  depth: number,
  plane: number
): StereoPlan {
  const { offset } = stereoColumns(baseline, depth)
  const metres = plane / STEREO_CAMERA.fx
  return {
    cameras: [
      [0, 0],
      [baseline, 0],
    ],
    point: [STEREO_POINT.x, depth],
    hits: [
      [offset[0] * metres, plane],
      [baseline + offset[1] * metres, plane],
    ],
    copy: [offset[1] * metres, plane],
  }
}
