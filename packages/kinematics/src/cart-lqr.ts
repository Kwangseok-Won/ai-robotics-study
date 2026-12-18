import type { Row4 } from "./se3"

// Offline designs for the two examples in Lewis, pp. 6-10. See cart_lqr.m.
const gains = {
  0.1: [-3.16227766017, -11.17239560626, -235.24015399284, -80.10393792654],
  0.01: [-10, -25.40973997259, -308.26195418981, -109.46471652839],
} as const

export type CartWeight = keyof typeof gains
export type CartStart = "angle" | "rate"

/** Continuous feedback, sampled for display only. State: p, p', theta, theta'. */
export function cartLqr(r: CartWeight, start: CartStart) {
  const gain = gains[r]
  const input = (x: Row4) => -gain.reduce((sum, k, i) => sum + k * x[i]!, 0)
  let state: Row4 = start === "angle" ? [0.1, 0, 0.1, 0] : [0.1, 0, 0, 0.1]
  const frames: {
    time: number
    state: Row4
    input: number
    tip: [number, number]
  }[] = []
  let peak = 0
  for (let index = 0; index <= 400; index++) {
    frames.push({
      time: index / 20,
      state,
      input: input(state),
      tip: [Math.sin(state[2]), Math.cos(state[2])],
    })
    if (state[0] > frames[peak]!.state[0]) peak = index
    if (index === 400) break
    // Apply exp((A-BK)/20) to x via its series. Recompute -K at every
    // order: the input is not held constant over a display interval.
    let term = state
    state = [...state]
    for (let order = 1; order <= 12; order++) {
      const [, speed, angle, rate] = term
      const force = input(term)
      const h = 1 / (20 * order)
      term = [
        speed * h,
        (-angle + 0.1 * force) * h,
        rate * h,
        (9 * angle - 0.1 * force) * h,
      ]
      for (const i of [0, 1, 2, 3] as const) state[i] += term[i]
    }
  }
  return { gain, frames, peak }
}
