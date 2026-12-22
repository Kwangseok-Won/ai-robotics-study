/**
 * Two masses hang one below the other from a movable support, joined by two springs: the
 * example on slides 21 to 45 of the MIT 6.3100 lecture on the linear quadratic regulator.
 * The input u is the position of the support, and the lower mass has to go from 0 to 1.
 * Slide 32 gives the equations of motion and slide 27 the values m = 1, k = 2, b = 1.4.
 *
 * The state is v1, x1, v2, x2 in the order of the slides. Once everything rests, both
 * springs are relaxed, so the support and both masses stand at 1. The controller
 * therefore sets u = 1 - K (x - rest), which is the u = Kr r - K x of slide 34.
 */

import type { Mat4, Row4 } from "./se3"

/** Diagonal of Q. Slide 39 compares the first three, slide 40 adds the last. R stays 1. */
export const STATE_WEIGHTS = {
  I: [1, 1, 1, 1],
  "10I": [10, 10, 10, 10],
  "100I": [100, 100, 100, 100],
  positions: [0, 100, 0, 100],
} satisfies Record<string, Row4>
export type StateWeighting = keyof typeof STATE_WEIGHTS

/**
 * The LQR gain K for an endless horizon is designed once, before the masses move. These
 * come from fixtures/make_lqr_figures_fixtures.m; the test derives them a second time.
 */
const GAINS: Record<StateWeighting, Row4> = {
  I: [0.7153476534676, 0.5132089801763, 0.2072830711714, 0.2188418273926],
  "10I": [3.012662853445, 3.293865463349, 0.8273027246944, 0.2887102316072],
  "100I": [9.971823375579, 13.39781415955, 2.916241792311, -0.2203672807959],
  positions: [2.486482316149, 9.663669551129, 2.513117188958, 3.513777327629],
}

/** Seconds between two frames, and the number of intervals in the picture. */
export const TWO_MASS_TICK = 0.05
export const TWO_MASS_TICKS = 80

export interface TwoMassFrame {
  /** Position of the support. */
  u: number
  /** Speed and position of the lower mass. */
  v: number
  x: number
}

const MASS = 1
const STIFFNESS = 2
const DAMPING = 1.4
/** Acceleration per unit of spring stretch, which is also the only entry of B. */
export const PULL = STIFFNESS / MASS
const DRAG = DAMPING / MASS
/** A of slide 33. */
export const TWO_MASS_A: Mat4 = [
  [-DRAG, -2 * PULL, 0, PULL],
  [1, 0, 0, 0],
  [0, PULL, -DRAG, -PULL],
  [0, 0, 1, 0],
]

const dot = (a: Row4, b: Row4) =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]

function simulate(gain: Row4) {
  const frames: TwoMassFrame[] = []
  // Distance of every state from its rest value.
  let gap: Row4 = [0, -1, 0, -1]
  for (let tick = 0; tick <= TWO_MASS_TICKS; tick++) {
    frames.push({ u: 1 - dot(gain, gap), v: gap[2], x: 1 + gap[3] })
    // The next gap is exp((A - BK) h) times this one, summed as a series.
    let term = gap
    gap = [...gap]
    for (let order = 1; order <= 20; order++) {
      const push = -PULL * dot(gain, term)
      const h = TWO_MASS_TICK / order
      term = TWO_MASS_A.map(
        (row, i) => h * (dot(row, term) + (i === 0 ? push : 0))
      ) as Row4
      for (const i of [0, 1, 2, 3] as const) gap[i] += term[i]
    }
  }
  return { gain, frames }
}

const runs = new Map<StateWeighting, ReturnType<typeof simulate>>()

/** Gain and motion for one weighting, computed at the first request. */
export function twoMassRun(weighting: StateWeighting) {
  let run = runs.get(weighting)
  if (!run) runs.set(weighting, (run = simulate(GAINS[weighting])))
  return run
}
