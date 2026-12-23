import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { cartLqr, type CartWeight, type Row4 } from "../src/index"

type Design = {
  r: CartWeight
  gain: Row4
  step: Row4[]
  cases: { index: number; peak: number; tip: number[]; cost: number }[]
}

const designs: Design[] = JSON.parse(
  readFileSync(new URL("../fixtures/cart-lqr.json", import.meta.url), "utf8")
)

it("starts the tilted cart at rest and pushes it under the falling rod", () => {
  const { frames } = cartLqr(0.1, "angle")
  expect(frames[0]!.state).toEqual([0.1, 0, 0.1, 0])
  expect(frames[0]!.input.toFixed(3)).toBe("23.840")
  const { state, input } = frames[0]!
  expect((-state[2] + 0.1 * input).toFixed(3)).toBe("2.284")
  expect((9 * state[2] - 0.1 * input).toFixed(3)).toBe("-1.484")
  expect(frames[10]!.state[0].toFixed(3)).toBe("0.252")
  expect(frames[10]!.state[2].toFixed(3)).toBe("0.031")
})

describe.each(designs)("cart with input weight $r", (design) => {
  it.each(["angle", "rate"] as const)(
    "reproduces the %s start from Octave lqr and expm",
    (start) => {
      const { frames, gain, peak } = cartLqr(design.r, start)
      const tilted = start === "angle"
      const reference = design.cases[tilted ? 0 : 1]!
      // The gains are rounded to eleven decimals, and lqr can move the last one by one.
      expect(gain).toHaveLength(design.gain.length)
      gain.forEach((k, i) => expect(k).toBeCloseTo(design.gain[i]!, 10))
      expect(frames).toHaveLength(401)
      let expected = tilted ? [0.1, 0, 0.1, 0] : [0.1, 0, 0, 0.1]
      const dot = (a: Row4) =>
        a.reduce((sum, k, i) => sum + k * expected[i]!, 0)
      let maxError = 0
      for (const [index, frame] of frames.entries()) {
        expect(frame.time).toBe(index / 20)
        maxError = Math.max(
          maxError,
          Math.abs(frame.input + dot(design.gain)),
          ...frame.state.map((v, i) => Math.abs(v - expected[i]!))
        )
        expected = design.step.map(dot)
      }
      // The fixture stores exp((A-BK)/20) rounded to eleven decimals.
      expect(maxError).toBeLessThan(1e-6)
      expect(peak).toBe(reference.index)
      const top = frames[peak]!
      expect(top.state[0]).toBeCloseTo(reference.peak, 9)
      expect(top.tip[0]).toBeCloseTo(reference.tip[0]!, 9)
      expect(top.tip[1]).toBeCloseTo(reference.tip[1]!, 9)
      expect(top.state[0]).toBe(Math.max(...frames.map((f) => f.state[0])))
    }
  )

  it("checks the printed gains, inputs, sampled maxima and infinite costs", () => {
    const lesson = readFileSync(
      new URL("../../../content/lessons/lqr-mpc.mdx", import.meta.url),
      "utf8"
    ).replaceAll("\r\n", "\n")
    const gain = design.gain.map((k) => k.toFixed(4)).join(" ")
    const block = lesson.split(`R=${design.r.toFixed(2)}  K=[${gain}]\n`)[1]
    expect(block).toBeDefined()
    for (const [i, start] of (["angle", "rate"] as const).entries()) {
      const row = design.cases[i]!
      const initial = cartLqr(design.r, start).frames[0]!
      expect(block!.split("\n")[i + 1]!.trim().split(/\s+/)).toEqual([
        initial.state[2].toFixed(1),
        initial.state[3].toFixed(1),
        initial.input.toFixed(3),
        row.peak.toFixed(5),
        (row.index / 20).toFixed(2),
        row.cost.toFixed(4),
      ])
    }
  })
})
