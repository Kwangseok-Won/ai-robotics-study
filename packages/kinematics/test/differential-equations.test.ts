import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { cartEuler, cartSolution } from "../src/differential-equations"

it("matches Octave expm and Modern Robotics EulerStep for all cart settings", () => {
  const rows = readFileSync(
    new URL("../fixtures/differential-equations.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(rows).toHaveLength(5 * 3 * 2 * 4 * 3)
  for (const row of rows) {
    const [v0, b, force, h, t, ...expected] = row.split(",").map(Number)
    const { x, v, a } = cartSolution(t!, v0, b, force)
    const euler = cartEuler(t! / h!, h!, v0, b, force)
    expect([x, v, a, euler.x, euler.v]).toEqual(
      expected.map((n) => expect.closeTo(n, 11))
    )
  }
})

it("satisfies x' = v and 2v' + bv = F even between the sampled times", () => {
  const dt = 1e-5
  for (const v0 of [0, 2, 4]) {
    expect(cartSolution(0, v0)).toEqual({ x: 0, v: v0, a: 2 - v0 })
    expect(cartEuler(0, 1, v0)).toEqual({ x: 0, v: v0 })
    for (const t of [0.15, 0.7, 2.35]) {
      const b = 4
      const before = cartSolution(t - dt, v0, b)
      const after = cartSolution(t + dt, v0, b)
      const { v, a } = cartSolution(t, v0, b)
      const dv = (after.v - before.v) / (2 * dt)
      expect((after.x - before.x) / (2 * dt)).toBeCloseTo(v, 8)
      expect(dv).toBeCloseTo(a, 8)
      expect(2 * dv + b * v - 4).toBeCloseTo(0, 8)
    }
  }
})

it("approaches equilibrium from both sides and coasts after power is removed", () => {
  for (const b of [1, 2, 4]) {
    const tau = 2 / b
    const terminal = 4 / b
    expect(cartSolution(tau, terminal, b)).toEqual({
      x: terminal * tau,
      v: terminal,
      a: 0,
    })
    expect(cartSolution(tau, 0, b).v).toBeCloseTo(
      terminal * (1 - 1 / Math.E),
      12
    )
    expect(cartSolution(tau, 4, b, 0).v).toBeCloseTo(4 / Math.E, 12)
  }
  expect(cartSolution(1, 4).v).toBeCloseTo(2.735759, 6)
  expect(cartSolution(1, 4).a).toBeCloseTo(-0.735759, 6)
  expect(cartSolution(1, 4).x).toBeCloseTo(3.264241, 6)
})

it("reduces both position and velocity errors as the default step shrinks", () => {
  for (const [t, x, v, a] of [
    [1, 0.735759, 1.264241, 0.735759],
    [2, 2.270671, 1.729329, 0.270671],
  ] as const) {
    const exact = cartSolution(t)
    expect(exact.x).toBeCloseTo(x, 6)
    expect(exact.v).toBeCloseTo(v, 6)
    expect(exact.a).toBeCloseTo(a, 6)
    let error = Infinity
    for (const h of [1, 0.5, 0.25, 0.125]) {
      const step = cartEuler(t / h, h)
      const dv = step.v - exact.v
      expect(dv).toBeGreaterThan(0)
      expect(dv).toBeLessThan(error)
      expect(exact.x - step.x).toBeCloseTo(dv, 12)
      error = dv
    }
  }
})

it("uses the old velocity and can oscillate for a coarse step", () => {
  expect(cartEuler(1, 1)).toEqual({ x: 0, v: 2 })
  expect(cartEuler(2, 1)).toEqual({ x: 2, v: 2 })
  expect(cartEuler(1, 1, 4, 4, 0).v).toBe(-4)
  expect(cartEuler(2, 1, 4, 4, 0).v).toBe(4)
  expect(cartSolution(1, 4, 4, 0).v).toBeGreaterThan(0)
})

it("rejects invalid step counts, time increments and drag coefficients", () => {
  expect(() => cartEuler(0.5, 1)).toThrow(RangeError)
  expect(() => cartEuler(-1, 1)).toThrow(RangeError)
  expect(() => cartEuler(1, 0)).toThrow(RangeError)
  expect(() => cartSolution(1, 0, 0)).toThrow(RangeError)
  expect(() => cartEuler(1, 1, 0, -1)).toThrow(RangeError)
})
