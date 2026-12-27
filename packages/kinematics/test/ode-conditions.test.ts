import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import {
  boundaryCheck,
  boundaryCurve,
  cartRk4,
  endpoints,
  exponentialFamily,
  linearMode,
  parabola,
  rodHeat,
  type Endpoint,
} from "../src/ode-conditions"

it("distinguishes the two linear equations sharing a particular solution", () => {
  const h = 1e-5
  expect(parabola(2, 3)).toBe(7)
  for (const t of [0, 0.4, 0.8, 1]) {
    expect(exponentialFamily(t, 1, true)).toBe(exponentialFamily(t, 1, false))
    expect(exponentialFamily(t, 0, true)).not.toBe(
      exponentialFamily(t, 0, false)
    )
    for (const c of [-1, 0, 1]) {
      for (const mode of [true, false]) {
        const f = (s: number) => exponentialFamily(s, c, mode)
        const derivative = (f(t + h) - f(t - h)) / (2 * h)
        if (mode) expect(derivative + 2 * f(t)).toBeCloseTo(3 * Math.exp(t), 8)
        else expect(derivative - f(t)).toBeCloseTo(-6 * Math.exp(-2 * t), 8)
      }
    }
  }
})
it("compares the two stability signs and reproduces the four increments of the cart", () => {
  expect(linearMode(2, -1, 0.5)).toBeCloseTo(0.068, 3)
  expect(linearMode(2, 1, 0.5)).toBeCloseTo(3.695, 3)
  expect(cartRk4(0, 1)).toEqual({ k1: 2, k2: 1, k3: 1.5, k4: 0.5, v: 1.25 })
  let v = 0
  for (let i = 0; i < 20; i++) v = cartRk4(v, 0.05).v
  expect(v).toBeCloseTo(1.26424108, 8)
})
it("reproduces 225 spring positions independently from Modern Robotics MatrixExp3 in Octave", () => {
  const rows = readFileSync(
    new URL("../fixtures/ode-conditions.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(rows).toHaveLength(225)
  for (const row of rows) {
    const [c, x, y] = row.split(",").map(Number)
    expect(boundaryCurve(x!, c!)).toBeCloseTo(y!, 12)
  }
})
it("decides solvability symbolically even when sin(π) is rounded away from zero", () => {
  for (const mode of Object.keys(endpoints) as Endpoint[]) {
    const { x, target } = endpoints[mode]
    for (let c = -2; c <= 2; c += 0.5) {
      const { actual, match } = boundaryCheck(mode, c)
      expect(boundaryCurve(x, c)).toBeCloseTo(actual, 13)
      expect(boundaryCurve(0, c)).toBe(1)
      expect(match).toBe(actual === target)
      expect(match).toBe(mode === "long" || (mode === "short" && c === -1))
    }
  }
  expect(boundaryCheck("incompatible", 1e18).match).toBe(false)
})
it("holds the ends fixed and solves the heat equation throughout the rod", () => {
  const h = 1e-4
  for (const t of [0, 0.25, 1, 2]) {
    expect(rodHeat(t, 0)).toBe(0)
    expect(rodHeat(t, Math.PI)).toBeCloseTo(0, 13)
    for (const x of [0.5, Math.PI / 2, 2.5]) {
      const ut = (rodHeat(t + h, x) - rodHeat(t - h, x)) / (2 * h)
      const uxx =
        (rodHeat(t, x + h) - 2 * rodHeat(t, x) + rodHeat(t, x - h)) / (h * h)
      expect(ut).toBeCloseTo(uxx, 6)
    }
  }
  expect(rodHeat(1, Math.PI / 2)).toBeCloseTo(0.367879, 6)
  expect(rodHeat(2, Math.PI / 2)).toBeCloseTo(0.135335, 6)
})
