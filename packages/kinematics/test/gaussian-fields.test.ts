import { expect, it } from "vitest"
import reference from "../fixtures/gaussian-fields.json"
import { derivativesAt, orbitAt } from "../src/gaussian-fields"
it("compares the analytic Hessian and the five-point Laplacian with Octave", () => {
  for (const [x, y, h, ...expected] of reference.spot) {
    const r = derivativesAt(x!, y!, h!)
    ;[r.value, r.dx, r.dy, r.xx, r.xy, r.yy, r.laplace, r.finite].forEach(
      (v, i) => expect(v).toBeCloseTo(expected[i]!, 11)
    )
  }
})
it("distinguishes a zero trace from a flat surface", () => {
  const center = derivativesAt(0, 0, 1)
  expect(center.laplace).toBe(-2)
  expect(center.finite).toBeCloseTo(-1.57388, 5)
  const rim = derivativesAt(1, 1, 1)
  expect(rim.laplace).toBe(0)
  expect(rim.xy).toBeCloseTo(0.36788, 5)
  expect(Math.abs(derivativesAt(0, 0, 0.1).finite + 2)).toBeLessThan(0.005)
})
it("checks projected position and temporal derivative against FKinSpace", () => {
  for (const [offset, degrees, ...expected] of reference.orbit) {
    const r = orbitAt(offset === 1 ? 1 : 0, degrees!)
    ;[r.x, r.y, r.vx, r.vy, r.light, r.rate].forEach((v, i) =>
      expect(v).toBeCloseTo(expected[i]!, 12)
    )
  }
})
