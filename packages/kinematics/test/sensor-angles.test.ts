import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import {
  DEG,
  FIX_NOISE,
  G,
  PAIRS,
  RANDOM_DIRECTION_SPREAD,
  TRAVEL,
  angleFromEnd,
  arcsinSlope,
  arctanOfRatio,
  armFirstColumn,
  armTip,
  arrowMean,
  backwardsShare,
  bodyFrame,
  compassCourse,
  directionErrorDensity,
  directionRule,
  directionSpread,
  endRule,
  erfc,
  largestTurn,
  movingReading,
  normalCdf,
  numberMean,
  radiusInSigmas,
  restReading,
  rollAndPitch,
  rollBand,
  sampledDirections,
  shortestTurn,
  sigmaFromRadius,
  sineOverDegrees,
  smallestAngleFromCosine32,
  spreadReadings,
  tiltEstimate,
  tiltFromOneAxis,
  tiltFromTwoAxes,
  tiltReading,
  tiltWithGain,
  travelDirection,
  wrap,
  wrapDegrees,
} from "../src/sensor-angles"

type Row = (number | null)[]
const fixture = JSON.parse(
  readFileSync(
    new URL("../fixtures/sensor-angles.json", import.meta.url),
    "utf8"
  )
) as Record<
  | "tilts"
  | "moving"
  | "bodies"
  | "spreads"
  | "radii"
  | "means"
  | "ends"
  | "compass"
  | "arm",
  Row[]
>

const deg = (radians: number, digits = 2) => (radians / DEG).toFixed(digits)
const signed = (radians: number, digits = 2) =>
  (radians >= 0 ? "+" : "") + deg(radians, digits)

describe("Octave reference", () => {
  it.each(fixture.tilts)(
    "computes the tilt at %d degrees with an error of %d g",
    (degrees, error, reading, one, two, slope) => {
      const tilt = degrees! * DEG
      const { along, across } = tiltReading(tilt, error!)
      expect(along).toBeCloseTo(reading!, 14)
      const arcsin = tiltFromOneAxis(along)
      if (one === null) expect(arcsin).toBeNull()
      // Near 90 degrees the root of sin(x) = reading is ill-conditioned: fzero keeps 7 digits.
      else expect(arcsin).toBeCloseTo(one, degrees! >= 89 ? 7 : 11)
      expect(tiltFromTwoAxes(along, across)).toBeCloseTo(two!, 13)
      // A central difference with a step of 1e-6.
      if (slope !== null) expect(arcsinSlope(tilt)).toBeCloseTo(slope, 6)
    }
  )

  it.each(fixture.moving)(
    "reads a body tilted by %d degrees on a cart that accelerates by %d m/s^2",
    (degrees, acceleration, ax, az) => {
      const { along, across } = movingReading(degrees! * DEG, acceleration!)
      expect(along).toBeCloseTo(ax!, 12)
      expect(across).toBeCloseTo(az!, 12)
    }
  )

  it.each(fixture.bodies)(
    "reads a box with roll %d, pitch %d and yaw %d degrees",
    (roll, pitch, yaw, ax, ay, az, band, ...columns) => {
      const angles = [roll!, pitch!, yaw!].map((v) => v * DEG) as [
        number,
        number,
        number,
      ]
      const reading = restReading(...angles)
      ;[ax, ay, az].forEach((value, i) =>
        expect(reading[i]).toBeCloseTo(value!, 13)
      )
      const frame = bodyFrame(...angles)
      columns.forEach((value, k) =>
        expect(frame[k % 3]![Math.floor(k / 3)]).toBeCloseTo(value!, 13)
      )
      const found = rollAndPitch(reading)
      // At a pitch of 89.5 degrees the roll arrow is 0.009 g long: 11 digits are left.
      expect(found.roll).toBeCloseTo(roll! * DEG, 11)
      expect(found.pitch).toBeCloseTo(pitch! * DEG, 11)
      const turn = rollBand(pitch! * DEG, 0.01)
      if (band === null) expect(turn).toBeNull()
      else expect(turn).toBeCloseTo(band, 10)
    }
  )

  it.each(fixture.spreads)(
    "spreads the direction over a step of %d m with sigma %d m",
    (distance, sigma, rms, backwards) => {
      // Two different quadratures: Simpson on a closed-form density here, integral2 there.
      expect(directionSpread(distance!, sigma!)).toBeCloseTo(rms!, 8)
      const share = backwardsShare(distance!, sigma!)
      expect(Math.abs(share - backwards!)).toBeLessThanOrEqual(
        1e-12 * backwards! + 1e-300
      )
    }
  )

  it.each(fixture.radii)(
    "turns the radius %d m that holds %d of the fixes into sigma",
    (radius, probability, sigma) => {
      expect(sigmaFromRadius(radius!, probability!)).toBeCloseTo(sigma!, 12)
    }
  )

  it.each(fixture.means)(
    "averages four readings around %d degrees spread by %d",
    (h, s, r1, r2, r3, r4, mean, cos, sin, length, direction) => {
      const readings = spreadReadings(h!, s!)
      ;[r1, r2, r3, r4].forEach((value, i) =>
        expect(readings[i]).toBeCloseTo(value!, 9)
      )
      expect(numberMean(readings)).toBeCloseTo(mean!, 9)
      const arrows = arrowMean(readings)
      expect(arrows.cos).toBeCloseTo(cos!, 14)
      expect(arrows.sin).toBeCloseTo(sin!, 14)
      expect(arrows.length).toBeCloseTo(length!, 14)
      if (direction === null) expect(arrows.direction).toBeNull()
      else expect(arrows.direction).toBeCloseTo(direction, 9)
    }
  )

  it.each(fixture.ends)(
    "finds the angle at the end of the range for e = %d",
    (e, angle, rule) => {
      expect(angleFromEnd(e!)).toBeCloseTo(angle!, 14)
      expect(endRule(e!)).toBeCloseTo(rule!, 14)
      expect(Math.PI / 2 - Math.asin(1 - e!)).toBeCloseTo(angle!, 12)
    }
  )

  it("turns a compass by at most arcsin(offset / field)", () => {
    const [offset, field, largest] = fixture.compass[0]!
    // The search over all headings walks in steps of 0.001 degrees.
    expect(largestTurn(offset!, field!)).toBeCloseTo(largest!, 8)
    expect(largestTurn(1, 1)).toBeNull()
  })

  it("differentiates the tip of the arm", () => {
    const [l1, l2, t1, t2, x, y, jx, jy] = fixture.arm[0] as number[]
    const tip = armTip(l1!, l2!, t1!, t2!)
    expect(tip[0]).toBeCloseTo(x!, 14)
    expect(tip[1]).toBeCloseTo(y!, 14)
    const column = armFirstColumn(l1!, l2!, t1!, t2!)
    expect(column[0]).toBeCloseTo(jx!, 9)
    expect(column[1]).toBeCloseTo(jy!, 9)
  })
})

describe("the pieces of the module", () => {
  it("wraps angles into (-180, 180] degrees", () => {
    expect(wrapDegrees(180)).toBe(180)
    expect(wrapDegrees(-180)).toBe(180)
    expect(wrapDegrees(181)).toBe(-179)
    expect(wrapDegrees(540)).toBe(180)
    expect(wrapDegrees(-177)).toBe(-177)
    expect(wrap(Math.PI)).toBe(Math.PI)
    expect(wrap(-Math.PI)).toBe(Math.PI)
    expect(wrap(3 * Math.PI + 0.25)).toBeCloseTo(-Math.PI + 0.25, 12)
  })

  it("has an error function that agrees with known values", () => {
    expect(erfc(0)).toBe(1)
    expect(erfc(0.5)).toBeCloseTo(0.4795001221869535, 15)
    // Both branches meet at 1: series below, continued fraction above.
    expect(erfc(1 - 1e-12)).toBeCloseTo(0.15729920705028513, 11)
    expect(erfc(1)).toBeCloseTo(0.15729920705028513, 15)
    expect(erfc(2.5) / 4.069520174449589e-4).toBeCloseTo(1, 12)
    expect(erfc(3) / 2.209049699858544e-5).toBeCloseTo(1, 12)
    expect(erfc(-1)).toBeCloseTo(1.842700792949715, 14)
    expect(normalCdf(1.959963984540054)).toBeCloseTo(0.975, 13)
  })

  it("has a density of the direction error that sums to 1", () => {
    for (const kappa of [0, 0.3, 1.77, 3.54, 35, 3535]) {
      const width = Math.min(Math.PI, 14 / Math.max(kappa, 1))
      const n = 20000
      let sum = 0
      for (let i = 0; i < n; i++) {
        const phi = -width + ((i + 0.5) * 2 * width) / n
        sum += directionErrorDensity(phi, kappa)
      }
      expect((sum * 2 * width) / n).toBeCloseTo(1, 9)
    }
  })

  it("tends to a direction at random as the step shrinks and to the rule as it grows", () => {
    expect(directionSpread(1e-6, 2)).toBeCloseTo(RANDOM_DIRECTION_SPREAD, 6)
    expect(directionSpread(400, 2) / directionRule(400, 2)).toBeCloseTo(1, 4)
  })

  it("draws the same 200 pairs of fixes every time, with unit spread", () => {
    expect(FIX_NOISE).toHaveLength(PAIRS)
    const all = FIX_NOISE.flat()
    const mean = all.reduce((a, b) => a + b, 0) / all.length
    const variance = all.reduce((a, b) => a + b * b, 0) / all.length
    expect(Math.abs(mean)).toBeLessThan(0.1)
    expect(variance).toBeGreaterThan(0.85)
    expect(variance).toBeLessThan(1.15)
    expect(FIX_NOISE[0]![0]).toBeCloseTo(FIX_NOISE[0]![0]!, 15)
    // Without noise every pair gives the true direction.
    for (const { off, backwards } of sampledDirections(5, 0)) {
      expect(off).toBeCloseTo(0, 12)
      expect(backwards).toBe(false)
    }
    // The share of backward directions in the picture is near the exact one.
    const back = (d: number) =>
      sampledDirections(d, 2).filter(({ backwards }) => backwards).length
    expect(Math.abs(back(2) / PAIRS - backwardsShare(2, 2))).toBeLessThan(0.08)
    expect(Math.abs(back(5) / PAIRS - backwardsShare(5, 2))).toBeLessThan(0.04)
    expect(back(50)).toBe(0)
  })

  it("does not let the yaw into the reading", () => {
    const one = restReading(20 * DEG, 60 * DEG, 0)
    const other = restReading(20 * DEG, 60 * DEG, 1.234)
    one.forEach((value, i) => expect(other[i]).toBeCloseTo(value, 15))
  })
})

describe("numbers quoted in the sensor-angles lesson", () => {
  const one = (degrees: number, error: number) =>
    tiltEstimate(degrees * DEG, error, "arcsin")
  const two = (degrees: number, error: number) =>
    tiltEstimate(degrees * DEG, error, "atan2")

  it("exercise 1, steps 1 and 2: the same 0.01 g is 4.16, 0.57 and 1.17 degrees", () => {
    expect(one(80, 0.01).along.toFixed(4)).toBe("0.9948")
    expect(deg(one(80, 0.01).estimate!)).toBe("84.16")
    expect(signed(one(80, 0.01).off!)).toBe("+4.16")
    expect(one(0, 0.01).along.toFixed(4)).toBe("0.0100")
    expect(signed(one(0, 0.01).off!)).toBe("+0.57")
    expect(one(60, 0.01).along.toFixed(4)).toBe("0.8760")
    expect(deg(one(60, 0.01).estimate!)).toBe("61.17")
    expect(signed(one(60, 0.01).off!)).toBe("+1.17")
  })

  it("exercise 1, step 3: from 82 degrees on there is no angle", () => {
    expect(one(82, 0.01).along.toFixed(4)).toBe("1.0003")
    expect(one(82, 0.01).estimate).toBeNull()
    for (let t = 82; t <= 90; t++) expect(one(t, 0.01).estimate).toBeNull()
    for (let t = 0; t <= 81; t++) expect(one(t, 0.01).estimate).not.toBeNull()
    expect(one(81, 0.01).along.toFixed(4)).toBe("0.9977")
    expect(deg(one(81, 0.01).estimate!)).toBe("86.10")
    expect(signed(one(81, 0.01).off!)).toBe("+5.10")
  })

  it("exercise 1, step 4: a robot on its side never reads more than 81.89 degrees", () => {
    expect(one(90, -0.01).along.toFixed(4)).toBe("0.9900")
    expect(deg(one(90, -0.01).estimate!)).toBe("81.89")
    expect(signed(one(90, -0.01).off!)).toBe("-8.11")
    expect(signed(one(0, -0.01).off!)).toBe("-0.57")
    expect(signed(one(80, -0.01).off!)).toBe("-2.89")
  })

  it("exercise 1, step 5: with two axes the error is largest at 0 degrees", () => {
    expect(deg(two(90, -0.01).estimate!)).toBe("90.00")
    expect(deg(two(80, 0.01).estimate!)).toBe("80.10")
    expect(signed(two(80, 0.01).off!)).toBe("+0.10")
    expect(deg(two(0, 0.01).estimate!)).toBe("0.57")
    expect(two(80, 0.01).across.toFixed(4)).toBe("0.1736")
    let largest = 0
    for (let t = 0; t <= 90; t += 0.25)
      for (const e of [0.01, -0.01])
        largest = Math.max(largest, Math.abs(two(t, e).off!))
    // The largest turn is arcsin(0.01), reached within 1 degree of level ground.
    expect(largest).toBeLessThanOrEqual(largestTurn(0.01, 1)!)
    expect(largest).toBeCloseTo(Math.abs(two(0, 0.01).off!), 6)
    expect(deg(largest, 3)).toBe("0.573")
    // With a perfect sensor both formulas agree.
    for (let t = 0; t <= 90; t += 5)
      expect(one(t, 0).estimate).toBeCloseTo(two(t, 0).estimate!, 7)
  })

  it("the slope of arcsin is 1.00, 2.00 and 5.76, and the rule says 3.30 degrees at 80", () => {
    expect([0, 60, 80].map((t) => arcsinSlope(t * DEG).toFixed(2))).toEqual([
      "1.00",
      "2.00",
      "5.76",
    ])
    expect(deg(0.01 * arcsinSlope(80 * DEG))).toBe("3.30")
    expect(deg(0.01 * arcsinSlope(60 * DEG))).toBe("1.15")
    expect(deg(0.01, 3)).toBe("0.573")
    expect((1 / DEG).toFixed(2)).toBe("57.30")
    expect(Math.cos(80 * DEG).toFixed(4)).toBe("0.1736")
  })

  it("a gain error of 1 % costs arcsin 1.01 degrees at 60 and atan2 nothing", () => {
    expect(deg(tiltWithGain(60 * DEG, 1.01)! - 60 * DEG)).toBe("1.01")
    expect(tiltWithGain(82 * DEG, 1.01)).toBeNull()
    const { along, across } = tiltReading(60 * DEG)
    expect(tiltFromTwoAxes(1.01 * along, 1.01 * across)).toBeCloseTo(
      60 * DEG,
      14
    )
  })

  it("the end of the range follows the square-root law", () => {
    expect(deg(angleFromEnd(0.01))).toBe("8.11")
    expect(deg(endRule(0.01))).toBe("8.10")
    expect(deg(angleFromEnd(0.0001))).toBe("0.81")
    expect(deg(endRule(0.0001))).toBe("0.81")
    expect(deg(smallestAngleFromCosine32(), 4)).toBe("0.0198")
  })

  it("exercise 2: the robot drives towards 126.87 degrees", () => {
    expect(deg(travelDirection(-3, 4))).toBe("126.87")
    expect(deg(travelDirection(TRAVEL[0], TRAVEL[1]))).toBe("126.87")
    expect(deg(compassCourse(-3, 4))).toBe("323.13")
    expect(deg(arctanOfRatio(-3, 4))).toBe("-53.13")
  })

  it("exercise 2: the direction spreads by 40.1, 75.3, 17.1 and 3.2 degrees", () => {
    const spread = (d: number, sigma = 2) => deg(directionSpread(d, sigma), 1)
    expect([5, 2, 10, 50].map((d) => spread(d))).toEqual([
      "40.1",
      "75.3",
      "17.1",
      "3.2",
    ])
    expect(spread(1)).toBe("89.6")
    expect(spread(100)).toBe("1.6")
    expect(deg(directionSpread(2, 0.02))).toBe("0.81")
    expect(deg(RANDOM_DIRECTION_SPREAD, 1)).toBe("103.9")
    expect((100 * backwardsShare(5, 2)).toFixed(1)).toBe("3.9")
    expect((100 * backwardsShare(2, 2)).toFixed(1)).toBe("24.0")
    expect((100 * backwardsShare(10, 2)).toFixed(1)).toBe("0.0")
  })

  it("exercise 2: the rule sqrt(2) sigma / d says 16.2 and 3.24 degrees", () => {
    expect(deg(directionRule(10, 2), 1)).toBe("16.2")
    expect(deg(directionRule(50, 2))).toBe("3.24")
    expect(deg(directionRule(5, 2), 1)).toBe("32.4")
    expect(deg(directionRule(2, 2), 1)).toBe("81.0")
    expect(((Math.SQRT2 * 2) / DEG).toFixed(0)).toBe("162")
    expect(deg(directionSpread(50, 2))).toBe("3.25")
  })

  it("exercise 2: 4.9 m as a 95 % radius is a sigma of 2.00 m", () => {
    expect(sigmaFromRadius(4.9, 0.95).toFixed(2)).toBe("2.00")
    expect(sigmaFromRadius(4.9, 0.5).toFixed(2)).toBe("4.16")
    expect(radiusInSigmas(0.95).toFixed(2)).toBe("2.45")
  })

  it("exercise 3: the mean of the numbers turns around at 180 degrees", () => {
    const at = (h: number, s: number) => {
      const readings = spreadReadings(h, s)
      const arrows = arrowMean(readings)
      return {
        readings,
        number: numberMean(readings).toFixed(2),
        arrow: arrows.direction?.toFixed(2) ?? null,
        length: arrows.length.toFixed(4),
      }
    }
    expect(at(180, 3)).toEqual({
      readings: [177, 179, -179, -177],
      number: "0.00",
      arrow: "180.00",
      length: "0.9992",
    })
    expect(at(176, 3)).toMatchObject({ number: "176.00", arrow: "176.00" })
    expect(at(178, 3)).toMatchObject({
      readings: [175, 177, 179, -179],
      number: "88.00",
      arrow: "178.00",
    })
    expect(at(180, 45).length).toBe("0.8365")
    expect(at(180, 90).length).toBe("0.4330")
    expect(at(180, 135)).toMatchObject({ arrow: null, length: "0.0000" })
    expect(at(180, 135).readings).toEqual([45, 135, -135, -45])
    // Every multiple of 3 on the slider gives whole degrees.
    for (let s = 3; s <= 135; s += 3)
      for (const reading of spreadReadings(181, s))
        expect(Number.isInteger(reading)).toBe(true)
  })

  it("the two means differ away from 180 degrees as well", () => {
    expect(numberMean([0, 0, 90]).toFixed(2)).toBe("30.00")
    expect(arrowMean([0, 0, 90]).direction!.toFixed(2)).toBe("26.57")
    const pair = arrowMean([179, -179])
    expect((2 * pair.cos).toFixed(4)).toBe("-1.9997")
    expect(pair.sin).toBe(0)
    expect(pair.direction).toBe(180)
    expect(numberMean([179, -179])).toBe(0)
    expect(170 - -170).toBe(340)
    expect(shortestTurn(-170, 170)).toBe(-20)
  })

  it("a magnet of 10 microtesla turns a compass by up to 19.47 degrees", () => {
    expect(deg(largestTurn(10, 30)!)).toBe("19.47")
    expect(deg(largestTurn(0.01, 1)!, 3)).toBe("0.573")
  })

  it("the derivative of the sine needs radians", () => {
    expect(sineOverDegrees(10).toFixed(7)).toBe("0.0173648")
    expect(DEG.toFixed(7)).toBe("0.0174533")
    expect((Math.cos(60 * DEG) * DEG).toFixed(6)).toBe("0.008727")
    const args = [1, 0.8, 30 * DEG, 60 * DEG] as const
    const tip = armTip(...args)
    const moved = armTip(1, 0.8, 31 * DEG, 60 * DEG)
    expect(
      [moved[0] - tip[0], moved[1] - tip[1]].map((v) => v.toFixed(5))
    ).toEqual(["-0.02282", "0.01492"])
    const column = armFirstColumn(...args)
    expect(column.map((v) => (v * DEG).toFixed(5))).toEqual([
      "-0.02269",
      "0.01511",
    ])
    expect(column.map((v) => v.toFixed(3))).toEqual(["-1.300", "0.866"])
  })

  it("3D view: the roll band grows as the box pitches up", () => {
    const band = (pitch: number) => deg(rollBand(pitch * DEG, 0.01)!)
    expect([0, 60, 80, 89].map(band)).toEqual(["0.57", "1.15", "3.30", "34.96"])
    expect(restReading(20 * DEG, 89 * DEG).map((v) => v.toFixed(4))).toEqual([
      "0.9998",
      "0.0060",
      "0.0164",
    ])
    expect(deg(largestTurn(0.01, 1)!)).toBe("0.57")
  })

  it("MuJoCo: a push of 1 m/s^2 shifts the tilt by 5.82 degrees", () => {
    expect(deg(Math.atan(1 / G))).toBe("5.82")
    const push = movingReading(30 * DEG, 1)
    expect(deg(tiltFromTwoAxes(push.along, push.across))).toBe("35.82")
    expect(deg(tiltFromOneAxis(push.along / G)!)).toBe("36.04")
    expect((Math.hypot(push.along, push.across) / G).toFixed(4)).toBe("1.0052")
    const steep = movingReading(80 * DEG, 1)
    expect((steep.along / G).toFixed(4)).toBe("1.0025")
    expect(tiltFromOneAxis(steep.along / G)).toBeNull()
    expect(deg(tiltFromTwoAxes(steep.along, steep.across))).toBe("85.82")
  })

  it("the picture of exercise 2 marks 5 and 46 of its 200 directions as backwards", () => {
    const backwards = (distance: number, sigma: number) =>
      sampledDirections(distance, sigma).filter((sample) => sample.backwards)
        .length
    expect(backwards(5, 2)).toBe(5)
    expect(backwards(2, 2)).toBe(46)
    expect(backwards(10, 2)).toBe(0)
    expect(backwards(2, 0.02)).toBe(0)
  })

  it("exercise 2: the ends of the slider give 89.6 and 1.6 degrees", () => {
    expect((directionSpread(1, 2) / DEG).toFixed(1)).toBe("89.6")
    expect((directionSpread(100, 2) / DEG).toFixed(1)).toBe("1.6")
    expect((directionSpread(1, 0.02) / DEG).toFixed(1)).toBe("1.6")
    expect((directionRule(5, 2) / DEG).toFixed(1)).toBe("32.4")
    expect((directionRule(2, 2) / DEG).toFixed(1)).toBe("81.0")
    expect((100 * backwardsShare(1, 2)).toFixed(1)).toBe("36.2")
    // One degree needs 162 m between the fixes.
    expect(((Math.SQRT2 * 2) / DEG).toFixed(0)).toBe("162")
    expect(sigmaFromRadius(4.9, 0.5).toFixed(2)).toBe("4.16")
    expect(radiusInSigmas(0.95).toFixed(2)).toBe("2.45")
  })

  it("check questions: 70 degrees, 33 m, 0.001 g and a push of 2 m/s^2", () => {
    expect(deg(0.01 * arcsinSlope(70 * DEG))).toBe("1.68")
    expect(deg(tiltEstimate(70 * DEG, 0.01, "arcsin").off!)).toBe("1.75")
    expect(deg(tiltEstimate(70 * DEG, -0.01, "arcsin").off!)).toBe("-1.61")
    expect((directionRule(32.4, 2) / DEG).toFixed(2)).toBe("5.00")
    expect((directionSpread(32, 2) / DEG).toFixed(1)).toBe("5.1")
    expect((directionSpread(33, 2) / DEG).toFixed(1)).toBe("4.9")
    expect(deg(endRule(0.001))).toBe("2.56")
    expect((angleFromEnd(0.001) / DEG).toFixed(4)).toBe("2.5626")
    expect(numberMean([170, -170])).toBe(0)
    expect(arrowMean([170, -170]).direction).toBeCloseTo(180, 9)
    expect(arrowMean([170, -170]).length.toFixed(4)).toBe("0.9848")
    expect(deg(Math.atan(2 / G))).toBe("11.52")
  })

  it("the text of exercise 1: errors of atan2 and of the other sign", () => {
    const off = (tilt: number, error: number, formula: "arcsin" | "atan2") =>
      deg(tiltEstimate(tilt * DEG, error, formula).off!)
    expect(off(80, -0.01, "arcsin")).toBe("-2.89")
    expect(off(81, 0.01, "arcsin")).toBe("5.10")
    expect(off(80, 0.01, "atan2")).toBe("0.10")
    expect(off(60, 0.01, "atan2")).toBe("0.28")
    expect(off(0, -0.01, "arcsin")).toBe("-0.57")
    expect(deg(tiltWithGain(60 * DEG, 1.01)!)).toBe("61.01")
    // float32: the largest number below 1 is 1 - 2^-24.
    expect(deg(Math.acos(1 - 2 ** -24))).toBe("0.02")
    expect((smallestAngleFromCosine32() / DEG).toFixed(4)).toBe("0.0198")
    expect(deg(endRule(0.01))).toBe("8.10")
    expect(deg(angleFromEnd(0.01))).toBe("8.11")
    expect(deg(angleFromEnd(0.0001))).toBe("0.81")
    expect((RANDOM_DIRECTION_SPREAD / DEG).toFixed(1)).toBe("103.9")
  })

  it("the small numbers inside the sentences of the lesson", () => {
    expect(179 - -179).toBe(358)
    expect((0.01 * arcsinSlope(60 * DEG)).toFixed(4)).toBe("0.0200")
    expect((0.01 * arcsinSlope(80 * DEG)).toFixed(4)).toBe("0.0576")
    expect(Math.cos(80 * DEG).toFixed(4)).toBe("0.1736")
    expect(arcsinSlope(70 * DEG).toFixed(2)).toBe("2.92")
    expect((0.01 * arcsinSlope(70 * DEG)).toFixed(4)).toBe("0.0292")
    expect((5 * DEG).toFixed(4)).toBe("0.0873")
    expect(((Math.SQRT2 * 2) / (5 * DEG)).toFixed(1)).toBe("32.4")
    expect(endRule(0.001).toFixed(4)).toBe("0.0447")
    expect(endRule(0.01).toFixed(4)).toBe("0.1414")
    expect((angleFromEnd(0.01) / angleFromEnd(0.001)).toFixed(1)).toBe("3.2")
    expect((1 / DEG).toFixed(2)).toBe("57.30")
    // The Python example: 100 times at 0 degrees, 88 times at 80, 10 times at 90.
    const off = (tilt: number, error: number) =>
      tilt * DEG - Math.asin(Math.sin(tilt * DEG) - error)
    expect((off(0, 0.01) / off(0, 0.0001)).toFixed(0)).toBe("100")
    expect((off(80, 0.01) / off(80, 0.0001)).toFixed(0)).toBe("88")
    expect((off(90, 0.01) / off(90, 0.0001)).toFixed(0)).toBe("10")
    expect(deg(off(80, 0.01), 4)).toBe("2.8880")
    // The mean of 179 and -179 by hand.
    expect(Math.cos(179 * DEG).toFixed(5)).toBe("-0.99985")
    expect(Math.sin(179 * DEG).toFixed(5)).toBe("0.01745")
    expect((2 * Math.cos(179 * DEG)).toFixed(4)).toBe("-1.9997")
    expect(arrowMean([179, -179]).length.toFixed(4)).toBe("0.9998")
    // MuJoCo: the board at 30 degrees at rest, and the push against exercise 1.
    const rest = movingReading(30 * DEG, 0)
    expect((rest.along / G).toFixed(4)).toBe("0.5000")
    expect((rest.across / G).toFixed(4)).toBe("0.8660")
    expect((Math.atan(1 / G) / Math.asin(0.01)).toFixed(0)).toBe("10")
    expect((100 * (Math.hypot(1, G) / G - 1)).toFixed(1)).toBe("0.5")
    expect((Math.PI / 180).toFixed(7)).toBe("0.0174533")
  })
})
