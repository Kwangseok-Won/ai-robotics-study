/**
 * Compass bearings, measured clockwise from north, and the angles of a map whose +x axis
 * points east and +y axis north, measured counterclockwise from +x.
 */
import { polarPoint } from "./polar"

/** Map angle in (-180, 180] degrees of a bearing: 90 degrees minus the bearing. */
export function bearingToAngle(bearing: number): number {
  const angle = (90 - bearing) % 360
  if (angle > 180) return angle - 360
  if (angle <= -180) return angle + 360
  return angle === 0 ? 0 : angle
}

/** Map coordinates of a point at a distance and an angle from the origin. */
export function mapPoint(distance: number, angle: number): [number, number] {
  const { x, y } = polarPoint(distance, angle, 0)
  return [x, y]
}
