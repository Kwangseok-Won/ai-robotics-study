import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { calculusLoss, calculusMotion } from "../src/calculus-basics"

it("matches Octave polynomial derivatives, areas and Modern Robotics EulerStep", () => {
  const csv = readFileSync(
    new URL("../fixtures/calculus-basics.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(csv).toHaveLength(2 * (5 + 9 + 17 + 33 + 65))
  for (const row of csv) {
    const [steps, i, speed, ...expected] = row.split(",").map(Number)
    const f = calculusMotion(steps)[i!]!
    const loss = calculusLoss(f.t, speed === 1)
    expect([
      f.t,
      f.x,
      f.v,
      f.mean ?? NaN,
      f.displacement,
      f.distance,
      f.eulerX,
      f.eulerV,
      loss.target,
      loss.loss,
      loss.dx,
      loss.dr,
      loss.rate,
    ]).toEqual(
      expected.map((n) => (Number.isNaN(n) ? NaN : expect.closeTo(n, 11)))
    )
    expect([loss.x, loss.v, loss.targetV]).toEqual([f.x, f.v, speed])
  }
})

it("approaches the tangent at the turn while the distance keeps growing", () => {
  const frames = calculusMotion()
  expect(frames.map((f) => f.x)).toEqual([1, 0.25, 0, 0.25, 1])
  expect(frames.map((f) => f.v)).toEqual([-2, -1, 0, 1, 2])
  expect(frames.map((f) => f.mean)).toEqual([-1.5, -0.5, 0.5, 1.5, null])
  expect(frames[2]).toMatchObject({ distance: 1, displacement: -1 })
  expect(frames[4]).toMatchObject({ distance: 2, displacement: 0 })
  expect(calculusMotion(8)[4]!.mean).toBe(0.25)
  expect(calculusMotion(16)[8]!.mean).toBe(0.125)
})

it("accumulates the left-endpoint area error with the old velocity", () => {
  expect(calculusMotion().map((f) => f.eulerX)).toEqual([1, 0, -0.5, -0.5, 0])
  for (const n of [4, 8, 16, 32, 64]) {
    for (const f of calculusMotion(n)) {
      expect(f.eulerV).toBe(f.v)
      expect(f.x - f.eulerX).toBe((f.t * 2) / n)
    }
    expect(calculusMotion(n)[n]!.eulerX).toBe(1 - 4 / n)
  }
  expect(() => calculusMotion(0)).toThrow(RangeError)
  expect(() => calculusMotion(1.5)).toThrow(RangeError)
})

it("distinguishes a fixed mark from one moving away", () => {
  expect(calculusLoss(0.5, false)).toMatchObject({
    loss: 0.03125,
    fromX: -0.25,
    rate: -0.25,
  })
  expect(calculusLoss(0.5, true)).toMatchObject({
    loss: 0.03125,
    dx: -0.25,
    dr: 0.25,
    fromX: 0.25,
    fromTarget: 0.25,
    rate: 0.5,
  })
  expect(calculusLoss(1, true)).toMatchObject({ v: 0, rate: 1 })
  expect(calculusLoss(2, true)).toMatchObject({
    fromX: -2,
    fromTarget: 1,
    rate: -1,
  })
})

it("checks the two time scales and the effect of a 1 cm measurement error", () => {
  const t = 0.5
  const s = t / 2
  const dxds = 8 * s - 4
  expect([s, dxds, dxds / 2]).toEqual([0.25, -2, -1])
  expect(dxds / 2).toBe(calculusMotion()[1]!.v)
  for (const [n, mean, bias] of [
    [4, -0.5, 0.02],
    [8, -0.75, 0.04],
    [16, -0.875, 0.08],
  ] as const) {
    const h = 2 / n
    const frames = calculusMotion(n)
    expect(frames[t / h]!.mean).toBe(mean)
    expect(0.01 / h).toBeCloseTo(bias)
  }
})
