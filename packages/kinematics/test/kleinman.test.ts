import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { jointGainStudy, jointLqrHorizon } from "../src/index"

it("distinguishes the two CARE roots by the direction of motion and cost", () => {
  for (const sign of ["positive", "negative"] as const) {
    const { gain, speed, angles, total } = jointGainStudy(sign)
    const p = 2 * gain
    expect(1 - (p * p) / 2).toBeCloseTo(0, 12)
    expect(angles[0]).toBe(4)
    expect(speed).toBeCloseTo(sign === "positive" ? -2.828427 : 2.828427, 6)
    expect(angles.at(-1)).toBeCloseTo(
      sign === "positive" ? 1.972275 : 8.11246,
      6
    )
    if (sign === "positive") expect(total).toBeCloseTo(16 * Math.SQRT2, 12)
    else expect(total).toBe(Infinity)
  }
})

it("exchanges the two cost terms but takes the same first Kleinman step", () => {
  const fast = jointGainStudy("fast")
  const slow = jointGainStudy("slow")
  expect([fast.errorCost, fast.inputCost, fast.total]).toEqual([4, 32, 36])
  expect([slow.errorCost, slow.inputCost, slow.total]).toEqual([32, 4, 36])
  const first = jointGainStudy("fast", 1)
  expect(first).toEqual(jointGainStudy("slow", 1))
  expect(first.gain).toBe(1.125)
  expect(first.total).toBeCloseTo(25.111111, 6)
  expect(first.angles.at(-1)).toBeGreaterThan(fast.angles.at(-1)!)
  expect(first.angles.at(-1)).toBeLessThan(slow.angles.at(-1)!)
  for (const start of ["fast", "slow"] as const) {
    let previous = jointGainStudy(start)
    for (let j = 1; j <= 4; j++) {
      const next = jointGainStudy(start, j)
      expect(next.gain).toBeCloseTo(previous.total / 32, 12)
      expect(next.total).toBeLessThan(previous.total)
      expect(next.total).toBeGreaterThan(16 * Math.SQRT2)
      previous = next
    }
    expect(previous.gain).toBeCloseTo(Math.SQRT1_2, 4)
  }
})

it("matches the eigenvector, quadrature and joint rotation fixtures for every setting", () => {
  const rows: {
    start: Parameters<typeof jointGainStudy>[0]
    step: number
    angles: number[]
    speed: number
    gain: number
    errorCost: number | null
    inputCost: number | null
    total: number | null
  }[] = JSON.parse(
    readFileSync(new URL("../fixtures/kleinman.json", import.meta.url), "utf8")
  )
  const seen = new Set<string>()
  for (const row of rows) {
    seen.add(`${row.start}/${row.step}`)
    const result = jointGainStudy(row.start, row.step)
    expect(row.angles).toHaveLength(41)
    expect(result.angles).toHaveLength(row.angles.length)
    row.angles.forEach((x, i) => expect(result.angles[i]).toBeCloseTo(x, 8))
    for (const key of [
      "gain",
      "speed",
      "errorCost",
      "inputCost",
      "total",
    ] as const) {
      const expected = row[key]
      if (expected === null) expect(result[key]).toBe(Infinity)
      else expect(result[key]).toBeCloseTo(expected, 8)
    }
  }
  expect(seen.size).toBe(12)
  expect(rows).toHaveLength(seen.size)
})

it("rejects invalid iteration counts and does not iterate the algebraic roots", () => {
  for (const step of [-1, 0.3, 5, Infinity, NaN])
    expect(() => jointGainStudy("fast", step)).toThrow(RangeError)
  for (const start of ["positive", "negative"] as const)
    expect(() => jointGainStudy(start, 1)).toThrow(RangeError)
})

it("recovers the two-step discrete gain with a different infinite-horizon state weight", () => {
  const short = jointLqrHorizon(2, 2, false)
  const p = short.values[1]!
  const adjusted = (p * p) / (2 + p)
  expect(p).toBe(1)
  expect(adjusted).toBeCloseTo(1 / 3, 12)
  expect(adjusted + p - (p * p) / (2 + p)).toBeCloseTo(p, 12)
  expect(short.gains[0]).toBeCloseTo(p / (2 + p), 12)
  expect(short.gains[1]).toBe(0)
  expect(short.infiniteGain).toBe(0.5)
})

it("embeds both runnable scripts and the gain, motion and cost for each printed row", () => {
  const read = (path: string) =>
    readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8")
      .replaceAll("\r\n", "\n")
      .trimEnd()
  const lesson = read("content/lessons/lqr-mpc.mdx")
  for (const extension of ["m", "sce"]) {
    const path = `content/lessons/code/kleinman.${extension}`
    const embedded = lesson.split(`title="${path}"\n`)[1]?.split("\n```")[0]
    expect(embedded).toBeDefined()
    expect(embedded).toBe(read(path))
  }
  const output = lesson
    .split('```text output="both"\ncase K v0 x1 error input total\n')[1]
    ?.split("\n```")[0]
  const starts = ["positive", "negative", "fast", "slow"] as const
  const expected = starts.flatMap((start, i) => {
    return Array.from({ length: i < 2 ? 1 : 5 }, (_, j) => {
      const s = jointGainStudy(start, j)
      const cells = [
        s.gain,
        s.speed,
        s.angles.at(-1)!,
        s.errorCost,
        s.inputCost,
        s.total,
      ]
      return [
        `${start}${j}`,
        ...cells.map((v) => (Number.isFinite(v) ? v.toFixed(6) : "Inf")),
      ].join(" ")
    })
  })
  expect(output?.split("\n")).toEqual(expected)
})
