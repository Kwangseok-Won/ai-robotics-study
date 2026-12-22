/**
 * MIT 6.3100, Linear Quadratic Regulator, slides 10 and 16. A mass hangs from a spring,
 * and a controller moves the top of the spring to bring the mass from 0 to 1:
 *
 *   m y'' = k (u - y) - b y'
 *
 * Slide 16 prints the closed-loop poles of two controllers. They fix the motion of the
 * mass (no zeros, start at rest, final value 1) whatever the spring is. How far the top
 * has to move does depend on the spring: solving the equation of motion for u gives
 * u = y + (b y' + m y'') / k, which needs the ratios k/m and b/m.
 */
export const SPRING_CONTROLLERS = ["A", "B"] as const
export type SpringController = (typeof SPRING_CONTROLLERS)[number]

/** Slide 16: A is the left column (a complex pair), B the right one (two real poles). */
export const SPRING_POLES = {
  A: { decay: 2.58, frequency: 2.77 },
  B: { slow: 5, fast: 5.5 },
} as const

/**
 * b/m in 1/s and the choices of k/m in 1/s^2. Slide 16 states neither. The first pair,
 * 1.4 and 2, is the one slide 27 of the same lecture gives for its two-mass example
 * (m = 1, k = 2, b = 1.4); the stiffer springs are the lesson's own.
 */
export const SPRING_DAMPING = 1.4
export const SPRING_STIFFNESSES = [2, 4, 8] as const

/** Position, velocity and acceleration of the mass, t seconds after the target jumps. */
export interface SpringMotion {
  y: number
  v: number
  a: number
}

/** Coefficients of s^2 + rate s + product, the polynomial with the printed poles. */
export function springPolynomial(controller: SpringController) {
  if (controller === "A") {
    const { decay, frequency } = SPRING_POLES.A
    return { rate: 2 * decay, product: decay ** 2 + frequency ** 2 }
  }
  const { slow, fast } = SPRING_POLES.B
  return { rate: slow + fast, product: slow * fast }
}

export function springMotion(
  controller: SpringController,
  t: number
): SpringMotion {
  const { rate, product } = springPolynomial(controller)
  let missing: number
  let v: number
  if (controller === "A") {
    const { decay, frequency } = SPRING_POLES.A
    const envelope = Math.exp(-decay * t)
    const sine = Math.sin(frequency * t)
    missing = envelope * (Math.cos(frequency * t) + (decay / frequency) * sine)
    v = (product / frequency) * envelope * sine
  } else {
    const { slow, fast } = SPRING_POLES.B
    const late = Math.exp(-slow * t)
    const early = Math.exp(-fast * t)
    missing = (fast * late - slow * early) / (fast - slow)
    v = (product * (late - early)) / (fast - slow)
  }
  // The closed loop obeys y'' + rate y' + product y = product.
  return { y: 1 - missing, v, a: product * missing - rate * v }
}

/** Displacement of the spring's top that produces this motion. */
export function springTop(motion: SpringMotion, stiffness: number): number {
  return motion.y + (SPRING_DAMPING * motion.v + motion.a) / stiffness
}

/**
 * The first time at which the top is no higher than the mass, so that the spring stops
 * pulling and starts to push the mass back. It solves b v + m a = 0, which does not
 * contain the stiffness.
 */
export function springTurn(controller: SpringController): number {
  if (controller === "A") {
    const { decay, frequency } = SPRING_POLES.A
    return Math.atan2(frequency, decay - SPRING_DAMPING) / frequency
  }
  const { slow, fast } = SPRING_POLES.B
  return (
    Math.log((fast - SPRING_DAMPING) / (slow - SPRING_DAMPING)) / (fast - slow)
  )
}

/** Motion and top at t = 0, 0.01, ... `seconds`, for the graphs and the slider. */
export function springSamples(
  controller: SpringController,
  stiffness: number,
  seconds = 2
) {
  return Array.from({ length: Math.round(seconds * 100) + 1 }, (_, tick) => {
    const motion = springMotion(controller, tick / 100)
    return { ...motion, t: tick / 100, u: springTop(motion, stiffness) }
  })
}
