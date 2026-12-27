import { readFileSync } from "node:fs"
import { expect, it } from "vitest"

import { tangentLaw } from "../src/tangent-law"

const rad = Math.PI / 180

it("matches angles measured with rotated links in Octave and Modern Robotics", () => {
  const rows = readFileSync(
    new URL("../fixtures/tangent-law.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(rows).toHaveLength(30)
  for (const row of rows) {
    const [a, b, C, ...expected] = row.split(",").map(Number)
    const { A, B, c, M, D, ratio, tanD } = tangentLaw(a!, b!, C!)
    expect([A, B, c, M, D, ratio, tanD]).toEqual(
      expected.map((n) => expect.closeTo(n, 11))
    )
  }
})

it("reproduces Corral example 2.10 and checks both of Mollweide's equations", () => {
  const { A, B, c, M, D, ratio, tanD } = tangentLaw(5, 3, 96)
  expect(M).toBe(42)
  expect(ratio).toBe(0.25)
  expect(tanD).toBeCloseTo(0.2251, 4)
  expect(D).toBeCloseTo(12.69, 2)
  expect(A).toBeCloseTo(54.69, 2)
  expect(B).toBeCloseTo(29.31, 2)
  expect(c).toBeCloseTo(6.09, 2)
  expect(2 / c).toBeCloseTo(0.3282, 4)
  expect(2 / c).toBeCloseTo(Math.sin(D * rad) / Math.cos(48 * rad), 12)
  expect(8 / c).toBeCloseTo(Math.cos(D * rad) / Math.sin(48 * rad), 12)
  expect(tangentLaw(4, 4, 96)).toMatchObject({ A: 42, B: 42, D: 0, ratio: 0 })
  expect(tangentLaw(4, 4, 60).c).toBeCloseTo(4, 12)
})

it("preserves the angle sum, opposite lengths and signed shift throughout the controls", () => {
  for (let a = 3; a <= 5; a += 0.5) {
    const b = 8 - a
    for (let C = 60; C <= 130; C++) {
      const { A, B, M, D, c } = tangentLaw(a, b, C)
      const mirror = tangentLaw(b, a, C)
      expect(A + B + C).toBeCloseTo(180, 12)
      expect(Math.sign(D)).toBe(Math.sign(a - b))
      expect(Math.abs(D)).toBeLessThan(M)
      expect(Math.max(A, B)).toBeLessThan(90)
      expect(mirror.A).toBeCloseTo(B, 12)
      expect(mirror.D).toBeCloseTo(-D, 12)
      expect(mirror.c).toBeCloseTo(c, 12)
      expect((c * Math.sin(A * rad)) / Math.sin(C * rad)).toBeCloseTo(a, 11)
      expect((c * Math.sin(B * rad)) / Math.sin(C * rad)).toBeCloseTo(b, 11)
    }
  }
})

it("retains an obtuse opposite angle and rejects invalid triangles", () => {
  expect(tangentLaw(8, 3, 30).A).toBeGreaterThan(90)
  for (const angle of [0, 180, -45, NaN])
    expect(() => tangentLaw(1, 2, angle)).toThrow(RangeError)
  expect(() => tangentLaw(0, 1, 90)).toThrow(RangeError)
  expect(() => tangentLaw(1, -1, 90)).toThrow(RangeError)
  expect(() => tangentLaw(Infinity, 1, 90)).toThrow(RangeError)
})
