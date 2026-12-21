import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { contactPlan } from "../src/cheetah-contact"

it("supports the same weight on fewer feet without changing velocity", () => {
  for (const n of [4, 2, 1] as const) {
    const plan = contactPlan(n, false, 3)
    for (const step of plan.steps) {
      expect(step.total).toBeCloseTo(421.4, 10)
      expect(step.forces.filter((f) => f > 0)).toHaveLength(n)
      expect(step.forces).toHaveLength(4)
      expect(step.speed).toBeCloseTo(0, 12)
    }
  }
  expect(contactPlan(4, false, 3).steps[0].forces[0]).toBeCloseTo(105.35, 10)
  expect(contactPlan(2, false, 3).steps[0].forces).toEqual([
    expect.closeTo(210.7, 10),
    0,
    0,
    expect.closeTo(210.7, 10),
  ])
})

it("prepares for zero contact and respects the force cap on the last foot", () => {
  const plan = contactPlan(2, true, 3)
  const [push, flight] = plan.steps
  expect(push.forces[0]).toBeCloseTo(368.725, 9)
  expect(push.total).toBeCloseTo(737.45, 9)
  expect(push.speed).toBeCloseTo(0.294, 9)
  expect(flight.forces).toEqual([0, 0, 0, 0])
  expect(flight.speed).toBeCloseTo(-0.098, 9)
  expect(flight.speed - push.speed).toBeCloseTo(-0.392, 9)
  const limited = contactPlan(1, true, 3)
  expect(limited.requested).toBeCloseTo(push.total, 9)
  expect(limited.steps[0].forces).toEqual([666, 0, 0, 0])
  expect(limited.steps[1].speed).toBeCloseTo(-0.164465, 6)
  expect(contactPlan(1, true, 1).steps[0].total).toBeCloseTo(632.1, 9)
})

it("matches Octave qp and Modern Robotics EulerStep for every control setting", () => {
  const rows: [1 | 2 | 4, number, number, ...number[]][] = JSON.parse(
    readFileSync(
      new URL("../fixtures/cheetah-contact.json", import.meta.url),
      "utf8"
    )
  )
  expect(rows.map(([n, air, w]) => [n, air, w])).toEqual(
    [4, 2, 1].flatMap((n) =>
      [0, 1].flatMap((air) => [1, 2, 3, 4, 5].map((w) => [n, air, w]))
    )
  )
  for (const [n, air, w, ...expected] of rows) {
    const {
      steps: [a, b],
      cost,
    } = contactPlan(n, !!air, w)
    const actual = [a.total, b.total, a.speed, b.speed, cost]
    expect(actual).toHaveLength(expected.length)
    actual.forEach((v, i) => expect(v).toBeCloseTo(expected[i]!, 8))
    for (const step of [a, b]) {
      expect(step.forces.reduce((sum, f) => sum + f, 0)).toBeCloseTo(
        step.total,
        10
      )
      expect(step.forces.every((f) => f === 0 || (f >= 10 && f <= 666))).toBe(
        true
      )
    }
  }
  for (const invalid of [0, 1.5, 6, NaN, Infinity])
    expect(() => contactPlan(1, true, invalid)).toThrow(RangeError)
  expect(() => contactPlan(0 as 1, true, 3)).toThrow(RangeError)
})

const read = (path: string) =>
  readFileSync(
    new URL(`../../../content/lessons/${path}`, import.meta.url),
    "utf8"
  )
    .replaceAll("\r\n", "\n")
    .trimEnd()

it.each(["m", "sce"])(
  "embeds the runnable cheetah_contact.%s source",
  (ext) => {
    const path = `code/cheetah_contact.${ext}`
    const embedded = read("lqr-mpc.mdx")
      .split(`title="content/lessons/${path}"\n`)[1]
      ?.split("\n```")[0]
    expect(embedded).toBeDefined()
    expect(embedded).toBe(read(path))
  }
)

it("reproduces each row of the common console output", () => {
  const expected = [false, true].flatMap((flight) =>
    ([4, 2, 1] as const).map((n) => {
      const [a, b] = contactPlan(n, flight, 3).steps
      return [
        n,
        Number(flight),
        a.total.toFixed(3),
        b.total.toFixed(3),
        a.speed.toFixed(6),
        b.speed.toFixed(6),
      ].join(" ")
    })
  )
  const output = read("lqr-mpc.mdx")
    .split('```text output="both"\nfeet flight F0 F1 v1 v2\n')[1]
    ?.split("\n```")[0]
  expect(output?.split("\n")).toEqual(expected)
})

it("distinguishes the diagonal of the square from the circular friction limit", () => {
  const limit = 0.6 * 100
  expect(limit).toBe(60)
  expect(Math.hypot(limit, limit)).toBeCloseTo(84.85, 2)
})
