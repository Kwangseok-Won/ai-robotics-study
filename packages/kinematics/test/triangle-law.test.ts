import { readFileSync } from "node:fs"
import { it, expect } from "vitest"
import {
  cosineExamples,
  sineExamples,
  triangleByAngle,
  triangleBySides,
  triangleCandidates,
} from "../src/triangle-law"

const degrees = 180 / Math.PI
const candidates = (a: number) =>
  triangleCandidates(Math.PI / 6, 12, a).solutions

it("matches the independently solved Octave examples and both SSA roots", () => {
  const rows = readFileSync(
    new URL("../fixtures/triangle-law.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(rows).toHaveLength(12)
  for (const row of rows) {
    const [mode, index, A, B, C, a, b, c, d, h] = row.split(",").map(Number)
    if (c === 0) {
      expect(candidates(index!)).toEqual([])
      continue
    }
    const solution =
      mode === 2
        ? candidates(index!).find((t) => Math.abs(t.c - c!) < 1e-9)
        : Object.values(mode === 1 ? sineExamples : cosineExamples)[index! - 1]
    expect(solution).toBeDefined()
    for (const [key, value] of Object.entries({ A, B, C, a, b, c, d, h })) {
      expect(solution![key as keyof typeof sineExamples.stage]).toBeCloseTo(
        value!,
        10
      )
    }
  }
})

it("keeps only distinct triangles on the positive ray", () => {
  expect([5, 6, 8, 12, 14].map((a) => candidates(a).length)).toEqual([
    0, 1, 2, 1, 1,
  ])
  expect(candidates(6)[0]!.B * degrees).toBeCloseTo(90, 10)
  const [near, far] = candidates(8)
  expect(near!.B * degrees).toBeCloseTo(131.4, 1)
  expect(far!.B * degrees).toBeCloseTo(48.6, 1)
  expect(near!.B + far!.B).toBeCloseTo(Math.PI, 10)
  for (const A of [Math.PI / 2, (2 * Math.PI) / 3]) {
    for (const a of [4, 12])
      expect(triangleCandidates(A, 12, a).solutions).toHaveLength(0)
    expect(triangleCandidates(A, 12, 14).solutions).toHaveLength(1)
  }
})

it("checks the source and lesson values before rounding", () => {
  expect(sineExamples.stage.b).toBeCloseTo(20.4, 1)
  expect(sineExamples.stage.h).toBeCloseTo(15.12, 2)
  expect(sineExamples.exterior.c).toBeCloseTo(13.57, 2)
  expect(Math.sin(sineExamples.exterior.B)).toBeCloseTo(
    Math.sin(68 / degrees),
    12
  )
  expect(Math.cos(cosineExamples.openstax.A)).toBeCloseTo(0.61)
  expect(Math.cos(cosineExamples.obtuse.A)).toBeCloseTo(-101 / 224)
  const angle = cosineExamples.supplement.A
  expect(Math.cos(angle)).toBeCloseTo(-43 / 72)
  expect(angle * degrees).toBeCloseTo(126.7, 1)
  expect(Math.asin(Math.sin(angle)) * degrees).toBeCloseTo(53.3, 1)
})

it("rejects impossible or collapsed triangles before inverse cosine", () => {
  for (const a of [5, 6, 22, 23]) expect(triangleBySides(a, 14, 8)).toBeNull()
  expect(triangleBySides(5, 0, 4)).toBeNull()
  expect(() => triangleByAngle(0, 3, 4)).toThrow(RangeError)
  expect(() => triangleByAngle(Math.PI, 3, 4)).toThrow(RangeError)
  expect(() => triangleByAngle(1, 3, -1)).toThrow(RangeError)
  expect(() => triangleCandidates(1, 3, 0)).toThrow(RangeError)
})
