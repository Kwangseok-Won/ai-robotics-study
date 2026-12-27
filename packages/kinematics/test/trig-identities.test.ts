import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import {
  angleSigns,
  baseLengths,
  halfAnglePoint,
  sumRotation,
} from "../src/trig-identities"

function fixture(name: string) {
  return readFileSync(
    new URL(`../fixtures/${name}.csv`, import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
    .map((row) => row.split(",").map(Number))
}

const near = (value: number) => expect.closeTo(value, 11)

it("resolves the total Modern Robotics rotation along and across the first axis", () => {
  const cases = fixture("sum-rotation")
  expect(cases).toHaveLength(42)
  for (const [alpha, beta, ...expected] of cases) {
    const { base, offset, x, y } = sumRotation(alpha!, beta!)
    expect([...base, ...offset, x, y]).toEqual(expected.map(near))
  }
  const { x, y } = sumRotation(45, 30)
  expect(x).toBeCloseTo((Math.sqrt(6) - Math.sqrt(2)) / 4, 12)
  expect(y).toBeCloseTo((Math.sqrt(6) + Math.sqrt(2)) / 4, 12)
  expect(sumRotation(45, -30)).toMatchObject({ x: near(y), y: near(x) })
})

it("matches the reflected unit vector and its signed bearing on either side of zero", () => {
  const cases = fixture("half-angle")
  expect(cases).toHaveLength(9)
  for (const [t, ...expected] of cases) {
    const { x, y, degrees } = halfAnglePoint(t!)
    expect([x, y, degrees]).toEqual(expected.map(near))
  }
  expect(halfAnglePoint(0.5)).toMatchObject({ x: 0.6, y: 0.8 })
  expect(halfAnglePoint(0.5).degrees).toBeCloseTo(53.13, 2)
})

it("distinguishes a steep finite chord from the omitted point", () => {
  const p = halfAnglePoint(1e200)
  expect(p.x).toBe(-1)
  expect(p.y).toBe(2e-200)
  expect(halfAnglePoint(null)).toEqual({ x: -1, y: 0, degrees: 180 })
  expect(() => halfAnglePoint(Infinity)).toThrow(RangeError)
  expect(() => halfAnglePoint(NaN)).toThrow(RangeError)
})

it("finds exactly the SSA bases allowed by the sine law, nearest first", () => {
  const cases = fixture("ssa-bases")
  expect(cases).toHaveLength(9)
  for (const [a, b, A, ...expected] of cases) {
    expect(baseLengths(a!, b!, A!)).toEqual(
      expected.filter(Number.isFinite).map(near)
    )
  }
  const A = (Math.atan2(3, 4) * 180) / Math.PI
  expect(baseLengths(3, 4, A)).toEqual([near(1.4), near(5)])
  expect(baseLengths(2.4, 4, A)).toEqual([near(3.2)])
  expect(baseLengths(4, 4, A)).toEqual([near(6.4)])
})

it("keeps the SSA answers under changes of scale and rejects degenerate inputs", () => {
  const A = (Math.atan2(3, 4) * 180) / Math.PI
  for (const unit of [1e-200, 1e200]) {
    const lengths = baseLengths(3 * unit, 4 * unit, A)
    expect(lengths.map((c) => c / unit)).toEqual([near(1.4), near(5)])
  }
  for (const side of [-1, 0, Infinity, NaN]) {
    expect(baseLengths(side, 4, A)).toEqual([])
    expect(baseLengths(3, side, A)).toEqual([])
  }
  for (const angle of [0, 180, -1, NaN]) {
    expect(baseLengths(3, 4, angle)).toEqual([])
  }
})

it("checks all half, original and double angles against Modern Robotics", () => {
  const rows = fixture("trig-signs")
  expect(rows.map(([angle]) => angle)).toEqual([45, 60, 90, 180, 300, 420, 540])
  for (const [theta, ...expected] of rows) {
    const { half, original, double } = angleSigns(theta!)
    const values = [half, original, double].flatMap(
      ({ degrees, cos, sin, tan }) => [degrees, cos, sin, tan]
    )
    expect(values).toEqual(
      expected.map((n) => (Number.isNaN(n) ? null : near(n)))
    )
    expect(half.cos ** 2).toBeCloseTo((1 + original.cos) / 2, 12)
    expect(half.sin ** 2).toBeCloseTo((1 - original.cos) / 2, 12)
    expect(double.sin).toBeCloseTo(2 * original.sin * original.cos, 12)
    expect(double.cos).toBeCloseTo(original.cos ** 2 - original.sin ** 2, 12)
  }
})

it("retains the extra turn when choosing signs and detects vertical radii", () => {
  const { half } = angleSigns(60)
  expect(angleSigns(420).half).toMatchObject({
    degrees: 210,
    cos: near(-half.cos),
    sin: near(-half.sin),
    tan: near(half.tan!),
  })
  expect(angleSigns(300).half).toMatchObject({
    degrees: 150,
    cos: near(-half.cos),
    sin: near(half.sin),
    tan: near(-half.tan!),
  })
  expect(angleSigns(45).double.tan).toBeNull()
  expect(angleSigns(90).original.tan).toBeNull()
  expect(angleSigns(180).half.tan).toBeNull()
  expect(angleSigns(540).half).toMatchObject({ sin: -1, cos: 0, tan: null })
})
