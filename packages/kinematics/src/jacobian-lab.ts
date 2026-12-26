/** Unit links, q1 = 0. Position in metres, target velocity (0.1, 0) m/s. */
export function solveJacobian(degrees: number, lambda = 0.1) {
  if (!(lambda > 0 && Number.isFinite(lambda))) {
    throw new RangeError("Damping must be positive and finite")
  }
  const theta = (degrees * Math.PI) / 180
  const s = degrees % 180 === 0 ? 0 : Math.sin(theta)
  const c = Math.abs(degrees % 180) === 90 ? 0 : Math.cos(theta)
  const exact1 = s === 0 ? null : (0.1 * c) / s
  const exact2 = s === 0 ? null : (-0.1 * (1 + c)) / s

  // Expand det(JᵀJ + λ²I) as a sum to avoid cancellation near q2 = 0.
  const l2 = lambda * lambda
  const denominator = s * s + l2 * (3 + 2 * c + l2)
  const damped1 = (0.1 * s * (c - l2)) / denominator
  const damped2 = (-0.1 * s * (1 + c + l2)) / denominator
  const vx = -s * (damped1 + damped2)
  const vy = (1 + c) * damped1 + c * damped2
  return {
    x: 1 + c,
    y: s,
    j11: -s,
    j12: -s,
    j21: 1 + c,
    j22: c,
    det: s,
    exact1,
    exact2,
    exactNorm:
      exact1 === null || exact2 === null ? null : Math.hypot(exact1, exact2),
    damped1,
    damped2,
    dampedNorm: Math.hypot(damped1, damped2),
    vx,
    vy,
    error: Math.hypot(vx - 0.1, vy),
  }
}

type JacobianRow = [
  degrees: number,
  det: number,
  damped1: number,
  damped2: number,
  dampedNorm: number,
  vx: number,
  vy: number,
  error: number,
]

export function jacobianTable(lambda = 0.1): JacobianRow[] {
  return Array.from({ length: 91 }, (_, degrees) => {
    const row = solveJacobian(degrees, lambda)
    return [
      degrees,
      row.det,
      row.damped1,
      row.damped2,
      row.dampedNorm,
      row.vx,
      row.vy,
      row.error,
    ]
  })
}
