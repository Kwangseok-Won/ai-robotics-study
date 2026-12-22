/**
 * Two intervals of the lesson's joint, seen from the state as in slides 20 to 23 of the
 * UW CSE 478 lecture: x_{k+1} = x_k + u_k, stage cost x^2 + 2 u^2, no cost at the end.
 *
 * In the last interval the best input is 0, so the least cost from there is V_1(x) = x^2.
 * One interval earlier every input a costs x^2 + 2 a^2 now and V_1(x + a) later. The
 * lowest such sum over a is the new parabola V_0(x) = (5/3) x^2.
 */
import { jointLqrHorizon } from "./lqr-mpc"

const pass = jointLqrHorizon(2, 2, false)

/** Coefficients of the two parabolas and the share K_0 of the error that a returns. */
export const PARABOLAS = {
  now: pass.values[0]!,
  last: pass.values[1]!,
  gain: pass.gains[0]!,
} as const

/**
 * The cost of returning the share `ratio` of the error x0 now and the best that is
 * left for the last interval, split into the three parts the lesson adds up.
 */
export function twoIntervalCost(x0: number, ratio: number) {
  const a = ratio === 0 || x0 === 0 ? 0 : -ratio * x0
  const x1 = x0 + a
  const error = x0 * x0
  const input = 2 * a * a
  const rest = PARABOLAS.last * x1 * x1
  return {
    a,
    x1,
    /** The last input is 0, so the error stays. */
    x2: x1,
    error,
    input,
    rest,
    total: error + input + rest,
    /** The new parabola at x0, which no input can undercut. */
    least: PARABOLAS.now * x0 * x0,
  }
}
