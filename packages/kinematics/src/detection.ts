/**
 * Bounding boxes of an object detector, in the pixel coordinates of the robot vision
 * lesson: (x1, y1) is the top-left corner and (x2, y2) the bottom-right corner, with u
 * to the right and v down. Ultralytics reports boxes this way as `xyxy`.
 */
import type { Vec2 } from "./camera"

export type Box = [number, number, number, number]

export function boxCenter(box: Box): Vec2 {
  return [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2]
}

export function boxArea(box: Box): number {
  return Math.max(0, box[2] - box[0]) * Math.max(0, box[3] - box[1])
}

/** Intersection over union (IoU): the overlap area divided by the area the two boxes cover. */
export function boxIoU(a: Box, b: Box): number {
  const w = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0]))
  const h = Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]))
  const inter = w * h
  const union = boxArea(a) + boxArea(b) - inter
  return union > 0 ? inter / union : 0
}
