import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { cornerPlan } from "../src/mppi"

it("updates the turn rate rather than choosing the cheapest trajectory", () => {
  const { candidates, rate } = cornerPlan(1, 4)
  expect(candidates.map((c) => c.rate)).toEqual([1, 0, -1])
  expect(candidates[0]!.cost).toBe(0)
  expect(candidates[1]!.cost).toBeCloseTo(4.563007, 6)
  expect(Math.exp(-candidates[1]!.cost / 4)).toBeCloseTo(0.32, 3)
  expect(candidates[1]!.weight).toBeCloseTo(0.234, 3)
  expect(candidates[2]!.cost).toBeCloseTo(12.381237, 6)
  expect(candidates.reduce((sum, c) => sum + c.weight, 0)).toBeCloseTo(1, 14)
  expect(rate).toBeCloseTo(0.699525, 6)
  expect(rate).toBeCloseTo(candidates[0]!.weight - candidates[2]!.weight, 14)
})

it("integrates the new input instead of averaging the three positions", () => {
  const plan = cornerPlan(1, 4)
  expect(plan.frames).toHaveLength(4)
  const first = plan.frames[0]!
  expect(first.time).toBe(0.5)
  expect(first.pose.x).toBeCloseTo(0.489868, 6)
  expect(first.pose.y).toBeCloseTo(0.086553, 6)
  expect(first.pose.angle).toBeCloseTo(0.349762, 6)
  const last = plan.frames.at(-1)!
  expect(last.pose).toEqual(plan.path.at(-1))
  expect(last.pose.x).toBeCloseTo(1.40851, 6)
  expect(last.pose.y).toBeCloseTo(1.185228, 6)
  expect(last.mean.x).toBeCloseTo(1.164687, 6)
  expect(last.mean.y).toBeCloseTo(0.99063, 6)
})

it("matches Modern Robotics MatrixExp6 on every half-second checkpoint", () => {
  const rows: [1 | 0 | -1, number, ...number[]][] = JSON.parse(
    readFileSync(new URL("../fixtures/mppi.json", import.meta.url), "utf8")
  )
  expect(rows.map(([turn, lambda]) => [turn, lambda])).toEqual(
    [1, 0, -1].flatMap((turn) => [1, 4, 12].map((lambda) => [turn, lambda]))
  )
  for (const [turn, lambda, ...expected] of rows) {
    const { candidates, rate, frames } = cornerPlan(turn, lambda)
    const result = [
      ...candidates.map((c) => c.cost),
      ...candidates.map((c) => c.weight),
      rate,
      ...frames.flatMap(({ pose }) => [pose.x, pose.y]),
    ]
    expect(result).toHaveLength(expected.length)
    result.forEach((x, i) => expect(x).toBeCloseTo(expected[i]!, 8))
  }
})

it("preserves mirror symmetry as the weights spread across all slider settings", () => {
  let previous = 1
  for (let lambda = 1; lambda <= 12; lambda++) {
    const left = cornerPlan(1, lambda)
    const right = cornerPlan(-1, lambda)
    expect(left.rate).toBeLessThan(previous)
    expect(left.rate).toBeGreaterThan(0)
    expect(right.rate).toBeCloseTo(-left.rate, 14)
    expect(cornerPlan(0, lambda).rate).toBe(0)
    previous = left.rate
  }
  for (const invalid of [0, -1, NaN, Infinity])
    expect(() => cornerPlan(1, invalid)).toThrow(RangeError)
})

const read = (path: string) =>
  readFileSync(
    new URL(`../../../content/lessons/${path}`, import.meta.url),
    "utf8"
  )
    .replaceAll("\r\n", "\n")
    .trimEnd()

it.each(["m", "sce"])("embeds the runnable mppi_corner.%s source", (ext) => {
  const path = `code/mppi_corner.${ext}`
  const embedded = read("lqr-mpc.mdx")
    .split(`title="content/lessons/${path}"\n`)[1]
    ?.split("\n```")[0]
  expect(embedded).toBeDefined()
  expect(embedded).toBe(read(path))
})

it("reproduces the lesson's console output from the four-point costs", () => {
  const output = read("lqr-mpc.mdx")
    .split('```text output="both"\nlambda left straight right omega x2 y2\n')[1]
    ?.split("\n```")[0]
  const expected = [1, 4, 12].map((lambda) => {
    const { candidates, rate, frames } = cornerPlan(1, lambda)
    const { x, y } = frames.at(-1)!.pose
    const values = [...candidates.map((c) => c.weight), rate, x, y]
    return [lambda, ...values.map((v) => v.toFixed(6))].join(" ")
  })
  expect(output?.split("\n")).toEqual(expected)
})
