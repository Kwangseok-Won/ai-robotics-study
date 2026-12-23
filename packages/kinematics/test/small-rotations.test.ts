import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import {
  angleSum,
  chassisMotion,
  chassisStep,
  driveArc,
  firstOrderFrame,
  frameShape,
  integrateGyro,
  lengthAfter,
  rotationAbout,
  rotationStep,
  smallAngleError,
  smallAngleLimit,
  stepAngle,
  stepGrowth,
  stepsUntil,
  trueValue,
  turnBySteps,
  versineDirect,
  versineHalf,
  wheelTurns,
  type Approximation,
  type OdometryRule,
  type StepRule,
  type Vec3,
} from "../src/small-rotations"

const fixture = JSON.parse(
  readFileSync(
    new URL("../fixtures/small-rotations.json", import.meta.url),
    "utf8"
  )
) as {
  turns: Record<StepRule, [number, number, number, number, number][]>
  growth: [number, number, number, number][]
  functions: [number, number, number, number][]
  limits: [number, number, number, number, number][]
  sums: number[][]
  chassis: [number, number, number, number][]
  arcs: number[][]
  chassisSteps: [number, number, number, number][]
  frames: number[][]
  rotations: number[][]
  versines: [number, number][]
}

const DEG = Math.PI / 180
const TURN = 2 * Math.PI
const rules: StepRule[] = ["simple", "normalized", "half", "exact"]
const kinds: Approximation[] = ["sine", "tangent", "cosineOne", "cosineSquare"]
/** One full turn in steps of `degrees`. */
const turn = (degrees: number, rule: StepRule) =>
  turnBySteps(TURN, Math.round(360 / degrees), rule)
const last = <T>(list: T[]) => list[list.length - 1]!

describe("Octave reference", () => {
  it.each(rules)("turns the arrow once with the %s step", (rule) => {
    for (const [steps, length, angle, x, y] of fixture.turns[rule]) {
      const run = turnBySteps(TURN, steps, rule)
      // 3600 matrix products: the last digits differ.
      expect(last(run.lengths)).toBeCloseTo(length, 10)
      expect(last(run.angles)).toBeCloseTo(angle, 9)
      expect(last(run.points)[0]).toBeCloseTo(x, 9)
      expect(last(run.points)[1]).toBeCloseTo(y, 9)
      expect(steps * stepAngle(TURN / steps, rule)).toBeCloseTo(angle, 10)
    }
  })

  it("grows by the square root of the determinant in each simple step", () => {
    for (const [d, factor, onePercent, double] of fixture.growth) {
      expect(stepGrowth(d, "simple")).toBeCloseTo(factor, 14)
      // Octave takes the logarithm of a number next to 1 and loses digits there.
      expect(stepsUntil(d, 1.01) / onePercent).toBeCloseTo(1, 8)
      expect(stepsUntil(d, 2) / double).toBeCloseTo(1, 8)
      expect(lengthAfter(d, 100)).toBeCloseTo(factor ** 100, 10)
    }
  })

  it("has the values of sine, tangent and cosine", () => {
    for (const [x, sin, tan, cos] of fixture.functions) {
      expect(trueValue("sine", x)).toBeCloseTo(sin, 14)
      expect(trueValue("tangent", x)).toBeCloseTo(tan, 14)
      expect(trueValue("cosineOne", x)).toBeCloseTo(cos, 14)
      expect(smallAngleError("sine", x)).toBeCloseTo(x / sin - 1, 12)
      expect(smallAngleError("tangent", x)).toBeCloseTo(1 - x / tan, 12)
      expect(smallAngleError("cosineOne", x)).toBeCloseTo(1 / cos - 1, 12)
    }
  })

  it("finds the angles where each approximation reaches a tolerance", () => {
    for (const [tolerance, ...angles] of fixture.limits)
      kinds.forEach((kind, i) =>
        expect(smallAngleLimit(kind, tolerance)).toBeCloseTo(angles[i]!, 9)
      )
  })

  it("reads the angle-sum formulas off the product of two rotations", () => {
    for (const [a, b, x, y, cc, ss, sc, cs] of fixture.sums as number[][]) {
      const sum = angleSum(a!, b!)
      expect(sum.point[0]).toBeCloseTo(x!, 14)
      expect(sum.point[1]).toBeCloseTo(y!, 14)
      expect(sum.cosCos).toBeCloseTo(cc!, 14)
      expect(sum.sinSin).toBeCloseTo(ss!, 14)
      expect(sum.sinCos).toBeCloseTo(sc!, 14)
      expect(sum.cosSin).toBeCloseTo(cs!, 14)
      expect(sum.point[0]).toBeCloseTo(Math.cos(a! + b!), 14)
      expect(sum.point[1]).toBeCloseTo(Math.sin(a! + b!), 14)
      // The point is the foot plus sin b along the second axis.
      expect(sum.foot[0] + Math.sin(b!) * sum.second[0]).toBeCloseTo(x!, 14)
      expect(sum.foot[1] + Math.sin(b!) * sum.second[1]).toBeCloseTo(y!, 14)
    }
  })

  it("turns wheel readings into the motion of the chassis (13.34)", () => {
    for (const [left, right, omega, way] of fixture.chassis) {
      const motion = chassisMotion(left, right)
      expect(motion.omega).toBeCloseTo(omega, 13)
      expect(motion.way).toBeCloseTo(way, 13)
    }
    const turns = wheelTurns(0.9, 10 * DEG)
    expect(chassisMotion(turns.left, turns.right).omega).toBeCloseTo(
      10 * DEG,
      14
    )
  })

  it("moves the chassis by equation (13.35)", () => {
    for (const [way, omega, dx, dy] of fixture.chassisSteps) {
      const [x, y] = chassisStep(way, omega, "exact")
      expect(x).toBeCloseTo(dx, 13)
      expect(y).toBeCloseTo(dy, 13)
    }
  })

  it("adds up a quarter circle with the three rules", () => {
    for (const [step, start, middle, exact, sx, sy, mx, my] of fixture.arcs) {
      const steps = 90 / step!
      const run = (rule: OdometryRule) =>
        driveArc(0.9, Math.PI / 2, steps, rule)
      expect(run("start").error).toBeCloseTo(start!, 12)
      expect(run("middle").error).toBeCloseTo(middle!, 12)
      expect(run("exact").error).toBeCloseTo(exact!, 12)
      expect(last(run("start").believed).x).toBeCloseTo(sx!, 12)
      expect(last(run("start").believed).y).toBeCloseTo(sy!, 12)
      expect(last(run("middle").believed).x).toBeCloseTo(mx!, 12)
      expect(last(run("middle").believed).y).toBeCloseTo(my!, 12)
    }
  })

  it("stretches and shears a frame with first-order steps", () => {
    for (const row of fixture.frames) {
      const axis = row.slice(0, 3) as unknown as Vec3
      const [step, steps] = row.slice(3, 5) as [number, number]
      const shape = frameShape(firstOrderFrame(axis, step * DEG, steps))
      shape.lengths.forEach((length, i) =>
        expect(length).toBeCloseTo(row[5 + i]!, 10)
      )
      shape.angles.forEach((angle, i) =>
        expect(angle).toBeCloseTo(row[8 + i]!, 10)
      )
      expect(shape.determinant).toBeCloseTo(row[11]!, 10)
    }
  })

  it("agrees with MatrixExp3 of the Modern Robotics library", () => {
    for (const row of fixture.rotations) {
      const m = rotationAbout(row.slice(0, 3) as unknown as Vec3, row[3]!)
      m.flat().forEach((value, i) => expect(value).toBeCloseTo(row[4 + i]!, 13))
    }
  })

  it("keeps the digits of (1 - cos w) / w with the half angle", () => {
    for (const [w, value] of fixture.versines)
      expect(versineHalf(w) / value).toBeCloseTo(1, 13)
  })
})

describe("the steps themselves", () => {
  it("keeps the length with every rule except the simple one", () => {
    for (const rule of rules)
      for (const d of [0.01, 0.2, 1, -0.4]) {
        const [x, y] = rotationStep([0.6, -0.8], d, rule)
        const growth = Math.hypot(x, y)
        expect(growth).toBeCloseTo(stepGrowth(d, rule), 14)
        // The angle between the old and the new arrow.
        const turned = Math.atan2(0.6 * y + 0.8 * x, 0.6 * x - 0.8 * y)
        expect(turned).toBeCloseTo(stepAngle(d, rule), 14)
      }
  })

  it("is the tangent half-angle formula with tan(angle / 2) = d / 2", () => {
    const d = 0.3
    const angle = stepAngle(d, "half")
    expect(Math.tan(angle / 2)).toBeCloseTo(d / 2, 15)
    const [x, y] = rotationStep([1, 0], d, "half")
    expect(x).toBeCloseTo(Math.cos(angle), 15)
    expect(y).toBeCloseTo(Math.sin(angle), 15)
  })

  it("integrates gyro readings like repeated steps", () => {
    const rates = Array.from({ length: 50 }, () => 90 * DEG)
    const arrows = integrateGyro(rates, 0.01, "simple")
    const run = turnBySteps(50 * 0.9 * DEG, 50, "simple")
    expect(arrows).toEqual(run.points)
  })
})

describe("numbers quoted in the small rotations lesson", () => {
  it("opening: 1 % too long after 0.81 s and twice as long after 56 s", () => {
    const d = 90 * DEG * 0.01
    expect((d / DEG).toFixed(1)).toBe("0.9")
    expect((stepsUntil(d, 1.01) * 0.01).toFixed(2)).toBe("0.81")
    expect((stepsUntil(d, 2) * 0.01).toFixed(0)).toBe("56")
    expect(lengthAfter(d, 6000).toFixed(2)).toBe("2.10")
  })

  it("exercise 1: 36 steps of 10 degrees end at 1.7162 and 356.41 degrees", () => {
    const run = turn(10, "simple")
    expect(last(run.lengths).toFixed(4)).toBe("1.7162")
    expect((last(run.angles) / DEG).toFixed(2)).toBe("356.41")
    expect((360 - last(run.angles) / DEG).toFixed(2)).toBe("3.59")
    // The first step: legs 1 and 0.1745, new arrow 1.0152, turned by 9.90 degrees.
    expect((10 * DEG).toFixed(4)).toBe("0.1745")
    expect(run.lengths[1]!.toFixed(4)).toBe("1.0151")
    expect((run.angles[1]! / DEG).toFixed(2)).toBe("9.90")
    expect((run.lengths[2]! / run.lengths[1]!).toFixed(4)).toBe("1.0151")
  })

  it("exercise 1: ten times smaller steps leave a tenth of the excess", () => {
    const lengths = [10, 1, 0.1].map((deg) => last(turn(deg, "simple").lengths))
    expect(lengths.map((l) => l.toFixed(4))).toEqual([
      "1.7162",
      "1.0564",
      "1.0055",
    ])
    expect(((lengths[1]! - 1) * 100).toFixed(1)).toBe("5.6")
    expect(((lengths[2]! - 1) * 100).toFixed(2)).toBe("0.55")
    expect((last(turn(1, "simple").angles) / DEG).toFixed(2)).toBe("359.96")
    expect((last(turn(0.1, "simple").angles) / DEG).toFixed(2)).toBe("360.00")
  })

  it("exercise 1: the other three rules keep the length 1.0000", () => {
    const end = (rule: StepRule) => {
      const run = turn(10, rule)
      return [last(run.lengths).toFixed(4), (last(run.angles) / DEG).toFixed(2)]
    }
    expect(end("normalized")).toEqual(["1.0000", "356.41"])
    expect(end("half")).toEqual(["1.0000", "359.09"])
    expect(end("exact")).toEqual(["1.0000", "360.00"])
    expect((stepAngle(10 * DEG, "half") / DEG).toFixed(2)).toBe("9.97")
  })

  it("exercise 2: the readings at 10 degrees and the four 1 % angles", () => {
    const x = 10 * DEG
    expect(
      [x, Math.sin(x), Math.tan(x), Math.cos(x)].map((v) => v.toFixed(4))
    ).toEqual(["0.1745", "0.1736", "0.1763", "0.9848"])
    const percent = (kind: Approximation, deg: number) =>
      (100 * smallAngleError(kind, deg * DEG)).toFixed(2)
    expect(kinds.map((kind) => percent(kind, 10))).toEqual([
      "0.51",
      "1.02",
      "1.54",
      "0.00",
    ])
    expect(
      kinds.map((kind) => (smallAngleLimit(kind, 0.01) / DEG).toFixed(1))
    ).toEqual(["14.0", "9.9", "8.1", "37.9"])
    // The table of the lesson gives the crossings to two decimals.
    expect(
      kinds.map((kind) => (smallAngleLimit(kind, 0.01) / DEG).toFixed(2))
    ).toEqual(["13.99", "9.91", "8.07", "37.93"])
    for (const kind of kinds) {
      const limit = smallAngleLimit(kind, 0.01)
      expect(smallAngleError(kind, limit - 0.01 * DEG)).toBeLessThan(0.01)
      expect(smallAngleError(kind, limit + 0.01 * DEG)).toBeGreaterThan(0.01)
    }
    expect([percent("sine", 13.9), percent("sine", 14)]).toEqual([
      "0.99",
      "1.00",
    ])
    expect([percent("tangent", 9.8), percent("tangent", 9.9)]).toEqual([
      "0.98",
      "1.00",
    ])
    expect([percent("cosineOne", 8), percent("cosineOne", 8.1)]).toEqual([
      "0.98",
      "1.01",
    ])
    expect([
      percent("cosineSquare", 37.9),
      percent("cosineSquare", 38),
    ]).toEqual(["1.00", "1.01"])
    expect([percent("sine", 45), percent("cosineOne", 45)]).toEqual([
      "11.07",
      "41.42",
    ])
    expect(Math.sin(10).toFixed(3)).toBe("-0.544")
  })

  it("exercise 3: 30 and 45 degrees give cos 75 and sin 75", () => {
    const sum = angleSum(30 * DEG, 45 * DEG)
    expect(
      [sum.cosCos, sum.sinSin, sum.point[0]].map((v) => v.toFixed(4))
    ).toEqual(["0.6124", "0.3536", "0.2588"])
    expect(
      [sum.sinCos, sum.cosSin, sum.point[1]].map((v) => v.toFixed(4))
    ).toEqual(["0.3536", "0.6124", "0.9659"])
    expect((Math.cos(30 * DEG) + Math.cos(45 * DEG)).toFixed(3)).toBe("1.573")
    expect(sum.cosinesAdded.toFixed(4)).toBe("1.5731")
    expect(sum.direct.map((v) => v.toFixed(4))).toEqual(["0.2588", "0.9659"])
    expect(sum.direct[0]).toBeCloseTo(Math.sqrt(6) / 4 - Math.sqrt(2) / 4, 14)
    const back = angleSum(30 * DEG, -30 * DEG)
    expect([back.cosCos, -back.sinSin].map((v) => v.toFixed(2))).toEqual([
      "0.75",
      "0.25",
    ])
    const twice = angleSum(30 * DEG, 30 * DEG)
    expect(twice.point.map((v) => v.toFixed(4))).toEqual(["0.5000", "0.8660"])
    expect(twice.sinCos.toFixed(4)).toBe("0.4330")
  })

  it("exercise 4: the believed place is 111.1 mm off, then 1.6 mm, then 0.0 mm", () => {
    const off = (deg: number, rule: OdometryRule) =>
      (1000 * driveArc(0.9, Math.PI / 2, 90 / deg, rule).error).toFixed(1)
    expect([30, 10, 5, 1].map((deg) => off(deg, "start"))).toEqual([
      "334.5",
      "111.1",
      "55.5",
      "11.1",
    ])
    expect([30, 10, 5, 1].map((deg) => off(deg, "middle"))).toEqual([
      "14.7",
      "1.6",
      "0.4",
      "0.0",
    ])
    expect([30, 10, 5, 1].map((deg) => off(deg, "exact"))).toEqual([
      "0.0",
      "0.0",
      "0.0",
      "0.0",
    ])
    const run = driveArc(0.9, Math.PI / 2, 9, "start")
    expect([run.turns.left, run.turns.right].map((v) => v.toFixed(3))).toEqual([
      "2.618",
      "3.665",
    ])
    expect((1000 * run.way).toFixed(1)).toBe("157.1")
    const chord = chassisStep(run.way, run.omega, "exact")
    expect((1000 * Math.hypot(chord[0], chord[1])).toFixed(1)).toBe("156.9")
  })

  it("exercise 4: (1 - cos w) / w loses every digit at 1e-8", () => {
    expect(versineDirect(1e-8)).toBe(0)
    expect(versineHalf(1e-8)).toBe(5e-9)
    expect(versineDirect(1e-6).toExponential(4)).toBe("5.0004e-7")
  })

  it("3D view: three axes after one turn about (1, 2, 2) / 3", () => {
    const axis: Vec3 = [1 / 3, 2 / 3, 2 / 3]
    const shape = (deg: number) =>
      frameShape(firstOrderFrame(axis, deg * DEG, 360 / deg))
    expect(shape(1).lengths.map((v) => v.toFixed(3))).toEqual([
      "1.050",
      "1.032",
      "1.032",
    ])
    expect(shape(1).determinant.toFixed(3)).toBe("1.116")
    expect(shape(10).lengths.map((v) => v.toFixed(3))).toEqual([
      "1.652",
      "1.442",
      "1.442",
    ])
    expect(shape(10).determinant.toFixed(3)).toBe("2.945")
    expect((shape(10).angles[2]! / DEG).toFixed(1)).toBe("114.6")
    const z = frameShape(firstOrderFrame([0, 0, 1], DEG, 360))
    expect(z.determinant.toFixed(3)).toBe("1.116")
  })
})

describe("numbers in the text of the small rotations lesson", () => {
  const fixed = (value: number, digits: number) => value.toFixed(digits)

  it("exercise 1: the angle of one step and the excess per turn", () => {
    expect(fixed(Math.atan(10 * DEG), 4)).toBe("0.1728")
    expect(
      [10, 1, 0.1].map((deg) =>
        fixed(100 * (last(turn(deg, "simple").lengths) - 1), 2)
      )
    ).toEqual(["71.62", "5.64", "0.55"])
    expect(fixed(1.0151 ** 36, 2)).toBe("1.72")
    expect(fixed(Math.sqrt(1 + (10 * DEG) ** 2) ** 36, 4)).toBe("1.7162")
    expect(fixed((1 + (10 * DEG) ** 2) ** 18, 4)).toBe("1.7162")
    // The gyro of the opening: 0.9 degrees are 0.0157 rad, 81 steps make 1 %.
    expect(fixed(0.9 * DEG, 4)).toBe("0.0157")
    expect(fixed(lengthAfter(0.9 * DEG, 81), 4)).toBe("1.0100")
  })

  it("exercise 2: 30 and 45 degrees, one degree, the leaning robot", () => {
    const errors = (deg: number) =>
      kinds.map((kind) => fixed(100 * smallAngleError(kind, deg * DEG), 2))
    expect(errors(45)).toEqual(["11.07", "21.46", "41.42", "2.20"])
    expect(errors(10).slice(0, 3)).toEqual(["0.51", "1.02", "1.54"])
    expect(fixed(100 * smallAngleError("sine", DEG), 4)).toBe("0.0051")
    expect(fixed(100 * smallAngleError("sine", 13.9 * DEG), 2)).toBe("0.99")
    expect(fixed(100 * smallAngleError("sine", 14 * DEG), 2)).toBe("1.00")
    expect(fixed(100 * smallAngleError("cosineOne", 8 * DEG), 2)).toBe("0.98")
    expect(fixed(100 * smallAngleError("cosineOne", 8.1 * DEG), 2)).toBe("1.01")
    expect(fixed(100 * smallAngleError("cosineSquare", 37.9 * DEG), 2)).toBe(
      "1.00"
    )
    expect(fixed(100 * smallAngleError("cosineSquare", 38 * DEG), 2)).toBe(
      "1.01"
    )
    // m g l sin(theta) against m g l theta with 1 kg and 0.3 m.
    const torque = 1 * 9.81 * 0.3
    expect(fixed(torque * Math.sin(10 * DEG), 4)).toBe("0.5110")
    expect(fixed(torque * 10 * DEG, 4)).toBe("0.5137")
    expect(fixed(14 * DEG, 4)).toBe("0.2443")
    expect(fixed(180 / Math.PI, 0)).toBe("57")
  })

  it("exercise 3: the small second angle, the half-angle step, OpenStax", () => {
    const small = angleSum(40 * DEG, 5 * DEG)
    expect(
      [small.cosCos, small.sinSin, small.point[0]].map((v) => fixed(v, 4))
    ).toEqual(["0.7631", "0.0560", "0.7071"])
    expect(
      [Math.cos(5 * DEG), Math.sin(5 * DEG), 5 * DEG].map((v) => fixed(v, 4))
    ).toEqual(["0.9962", "0.0872", "0.0873"])
    expect(fixed(Math.cos(40 * DEG) - 5 * DEG * Math.sin(40 * DEG), 4)).toBe(
      "0.7100"
    )
    const twice = angleSum(30 * DEG, 30 * DEG)
    expect([twice.cosCos, twice.sinSin].map((v) => fixed(v, 4))).toEqual([
      "0.7500",
      "0.2500",
    ])
    expect(fixed((2 * Math.atan((10 * DEG) / 2)) / DEG, 2)).toBe("9.97")
    expect(fixed((10 * DEG) / 2, 4)).toBe("0.0873")
    const half = 360 - last(turn(10, "half").angles) / DEG
    expect(fixed(half, 2)).toBe("0.91")
    expect(fixed(3.59 / half, 1)).toBe("3.9")
    expect(fixed(Math.tan(0.6), 4)).toBe("0.6841")
    expect(fixed(2 / Math.tan(0.3) - Math.tan(0.3), 4)).toBe("6.1561")
    expect(2 / (1 / Math.tan(0.3) - Math.tan(0.3))).toBeCloseTo(
      Math.tan(0.6),
      12
    )
  })

  it("exercise 4: (13.34) with the readings of one step, float32", () => {
    const run = driveArc(0.9, Math.PI / 2, 9, "start")
    const { left, right } = run.turns
    expect(fixed(right - left, 3)).toBe("1.047")
    expect(fixed(left + right, 3)).toBe("6.283")
    expect(fixed((0.05 * (right - left)) / 0.3, 4)).toBe("0.1745")
    expect(fixed((0.05 * (left + right)) / 2, 4)).toBe("0.1571")
    expect(fixed(Math.sin(run.omega / 2) / (run.omega / 2), 5)).toBe("0.99873")
    expect(fixed(1000 * run.way * 0.99873, 1)).toBe("156.9")
    const one = Math.fround(1)
    const cosine = Math.fround(Math.cos(Math.fround(0.001)))
    const direct = Math.fround(one - cosine) / 0.001
    expect(fixed(100 * Math.abs(direct / 5e-4 - 1), 1)).toBe("4.6")
  })

  it("MuJoCo and the programs: growth in 10 s and over ten turns", () => {
    expect(fixed(lengthAfter(0.9 * DEG, 1000), 4)).toBe("1.1313")
    expect(fixed(lengthAfter(0.09 * DEG, 10000), 4)).toBe("1.0124")
    expect(fixed(0.09 * DEG, 5)).toBe("0.00157")
    expect(fixed((1 + 0.00157 ** 2) ** 5000, 4)).toBe("1.0124")
    expect(fixed(lengthAfter(0.9 * DEG, 300), 4)).toBe("1.0377")
    expect(fixed(lengthAfter(0.9 * DEG, 250), 4)).toBe("1.0313")
    expect(fixed(lengthAfter(0.9 * DEG, 500), 4)).toBe("1.0636")
    expect(fixed(100 * (lengthAfter(10 * DEG, 360) - 1), 3)).toBe("22068.536")
    expect(fixed(100 * (lengthAfter(0.1 * DEG, 36000) - 1), 3)).toBe("5.636")
    expect(
      [10, 1, 0.1].map((deg) =>
        fixed(360 - last(turn(deg, "half").angles) / DEG, 4)
      )
    ).toEqual(["0.9097", "0.0091", "0.0001"])
    expect(fixed(1.7162 ** 2, 3)).toBe("2.945")
  })
})
