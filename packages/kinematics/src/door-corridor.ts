/**
 * A robot that only notices doors, in the 10 m corridor of the particle filter lesson.
 * One candidate stands on every metre. A detection multiplies each weight by the
 * likelihood of that signal at the candidate's position, and a motion shifts every
 * candidate by the same distance, as in the lesson's own practice.
 *
 * The door positions and the two likelihoods are the lesson's choice. Doors 1 and 2 are
 * closer together than doors 2 and 3, so a motion of 2 m fits only one pair of doors.
 */

export const CORRIDOR_LENGTH = 10
export const DOORS: readonly number[] = [2, 4, 8]
/** Likelihood of the signal "door" in front of a door and anywhere else. */
export const DOOR_SIGNAL = { door: 0.9, wall: 0.1 }

export interface Candidate {
  /** Position in metres from the left wall. */
  x: number
  weight: number
}

function normalised(candidates: readonly Candidate[]): Candidate[] {
  const total = candidates.reduce((sum, { weight }) => sum + weight, 0)
  return candidates.map(({ x, weight }) => ({ x, weight: weight / total }))
}

/** A candidate on every metre from wall to wall, all with the same weight. */
export function evenCandidates(): Candidate[] {
  return normalised(
    Array.from({ length: CORRIDOR_LENGTH + 1 }, (_, x) => ({ x, weight: 1 }))
  )
}

/** The weights after the robot has noticed a door. */
export function noticeDoor(candidates: readonly Candidate[]): Candidate[] {
  return normalised(
    candidates.map(({ x, weight }) => ({
      x,
      weight:
        weight * (DOORS.includes(x) ? DOOR_SIGNAL.door : DOOR_SIGNAL.wall),
    }))
  )
}

/**
 * The candidates after the robot has driven `distance` whole metres to the right. They
 * keep their weights until the next signal. The right wall stops the robot, so a
 * candidate beyond it was wrong and goes.
 */
export function driveRight(
  candidates: readonly Candidate[],
  distance: number
): Candidate[] {
  return candidates
    .map(({ x, weight }) => ({ x: x + distance, weight }))
    .filter(({ x }) => x <= CORRIDOR_LENGTH)
}

/** The weights after the first signal, the motion and the second signal. */
export function doorCorridor(distance: number) {
  if (!Number.isInteger(distance) || distance < 0 || distance > CORRIDOR_LENGTH)
    throw new RangeError(
      "Expected a whole number of metres inside the corridor"
    )
  const first = noticeDoor(evenCandidates())
  const moved = driveRight(first, distance)
  return { first, moved, second: noticeDoor(moved) }
}

/** The candidates that share the largest weight, up to rounding. */
export function likeliest(candidates: readonly Candidate[]): Candidate[] {
  const most = Math.max(...candidates.map(({ weight }) => weight))
  return candidates.filter(({ weight }) => weight > most * (1 - 1e-9))
}
