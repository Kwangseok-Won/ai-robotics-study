import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import {
  degToRad,
  planar3rJointPoints,
  planar3rPoE,
  planar3rTrig,
  wrapToPi,
  type JointAngles,
  type LinkLengths,
  type Mat4,
} from "../src/index"

interface FixtureCase {
  lengths: LinkLengths
  thetaDeg: [number, number, number]
  T: Mat4
}

const here = dirname(fileURLToPath(import.meta.url))
const fixture = JSON.parse(
  readFileSync(join(here, "..", "fixtures", "fk_planar_3r.json"), "utf8")
) as { octaveVersion: string; cases: FixtureCase[] }

const toRad = (deg: [number, number, number]): JointAngles => [
  degToRad(deg[0]),
  degToRad(deg[1]),
  degToRad(deg[2]),
]

describe("planar 3R forward kinematics", () => {
  it("has reference cases from Octave", () => {
    expect(fixture.cases.length).toBe(120)
  })

  it("product of exponentials matches FKinSpace run in Octave", () => {
    for (const c of fixture.cases) {
      const t = planar3rPoE(c.lengths, toRad(c.thetaDeg))
      const expected = c.T.flat()
      t.flat().forEach((v, k) => {
        expect(Math.abs(v - expected[k]!)).toBeLessThan(1e-12)
      })
    }
  })

  it("trigonometric equations 4.1 to 4.3 match the product of exponentials", () => {
    for (const c of fixture.cases) {
      const theta = toRad(c.thetaDeg)
      const pose = planar3rTrig(c.lengths, theta)
      const t = planar3rPoE(c.lengths, theta)
      expect(Math.abs(pose.x - t[0][3])).toBeLessThan(1e-12)
      expect(Math.abs(pose.y - t[1][3])).toBeLessThan(1e-12)
      expect(Math.abs(Math.cos(pose.phi) - t[0][0])).toBeLessThan(1e-12)
      expect(Math.abs(Math.sin(pose.phi) - t[1][0])).toBeLessThan(1e-12)
    }
  })

  it("the drawn tip is the end-effector position", () => {
    for (const c of fixture.cases) {
      const tip = planar3rJointPoints(c.lengths, toRad(c.thetaDeg))[3]!
      expect(Math.abs(tip[0] - c.T[0][3])).toBeLessThan(1e-12)
      expect(Math.abs(tip[1] - c.T[1][3])).toBeLessThan(1e-12)
    }
  })

  it("home position is the arm stretched along x", () => {
    const t = planar3rPoE([1, 0.8, 0.4], [0, 0, 0])
    expect(t[0][3]).toBeCloseTo(2.2, 12)
    expect(t[1][3]).toBeCloseTo(0, 12)
  })

  it("example pose matches the Octave and Scilab output quoted in the lesson", () => {
    // content/lessons/forward-kinematics-3r.mdx: x = 1.4595, y = 1.3763, phi = 15 deg.
    const t = planar3rPoE([1, 0.8, 0.4], toRad([30, 45, -60]))
    expect(t[0][3].toFixed(4)).toBe("1.4595")
    expect(t[1][3].toFixed(4)).toBe("1.3763")
    expect(t[0][0].toFixed(4)).toBe("0.9659")
    expect(t[1][0].toFixed(4)).toBe("0.2588")
  })
})

describe("wrapToPi", () => {
  it("maps angles to (-pi, pi]", () => {
    expect(wrapToPi(Math.PI)).toBe(Math.PI)
    expect(wrapToPi(-Math.PI)).toBe(Math.PI)
    expect(wrapToPi(3 * Math.PI)).toBeCloseTo(Math.PI, 12)
    expect(wrapToPi(-1.5 * Math.PI)).toBeCloseTo(0.5 * Math.PI, 12)
    expect(wrapToPi(0.25)).toBe(0.25)
  })
})
