/**
 * The feedback loop of the cart with a pole, one measurement at a time: the diagram on
 * page 5 of the UT Arlington LQR notes with the numbers of pages 6 and 7 (design 1,
 * R = 0.1, start [0.1 0 0.1 0]). The gain K is computed once. At every measurement the
 * four products -K_i x_i add up to the force on the cart.
 *
 * The controller works continuously, as in cart-lqr.ts. CART_TICK is only the time from
 * one picture to the next.
 */
import { cartLqr } from "./cart-lqr"

/** Seconds between two pictures, a choice of the lesson. */
export const CART_TICK = 0.25
export const CART_TICKS = 12

const run = cartLqr(0.1, "angle")

/** -K, the four numbers that multiply position, speed, tilt and turning rate. */
export const CART_FACTORS = run.gain.map((k) => -k)

/** The measured state, the share of each of its values in the force, and the force. */
export function cartLoopTick(tick: number) {
  const frame = run.frames[Math.round((tick * CART_TICK) / 0.05)]!
  return {
    time: tick * CART_TICK,
    state: frame.state,
    parts: CART_FACTORS.map((factor, i) => factor * frame.state[i]!),
    force: frame.input,
  }
}
