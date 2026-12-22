/**
 * IoU of two unit squares while the second one moves away (YOLO arm lesson). The squares
 * stand for a true box and a predicted box of the same size, so the shift is a fraction of
 * the box's width or height.
 */
import { boxArea, boxIoU, type Box } from "./detection"

const TRUTH: Box = [0, 0, 1, 1]

export interface Overlap {
  intersection: number
  union: number
  iou: number
}

/** The second square stands dx to the right and dy below the first; both are >= 0. */
export function shiftedOverlap(dx: number, dy: number): Overlap {
  const intersection = boxArea([dx, dy, 1, 1])
  return {
    intersection,
    union: 2 * boxArea(TRUTH) - intersection,
    iou: boxIoU(TRUTH, [dx, dy, 1 + dx, 1 + dy]),
  }
}

/** Illinois CS 444, lecture 12, slides 8 to 10: "IoU > 0.5 is decent" and so on. */
export const IOU_GRADES = [
  { above: 0.9, name: "almost perfect" },
  { above: 0.7, name: "pretty good" },
  { above: 0.5, name: "decent" },
] as const
export type IouGrade = (typeof IOU_GRADES)[number]

/** The best grade whose threshold the IoU exceeds, or null at 0.5 and below. */
export const gradeOf = (iou: number): IouGrade | null =>
  IOU_GRADES.find(({ above }) => iou > above) ?? null

/**
 * The shift dx at which the IoU has fallen to `threshold` while the second square stands
 * dy lower: (1 - dx)(1 - dy) = 2 threshold / (1 + threshold). Without a vertical shift it
 * is (1 - threshold) / (1 + threshold). null when the IoU is at most `threshold` even at
 * dx = 0.
 */
export function shiftAt(threshold: number, dy: number): number | null {
  const common = (2 * threshold) / (1 + threshold)
  const dx = 1 - common / (1 - dy)
  return dx > 0 ? dx : null
}

export const IOU_START = { dx: 0.1, dy: 0 }
export const IOU_LIMITS = {
  dx: { min: 0, max: 0.6, step: 0.01 },
  dy: { min: 0, max: 0.2, step: 0.01 },
}
