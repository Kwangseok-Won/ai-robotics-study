import { expect, it } from "vitest"
import reference from "../fixtures/directional-derivative.json"
import {
  START,
  advance,
  atAngle,
  bearings,
  directionAngles,
  gradient,
  normalizeDirection,
  sampleStep,
  slope,
  slopeTable,
  temperature,
  type Vec2,
} from "../src/directional-derivative"
import { norm3 } from "../src/se3"

it("matches the Modern Robotics unit vectors and Octave temperature samples", () => {
  expect(START).toEqual(reference.point)
  expect(gradient(START)).toEqual(reference.gradient)
  expect(temperature(START)).toBe(reference.temperature)
  for (const row of reference.cases) {
    const d: Vec2 = [row.d[0]!, row.d[1]!]
    expect(Math.hypot(...d)).toBeCloseTo(row.length, 12)
    expect(slope(d)).toBeCloseTo(row.rate, 12)
    const u = normalizeDirection(d)
    if (row.slope === null) {
      expect(u).toBeNull()
      continue
    }
    expect(u![0]).toBeCloseTo(row.unit[0]!, 12)
    expect(u![1]).toBeCloseTo(row.unit[1]!, 12)
    expect(slope(u!)).toBeCloseTo(row.slope, 12)
    for (const sample of row.samples) {
      const step = sampleStep(u!, sample.h)
      expect(step.after).toBeCloseTo(sample.temperature, 11)
      expect(step.forward).toBeCloseTo(sample.forward, 10)
      expect(step.central).toBeCloseTo(sample.central, 10)
      expect(step.predicted).toBeCloseTo(23 + sample.h * row.slope, 11)
      expect(step.error).toBeCloseTo(sample.forward - row.slope, 10)
    }
  }
})

it("distinguishes a stationary sensor from a tangent direction", () => {
  expect(normalizeDirection([0, 0])).toBeNull()
  expect(slope([0, 0])).toBe(0)
  expect(advance(START, [0, 0], 1)).toEqual(START)
  expect(slope(bearings.tangent)).toBe(0)
  expect(sampleStep(bearings.tangent, 1).after).toBeCloseTo(24.2, 12)
  for (const h of [0, -1]) {
    expect(() => sampleStep(bearings.example, h)).toThrow(RangeError)
  }
})

it("preserves direction when speed doubles and distinguishes seconds from metres", () => {
  expect(advance(START, [3, 4], 1)).toEqual([4, 5])
  expect(bearings.example).toEqual([0.6, 0.8])
  expect(normalizeDirection([6, 8])).toEqual(bearings.example)
  expect(slope([3, 4])).toBe(22)
  expect(slope([6, 8])).toBe(44)
  const step = sampleStep(bearings.example, 1)
  expect(step.next).toEqual([1.6, 1.8])
  expect(step.after).toBeCloseTo(29.04, 12)
  expect(step.before).toBeCloseTo(20.24, 12)
  expect(step.central).toBeCloseTo(4.4, 12)
  expect(step.forward).toBeCloseTo(6.04, 12)
  expect(sampleStep(bearings.example, 0.01).forward).toBeCloseTo(4.4164, 10)
})

it("checks the two Ximera practice vectors and the angles with the positive axes", () => {
  const reflected = normalizeDirection([-3, 4])!
  expect(reflected).toEqual([-0.6, 0.8])
  const [alpha, beta] = directionAngles(reflected)
  expect(alpha).toBeCloseTo(126.8699, 4)
  expect(beta).toBeCloseTo(36.8699, 4)
  expect(directionAngles(bearings.example)[0]).toBeCloseTo(53.1301, 4)
  expect(norm3([2, -3, 6])).toBeCloseTo(7, 12)
  expect(norm3([2 / 7, -3 / 7, 6 / 7])).toBeCloseTo(1, 12)
})

it("moves along the LibreTexts section through (-1, 2) in the same direction", () => {
  for (const h of [-1, -0.1, 0, 0.1, 1]) {
    const [x, y] = advance([-1, 2], bearings.example, h)
    expect(x * x - x * y + 3 * y * y).toBeCloseTo(15 + 8 * h + 1.8 * h * h, 12)
  }
})

it("projects onto every dial direction including 360 degrees and both extrema", () => {
  const peak = Math.sqrt(20)
  const theta = Math.atan2(4, 2)
  expect(slope(bearings.east)).toBe(2)
  expect(slope(bearings.north)).toBe(4)
  expect(slope(bearings.up)).toBeCloseTo(peak, 12)
  expect(slope(bearings.down)).toBeCloseTo(-peak, 12)
  for (let degrees = 0; degrees <= 360; degrees++) {
    const u = atAngle(degrees)
    expect(Math.hypot(...u)).toBeCloseTo(1, 12)
    expect(slope(u)).toBeCloseTo(
      peak * Math.cos((degrees * Math.PI) / 180 - theta),
      12
    )
    const [xAngle, yAngle] = directionAngles(u)
    expect(xAngle).toBeCloseTo(Math.min(degrees, 360 - degrees), 9)
    const delta = Math.abs(degrees - 90)
    expect(yAngle).toBeCloseTo(Math.min(delta, 360 - delta), 9)
  }
})

it("checks every column of all 100 rows by expanding the quadratic along each preset", () => {
  for (const u of Object.values(bearings)) {
    const [x, y] = u
    const linear = 2 * x + 4 * y
    const quadratic = x * x + 2 * y * y
    const rows = slopeTable(u)
    expect(rows).toHaveLength(100)
    rows.forEach((row, i) => {
      const h = (i + 1) / 100
      const error = quadratic * h
      const expected = [
        h,
        linear + error,
        linear,
        linear,
        error,
        23 + linear * h + quadratic * h * h,
      ]
      expect(row).toHaveLength(expected.length)
      expected.forEach((value, j) => expect(row[j]).toBeCloseTo(value, 10))
    })
  }
})

it("reconstructs the 81 lbf cable force from the two Purdue attachment points", () => {
  const [x, y, z] = [4 - 0, -7 - 0, 0 - 4] as const
  const length = norm3([x, y, z])
  expect(length).toBe(9)
  const scale = 81 / length
  expect([x * scale, y * scale, z * scale]).toEqual([36, -63, -36])
  expect(norm3([36, -63, -36])).toBeCloseTo(81, 12)
})
