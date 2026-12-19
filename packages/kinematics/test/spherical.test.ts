import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { cylindricalToCartesian } from "../src/cylindrical"
import { degToRad, radToDeg } from "../src/planar3r"
import {
  cartesianToSpherical,
  sphericalToCartesian,
  sphericalVelocity,
} from "../src/spherical"

type Triple = [number, number, number]
const reference: {
  rho: number
  thetaDeg: number
  phiDeg: number
  drho: number
  dthetaDeg: number
  dphiDeg: number
  point: Triple
  velocity: Triple
}[] = JSON.parse(
  readFileSync(new URL("../fixtures/spherical.json", import.meta.url), "utf8")
)
const printed = (n: number) => Number(n.toFixed(4))

describe("spherical position and RRP tip velocity", () => {
  it.each(reference)(
    "matches Octave FKinSpace and JacobianSpace at ($rho, $thetaDeg°, $phiDeg°)",
    ({ rho, thetaDeg, phiDeg, drho, dthetaDeg, dphiDeg, point, velocity }) => {
      const theta = degToRad(thetaDeg)
      const phi = degToRad(phiDeg)
      const p = sphericalToCartesian(rho, theta, phi)
      const v = sphericalVelocity(
        rho,
        theta,
        phi,
        drho,
        degToRad(dthetaDeg),
        degToRad(dphiDeg)
      )
      expect(p.x).toBeCloseTo(point[0], 12)
      expect(p.y).toBeCloseTo(point[1], 12)
      expect(p.z).toBeCloseTo(point[2], 12)
      expect(v.x).toBeCloseTo(velocity[0], 12)
      expect(v.y).toBeCloseTo(velocity[1], 12)
      expect(v.z).toBeCloseTo(velocity[2], 12)
    }
  )

  it("preserves the cylindrical lesson's point and changes the radius convention", () => {
    const p = cylindricalToCartesian(2, Math.PI / 3, 1.5)
    const q = cartesianToSpherical(p.x, p.y, p.z)
    expect(q.rho).toBeCloseTo(2.5, 12)
    expect(q.theta).toBeCloseTo(Math.PI / 3, 12)
    expect(q.phi).toBeCloseTo(Math.atan2(2, 1.5), 12)
    expect(printed(radToDeg(q.phi!))).toBe(53.1301)
  })

  it("distinguishes the azimuth from the angle down from +z", () => {
    for (const [rho, theta, phi, x, y, z] of [
      [4, 60, 30, 1, Math.sqrt(3), 2 * Math.sqrt(3)],
      [4, 60, 90, 2, 2 * Math.sqrt(3), 0],
      [4, 60, 150, 1, Math.sqrt(3), -2 * Math.sqrt(3)],
      [8, 60, 30, 2, 2 * Math.sqrt(3), 4 * Math.sqrt(3)],
      [2, -150, 30, -Math.sqrt(3) / 2, -0.5, Math.sqrt(3)],
    ] as const) {
      const p = sphericalToCartesian(rho, degToRad(theta), degToRad(phi))
      expect(p.x).toBeCloseTo(x, 12)
      expect(p.y).toBeCloseTo(y, 12)
      expect(p.z).toBeCloseTo(z, 12)
    }
  })

  it("recovers the lesson's inverse examples on both sides of the equator", () => {
    for (const [x, y, z, rho, theta, phi] of [
      [-2, 0, -2, 2.8284, 180, 135],
      [-1, 1, -Math.sqrt(2), 2, 135, 135],
      [-1, 1, Math.sqrt(6), 2.8284, 135, 30],
      [1, 1, 1, 1.7321, 45, 54.7356],
      [-1, -1, 0, 1.4142, -135, 90],
    ] as const) {
      const q = cartesianToSpherical(x, y, z)
      expect(
        [q.rho, radToDeg(q.theta!), radToDeg(q.phi!)].map(printed)
      ).toEqual([rho, theta, phi])
      const p = sphericalToCartesian(q.rho, q.theta!, q.phi!)
      expect(p.x).toBeCloseTo(x, 12)
      expect(p.y).toBeCloseTo(y, 12)
      expect(p.z).toBeCloseTo(z, 12)
    }
  })

  it("does not infer missing directions at the origin or either pole", () => {
    for (const theta of [0, Math.PI / 3, -Math.PI]) {
      expect(sphericalToCartesian(0, theta, Math.PI)).toEqual({
        x: 0,
        y: 0,
        z: 0,
      })
      expect(sphericalToCartesian(4, theta, 0)).toEqual({ x: 0, y: 0, z: 4 })
      expect(sphericalToCartesian(3, theta, Math.PI)).toEqual({
        x: 0,
        y: 0,
        z: -3,
      })
    }
    expect(cartesianToSpherical(0, 0, 0)).toEqual({
      rho: 0,
      theta: null,
      phi: null,
    })
    expect(cartesianToSpherical(0, 0, 4)).toEqual({
      rho: 4,
      theta: null,
      phi: 0,
    })
    expect(cartesianToSpherical(0, 0, -3)).toEqual({
      rho: 3,
      theta: null,
      phi: Math.PI,
    })
    const near = cartesianToSpherical(0, 1e-18, 1)
    expect(near.theta).toBe(Math.PI / 2)
    expect(near.phi).toBeGreaterThan(0)
  })

  it("measures speed along a parallel using its horizontal radius", () => {
    for (const [tilt, speed] of [
      [0, 0],
      [30, 1.0472],
      [90, 2.0944],
      [150, 1.0472],
      [180, 0],
    ] as const) {
      const v = sphericalVelocity(
        4,
        Math.PI / 3,
        degToRad(tilt),
        0,
        Math.PI / 6,
        0
      )
      expect(printed(Math.hypot(v.x, v.y, v.z))).toBe(speed)
    }
  })

  it("round-trips the entire tilt sweep and resolves mixed rates into orthogonal components", () => {
    let worst = 0
    for (const thetaDeg of [-360, -180, -125, -90, 0, 60, 135, 180, 360]) {
      const theta = degToRad(thetaDeg)
      for (let tilt = 0; tilt <= 180; tilt++) {
        const rho = 4
        const phi = degToRad(tilt)
        const p = sphericalToCartesian(rho, theta, phi)
        const q = cartesianToSpherical(p.x, p.y, p.z)
        const point = sphericalToCartesian(q.rho, q.theta ?? 0, q.phi!)
        const v = sphericalVelocity(
          rho,
          theta,
          phi,
          0.5,
          Math.PI / 6,
          -Math.PI / 4
        )
        const speed = Math.hypot(
          0.5,
          (rho * Math.sin(phi) * Math.PI) / 6,
          (rho * Math.PI) / 4
        )
        worst = Math.max(
          worst,
          Math.abs(rho - q.rho),
          Math.abs(phi - q.phi!),
          Math.hypot(point.x - p.x, point.y - p.y, point.z - p.z),
          Math.abs(Math.hypot(v.x, v.y, v.z) - speed)
        )
      }
    }
    expect(worst).toBeLessThan(1e-12)
  })

  it("rejects negative distance, invalid polar angles and nonfinite coordinates or rates", () => {
    expect(() => sphericalToCartesian(-1, 0, 0)).toThrow(RangeError)
    expect(() => sphericalToCartesian(1, Infinity, 0)).toThrow(RangeError)
    for (const phi of [-0.1, Math.PI + 0.1, NaN]) {
      expect(() => sphericalToCartesian(1, 0, phi)).toThrow(RangeError)
    }
    expect(() => cartesianToSpherical(NaN, 0, 0)).toThrow(RangeError)
    expect(() => sphericalVelocity(1, 0, 0, 0, 0, NaN)).toThrow(RangeError)
  })
})
