// Modern Robotics, Example 3.23. The body basis is diag(-1,1,-1).
// p = (4,0.4,0), instantaneous centre r = (2,-1,0), positive z out of the page.
export function carTwist(rate: number) {
  const vx = -1.4 * rate
  const vy = 2 * rate
  const sx = vx + 0.4 * rate
  const sy = vy - 4 * rate
  // One newton along y applied at p. Its moment about the space origin is 4 Nm.
  return { vx, vy, sx, sy, bodyPower: vy, spacePower: 4 * rate + sy }
}

// A 4 m square. Its near edge is 4 m down the optical axis.
// Image origin at the top left, 160 px focal length and principal point (160,160).
export function projectBoard(sine: number, scale: number) {
  const cosine = Math.sqrt(1 - sine * sine)
  const depth = (4 + 4 * sine) * scale
  const width = 4 * scale
  const farY = 4 * cosine * scale
  const farWidth = (160 * width) / depth
  const v = 160 + (160 * farY) / depth
  return { depth, width, farY, farWidth, v }
}
