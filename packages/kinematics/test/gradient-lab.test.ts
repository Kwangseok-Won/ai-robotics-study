import { expect, it } from "vitest"
import { atDisplacement, descent, learningRates } from "../src/gradient-lab"

it("distinguishes directional change per unit length from a finite step", () => {
  const d = atDisplacement(0.1, -0.1)
  expect(d.h).toBeCloseTo(Math.sqrt(2) / 10, 12)
  expect(d.derivative).toBeCloseTo(3 * Math.sqrt(2), 12)
  expect(d.prediction).toBeCloseTo(5.6, 12)
  expect(d.actual).toBeCloseTo(5.65, 12)
  expect(d.error).toBeCloseTo(0.05, 12)
  expect(atDisplacement(0.05, -0.05).error).toBeCloseTo(0.0125, 12)
  expect(atDisplacement(0.4, 0.1).derivative).toBeCloseTo(2 * Math.sqrt(17), 12)
  expect(atDisplacement(-0.4, -0.1).derivative).toBeCloseTo(
    -2 * Math.sqrt(17),
    12
  )
  expect(atDisplacement(0.1, -0.4)).toMatchObject({
    derivative: 0,
    prediction: 5,
  })
  expect(atDisplacement(0.1, -0.4).actual).toBeCloseTo(5.2, 12)
})

it("checks all 289 slider pairs against the tangent plane and a central difference", () => {
  const f = (x: number, y: number) => 4 * x ** 2 + y ** 2
  for (let i = -8; i <= 8; i++)
    for (let j = -8; j <= 8; j++) {
      const d = atDisplacement(i / 20, j / 20)
      expect(d.prediction).toBeCloseTo(8 * d.x + 2 * d.y - 5, 12)
      expect(d.actual).toBeCloseTo(f(d.x, d.y), 12)
      expect(d.actual - d.prediction).toBeCloseTo(d.error, 12)
      if (i === 0 && j === 0) {
        expect(d.unit).toBeNull()
        expect(d.derivative).toBeNull()
        continue
      }
      const [u, v] = d.unit!
      expect(u * u + v * v).toBeCloseTo(1, 12)
      const delta = 0.001
      const centered =
        (f(1 + delta * u, 1 + delta * v) - f(1 - delta * u, 1 - delta * v)) /
        (2 * delta)
      expect(d.derivative).toBeCloseTo(centered, 9)
    }
})

it.each(learningRates)(
  "matches the closed form for every row at η=%d",
  (eta) => {
    const rows = descent(eta)
    expect(rows).toHaveLength(6)
    expect(rows[0]).toEqual([0, 5, 1, 1])
    for (const [index, [k, loss, x, y]] of rows.entries()) {
      expect(k).toBe(index)
      const a = (1 - 8 * eta) ** k
      const b = (1 - 2 * eta) ** k
      expect(x).toBeCloseTo(a, 12)
      expect(y).toBeCloseTo(b, 12)
      expect(loss).toBeCloseTo(4 * a * a + b * b, 12)
    }
  }
)

it("captures the initial decrease at the stability boundary and subsequent oscillation", () => {
  expect(
    learningRates.map((eta) => Number(descent(eta)[1]![1].toFixed(2)))
  ).toEqual([0.8, 1.8, 4.25, 8])
  expect(descent(0.25).map((row) => row[2])).toEqual([1, -1, 1, -1, 1, -1])
  expect(descent(0.25)[5]![1]).toBeCloseTo(4.0009765625, 12)
  expect(descent(0.3)[5]![1]).toBeCloseTo(115.7, 1)
})
