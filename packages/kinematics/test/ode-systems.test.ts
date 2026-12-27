import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { springState, springField } from "../src/ode-systems"

it("matches Octave expm and the one-joint Modern Robotics forward dynamics", () => {
  const rows = readFileSync(
    new URL("../fixtures/ode-systems.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(rows).toHaveLength(66)
  for (const line of rows) {
    const [force, v0, t, ...expected] = line.split(",").map(Number)
    const { x, v, a } = springState(t!, v0!, force!)
    expect([x, v, a]).toEqual(expected.map((n) => expect.closeTo(n, 11)))
  }
})

it("reproduces Charnley's displaced spring and returns to its initial state after π seconds", () => {
  const { x, v, a } = springState(0.5, 1, 0)
  expect(x).toBeCloseTo(0.690887, 6)
  expect(v).toBeCloseTo(-0.301169, 6)
  expect(a).toBeCloseTo(-2.763547, 6)
  expect(springState(0.5, -1, 0).x).toBeCloseTo(-0.150584, 6)
  expect(springState(Math.PI / 8, 1, 0).x).toBeCloseTo(Math.sqrt(0.5), 12)
  expect(springState(Math.PI / 8, 1, 0).v).toBeCloseTo(0, 12)
  expect(springState(Math.PI / 4, 1, 0).x).toBeCloseTo(0.5, 12)
  expect(springState(Math.PI / 4, 1, 0).v).toBeCloseTo(-1, 12)
  expect(springState(Math.PI, 1, 0).x).toBeCloseTo(0.5, 12)
  expect(springState(Math.PI, 1, 0).v).toBeCloseTo(1, 12)
  expect(1 / Math.PI).toBeCloseTo(0.318, 3)
  expect(springState(0.5, 1, 4).x).toBeCloseTo(0.920735, 6)
  expect(springState(10, 0, 4)).toEqual({ x: 0.5, v: 0, a: 0, center: 0.5 })
})

it("uses both axis orientation and time scale in the Wikibooks field", () => {
  expect(springField(1, 0, 0, true)).toEqual([-0, 1])
  expect(springField(1, 0, 0, false)).toEqual([0, -4])
  for (const force of [0, 4]) {
    for (const v0 of [-1, 0, 1]) {
      for (const t of [0, 0.5, 1, 2, 9.25]) {
        const { x, v, a, center } = springState(t, v0, force)
        const h = 1e-5
        const next = springState(t + h, v0, force)
        const prev = springState(t - h, v0, force)
        expect((next.x - prev.x) / (2 * h)).toBeCloseTo(v, 8)
        expect((next.v - prev.v) / (2 * h)).toBeCloseTo(a, 8)
        expect(springField(x, v, force, false)).toEqual([v, a])
        const [dx, dy] = springField(x - center, -v / 2, force, true)
        expect(dx).toBeCloseTo(v / 2, 12)
        expect(dy).toBeCloseTo(-a / 4, 12)
        expect(Math.hypot(x - center, v / 2)).toBeCloseTo(
          Math.hypot(0.5 - center, v0 / 2),
          12
        )
      }
    }
  }
})
