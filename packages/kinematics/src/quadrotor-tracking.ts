/**
 * Numbers from Sun, Romero, Foehn, Kaufmann and Scaramuzza, "A Comparative Study of
 * Nonlinear MPC and Differential-Flatness-Based Control for Quadrotor Agile Flight"
 * (arXiv:2109.01365v6), and what the lesson computes from them.
 */

export const GRAVITY = 9.81

/* ------------------------------- Flying in a circle ------------------------------ */

/** Table II: mass in kg and the largest thrust of one rotor in N. */
export const DRONE = { mass: 0.75, rotorThrust: 8.5, rotors: 4 } as const
/** Largest thrust of all rotors together, in N. */
export const STRONGEST = DRONE.rotors * DRONE.rotorThrust
/** Radius of the loops of Table VI by equation (38), V^2 / a, in metres. */
export const LOOP_RADIUS = 5
/** Table VI and VII: top speed in m/s and acceleration in m/s^2. */
export const LOOPS = {
  A: { speed: 10.2, acceleration: 20.7 },
  B: { speed: 13.4, acceleration: 35.9 },
  C: { speed: 15.7, acceleration: 49.3 },
} as const

/**
 * Acceleration towards the centre (m/s^2) and thrust (N) of a drone on a level circle of
 * 5 m at a steady speed, without drag. The rotors only push along the axis of the body, so
 * the direction of the thrust also fixes the lean of the drone (rad).
 */
export function circleFlight(speed: number) {
  const inward = (speed * speed) / LOOP_RADIUS
  const thrust = DRONE.mass * Math.hypot(inward, GRAVITY)
  return {
    inward,
    thrust,
    lean: Math.atan2(inward, GRAVITY),
    feasible: thrust <= STRONGEST,
  }
}

/** The fastest steady speed on that circle, in m/s. */
export const FASTEST = Math.sqrt(
  LOOP_RADIUS * Math.sqrt((STRONGEST / DRONE.mass) ** 2 - GRAVITY ** 2)
)

/* ------------------------------- Averages and crashes ----------------------------- */

/**
 * Flights per condition. The caption of Table V says 76, but its crash rates (68.0, 26.7,
 * 18.7, 13.3, 9.3 %) are only possible with 75.
 */
export const FLIGHTS = 75
/** Section VI-E counts a crashed flight as an error of 5 m. */
export const CRASH_ERROR = 5

/** Table V, with the INDI inner loop: mean position error in m and crash rate in %. */
export const CONDITIONS = {
  ideal: { nmpc: [0.082, 0], dfbc: [0.085, 0] },
  mass: { nmpc: [0.747, 9.3], dfbc: [0.686, 0] },
  force: { nmpc: [1.872, 26.7], dfbc: [1.393, 6.7] },
  moment: { nmpc: [0.298, 4], dfbc: [0.764, 13.3] },
  late10: { nmpc: [0.087, 0], dfbc: [0.099, 0] },
  late30: { nmpc: [0.28, 2.7], dfbc: [0.265, 2.7] },
  late50: { nmpc: [3.48, 68], dfbc: [0.694, 6.7] },
} as const

export type Condition = keyof typeof CONDITIONS

/** Crashed flights, and the mean error of the others. */
export function withoutCrashes([mean, rate]: readonly [number, number]) {
  const crashed = Math.round((rate / 100) * FLIGHTS)
  return {
    crashed,
    mean: (mean * FLIGHTS - CRASH_ERROR * crashed) / (FLIGHTS - crashed),
  }
}
