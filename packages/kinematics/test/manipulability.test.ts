import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import {
  manipulability,
  manipulabilitySweep,
  tipVelocity,
  unitRates,
} from "../src/manipulability"
import {
  degToRad,
  planar3rTrig,
  type JointAngles,
  type LinkLengths,
} from "../src/planar3r"
import type { Mat4 } from "../src/se3"

it("agrees with the Octave FKinSpace fixture after removing the last link", () => {
  const file = new URL("../fixtures/fk_planar_3r.json", import.meta.url)
  const { cases } = JSON.parse(readFileSync(file, "utf8")) as {
    cases: { lengths: LinkLengths; thetaDeg: JointAngles; T: Mat4 }[]
  }
  const fixed = cases.filter((c) => c.lengths[0] === 1 && c.lengths[1] === 0.8)
  expect(fixed).toHaveLength(60)
  for (const { lengths, thetaDeg, T } of fixed) {
    const { tip } = manipulability(thetaDeg[1])
    // Remove the third link along the tool x axis and rotate the whole
    // chain about the base to put joint 1 at 30 degrees.
    const x = T[0][3] - lengths[2] * T[0][0]
    const y = T[1][3] - lengths[2] * T[1][0]
    const angle = degToRad(30 - thetaDeg[0])
    expect(tip[0]).toBeCloseTo(x * Math.cos(angle) - y * Math.sin(angle), 12)
    expect(tip[1]).toBeCloseTo(x * Math.sin(angle) + y * Math.cos(angle), 12)
  }
})

it.each([
  [0, 0, 1.969772, 0],
  [1, 0.013962, 1.969697, 0.007088],
  [10, 0.138919, 1.962315, 0.070793],
  [45, 0.565685, 1.820669, 0.310702],
  [90, 0.8, 1.397196, 0.572575],
  [135, 0.565685, 0.820669, 0.689298],
  [179, 0.013962, 0.824595, 0.016932],
  [180, 0, 0.824621, 0],
] as const)(
  "matches the signed area factor and ellipse axes at %d degrees",
  (deg, d, large, small) => {
    const { determinant, major, minor } = manipulability(deg)
    expect(determinant).toBeCloseTo(d, 6)
    expect(major).toBeCloseTo(large, 6)
    expect(minor).toBeCloseTo(small, 6)
    const opposite = manipulability(-deg)
    expect(opposite.determinant).toBeCloseTo(-d, 6)
    expect(opposite.major).toBeCloseTo(major, 12)
    expect(opposite.minor).toBeCloseTo(minor, 12)
  }
)

it("the largest area and the roundest sampled ellipse occur at different angles", () => {
  const rows = manipulabilitySweep()
  expect(rows).toHaveLength(361)
  expect(rows.flat().every(Number.isFinite)).toBe(true)
  expect(rows.filter((r) => r[2] === 0).map((r) => r[0])).toEqual([
    -180, 0, 180,
  ])
  expect(rows.filter((r) => r[2] === 0.8).map((r) => r[0])).toEqual([-90, 90])
  const ratios = rows.slice(180).map((r) => r[3]! / r[4]!)
  expect(ratios.indexOf(Math.min(...ratios))).toBe(135)
  expect(ratios[1]).toBeCloseTo(277.88, 2)
  expect(ratios[90]).toBeCloseTo(2.44, 2)
  expect(ratios[135]).toBeCloseTo(1.19, 2)
})

it("both columns predict the measured tip velocity throughout the slider", () => {
  const h = 1e-5
  for (let angle = -180; angle <= 180; angle++) {
    const { jacobian, determinant } = manipulability(angle)
    const [[a, b], [c, d]] = jacobian
    expect(a * d - b * c).toBeCloseTo(determinant, 12)
    for (const phi of [0, 90, 215]) {
      const q = unitRates(phi)
      const tip = (t: number) =>
        planar3rTrig(
          [1, 0.8, 0],
          [degToRad(30) + t * q[0], degToRad(angle) + t * q[1], 0]
        )
      const before = tip(-h)
      const after = tip(h)
      const [x, y] = tipVelocity(jacobian, q)
      expect(x).toBeCloseTo((after.x - before.x) / (2 * h), 8)
      expect(y).toBeCloseTo((after.y - before.y) / (2 * h), 8)
    }
  }
})

it("the full unit circle maps to a perpendicular segment at singular poses", () => {
  for (const angle of [-180, 0, 180]) {
    const { jacobian, tip, minor } = manipulability(angle)
    expect(minor).toBe(0)
    for (let i = 0; i <= 360; i++) {
      const [x, y] = tipVelocity(jacobian, unitRates(i))
      expect(tip[0] * x + tip[1] * y).toBeCloseTo(0, 12)
    }
  }
  expect(manipulability(1e-8).minor).toBeGreaterThan(0)
})
