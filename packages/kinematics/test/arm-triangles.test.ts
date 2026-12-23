import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import {
  ARM,
  OFFSET_LINK,
  SHORT_ARM,
  cosineOpposite,
  elbowByHalfAngle,
  elbowByIncircle,
  elbowNearEdge,
  elbowSlope,
  elbowSpeedOnLine,
  forward,
  gap,
  gripperHeight,
  halfAngleRoots,
  heightAngles,
  offsetShoulder,
  oneCosine,
  reach,
  shoulderAngle,
  shoulderRule,
  triangleAngles,
  twoPostures,
  type Point,
} from "../src/arm-triangles"

const fixture = JSON.parse(
  readFileSync(
    new URL("../fixtures/arm-triangles.json", import.meta.url),
    "utf8"
  )
) as {
  triangles: number[][]
  postures: number[][]
  slopes: number[][]
  speeds: number[][]
  heights: (number | null)[][]
  offset: number[]
  boom: number[][]
}

const DEG = Math.PI / 180
const deg = (radians: number, digits = 1) => (radians / DEG).toFixed(digits)
const { l1, l2 } = ARM
const cupAt = (d: number, direction: number): Point => [
  d * Math.cos(direction * DEG),
  d * Math.sin(direction * DEG),
]

describe("Octave reference", () => {
  it.each(fixture.triangles)(
    "gives the angles of the inscribed circle for the sides %d, %d, %d",
    (a, b, c, A, B, C) => {
      const angles = triangleAngles(a!, b!, c!)!
      expect(angles[0]).toBeCloseTo(A!, 12)
      expect(angles[1]).toBeCloseTo(B!, 12)
      expect(angles[2]).toBeCloseTo(C!, 12)
      expect(angles[0] + angles[1] + angles[2]).toBeCloseTo(Math.PI, 12)
    }
  )

  it.each(fixture.postures)(
    "finds both postures of the arm %d, %d for the target (%d, %d)",
    (a, b, x, y, r1, r2, f1, f2) => {
      const both = twoPostures(a!, b!, [x!, y!])!
      // The reference comes from root finding with a tolerance of 1e-15 on the angle.
      expect(both.righty.theta1).toBeCloseTo(r1!, 10)
      expect(both.righty.theta2).toBeCloseTo(r2!, 10)
      expect(both.lefty.theta1).toBeCloseTo(f1!, 10)
      expect(both.lefty.theta2).toBeCloseTo(f2!, 10)
      for (const posture of [both.righty, both.lefty])
        expect(gap(forward(a!, b!, posture).hand, [x!, y!])).toBeLessThan(1e-12)
    }
  )

  it.each(fixture.slopes)(
    "turns the elbow as the Jacobian says at d = %d",
    (d, slope, next) => {
      // 9 digits relative: the Jacobian is nearly singular at the last rows.
      expect(elbowSlope(l1, l2, d!) / slope!).toBeCloseTo(1, 9)
      const turn =
        reach(l1, l2, d!).theta2 -
        reach(l1, l2, Math.min(d! + 0.001, l1 + l2)).theta2
      expect(turn).toBeCloseTo(next!, 9)
    }
  )

  it.each(fixture.speeds)(
    "turns the elbow at the speed of the Jacobian on the line %d at %d",
    (line, along, rate) => {
      expect(elbowSpeedOnLine(l1, l2, line!, along!, 0.1) / rate!).toBeCloseTo(
        1,
        9
      )
    }
  )

  it.each(fixture.heights)(
    "finds every angle with the height %d",
    (h, count, q1, q2, t1, t2) => {
      const { a, b } = OFFSET_LINK
      const angles = heightAngles(a, b, h!)
      expect(angles.length).toBe(count)
      const found = [q1, q2].filter((q): q is number => q !== null)
      angles.forEach((q, i) => expect(q).toBeCloseTo(found[i]!, 10))
      const { roots } = halfAngleRoots(a, b, h!)
      const expected = [t1, t2].filter((t): t is number => t !== null)
      expect(roots.length).toBe(expected.length)
      roots.forEach((t, i) => expect(t).toBeCloseTo(expected[i]!, 10))
    }
  )

  it("finds both shoulder angles of the arm with an offset", () => {
    const [px, py, d1, low, high] = fixture.offset as [
      number,
      number,
      number,
      number,
      number,
    ]
    const answer = offsetShoulder([px, py], d1)!
    expect(answer.lefty).toBeCloseTo(low, 10)
    expect(answer.righty).toBeCloseTo(high, 10)
  })

  it.each(fixture.boom)(
    "gives the boom angle for a cylinder between pivots at %d and %d",
    (near, far, angle, cylinder) => {
      expect(triangleAngles(cylinder!, near!, far!)![0]).toBeCloseTo(angle!, 10)
    }
  )
})

describe("the triangle of the arm", () => {
  it("has no triangle outside the ring and a line on its edges", () => {
    expect(reach(l1, l2, 0.56).state).toBe("far")
    expect(reach(l1, l2, 0.04).state).toBe("near")
    expect(reach(l1, l2, 0.55).state).toBe("inside")
    expect(reach(l1, l2, 0.05).state).toBe("inside")
    expect(reach(l1, l2, 0.55).theta2).toBeCloseTo(0, 6)
    expect(reach(l1, l2, 0.05).theta2).toBeCloseTo(Math.PI, 6)
    expect(triangleAngles(0.3, 0.25, 0.56)).toBeNull()
    expect(twoPostures(l1, l2, [0.56, 0])).toBeNull()
  })

  it("keeps the elbow angle when the target turns about the shoulder", () => {
    const first = twoPostures(l1, l2, cupAt(0.4, 0))!
    for (let direction = -180; direction <= 180; direction += 5) {
      const now = twoPostures(l1, l2, cupAt(0.4, direction))!
      expect(now.righty.theta2).toBeCloseTo(first.righty.theta2, 12)
      expect(now.alpha).toBeCloseTo(first.alpha, 12)
    }
  })

  it("agrees on alpha with all three rules unless alpha is obtuse", () => {
    for (let d = 0.06; d < 0.55; d += 0.01) {
      const alpha = shoulderAngle("arccos", l1, l2, d)
      expect(shoulderAngle("atan2", l1, l2, d)).toBeCloseTo(alpha, 10)
      // L1 > L2: the angle opposite the shorter side is acute.
      expect(shoulderAngle("arcsin", l1, l2, d)).toBeCloseTo(alpha, 10)
    }
    const edge = Math.sqrt(SHORT_ARM.l2 ** 2 - SHORT_ARM.l1 ** 2)
    for (let d = 0.21; d < 0.4; d += 0.01) {
      const alpha = shoulderAngle("arccos", SHORT_ARM.l1, SHORT_ARM.l2, d)
      expect(shoulderAngle("atan2", SHORT_ARM.l1, SHORT_ARM.l2, d)).toBeCloseTo(
        alpha,
        10
      )
      const sine = shoulderAngle("arcsin", SHORT_ARM.l1, SHORT_ARM.l2, d)
      expect(sine).toBeCloseTo(d < edge ? Math.PI - alpha : alpha, 10)
    }
  })

  it("gives the same elbow angle from the half-angle form and the inscribed circle", () => {
    for (let d = 0.06; d <= 0.55; d += 0.001) {
      const { theta2 } = reach(l1, l2, Math.min(d, 0.55))
      expect(elbowByHalfAngle(l1, l2, Math.min(d, 0.55))).toBeCloseTo(theta2, 6)
      expect(elbowByIncircle(l1, l2, Math.min(d, 0.55))).toBeCloseTo(theta2, 6)
    }
  })

  it("has its largest height where the single cosine peaks", () => {
    const { a, b } = OFFSET_LINK
    const { amplitude, peak } = oneCosine(a, b)
    expect(gripperHeight(a, b, peak)).toBeCloseTo(amplitude, 14)
    for (let q = -Math.PI; q < Math.PI; q += 0.01)
      expect(gripperHeight(a, b, q)).toBeCloseTo(
        amplitude * Math.cos(q - peak),
        14
      )
    expect(heightAngles(a, b, amplitude)).toHaveLength(1)
    expect(heightAngles(a, b, amplitude + 1e-6)).toHaveLength(0)
  })
})

describe("numbers quoted in the arm-triangles lesson", () => {
  it("exercise 1: 40 cm gives an elbow angle of 87.1 degrees in every direction", () => {
    const tri = reach(l1, l2, 0.4)
    expect(tri.cosBeta.toFixed(2)).toBe("-0.05")
    expect(deg(tri.beta)).toBe("92.9")
    expect(deg(tri.theta2)).toBe("87.1")
    expect(deg(tri.alpha)).toBe("38.6")
    expect(deg(tri.atTarget)).toBe("48.5")
    expect(cosineOpposite(0.3, 0.4, 0.25).toFixed(5)).toBe("0.78125")
    expect(deg(twoPostures(l1, l2, cupAt(0.4, 30))!.righty.theta1)).toBe("-8.6")
    expect(deg(twoPostures(l1, l2, cupAt(0.4, 120))!.righty.theta1)).toBe(
      "81.4"
    )
    expect(deg(reach(l1, l2, 0.5).theta2)).toBe("49.5")
    expect(deg(reach(l1, l2, 0.5).beta)).toBe("130.5")
    expect(reach(l1, l2, 0.5).cosBeta.toFixed(2)).toBe("-0.65")
    expect(deg(reach(l1, l2, 0.55).theta2)).toBe("0.0")
    expect(deg(reach(l1, l2, 0.05).theta2)).toBe("180.0")
    expect(reach(l1, l2, 0.56).cosBeta.toFixed(3)).toBe("-1.074")
    expect(reach(l1, l2, 0.04).cosBeta.toFixed(3)).toBe("1.006")
  })

  it("exercise 2: the two postures and the arcsine that misses", () => {
    const both = twoPostures(l1, l2, cupAt(0.4, 30))!
    expect([both.righty.theta1, both.righty.theta2].map((q) => deg(q))).toEqual(
      ["-8.6", "87.1"]
    )
    expect([both.lefty.theta1, both.lefty.theta2].map((q) => deg(q))).toEqual([
      "68.6",
      "-87.1",
    ])
    const { l1: s1, l2: s2 } = SHORT_ARM
    const miss = (d: number) => {
      const cup = cupAt(d, 100)
      const wrong = shoulderAngle("arcsin", s1, s2, d)
      const { theta2 } = reach(s1, s2, d)
      return gap(
        forward(s1, s2, { theta1: 100 * DEG - wrong, theta2 }).hand,
        cup
      )
    }
    expect(deg(shoulderAngle("arccos", s1, s2, 0.25))).toBe("110.5")
    expect(deg(shoulderAngle("atan2", s1, s2, 0.25))).toBe("110.5")
    expect(deg(shoulderAngle("arcsin", s1, s2, 0.25))).toBe("69.5")
    expect((100 * miss(0.25)).toFixed(1)).toBe("17.5")
    expect(deg(shoulderAngle("arccos", s1, s2, 0.28))).toBe("91.6")
    expect(deg(shoulderAngle("arcsin", s1, s2, 0.28))).toBe("88.4")
    expect((100 * miss(0.28)).toFixed(1)).toBe("1.6")
    expect(deg(shoulderAngle("arccos", s1, s2, 0.29))).toBe("85.9")
    expect(deg(shoulderAngle("arcsin", s1, s2, 0.29))).toBe("85.9")
    expect(Math.sqrt(s2 ** 2 - s1 ** 2).toFixed(3)).toBe("0.283")
  })

  it("exercise 3: the last millimetre turns the elbow by 6.9 degrees", () => {
    const next = (d: number) =>
      deg(reach(l1, l2, d).theta2 - reach(l1, l2, d + 0.001).theta2, 2)
    expect(next(0.4)).toBe("0.31")
    expect(next(0.54)).toBe("1.13")
    expect(next(0.549)).toBe("6.94")
    expect(deg(reach(l1, l2, 0.54).theta2)).toBe("22.0")
    expect(deg(reach(l1, l2, 0.549).theta2)).toBe("6.9")
    expect((-reach(l1, l2, 0.551).cosBeta).toFixed(4)).toBe("1.0073")
    expect((elbowSlope(l1, l2, 0.4) / DEG / 1000).toFixed(2)).toBe("-0.31")
    expect(deg(elbowNearEdge(l1, l2, 0.001), 2)).toBe("6.94")
  })

  it("exercise 4: heights of the gripper and the half turn that the quadratic loses", () => {
    const { a, b } = OFFSET_LINK
    const { amplitude, peak } = oneCosine(a, b)
    expect(amplitude.toFixed(4)).toBe("0.4123")
    expect(deg(peak)).toBe("76.0")
    const angles = (h: number) => heightAngles(a, b, h).map((q) => deg(q))
    expect(angles(0.45)).toEqual([])
    expect(angles(0.4)).toEqual(["61.9", "90.0"])
    expect(angles(0.3)).toEqual(["32.6", "119.3"])
    expect(angles(-0.1)).toEqual(["-28.1", "180.0"])
    const lost = halfAngleRoots(a, b, -0.1)
    expect(lost.losesHalfTurn).toBe(true)
    expect(lost.roots.map((t) => t.toFixed(2))).toEqual(["-0.25"])
    expect(lost.angles.map((q) => deg(q))).toEqual(["-28.1"])
    const kept = halfAngleRoots(a, b, 0.3)
    expect(kept.coefficients.map((c) => c.toFixed(1))).toEqual([
      "0.4",
      "-0.8",
      "0.2",
    ])
    expect(kept.roots.map((t) => t.toFixed(3))).toEqual(["0.293", "1.707"])
  })

  it("the shoulder offset of page 223: the printed second angle is 90 degrees off", () => {
    const answer = offsetShoulder([0.3, 0.2], 0.1)!
    expect(deg(answer.righty)).toBe("17.6")
    expect(deg(answer.lefty)).toBe("-130.2")
    expect(deg(answer.printedLefty)).toBe("139.8")
    const miss = (q: number) => 0.2 * Math.cos(q) - 0.3 * Math.sin(q) - 0.1
    expect(Math.abs(miss(answer.lefty))).toBeLessThan(1e-12)
    expect(Math.abs(miss(answer.printedLefty)).toFixed(3)).toBe("0.446")
  })

  it("the hand calculations of the text", () => {
    expect(Math.hypot(l1, l2).toFixed(4)).toBe("0.3905")
    expect(deg(reach(l1, l2, 0.39).theta2)).toBe("90.2")
    expect((l1 ** 2 + l2 ** 2 - 0.4 ** 2).toFixed(4)).toBe("-0.0075")
    // The short upper arm of exercise 2.
    const { l1: s1, l2: s2 } = SHORT_ARM
    const short = reach(s1, s2, 0.25)
    expect(deg(short.beta)).toBe("51.3")
    expect(((s2 * Math.sin(short.beta)) / 0.25).toFixed(4)).toBe("0.9367")
    expect(
      shoulderRule("atan2", s1, s2, 0.25).inputs.map((v) => v.toFixed(3))
    ).toEqual(["0.234", "-0.087"])
    expect((0.01 + 0.0625 - 0.09).toFixed(4)).toBe("-0.0175")
    // Exercise 3 and its folded text.
    expect((elbowSlope(l1, l2, 0.549) / DEG / 1000).toFixed(2)).toBe("-3.47")
    expect((-reach(l1, l2, 0.5501).cosBeta).toFixed(4)).toBe("1.0007")
    const [top, bottom] = [(l1 + l2) ** 2 - 0.4 ** 2, 0.4 ** 2 - (l1 - l2) ** 2]
    expect([top, bottom, top / bottom].map((v) => v.toFixed(4))).toEqual([
      "0.1425",
      "0.1575",
      "0.9048",
    ])
    expect(Math.sqrt(top / bottom).toFixed(4)).toBe("0.9512")
    expect(deg(elbowByHalfAngle(l1, l2, 0.4)!)).toBe("87.1")
    const s = (l1 + l2 + 0.4) / 2
    const r = Math.sqrt(((s - l1) * (s - l2) * (s - 0.4)) / s)
    expect([s.toFixed(3), r.toFixed(4)]).toEqual(["0.475", "0.0788"])
    expect(((s - 0.4) / r).toFixed(4)).toBe("0.9512")
    expect(deg(elbowNearEdge(l1, l2, 0.0001), 2)).toBe("2.19")
    // Exercise 4.
    const { a, b } = OFFSET_LINK
    const { amplitude, peak } = oneCosine(a, b)
    expect(deg(peak, 2)).toBe("75.96")
    expect(deg(Math.acos(0.3 / amplitude), 2)).toBe("43.31")
    expect(heightAngles(a, b, 0.3).map((q) => deg(q, 2))).toEqual([
      "32.65",
      "119.28",
    ])
    expect(deg(Math.acos(-0.1 / amplitude), 2)).toBe("104.04")
    expect(halfAngleRoots(a, b, 0).roots.map((t) => t.toFixed(3))).toEqual([
      "-0.123",
      "8.123",
    ])
    expect(heightAngles(a, b, 0.41).length).toBe(2)
    const printed = offsetShoulder([0.3, 0.2], 0.1)!.printedLefty
    expect((0.2 * Math.cos(printed) - 0.3 * Math.sin(printed)).toFixed(3)).toBe(
      "-0.346"
    )
  })

  it("the two postures by hand for the cup at (0.35, 0.20)", () => {
    const both = twoPostures(l1, l2, [0.35, 0.2])!
    expect(both.d.toFixed(4)).toBe("0.4031")
    expect(Math.cos(both.beta).toFixed(4)).toBe("-0.0667")
    expect(Math.cos(both.alpha).toFixed(4)).toBe("0.7856")
    expect([both.beta, both.alpha, both.gamma].map((q) => deg(q, 2))).toEqual([
      "93.82",
      "38.23",
      "29.74",
    ])
    expect(
      [both.righty.theta1, both.righty.theta2].map((q) => deg(q, 2))
    ).toEqual(["-8.48", "86.18"])
    expect(
      [both.lefty.theta1, both.lefty.theta2].map((q) => deg(q, 2))
    ).toEqual(["67.97", "-86.18"])
    expect(deg(both.righty.theta1 + both.righty.theta2, 2)).toBe("77.69")
    for (const posture of [both.righty, both.lefty])
      expect(forward(l1, l2, posture).hand.map((v) => v.toFixed(4))).toEqual([
        "0.3500",
        "0.2000",
      ])
    expect(deg(twoPostures(l1, l2, [0.2, 0.35])!.gamma, 2)).toBe("60.26")
  })

  it("the boom that a cylinder pushes", () => {
    const cylinder = (angle: number) =>
      Math.sqrt(0.25 ** 2 + 0.9 ** 2 - 2 * 0.25 * 0.9 * Math.cos(angle * DEG))
    expect([45, 90, 120].map((angle) => cylinder(angle).toFixed(3))).toEqual([
      "0.745",
      "0.934",
      "1.048",
    ])
    expect((0.25 ** 2 + 0.9 ** 2).toFixed(4)).toBe("0.8725")
    expect(cosineOpposite(0.25, 0.9, 1).toFixed(3)).toBe("-0.283")
    expect(deg(triangleAngles(1, 0.25, 0.9)![0])).toBe("106.5")
  })
})
