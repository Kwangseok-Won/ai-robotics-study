// Horizontal motion in SI units, with x(0) = 0 and m v' = F - b v.
const mass = 2

function checkDrag(b: number) {
  if (!Number.isFinite(b) || b <= 0)
    throw new RangeError("Expected positive viscous drag")
}

/** Integrate the exponentially vanishing velocity offset from equilibrium. */
export function cartSolution(t: number, v0 = 0, b = 2, force = 4) {
  checkDrag(b)
  const terminal = force / b
  const tau = mass / b
  const v = terminal + (v0 - terminal) * Math.exp(-t / tau)
  // expm1 keeps the difference 1 - exp(-t/tau) accurate near t = 0.
  const fraction = -Math.expm1(-t / tau)
  const x = terminal * t + (v0 - terminal) * tau * fraction
  return { x, v, a: (force - b * v) / mass }
}

/** Explicit Euler uses the velocity at the start of each interval for both updates. */
export function cartEuler(steps: number, h: number, v0 = 0, b = 2, force = 4) {
  checkDrag(b)
  if (!Number.isSafeInteger(steps) || steps < 0)
    throw new RangeError("Expected a nonnegative integer step count")
  if (!Number.isFinite(h) || h <= 0)
    throw new RangeError("Expected a positive step size")
  let x = 0
  let v = v0
  for (let i = 0; i < steps; i++) {
    x += h * v
    v += h * ((force - b * v) / mass)
  }
  return { x, v }
}
