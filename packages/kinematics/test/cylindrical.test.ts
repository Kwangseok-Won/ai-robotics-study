import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import {
  cartesianToCylindrical,
  cylindricalToCartesian,
  cylindricalVelocity,
} from "../src/cylindrical"
import { degToRad, radToDeg } from "../src/planar3r"

type Triple = [number, number, number]
const reference: {
  r: number
  deg: number
  z: number
  dr: number
  degPerSec: number
  dz: number
  point: Triple
  velocity: Triple
}[] = JSON.parse(
  readFileSync(new URL("../fixtures/cylindrical.json", import.meta.url), "utf8")
)

const printed = (n: number) => Number(n.toFixed(4))

describe("cylindrical position and RPP tip velocity", () => {
  it.each(reference)(
    "matches Octave FKinSpace and JacobianSpace at ($r, $deg°, $z)",
    ({ r, deg, z, dr, degPerSec, dz, point, velocity }) => {
      const theta = degToRad(deg)
      const p = cylindricalToCartesian(r, theta, z)
      const v = cylindricalVelocity(r, theta, dr, degToRad(degPerSec), dz)
      expect(p.x).toBeCloseTo(point[0], 12)
      expect(p.y).toBeCloseTo(point[1], 12)
      expect(p.z).toBeCloseTo(point[2], 12)
      expect(v.x).toBeCloseTo(velocity[0], 12)
      expect(v.y).toBeCloseTo(velocity[1], 12)
      expect(v.z).toBeCloseTo(velocity[2], 12)
    }
  )

  it("keeps the horizontal projection when changing height or adding one turn", () => {
    for (const z of [1.5, -1.5]) {
      for (const deg of [60, -300]) {
        const p = cylindricalToCartesian(2, degToRad(deg), z)
        expect([p.x, p.y, p.z].map(printed)).toEqual([1, 1.7321, z])
        expect(Math.hypot(p.x, p.y, p.z)).toBeCloseTo(2.5, 12)
        expect(cartesianToCylindrical(p.x, p.y, z).theta).toBeCloseTo(
          Math.PI / 3,
          12
        )
      }
    }
  })

  it("reproduces the OpenStax example in the second quadrant", () => {
    const p = cylindricalToCartesian(4, (2 * Math.PI) / 3, -2)
    expect(p.x).toBeCloseTo(-2, 12)
    expect(p.y).toBeCloseTo(2 * Math.sqrt(3), 12)
    expect(p.z).toBe(-2)
  })

  it("recovers a negative azimuth and its positive equivalent", () => {
    const p = cylindricalToCartesian(2, -Math.PI / 3, 1)
    expect(p.x).toBeCloseTo(1, 12)
    expect(p.y).toBeCloseTo(-Math.sqrt(3), 12)
    expect(p.z).toBe(1)
    const q = cartesianToCylindrical(1, -Math.sqrt(3), 1)
    expect(q.r).toBeCloseTo(2, 12)
    expect(q.theta).toBeCloseTo(-Math.PI / 3, 12)
    expect(q.z).toBe(1)

    const example = cartesianToCylindrical(1, -3, 5)
    expect(example.r).toBeCloseTo(Math.sqrt(10), 12)
    expect(printed(radToDeg(example.theta!))).toBe(-71.5651)
    expect(printed(example.theta! + 2 * Math.PI)).toBe(5.0341)
    expect(example.z).toBe(5)
  })

  it("recovers both rear quadrants and chooses +pi at the branch cut", () => {
    for (const [x, y, z, deg] of [
      [-1, 1, -2, 135],
      [-1, -1, 2, -135],
      [-1, 0, 1, 180],
      [-1, -0, 1, 180],
      [1, -0, 1, 0],
      [0, 1e-18, 0, 90],
    ] as const) {
      const q = cartesianToCylindrical(x, y, z)
      expect(q.r).toBe(Math.hypot(x, y))
      expect(q.z).toBe(z)
      expect(radToDeg(q.theta!)).toBe(deg)
    }
    expect(printed(cartesianToCylindrical(-1, 1, -2).r)).toBe(1.4142)
    for (const deg of [-360, -180, 180, 360]) {
      const p = cylindricalToCartesian(2, degToRad(deg), 0)
      expect(p.y).toBe(0)
      expect(cartesianToCylindrical(p.x, p.y, 0).theta).toBe(
        Math.abs(deg) === 180 ? Math.PI : 0
      )
    }
  })

  it("cannot recover an azimuth anywhere on the axis", () => {
    for (const z of [-1.5, 0, 1.5]) {
      for (const deg of [0, 60, -90, 180]) {
        const p = cylindricalToCartesian(0, degToRad(deg), z)
        expect(p).toEqual({ x: 0, y: 0, z })
        expect(cartesianToCylindrical(p.x, p.y, z)).toEqual({
          r: 0,
          theta: null,
          z,
        })
      }
    }
  })

  it("distinguishes the arc from the straight displacement after one second", () => {
    const theta = Math.PI / 3
    const omega = Math.PI / 6
    for (const [r, vx, vy, speed, chord] of [
      [2, -0.9069, 0.5236, 1.0472, 1.0353],
      [4, -1.8138, 1.0472, 2.0944, 2.0706],
    ] as const) {
      const v = cylindricalVelocity(r, theta, 0, omega, 0)
      expect([v.x, v.y, v.z].map(printed)).toEqual([vx, vy, 0])
      expect(printed(Math.hypot(v.x, v.y, v.z))).toBe(speed)
      const p = cylindricalToCartesian(r, theta, 1.5)
      const q = cylindricalToCartesian(r, theta + omega, 1.5)
      expect(printed(r * omega)).toBe(speed)
      expect(printed(Math.hypot(q.x - p.x, q.y - p.y))).toBe(chord)
      expect(printed(2 * r * Math.sin(omega / 2))).toBe(chord)
    }
  })

  it("matches the tangential speed throughout the radius sweep", () => {
    const omega = Math.PI / 6
    let worst = 0
    for (let i = 0; i <= 40; i++) {
      const r = i / 10
      for (let deg = -360; deg <= 360; deg += 5) {
        const theta = degToRad(deg)
        const p = cylindricalToCartesian(r, theta, 1.5)
        const v = cylindricalVelocity(r, theta, 0, omega, 0)
        worst = Math.max(
          worst,
          Math.abs(Math.hypot(v.x, v.y) - r * omega),
          Math.abs(p.x * v.x + p.y * v.y)
        )
      }
    }
    expect(worst).toBeLessThan(1e-12)
  })

  it("rejects signed radii and nonfinite inputs", () => {
    expect(() => cylindricalToCartesian(-1, 0, 0)).toThrow(RangeError)
    expect(() => cylindricalToCartesian(1, NaN, 0)).toThrow(RangeError)
    expect(() => cylindricalToCartesian(1, 0, Infinity)).toThrow(RangeError)
    expect(() => cartesianToCylindrical(1, 0, -Infinity)).toThrow(RangeError)
    expect(() => cylindricalVelocity(-1, 0, 0, 1, 0)).toThrow(RangeError)
    expect(() => cylindricalVelocity(1, 0, 0, NaN, 1)).toThrow(RangeError)
  })
})
