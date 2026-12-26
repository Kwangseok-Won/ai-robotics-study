import { expect, it } from "vitest"
import reference from "../fixtures/jacobian-lab.json"
import { jacobianTable, solveJacobian } from "../src/jacobian-lab"

it("matches Modern Robotics tip kinematics and Octave augmented least squares", () => {
  for (const row of reference.cases) {
    const r = solveJacobian(row.degrees, row.lambda)
    const actual = [
      r.x,
      r.y,
      r.j11,
      r.j12,
      r.j21,
      r.j22,
      r.det,
      r.damped1,
      r.damped2,
      r.vx,
      r.vy,
      r.error,
      r.dampedNorm,
    ]
    const expected = [
      ...row.p,
      ...row.J.flat(),
      row.det,
      ...row.damped,
      ...row.achieved,
      row.error,
      Math.hypot(...row.damped),
    ]
    expect(actual.length).toBe(expected.length)
    actual.forEach((x, i) => expect(x).toBeCloseTo(expected[i]!, 10))
    if (!row.exact.length) {
      expect([r.exact1, r.exact2, r.exactNorm]).toEqual([null, null, null])
    } else {
      expect(r.exact1).toBeCloseTo(row.exact[0]!, 10)
      expect(r.exact2).toBeCloseTo(row.exact[1]!, 10)
      expect(r.exactNorm).toBeCloseTo(Math.hypot(...row.exact), 10)
    }
  }
})

it("maps both exact rates to a rightward speed and preserves signed area", () => {
  for (let angle = -150; angle <= 150; angle++) {
    const r = solveJacobian(angle)
    const q = (angle * Math.PI) / 180
    expect(Math.hypot(r.x - 1, r.y)).toBeCloseTo(1, 12)
    expect(r.det).toBeCloseTo(Math.sin(q), 12)
    expect(r.j11 * r.j22 - r.j12 * r.j21).toBeCloseTo(r.det, 12)
    // Each column is a 90 degree rotation of the radius from that joint.
    expect([r.j11, r.j12, r.j21]).toEqual([-r.y, -r.y, r.x])
    expect(r.j22).toBeCloseTo(r.x - 1, 12)
    if (angle === 0) continue
    expect(r.j11 * r.exact1! + r.j12 * r.exact2!).toBeCloseTo(0.1, 12)
    expect(r.j21 * r.exact1! + r.j22 * r.exact2!).toBeCloseTo(0, 12)
  }
})

it("avoids inverting the straight arm and returns the minimum-cost command", () => {
  const r = solveJacobian(0)
  expect(r.exact1).toBeNull()
  expect(r.exact2).toBeNull()
  expect(r.exactNorm).toBeNull()
  expect(r.dampedNorm).toBe(0)
  expect(r.error).toBe(0.1)
  for (const lambda of [0, -0.1, Infinity, NaN]) {
    expect(() => solveJacobian(0, lambda)).toThrow(RangeError)
  }
})

it("reproduces the angle and damping edits suggested in the lesson", () => {
  const base = solveJacobian(5)
  expect(base.exact1).toBeCloseTo(1.14301, 5)
  expect(base.exact2).toBeCloseTo(-2.29038, 5)
  expect(base.damped1).toBeCloseTo(0.14917, 5)
  expect(base.damped2).toBeCloseTo(-0.30346, 5)
  expect(base.vx).toBeCloseTo(0.01345, 5)
  expect(base.vy).toBeCloseTo(-0.00453, 5)
  expect(base.error).toBeCloseTo(0.08667, 5)
  expect(solveJacobian(90).exact2).toBe(-0.1)
  expect(solveJacobian(-90).exact2).toBe(0.1)
  const mild = solveJacobian(5, 0.01)
  const strong = solveJacobian(5, 0.5)
  expect(mild.error).toBeCloseTo(0.00616, 5)
  expect(strong.error).toBeCloseTo(0.09926, 5)
  expect(mild.dampedNorm).toBeGreaterThan(base.dampedNorm)
  expect(strong.dampedNorm).toBeLessThan(base.dampedNorm)
})

it("verifies each table row against the normal equations at three damping levels", () => {
  for (const lambda of [0.01, 0.1, 0.5]) {
    const rows = jacobianTable(lambda)
    expect(rows).toHaveLength(91)
    rows.forEach((row, i) => {
      expect(row).toHaveLength(8)
      const [angle, det, a, b, norm, vx, vy, error] = row
      expect(angle).toBe(i)
      const s = Math.sin((i * Math.PI) / 180)
      const c = Math.cos((i * Math.PI) / 180)
      expect(det).toBeCloseTo(s, 12)
      expect(norm).toBeCloseTo(Math.hypot(a, b), 12)
      expect(vx).toBeCloseTo(-s * a - s * b, 12)
      expect(vy).toBeCloseTo(a + c * (a + b), 12)
      expect(error).toBeCloseTo(Math.hypot(vx - 0.1, vy), 12)
      expect(-s * (vx - 0.1) + (1 + c) * vy + lambda ** 2 * a).toBeCloseTo(
        0,
        12
      )
      expect(-s * (vx - 0.1) + c * vy + lambda ** 2 * b).toBeCloseTo(0, 12)
    })
  }
})

it("bounds the rate and checks the trade-off at all 50 damping settings", () => {
  // Each SVD gain satisfies sigma / (sigma² + lambda²) <= 1 / (2 lambda).
  for (let degrees = 0; degrees <= 90; degrees++) {
    let previousRate = Infinity
    let previousError = 0
    for (let i = 1; i <= 50; i++) {
      const lambda = i / 100
      const { dampedNorm, error } = solveJacobian(degrees, lambda)
      expect(dampedNorm).toBeLessThanOrEqual(0.1 / (2 * lambda) + 1e-12)
      expect(dampedNorm).toBeLessThanOrEqual(previousRate)
      expect(error).toBeGreaterThanOrEqual(previousError)
      expect(error).toBeLessThanOrEqual(0.1)
      previousRate = dampedNorm
      previousError = error
    }
  }
})
