/**
 * Least cost against the number of intervals, as in the experiment on page 9 of the MPC
 * slides of Stanford EE364b, for the lesson's joint: x_{k+1} = x_k + u_k from 4 degrees,
 * stage cost x^2 + 2 u^2, at most `limit` degrees per interval, and the error 0 required
 * after `steps` intervals.
 *
 * Without the limit, the share of the error to return with n intervals left is
 * K_n = P_{n-1} / (2 + P_{n-1}), and P_n = 1 + 2 K_n. The last interval has to return
 * everything that is left, so K_1 = 1 and P_1 = 3. Cutting each command of this law at
 * the limit stays optimal here, because the commands shrink from interval to interval.
 * The test proves it for every case with the KKT conditions of the convex problem.
 */
import { jointLqrHorizon } from "./lqr-mpc"

export const HORIZON_START = 4
export const HORIZON_LIMITS = [1, 2, 4] as const
export const MAX_HORIZON = 8

const WEIGHT = 2

/** gains[n - 1] is the share to return when n intervals are left. */
function gainsToZero(steps: number) {
  const gains = [1]
  while (gains.length < steps) {
    const value = 1 + WEIGHT * gains[gains.length - 1]!
    gains.push(value / (WEIGHT + value))
  }
  return gains
}

/** The fewest intervals that can bring the error to 0. */
export function shortestHorizon(limit: number) {
  return Math.ceil(HORIZON_START / limit)
}

/**
 * The cheapest plan that ends at 0. When no plan does, `cost` is null and the states are
 * those of the fastest try, which moves by the limit in every interval.
 */
export function horizonPlan(limit: number, steps: number) {
  const possible = steps >= shortestHorizon(limit)
  const gains = gainsToZero(steps)
  const states: number[] = [HORIZON_START]
  const inputs: number[] = []
  let cost = 0
  for (let k = 0; k < steps; k++) {
    const x = states[k]!
    const wanted = possible ? gains[steps - 1 - k]! * x : limit
    const u = -Math.min(limit, wanted)
    inputs.push(u)
    states.push(x + u)
    cost += x * x + WEIGHT * u * u
  }
  return { states, inputs, cost: possible ? cost : null }
}

const endless = jointLqrHorizon(WEIGHT, 1, true)

/**
 * The least cost under the same limit when no end is fixed: move by the limit until the
 * steady gain asks for less, then pay P x^2 for the rest.
 */
export function endlessCost(limit: number) {
  let x = HORIZON_START
  let cost = 0
  while (endless.infiniteGain * x > limit) {
    cost += x * x + WEIGHT * limit * limit
    x -= limit
  }
  return cost + endless.terminal * x * x
}
