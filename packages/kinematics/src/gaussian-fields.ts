// Unit standard deviation, unit peak. Coordinates are measured in units of sigma.
export const brightness = (x: number, y: number) =>
  Math.exp(-(x * x + y * y) / 2)

export function derivativesAt(x: number, y: number, h: number) {
  const value = brightness(x, y)
  const xx = (x * x - 1) * value,
    xy = x * y * value,
    yy = (y * y - 1) * value
  const laplace = xx + yy
  const finite =
    (brightness(x - h, y) +
      brightness(x + h, y) +
      brightness(x, y - h) +
      brightness(x, y + h) -
      4 * value) /
    (h * h)
  return { value, dx: -x * value, dy: -y * value, xx, xy, yy, laplace, finite }
}

// East and north in metres. One metre projects to one pixel.
// The arm rotates about (offset,0) with a constant angular speed of 1 rad/s.
export function sensorReading(x: number, y: number, vx: number, vy: number) {
  const light = brightness(x, y)
  return { x, y, vx, vy, light, rate: -light * (x * vx + y * vy) }
}
export function orbitAt(offset: 0 | 1, degrees: number) {
  const angle = (degrees * Math.PI) / 180
  const c = Math.cos(angle),
    s = Math.sin(angle)
  return sensorReading(offset + c, s, -s, c)
}
