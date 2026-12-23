import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import {
  LANDMARKS,
  SIGHT,
  angleBetween,
  baseAngle,
  bearingFix,
  bearingRegion,
  closestOnLines,
  closingDistance,
  distanceSlope,
  gapCosine32,
  gapHalfAngle32,
  gapReference,
  gapTangent32,
  rangeAndAngle,
  rangeFix,
  rangesTo,
  sameDigits,
  sharedPrefix,
  sightCrossings,
  sightWithError,
  threeRangeFix,
  twoRangeFix,
} from "../src/triangulation"

const fixture = JSON.parse(
  readFileSync(
    new URL("../fixtures/triangulation.json", import.meta.url),
    "utf8"
  )
) as Record<"bearings" | "ranges" | "ssa" | "gaps" | "lines", number[][]>

const DEG = Math.PI / 180
const cm = (metres: number, digits = 1) => (100 * metres).toFixed(digits)
const mm = (metres: number, digits = 5) => (1000 * metres).toFixed(digits)

describe("Octave reference", () => {
  it.each(fixture.bearings)(
    "finds the region of two bearings at %d m with a baseline of %d m and %d degrees",
    (distance, baseline, degrees, nearY, leftX, leftY, farY, slope) => {
      const region = bearingRegion(distance!, baseline!, degrees! * DEG)
      // Rays that are almost parallel: the far corner loses digits in both programs.
      expect(region.near[1]).toBeCloseTo(nearY!, 9)
      expect(region.near[0]).toBeCloseTo(0, 9)
      expect(region.left[0]).toBeCloseTo(leftX!, 9)
      expect(region.left[1]).toBeCloseTo(leftY!, 9)
      expect(region.right[0]).toBeCloseTo(-leftX!, 9)
      if (farY! < 0) {
        expect(region.far).toBeNull()
        expect(region.length).toBe(Infinity)
        expect(distance!).toBeGreaterThan(
          closingDistance(baseline!, degrees! * DEG)
        )
      } else {
        expect(region.far![1]).toBeCloseTo(farY!, 8)
        expect(distance!).toBeLessThan(
          closingDistance(baseline!, degrees! * DEG)
        )
      }
      // A central difference with a step of 1e-6 rad keeps about six digits.
      expect(distanceSlope(distance!, baseline!) / slope!).toBeCloseTo(1, 6)
    }
  )

  it.each(fixture.ranges)(
    "finds the robot at (%d, %d) with %d m of error in the first range",
    (x, y, error, twoX, twoY, threeX, threeY) => {
      const two = rangeFix([x!, y!], error!, 2)
      if (twoX === -1) expect(two.fix).toBeNull()
      else {
        expect(two.fix![0]).toBeCloseTo(twoX!, 10)
        expect(two.fix![1]).toBeCloseTo(twoY!, 10)
      }
      const three = rangeFix([x!, y!], error!, 3)
      expect(three.fix![0]).toBeCloseTo(threeX!, 12)
      expect(three.fix![1]).toBeCloseTo(threeY!, 12)
    }
  )

  it.each(fixture.ssa)(
    "counts the places of the second landmark for r1 = %d m, %d degrees and d = %d m",
    (r1, degrees, d, count, first, second) => {
      const found = rangeAndAngle(r1!, degrees! * DEG, d!)
      expect(found).toHaveLength(count!)
      if (count! > 0) expect(found[0]).toBeCloseTo(first!, 10)
      if (count! > 1) expect(found[1]).toBeCloseTo(second!, 10)
    }
  )

  it.each(fixture.gaps)(
    "gives the gap between %d m and %d m at %d degrees as single precision does",
    (a, b, degrees, cosine, half, tangent, reference) => {
      const gamma = degrees! * DEG
      // Addition, multiplication, division and the square root are rounded in the same way
      // by Math.fround and by Octave's single; so the results are equal bit for bit.
      expect(gapCosine32(a!, b!, gamma)).toBe(cosine)
      expect(gapHalfAngle32(a!, b!, gamma)).toBe(half)
      expect(gapTangent32(a!, b!, gamma)).toBe(tangent)
      expect(gapReference(a!, b!, gamma)).toBeCloseTo(reference!, 15)
    }
  )

  it.each(fixture.lines)(
    "finds the closest points of two lines of sight for an error of %d degrees",
    (degrees, x1, y1, z1, x2, y2, z2, gap) => {
      const found = sightWithError(degrees! * DEG)
      expect(found.p1[0]).toBeCloseTo(x1!, 10)
      expect(found.p1[1]).toBeCloseTo(y1!, 10)
      expect(found.p1[2]).toBeCloseTo(z1!, 10)
      expect(found.p2[0]).toBeCloseTo(x2!, 10)
      expect(found.p2[1]).toBeCloseTo(y2!, 10)
      expect(found.p2[2]).toBeCloseTo(z2!, 10)
      expect(found.gap).toBeCloseTo(gap!, 10)
    }
  )
})

describe("the pieces fit together", () => {
  it("returns the pillar itself for exact angles", () => {
    const alpha = Math.atan2(3, 1 + 0.4)
    const beta = Math.atan2(3, 0.4 - 1)
    // Cameras at -0.4 and 0.4, pillar at (1, 3).
    const fix = bearingFix(0.8, alpha, beta)!
    expect(fix[0]).toBeCloseTo(1, 12)
    expect(fix[1]).toBeCloseTo(3, 12)
    expect(bearingFix(0.8, Math.PI / 2, Math.PI / 2)).toBeNull()
  })

  it("gives the height by the two forms of the article Solution of triangles", () => {
    const [l, a, b] = [100, 60 * DEG, 75 * DEG]
    const sines = (l * Math.sin(a) * Math.sin(b)) / Math.sin(a + b)
    const tangents =
      (l * Math.tan(a) * Math.tan(b)) / (Math.tan(a) + Math.tan(b))
    expect(bearingFix(l, a, b)![1]).toBeCloseTo(sines, 10)
    expect(sines).toBeCloseTo(tangents, 10)
    expect(sines.toFixed(3)).toBe("118.301")
  })

  it("returns the robot for exact ranges, with two and with three landmarks", () => {
    for (const robot of [
      [1, 2],
      [3.3, 0.4],
      [2, 2.9],
    ] as const) {
      const d = rangesTo(robot)
      const two = twoRangeFix(4, d[0]!, d[1]!)!
      const three = threeRangeFix(d)
      for (const fix of [two, three]) {
        expect(fix[0]).toBeCloseTo(robot[0], 12)
        expect(fix[1]).toBeCloseTo(robot[1], 12)
      }
    }
  })

  it("counts one place when the circle touches the line of sight", () => {
    expect(rangeAndAngle(5, 30 * DEG, 2.5)).toHaveLength(1)
    expect(rangeAndAngle(5, 30 * DEG, 2.5)[0]).toBeCloseTo(
      5 * Math.cos(30 * DEG),
      12
    )
    expect(rangeAndAngle(5, 30 * DEG, 5)).toHaveLength(1)
  })

  it("counts equal digits from the first digit that is not zero", () => {
    expect(sameDigits("43.84755", "43.68336")).toBe(2)
    expect(sameDigits("0.17453", "0.17453")).toBe(5)
    expect(sameDigits("0.00000", "0.17453")).toBe(0)
    expect(sharedPrefix("43.84755", "43.68336")).toBe(3)
  })

  it("puts the middle of the shortest segment on the ball when both cameras aim well", () => {
    const found = sightWithError(0)
    expect(found.gap).toBeCloseTo(0, 12)
    expect(found.miss).toBeCloseTo(0, 12)
    const skew = closestOnLines([0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0])
    expect(skew.gap).toBeCloseTo(1, 12)
    expect(skew.mid).toEqual([0, 0, 0.5])
    expect(SIGHT.ball).toEqual([0, 3, 1])
  })
})

describe("numbers quoted in the triangulation lesson", () => {
  const region = (distance: number, baseline = 0.5, degrees = 0.5) =>
    bearingRegion(distance, baseline, degrees * DEG)

  it("exercise 1: the region is 7.4 cm long at 1 m and 7.96 m long at 10 m", () => {
    const near = region(1)
    expect((near.apex / DEG).toFixed(1)).toBe("28.1")
    expect((near.alpha / DEG).toFixed(1)).toBe("76.0")
    expect(near.range.map((v) => v.toFixed(2))).toEqual(["0.96", "1.04"])
    expect(cm(near.length)).toBe("7.4")
    const far = region(10)
    expect((far.apex / DEG).toFixed(1)).toBe("2.9")
    expect((far.alpha / DEG).toFixed(1)).toBe("88.6")
    expect(far.range.map((v) => v.toFixed(2))).toEqual(["7.41", "15.37"])
    expect(far.length.toFixed(2)).toBe("7.96")
    expect(Math.round(far.length / near.length)).toBe(107)
    const middle = region(5)
    expect(middle.range.map((v) => v.toFixed(2))).toEqual(["4.26", "6.06"])
    expect(middle.length.toFixed(2)).toBe("1.80")
  })

  it("exercise 1: twice the baseline gives less than half the length", () => {
    const wide = region(10, 1)
    expect(wide.range.map((v) => v.toFixed(2))).toEqual(["8.51", "12.12"])
    expect(wide.length.toFixed(2)).toBe("3.61")
    expect((wide.apex / DEG).toFixed(1)).toBe("5.7")
  })

  it("exercise 1: with 1.5 degrees the region is open at 10 m", () => {
    const open = region(10, 0.5, 1.5)
    expect(open.far).toBeNull()
    expect(open.range[0].toFixed(2)).toBe("4.88")
    expect(closingDistance(0.5, 1.5 * DEG).toFixed(2)).toBe("9.55")
    expect(closingDistance(0.5, 0.5 * DEG).toFixed(1)).toBe("28.6")
  })

  it("formulas: the slope is 3.7 cm per degree at 1 m and 3.49 m per degree at 10 m", () => {
    expect(distanceSlope(1, 0.5)).toBeCloseTo(2.125, 12)
    expect(distanceSlope(10, 0.5)).toBeCloseTo(200.125, 12)
    expect(cm(distanceSlope(1, 0.5) * DEG)).toBe("3.7")
    expect((distanceSlope(10, 0.5) * DEG).toFixed(2)).toBe("3.49")
    expect(Math.round(distanceSlope(10, 0.5) / distanceSlope(1, 0.5))).toBe(94)
    // Both angles half a degree too large, by the straight-line rule.
    expect(cm(distanceSlope(1, 0.5) * DEG)).toBe("3.7")
    expect((2 * distanceSlope(10, 0.5) * 0.5 * DEG).toFixed(2)).toBe("3.49")
    expect((region(10).range[1] - 10).toFixed(2)).toBe("5.37")
    expect((region(1).range[1] - 1).toFixed(3)).toBe("0.038")
    expect((2 * distanceSlope(1, 0.5) * 0.5 * DEG).toFixed(3)).toBe("0.037")
    // The worked example: both angles 76.5 degrees.
    const worked = bearingFix(0.5, 76.5 * DEG, 76.5 * DEG)![1]
    expect(worked.toFixed(3)).toBe("1.041")
    expect((baseAngle(1, 0.5) / DEG).toFixed(2)).toBe("75.96")
  })

  it("exercise 2: two circles leave two places and the third range decides", () => {
    const d = rangesTo([1, 2])
    expect(d.map((v) => v.toFixed(2))).toEqual(["2.24", "3.61", "1.41"])
    expect(d.map((v) => v.toFixed(4))).toEqual(["2.2361", "3.6056", "1.4142"])
    const fix = twoRangeFix(4, d[0]!, d[1]!)!
    expect(fix.map((v) => v.toFixed(2))).toEqual(["1.00", "2.00"])
    expect(rangesTo([1, -2])[2]!.toFixed(2)).toBe("5.10")
    expect(
      (angleBetween([1, 2], LANDMARKS[0]!, LANDMARKS[1]!) / DEG).toFixed(1)
    ).toBe("82.9")
    expect(
      (angleBetween([1, 0.2], LANDMARKS[0]!, LANDMARKS[1]!) / DEG).toFixed(1)
    ).toBe("164.9")
  })

  it("exercise 2: 5 cm of error moves the place 5.0 cm at y = 2 and 14.4 cm at y = 0.2", () => {
    const high = rangeFix([1, 2], 0.05, 2)
    expect(high.fix!.map((v) => v.toFixed(2))).toEqual(["1.03", "2.04"])
    expect(cm(high.shift!)).toBe("5.0")
    expect(cm(rangeFix([1, 2], -0.05, 2).shift!)).toBe("5.0")
    const low = rangeFix([1, 0.2], 0.05, 2)
    expect(low.fix!.map((v) => v.toFixed(2))).toEqual(["1.01", "0.34"])
    expect(cm(low.shift!)).toBe("14.4")
    expect(rangeFix([1, 0.2], -0.05, 2).fix).toBeNull()
    expect(cm(rangeFix([1, 0.5], 0.05, 2).shift!)).toBe("8.1")
  })

  it("exercise 2: the third landmark brings it down to 2.2 cm", () => {
    expect(cm(rangeFix([1, 0.2], 0.05, 3).shift!)).toBe("2.2")
    expect(cm(rangeFix([1, 0.2], -0.05, 3).shift!)).toBe("2.1")
    expect(cm(rangeFix([1, 2], 0.05, 3).shift!)).toBe("4.7")
  })

  it("exercise 3: 3 m gives two places, 2.5 m one, 2.4 m none, 5 m one", () => {
    const at = (d: number) =>
      rangeAndAngle(5, 30 * DEG, d).map((v) => v.toFixed(2))
    expect(at(3)).toEqual(["2.67", "5.99"])
    expect(at(2.5)).toEqual(["4.33"])
    expect(at(2.4)).toEqual([])
    expect(at(2.6)).toEqual(["3.62", "5.04"])
    expect(at(5)).toEqual(["8.66"])
    expect(at(6)).toEqual(["9.78"])
    expect((5 * Math.sin(30 * DEG)).toFixed(1)).toBe("2.5")
  })

  it("exercise 4: single precision gives 43.85 mm for 43.68 mm, and 3.91 mm for 2.65 mm", () => {
    const quarter = 0.25 * DEG
    expect(mm(gapCosine32(10, 10.002, quarter))).toBe("43.84755")
    expect(mm(gapHalfAngle32(10, 10.002, quarter))).toBe("43.68336")
    expect(mm(gapTangent32(10, 10.002, quarter))).toBe("43.68336")
    expect(mm(gapReference(10, 10.002, quarter))).toBe("43.68336")
    const tiny = 0.01 * DEG
    expect(mm(gapCosine32(10, 10.002, tiny))).toBe("3.90625")
    expect(mm(gapHalfAngle32(10, 10.002, tiny))).toBe("2.65447")
    expect(mm(gapReference(10, 10.002, tiny))).toBe("2.65447")
    expect(mm(gapCosine32(10, 10, 0.001 * DEG))).toBe("0.00000")
    expect(mm(gapReference(10, 10, 0.001 * DEG))).toBe("0.17453")
    expect(mm(gapHalfAngle32(10, 10, 0.001 * DEG))).toBe("0.17453")
    // Near 200 single precision numbers are 2^-16 apart, and the root of that is 3.90625 mm.
    expect(Math.fround(200 + 2 ** -17)).toBe(200)
    expect(Math.fround(200 + 2 ** -16)).toBe(200 + 2 ** -16)
    expect(mm(Math.sqrt(2 ** -16))).toBe("3.90625")
    expect((2 ** -16).toFixed(6)).toBe("0.000015")
  })

  it("3D view: the lines miss each other by 4.0 cm and the estimate by 22.3 cm at 1 degree", () => {
    const shown = (degrees: number) => {
      const { gap, miss } = sightWithError(degrees * DEG)
      return [cm(gap), cm(miss)]
    }
    expect(shown(0.5)).toEqual(["1.9", "11.2"])
    expect(shown(1)).toEqual(["4.0", "22.3"])
    expect(shown(2)).toEqual(["8.6", "42.5"])
  })
})

describe("more numbers of the lesson text", () => {
  const half = 0.5 * DEG

  it("exercise 1: both angles 0.5 degrees too large give 1.038 m, and the length grows 107 times", () => {
    const alpha = baseAngle(1, 0.5)
    expect((alpha / DEG).toFixed(2)).toBe("75.96")
    expect(Math.sin(alpha) ** 2).toBeCloseTo(0.9412, 4)
    expect(Math.sin(2 * alpha)).toBeCloseTo(0.4706, 4)
    expect(((alpha + half) / DEG).toFixed(2)).toBe("76.46")
    expect(bearingFix(0.5, alpha + half, alpha + half)![1].toFixed(3)).toBe(
      "1.038"
    )
    const near = bearingRegion(1, 0.5, half)
    const far = bearingRegion(10, 0.5, half)
    expect(Math.round(far.length / near.length)).toBe(107)
    expect((near.apex / DEG).toFixed(1)).toBe("28.1")
    expect((far.apex / DEG).toFixed(3)).toBe("2.864")
    // The far end lies 5.37 m behind the pillar, the near end 2.59 m before it.
    expect((far.range[1] - 10).toFixed(2)).toBe("5.37")
    expect((10 - far.range[0]).toFixed(2)).toBe("2.59")
    expect(closingDistance(0.5, 1.5 * DEG).toFixed(2)).toBe("9.55")
    expect(closingDistance(0.5, half).toFixed(2)).toBe("28.65")
  })

  it("formulas: 2.125 and 200.125 m per radian, 94 times, and 3.49 m for two errors of 0.5 degrees", () => {
    expect(distanceSlope(1, 0.5)).toBeCloseTo(2.125, 12)
    expect(distanceSlope(10, 0.5)).toBeCloseTo(200.125, 12)
    expect(Math.round(distanceSlope(10, 0.5) / distanceSlope(1, 0.5))).toBe(94)
    expect((2 * half * distanceSlope(10, 0.5)).toFixed(2)).toBe("3.49")
    expect(DEG.toFixed(5)).toBe("0.01745")
    expect(half.toFixed(6)).toBe("0.008727")
  })

  it("formulas: the spread of the crossing point is 2.47 m at 10 m", () => {
    const r = Math.hypot(10, 0.25)
    expect(r.toFixed(3)).toBe("10.003")
    const gamma = bearingRegion(10, 0.5, half).apex
    expect(((half * Math.hypot(r, r)) / Math.sin(gamma)).toFixed(2)).toBe(
      "2.47"
    )
    // The rule of the Python example at distance = 10.
    expect((Math.SQRT2 * half * distanceSlope(10, 0.5)).toFixed(3)).toBe(
      "2.470"
    )
    expect((Math.SQRT2 * half * distanceSlope(5, 0.5)).toFixed(3)).toBe("0.619")
    expect((Math.SQRT2 * half * distanceSlope(20, 0.5)).toFixed(3)).toBe(
      "9.875"
    )
  })

  it("exercise 1: a stereo pair with f = 500 pixel and b = 0.5 m errs 1.6 cm at 2 m and 42 cm at 10 m per pixel", () => {
    const depth = (disparity: number) => (500 * 0.5) / disparity
    expect(depth(125)).toBe(2)
    expect(depth(25)).toBe(10)
    expect(cm(depth(124) - 2)).toBe("1.6")
    expect(cm(depth(24) - 10, 0)).toBe("42")
    expect(Math.round((depth(24) - 10) / (depth(124) - 2))).toBe(26)
  })

  it("exercise 2: the error over the sine of the crossing angle is 5.0 cm and 8.5 cm", () => {
    const crossing = (y: number) => {
      const angle = angleBetween([1, y], LANDMARKS[0]!, LANDMARKS[1]!)
      return Math.min(angle, Math.PI - angle)
    }
    expect((crossing(2) / DEG).toFixed(1)).toBe("82.9")
    expect((crossing(0.5) / DEG).toFixed(1)).toBe("36.0")
    expect((crossing(0.2) / DEG).toFixed(1)).toBe("15.1")
    expect((5 / Math.sin(crossing(2))).toFixed(1)).toBe("5.0")
    expect((5 / Math.sin(crossing(0.5))).toFixed(1)).toBe("8.5")
    expect(cm(rangeFix([1, 0.5], 0.05, 2).shift!)).toBe("8.1")
    expect(rangeFix([1, 0.2], -0.05, 2).fix).toBeNull()
    expect(cm(rangeFix([1, 0.2], -0.05, 3).shift!)).toBe("2.1")
  })

  it("Octave table: with three landmarks the shift is about 5/12 of d1 times the error", () => {
    for (const [y, two, three] of [
      [2, "5.0", "4.7"],
      [1, "5.5", "3.0"],
      [0.5, "8.1", "2.4"],
      [0.2, "14.4", "2.2"],
    ] as const) {
      expect(cm(rangeFix([1, y], 0.05, 2).shift!)).toBe(two)
      const shift = rangeFix([1, y], 0.05, 3).shift!
      expect(cm(shift)).toBe(three)
      // dx = d1 e / 4 and dy = d1 e / 3 for a small error e.
      expect(shift / (Math.hypot(1, y) * 0.05)).toBeCloseTo(5 / 12, 1)
    }
  })

  it("exercise 3: 1 cm on the map moves the place by 22 cm near 2.5 m", () => {
    const places = rangeAndAngle(5, 30 * DEG, 2.51)
    expect(places.map((r) => r.toFixed(2))).toEqual(["4.11", "4.55"])
    expect(cm(places[1]! - rangeAndAngle(5, 30 * DEG, 2.5)[0]!, 0)).toBe("22")
    const wide = rangeAndAngle(5, 30 * DEG, 2.6)
    expect(wide.map((r) => r.toFixed(2))).toEqual(["3.62", "5.04"])
    expect(4.33 - wide[0]!).toBeGreaterThan(0.7)
    expect(wide[1]! - 4.33).toBeGreaterThan(0.7)
    expect(rangeAndAngle(5, 30 * DEG, 4.9).map((r) => r.toFixed(2))).toEqual([
      "0.12",
      "8.54",
    ])
    expect(rangeAndAngle(5, 30 * DEG, 6).map((r) => r.toFixed(2))).toEqual([
      "9.78",
    ])
    // At 5 m the other crossing is the robot itself, beyond it lies behind the robot.
    expect(sightCrossings(5, 30 * DEG, 5)[0]).toBeCloseTo(0, 9)
    expect(sightCrossings(5, 30 * DEG, 6)[0]).toBeLessThan(-1)
    for (let d = 2.6; d < 4.95; d += 0.1)
      expect(rangeAndAngle(5, 30 * DEG, d)).toHaveLength(2)
  })

  it("exercise 4: the digits that the widget shows", () => {
    const shown = (b: number, degrees: number) =>
      [gapReference, gapCosine32, gapHalfAngle32, gapTangent32].map((gap) =>
        mm(gap(10, b, degrees * DEG), 4)
      )
    expect(shown(10.002, 0.25)).toEqual([
      "43.6834",
      "43.8475",
      "43.6834",
      "43.6834",
    ])
    expect(shown(10.002, 0.01)).toEqual([
      "2.6545",
      "3.9063",
      "2.6545",
      "2.6545",
    ])
    expect(shown(10.002, 0.001)).toEqual([
      "2.0075",
      "3.9063",
      "2.0075",
      "2.0075",
    ])
    expect(shown(10, 0.001)).toEqual(["0.1745", "0.0000", "0.1745", "0.1745"])
    expect(shown(10, 0.01)).toEqual(["1.7453", "0.0000", "1.7453", "1.7453"])
    expect(sameDigits("43.8475", "43.6834")).toBe(2)
    expect(sameDigits("3.9063", "2.6545")).toBe(0)
  })

  it("exercise 4: near 200 single precision keeps steps of 0.000015", () => {
    const a = Math.fround(10)
    const b = Math.fround(10.002)
    const sum = Math.fround(Math.fround(a * a) + Math.fround(b * b))
    const product = (degrees: number) =>
      Math.fround(
        Math.fround(Math.fround(2 * a) * b) *
          Math.fround(Math.cos(degrees * DEG))
      )
    expect(sum.toFixed(3)).toBe("200.040")
    expect(product(0.25).toFixed(3)).toBe("200.038")
    expect(Math.fround(sum - product(0.25)).toFixed(4)).toBe("0.0019")
    const step = 2 ** -16
    expect(step.toFixed(6)).toBe("0.000015")
    expect(Math.fround(sum - product(0.01))).toBe(step)
    expect(Math.sqrt(step).toFixed(7)).toBe("0.0039063")
    // Check question 4.
    expect(Math.cos(0.01 * DEG).toFixed(9)).toBe("0.999999985")
    expect(Math.fround(Math.cos(0.01 * DEG))).toBe(1)
    expect((2 ** -24).toFixed(8)).toBe("0.00000006")
    expect(Math.sin(0.005 * DEG).toFixed(6)).toBe("0.000087")
  })

  it("check questions: a baseline of 0.9 m, a third landmark on the line, the inscribed circle", () => {
    expect(bearingRegion(5, 0.5, half).length.toFixed(2)).toBe("1.80")
    expect(bearingRegion(5, 0.8, half).length.toFixed(2)).toBe("1.11")
    expect(cm(bearingRegion(5, 0.9, half).length)).toBe("98.7")
    // A third landmark at (2, 0) is as far from (1, 2) as from (1, -2).
    const onLine = [LANDMARKS[0]!, LANDMARKS[1]!, [2, 0]] as const
    expect(rangesTo([1, 2], onLine)).toEqual(rangesTo([1, -2], onLine))
    const fix = threeRangeFix(rangesTo([1, 2], onLine), onLine)
    expect(fix.every(Number.isFinite)).toBe(false)
    // Sides 4, 3 and 5: s = 6 and the radius is sqrt(1 * 2 * 3 / 6).
    const s = (4 + 3 + 5) / 2
    expect(Math.sqrt(((s - 4) * (s - 3) * (s - 5)) / s)).toBe(1)
    expect(Math.atan(1 / (s - 5)) / DEG).toBeCloseTo(45, 12)
  })
})
