import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { sampleJoint, type VelocityPlan } from "../src/predictive-sampling"

// Closed form for two one-second commands, including the carried velocity.
function exact([a, b]: VelocityPlan) {
  const h = (1 - Math.exp(-4)) / 4
  const q1 = 4 + a * (1 - h)
  return { q1, q2: q1 + b * (1 - h) + 4 * a * h * h }
}

it("compares the nominal with four clipped plans and keeps one whole pair", () => {
  const { rows, best } = sampleJoint(exact, 5, 1, 1)
  expect(rows.map((row) => row.plan)).toEqual([
    [-2, -1],
    [-0.7, 1.2],
    [-2.7, -1.1],
    [-1.9, -1.6],
    [-4, -1.2],
  ])
  expect(best).toBe(rows[4])
  expect(best.cost).toBeCloseTo(6.1113862, 7)
  expect(Math.abs(rows[2]!.q2)).toBeLessThan(Math.abs(best.q2))
  expect(rows[2]!.cost).toBeCloseTo(6.209364, 6)
  expect(rows[0]!.cost).toBeCloseTo(9.027842, 6)
})

it("starts the next search at the winner, with fresh draws and the same initial state", () => {
  for (const scale of [0, 1, 2]) {
    for (let n = 1; n <= 5; n++) {
      const first = sampleJoint(exact, n, scale, 1)
      const next = sampleJoint(exact, n, scale, 2)
      expect(next.rows).toHaveLength(n)
      expect(next.rows[0]).toEqual({ ...first.best, index: 0 })
      expect(next.best.cost).toBeLessThanOrEqual(first.best.cost)
      if (scale === 0 || n === 1) expect(next.best.index).toBe(0)
    }
  }
  const second = sampleJoint(exact, 5, 1, 2)
  expect(second.best.plan).toEqual([-4, -0.1])
  expect(second.best.cost).toBeCloseTo(4.969508, 6)
  expect(sampleJoint(exact, 5, 2, 2).best.index).toBe(0)
  expect(sampleJoint(exact, 3, 1, 1).best.index).toBe(2)
  expect(sampleJoint(exact, 2, 1, 1).best.index).toBe(0)
})

it("rejects settings outside the replay controls", () => {
  for (const invalid of [0, 6, NaN, 2.1])
    expect(() => sampleJoint(exact, invalid, 1, 1)).toThrow(RangeError)
  for (const invalid of [-1, 0.5, 3, Infinity])
    expect(() => sampleJoint(exact, 5, invalid, 1)).toThrow(RangeError)
})

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), "utf8")
    .replaceAll("\r\n", "\n")
    .trimEnd()

it("matches the independent Octave state transition and Modern Robotics rotations", () => {
  const reference: number[][] = JSON.parse(
    read("../fixtures/predictive-sampling.json")
  )
  const values = [1, 2].flatMap((scale) =>
    ([1, 2] as const).flatMap((round) => {
      const { rows } = sampleJoint(exact, 5, scale, round)
      return rows.map(({ plan, q1, q2, cost }) => [
        scale,
        round,
        ...plan,
        q1,
        q2,
        cost,
      ])
    })
  )
  expect(reference).toEqual(
    values.map((row) => row.map((v) => expect.closeTo(v, 8)))
  )
})

const lesson = "../../../content/lessons/"
it.each(["m", "sce"])("embeds the standalone predictive_sampling.%s", (ext) => {
  const path = `code/predictive_sampling.${ext}`
  const code = read(lesson + "lqr-mpc.mdx")
    .split(`title="content/lessons/${path}"\n`)[1]
    ?.split("\n```")[0]
  expect(code).toBeDefined()
  expect(code).toBe(read(lesson + path))
})

it("reproduces the printed table and winner in both rounds", () => {
  const output = read(lesson + "lqr-mpc.mdx")
    .split('```text output="both"\nround id a b q1 q2 J\n')[1]
    ?.split("\n```")[0]
  const lines = ([1, 2] as const).flatMap((round) => {
    const { rows, best } = sampleJoint(exact, 5, 1, round)
    return [
      ...rows.map(({ plan: [a, b], index, q1, q2, cost }) =>
        [
          round,
          index,
          a.toFixed(1),
          b.toFixed(1),
          q1.toFixed(4),
          q2.toFixed(4),
          cost.toFixed(4),
        ].join(" ")
      ),
      `best ${best.index}`,
    ]
  })
  expect(output?.split("\n")).toEqual(lines)
})
