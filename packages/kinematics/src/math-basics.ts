/** A planar sensor at (2, 1) m, heading counterclockwise from east.
 * The columns of R point forward and left in world coordinates.
 */
export function sensorPoint(degrees: number, forward = 3, left = 4) {
  const radians = (degrees * Math.PI) / 180
  const c = Math.cos(radians)
  const s = Math.sin(radians)
  const dx = forward * c - left * s
  const dy = forward * s + left * c
  return {
    cornerX: 2 + forward * c,
    cornerY: 1 + forward * s,
    dx,
    dy,
    x: 2 + dx,
    y: 1 + dy,
    length: Math.hypot(dx, dy),
    projection: c * dx + s * dy,
  }
}
