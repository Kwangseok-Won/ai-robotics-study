import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { riccatiPoles } from "../src/riccati"

const reference: {
  a: -1 | 0 | 1
  curve: number[]
  zeros: number[]
  readings: ReturnType<typeof riccatiPoles>["readings"]
}[] = JSON.parse(
  readFileSync(
    new URL("../fixtures/riccati_poles.json", import.meta.url),
    "utf8"
  )
)

it.each(reference)(
  "matches the Bessel solution at every plotted point for a = $a",
  (ref) => {
    const { curve, zeros, readings, first } = riccatiPoles(ref.a)
    expect(curve).toHaveLength(171)
    expect(curve[0]).toEqual({ x: 0, u: 1, numerator: ref.a })
    for (const [i, sample] of curve.entries()) {
      expect(sample.x).toBe(i / 40)
      expect(sample.u).toBeCloseTo(ref.curve[i]!, 8)
      if (sample.x < first) expect(sample.u).toBeGreaterThan(0)
    }
    expect(zeros).toHaveLength(3)
    zeros.forEach((x, i) => expect(x).toBeCloseTo(ref.zeros[i]!, 8))
    expect(first).toBe(zeros[0])
    expect(readings).toHaveLength(4)
    for (const [i, actual] of readings.entries()) {
      const expected = ref.readings[i]!
      for (const key of ["gap", "x", "u", "numerator"] as const)
        expect(actual[key]).toBeCloseTo(expected[key], 8)
      if (expected.y === null) {
        expect(actual.y).toBeNull()
        expect(actual.u).toBe(0)
        expect(actual.numerator).toBeGreaterThan(0)
      } else {
        expect(actual.y).toBeCloseTo(expected.y, 6)
        expect(actual.x).toBeLessThan(first)
      }
    }
  }
)

const read = (path: string) =>
  readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8")
    .replaceAll("\r\n", "\n")
    .trimEnd()
const lesson = read("content/lessons/riccati.mdx")

it.each(["m", "sce"])("embeds the runnable riccati_poles.%s script", (ext) => {
  const path = `content/lessons/code/riccati_poles.${ext}`
  const embedded = lesson.split(`title="${path}"\n`)[1]?.split("\n```")[0]
  expect(embedded).toBe(read(path))
})

it("reproduces the root table in the two-language example", () => {
  expect(reference.map((row) => row.a)).toEqual([-1, 0, 1])
  const table = reference.map(({ a }) =>
    [
      String(a).padStart(2),
      ...riccatiPoles(a).zeros.map((x) => x.toFixed(6)),
    ].join(" ")
  )
  expect(lesson).toContain(
    [
      '```text output="both"',
      " a       x1       x2       x3",
      ...table,
      "```",
    ].join("\n")
  )
})

it("ends the initial branch before the root found from x = 4", () => {
  const { zeros, readings } = riccatiPoles(-1)
  expect(zeros.map((x) => x.toFixed(6))).toEqual([
    "2.223378",
    "3.344907",
    "4.178507",
  ])
  expect(readings.map(({ gap }) => gap)).toEqual([0.1, 0.01, 0.001, 0])
  expect(readings.map(({ y }) => y?.toFixed(6) ?? null)).toEqual([
    "9.845650",
    "99.983632",
    "999.998353",
    null,
  ])
  expect(readings.at(-1)?.numerator).toBeCloseTo(3.37179936, 7)
})

it("agrees with direct integration and does not dip below the initial value", () => {
  for (const [a, atTenth] of [
    [-1, -0.90877245],
    [1, 1.11146338],
  ] as const) {
    const { curve, first } = riccatiPoles(a)
    const sample = curve.find(({ x }) => x === 0.1)!
    expect(sample.numerator / sample.u).toBeCloseTo(atTenth, 7)
    let previous = a as number
    for (const { x, numerator, u } of curve) {
      if (x >= first) break
      expect(numerator / u).toBeGreaterThanOrEqual(previous)
      previous = numerator / u
    }
  }
})

it("distinguishes the three initial conditions", () => {
  expect(riccatiPoles(0).zeros[0]).toBeCloseTo(2.00314735943, 10)
  expect(riccatiPoles(1).zeros[0]).toBeCloseTo(0.96981065393, 10)
  // @ts-expect-error The widget only offers the three worked examples.
  expect(() => riccatiPoles(2)).toThrow(RangeError)
})
