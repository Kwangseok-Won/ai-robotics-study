// The truck accelerates left. A is the left foot, B the right foot.
// Both normal reactions are trial values for a level, non-slipping load.
export function truckLoad(a: number, height: number) {
  const halfWidth = 0.15
  const mass = 100
  const weight = 10 * mass
  const friction = mass * a
  const left = (weight - (height * friction) / halfWidth) / 2
  const right = weight - left
  const slip = (0.3 * weight) / mass
  const tip = (halfWidth * weight) / (height * mass)
  const limit = Math.min(tip, slip)
  return { left, right, friction, weight, tip, slip, limit }
}

// Two uniform rods, initially at rest in the horizontal plane. World axes.
// Joint 2 accelerates relative to link 1. Each link is 1 m and 3 kg.
export function elbowLoads(degrees: number, alpha2: number, alpha1 = 1) {
  const q = (degrees * Math.PI) / 180
  const c = Math.cos(q),
    s = Math.sin(q)
  const angular = alpha1 + alpha2
  const x = -0.5 * angular * s
  const y = alpha1 + 0.5 * angular * c
  const fx = 3 * x,
    fy = 3 * y
  const t2 = 0.25 * angular + 0.5 * (c * fy - s * fx)
  const t1 = 0.25 * alpha1 + 0.75 * alpha1 + t2 + fy
  return { x, y, fx, fy, t1, t2, c, s }
}
