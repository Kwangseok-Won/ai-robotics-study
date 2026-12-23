/**
 * Joint torques from energies: the arm with two joints of Modern Robotics 8.1 (May 2017
 * preprint, pages 272 to 278), one link alone, and the action of two simple motions.
 *
 * The arm moves in a plane. A point mass sits at the end of each link, joint angles are
 * measured from the previous link, and torques are those of the motors without friction.
 * Radians and SI units.
 */

export type Pair = readonly [number, number]

export interface Arm {
  /** Masses at the end of link 1 and at the end of link 2 in kg. */
  masses: Pair
  /** Link lengths in m. */
  lengths: Pair
}

export const GRAVITY = 9.81

/** 1 kg and 1 m each, the values of the textbook's figure on page 277. */
export const unitArm: Arm = { masses: [1, 1], lengths: [1, 1] }

/* ------------------------------- Two joints ------------------------------- */

/** End of link 1 and end of link 2. x points along link 1 at theta1 = 0, y is up. */
export function massPositions([q1, q2]: Pair, { lengths }: Arm) {
  const elbow: Pair = [lengths[0] * Math.cos(q1), lengths[0] * Math.sin(q1)]
  const hand: Pair = [
    elbow[0] + lengths[1] * Math.cos(q1 + q2),
    elbow[1] + lengths[1] * Math.sin(q1 + q2),
  ]
  return [elbow, hand] as const
}

/** Velocities of the two masses in m/s, the time derivatives of their positions. */
export function massVelocities(theta: Pair, [w1, w2]: Pair, arm: Arm) {
  const [[x1, y1], [x2, y2]] = massPositions(theta, arm)
  const elbow: Pair = [-w1 * y1, w1 * x1]
  const hand: Pair = [
    elbow[0] - (w1 + w2) * (y2 - y1),
    elbow[1] + (w1 + w2) * (x2 - x1),
  ]
  return [elbow, hand] as const
}

/**
 * Accelerations of the two masses. Each link adds one circle: the angular acceleration
 * pushes along the circle, the angular speed squared pulls toward its centre.
 */
export function massAccelerations(
  theta: Pair,
  [w1, w2]: Pair,
  [a1, a2]: Pair,
  arm: Arm
) {
  const [elbow, hand] = massPositions(theta, arm)
  const circle = ([x, y]: Pair, w: number, a: number): Pair => [
    -a * y - w ** 2 * x,
    a * x - w ** 2 * y,
  ]
  const first = circle(elbow, w1, a1)
  const second = circle(
    [hand[0] - elbow[0], hand[1] - elbow[1]],
    w1 + w2,
    a1 + a2
  )
  return [first, [first[0] + second[0], first[1] + second[1]] as Pair] as const
}

/** What moves each mass, all pulls and pushes added up: its mass times its acceleration. */
export function massForces(
  theta: Pair,
  speed: Pair,
  acceleration: Pair,
  arm: Arm
) {
  const [first, second] = massAccelerations(theta, speed, acceleration, arm)
  const force = ([x, y]: Pair, mass: number): Pair => [mass * x, mass * y]
  return [force(first, arm.masses[0]), force(second, arm.masses[1])] as const
}

/** Kinetic energy K1 + K2 of page 274. It does not depend on theta1. */
export function kineticEnergy(
  [, q2]: Pair,
  [w1, w2]: Pair,
  { masses: [m1, m2], lengths: [L1, L2] }: Arm
): number {
  const both = L1 ** 2 + 2 * L1 * L2 * Math.cos(q2) + L2 ** 2
  return (
    0.5 * m1 * L1 ** 2 * w1 ** 2 +
    0.5 *
      m2 *
      (both * w1 ** 2 +
        2 * (L2 ** 2 + L1 * L2 * Math.cos(q2)) * w1 * w2 +
        L2 ** 2 * w2 ** 2)
  )
}

/** Partial derivative of the kinetic energy with respect to theta2, in N m. */
export const kineticSlope = (
  q2: number,
  [w1, w2]: Pair,
  { masses, lengths }: Arm
) => -masses[1] * lengths[0] * lengths[1] * Math.sin(q2) * w1 * (w1 + w2)

/** Potential energy P1 + P2 of page 274, zero at the height of joint 1. */
export function potentialEnergy(
  theta: Pair,
  arm: Arm,
  gravity = GRAVITY
): number {
  const [elbow, hand] = massPositions(theta, arm)
  return gravity * (arm.masses[0] * elbow[1] + arm.masses[1] * hand[1])
}

/** M(theta) of equation (8.10), row by row. */
export function massMatrix(
  q2: number,
  { masses: [m1, m2], lengths: [L1, L2] }: Arm
): readonly [Pair, Pair] {
  const shared = m2 * (L1 * L2 * Math.cos(q2) + L2 ** 2)
  const all =
    m1 * L1 ** 2 + m2 * (L1 ** 2 + 2 * L1 * L2 * Math.cos(q2) + L2 ** 2)
  return [
    [all, shared],
    [shared, m2 * L2 ** 2],
  ]
}

/**
 * c(theta, speed) of equation (8.10) in its two kinds of terms: squares of one joint
 * speed are centripetal, products of two different speeds are Coriolis (page 276).
 */
export function velocityTorque(
  q2: number,
  [w1, w2]: Pair,
  { masses, lengths }: Arm
) {
  const h = masses[1] * lengths[0] * lengths[1] * Math.sin(q2)
  const centripetal: Pair = [-h * w2 ** 2, h * w1 ** 2]
  const coriolis: Pair = [-2 * h * w1 * w2, 0]
  const total: Pair = [centripetal[0] + coriolis[0], centripetal[1]]
  return { centripetal, coriolis, total }
}

/** g(theta) of equation (8.10): the torques that hold the arm still. */
export function gravityTorque(
  [q1, q2]: Pair,
  { masses: [m1, m2], lengths: [L1, L2] }: Arm,
  gravity = GRAVITY
): Pair {
  const hand = m2 * gravity * L2 * Math.cos(q1 + q2)
  return [(m1 + m2) * gravity * L1 * Math.cos(q1) + hand, hand]
}

/** Equation (8.9), which is (8.10) multiplied out: tau = M a + c + g. */
export function jointTorque(
  theta: Pair,
  speed: Pair,
  acceleration: Pair,
  arm: Arm,
  gravity = GRAVITY
): Pair {
  const M = massMatrix(theta[1], arm)
  const c = velocityTorque(theta[1], speed, arm).total
  const g = gravityTorque(theta, arm, gravity)
  const row = (i: 0 | 1) =>
    M[i][0] * acceleration[0] + M[i][1] * acceleration[1] + c[i] + g[i]
  return [row(0), row(1)]
}

/**
 * Torque of motor 1 that keeps the speed of joint 1 constant while motor 2 gives the
 * torque tau2: row 2 of (8.10) gives the elbow's acceleration, row 1 the torque.
 */
export function steadyTorque(
  theta: Pair,
  speed: Pair,
  tau2: number,
  arm: Arm,
  gravity = GRAVITY
): number {
  const rest = jointTorque(theta, speed, [0, 0], arm, gravity)
  const [[, shared], [, own]] = massMatrix(theta[1], arm)
  return rest[0] + (shared * (tau2 - rest[1])) / own
}

/* ------------------------- Motor 1 switched off ------------------------- */

/**
 * Angular momentum of each mass about joint 1 in kg m^2/s: the mass times its distance
 * times the part of its velocity that goes around the joint. The sum is the derivative of
 * the kinetic energy with respect to the speed of joint 1.
 */
export function angularMomenta(theta: Pair, speed: Pair, arm: Arm): Pair {
  const at = massPositions(theta, arm)
  const velocity = massVelocities(theta, speed, arm)
  const around = (i: 0 | 1) =>
    arm.masses[i] * torqueAbout([0, 0], at[i], velocity[i])
  return [around(0), around(1)]
}

/**
 * Speed of joint 1 at an elbow angle while the angular momentum keeps its value. The
 * Lagrangian of a flat arm does not hold theta1, so without a torque of motor 1 it does.
 */
export function coastingSpeed(
  q2: number,
  elbowSpeed: number,
  momentum: number,
  arm: Arm
): number {
  const [[all, shared]] = massMatrix(q2, arm)
  return (momentum - shared * elbowSpeed) / all
}

export interface FoldSample {
  t: number
  theta: Pair
  speed: Pair
  /** Angular momentum of each mass about joint 1. */
  momenta: Pair
  /** Torque of motor 1. */
  torque: number
}

/**
 * Motor 2 folds the flat arm at a constant speed, from straight (0) to folded (pi).
 * Motor 1 is off and the arm keeps `momentum`, or motor 1 holds the speed `held`.
 */
export function foldArm(
  motor: { momentum: number } | { held: number },
  elbowSpeed: number,
  steps: number,
  arm: Arm
): FoldSample[] {
  const h = Math.PI / elbowSpeed / steps
  const speedAt = (t: number) =>
    "held" in motor
      ? motor.held
      : coastingSpeed(elbowSpeed * t, elbowSpeed, motor.momentum, arm)
  let q1 = 0
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i * h
    // Simpson's rule over the step before.
    if (i > 0)
      q1 += (h / 6) * (speedAt(t - h) + 4 * speedAt(t - h / 2) + speedAt(t))
    const theta: Pair = [q1, elbowSpeed * t]
    const speed: Pair = [speedAt(t), elbowSpeed]
    return {
      t,
      theta,
      speed,
      momenta: angularMomenta(theta, speed, arm),
      torque:
        "held" in motor ? velocityTorque(theta[1], speed, arm).total[0] : 0,
    }
  })
}

/* -------------------------- Forces and their lines -------------------------- */

/** Torque of a force about a point, positive when it turns counterclockwise. */
export function torqueAbout(point: Pair, at: Pair, force: Pair): number {
  return (at[0] - point[0]) * force[1] - (at[1] - point[1]) * force[0]
}

/**
 * The nearest point of the line along which a force acts, and its distance from
 * `point`. Without a force there is no line: null.
 */
export function lineOfForce(point: Pair, at: Pair, force: Pair) {
  const size = Math.hypot(force[0], force[1])
  if (size < 1e-9) return null
  const along =
    ((point[0] - at[0]) * force[0] + (point[1] - at[1]) * force[1]) / size ** 2
  const foot: Pair = [at[0] + along * force[0], at[1] + along * force[1]]
  return { foot, distance: Math.abs(torqueAbout(point, at, force)) / size }
}

/* -------------------------------- One link -------------------------------- */

export interface Link {
  mass: number
  length: number
}

/** 2 kg at 0.5 m, so that the potential energy goes from -9.81 J to 9.81 J. */
export const oneLink: Link = { mass: 2, length: 0.5 }

/** P = m g L sin(theta), measured from the height of the joint. */
export const linkPotential = (theta: number, { mass, length }: Link) =>
  mass * GRAVITY * length * Math.sin(theta)

/** dP/dtheta, the torque that holds the link still. */
export const linkGravityTorque = (theta: number, { mass, length }: Link) =>
  mass * GRAVITY * length * Math.cos(theta)

/** K = m L^2 w^2 / 2. */
export const linkKinetic = (speed: number, { mass, length }: Link) =>
  0.5 * mass * length ** 2 * speed ** 2

/** dK/dw = m L^2 w, the momentum that belongs to the joint angle. */
export const linkMomentum = (speed: number, { mass, length }: Link) =>
  mass * length ** 2 * speed

/** The same torque without energies: force on the mass times its lever arm. */
export function linkTorqueByForce(
  theta: number,
  speed: number,
  acceleration: number,
  { mass, length }: Link
): number {
  const at: Pair = [length * Math.cos(theta), length * Math.sin(theta)]
  const force: Pair = [
    mass * (-acceleration * at[1] - speed ** 2 * at[0]),
    mass * (acceleration * at[0] - speed ** 2 * at[1] + GRAVITY),
  ]
  return torqueAbout([0, 0], at, force)
}

/* ---------------------------------- Action ---------------------------------- */

/** Height of a trial throw that starts and ends in the hand: 4 h (t/T)(1 - t/T). */
export const throwPath = (t: number, height: number, duration: number) =>
  4 * height * (t / duration) * (1 - t / duration)

/** Height that gravity gives a throw of this duration. */
export const throwHeight = (duration: number) => (GRAVITY * duration ** 2) / 8

/**
 * Integral of K - P (sign 1) or K + P (sign -1) over the trial throw:
 * 8/3 m h^2 / T - sign 2/3 m g h T.
 */
export const throwAction = (
  height: number,
  mass: number,
  duration: number,
  sign: 1 | -1 = 1
) =>
  ((8 / 3) * mass * height ** 2) / duration -
  sign * (2 / 3) * mass * GRAVITY * height * duration

/** Slope of throwAction over the height. */
export const throwSlope = (
  height: number,
  mass: number,
  duration: number,
  sign: 1 | -1 = 1
) =>
  ((16 / 3) * mass * height) / duration -
  sign * (2 / 3) * mass * GRAVITY * duration

/** A mass that could rest in the middle of its spring makes one detour instead. */
export const detour = (t: number, size: number, duration: number) =>
  size * Math.sin((Math.PI * t) / duration)

/** Integral of K - P over the detour: m A^2 T/4 (pi^2/T^2 - k/m). */
export const detourAction = (
  size: number,
  mass: number,
  stiffness: number,
  duration: number
) =>
  ((mass * size ** 2 * duration) / 4) *
  (Math.PI ** 2 / duration ** 2 - stiffness / mass)

/** Slope of detourAction over the size of the detour. */
export const detourSlope = (
  size: number,
  mass: number,
  stiffness: number,
  duration: number
) =>
  ((mass * size * duration) / 2) *
  (Math.PI ** 2 / duration ** 2 - stiffness / mass)

/* ------------------------------- End-effector ------------------------------- */

/**
 * Mass that a push at the End-effector feels along link 2 and across it: the matrix
 * J^-T M J^-1 of page 281 in the axes of link 2. Along the link it grows without bound
 * as the arm becomes straight.
 */
export function handMass(q2: number, { masses }: Arm) {
  return {
    along: masses[1] + masses[0] / Math.sin(q2) ** 2,
    across: masses[1],
  }
}
