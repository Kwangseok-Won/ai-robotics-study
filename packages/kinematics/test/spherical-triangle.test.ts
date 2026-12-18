import { expect, it } from "vitest"
import { cross3, dot3 } from "../src/matrix-exp"
import { norm3 } from "../src/se3"
import { sphericalPatch } from "../src/spherical-triangle"

it.each([30, 45, 60, 75, 90])(
  "projects three minor great-circle arcs at colatitude %i°",
  (degrees) => {
    const { point, pitch } = sphericalPatch(degrees)
    const north = point(0, 0)
    const a = point(0, 1),
      b = point(1, 1)
    const r = (degrees * Math.PI) / 180
    expect(north[1]).toBe(1)
    expect(dot3(north, a)).toBeCloseTo(Math.cos(r), 12)
    expect(dot3(north, b)).toBeCloseTo(Math.cos(r), 12)
    expect(dot3(a, b)).toBeCloseTo(Math.cos(r) ** 2, 12)
    expect(dot3(cross3(north, a), cross3(north, b))).toBeCloseTo(0, 12)
    expect(
      dot3([0, Math.sin(pitch), Math.cos(pitch)], point(0.5, 2 / 3))
    ).toBeCloseTo(1, 12)
    for (let j = 0; j <= 16; j++) {
      const t = j / 16
      const foot = point(t, 1)
      expect(norm3(foot)).toBeCloseTo(1, 12)
      expect(norm3(point(t, 1 - t))).toBeCloseTo(1, 12)
      expect(dot3(cross3(a, b), foot)).toBeCloseTo(0, 12)
      expect(dot3(cross3(north, a), point(0, t))).toBeCloseTo(0, 12)
      expect(dot3(cross3(north, b), point(1, t))).toBeCloseTo(0, 12)
      expect(foot[2]).toBeGreaterThan(0)
    }
  }
)
