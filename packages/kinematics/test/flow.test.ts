import { describe, expect, it } from "vitest"
import reference from "../fixtures/flow.json"
import {
  STRIPE,
  brightness,
  buoyArrival,
  buoyPlace,
  channelGain,
  channelGrowth,
  channelSpeed,
  channelVelocity,
  channelWidth,
  edgeChange,
  edgesOf,
  isothermPlace,
  isothermSpeed,
  motionFromTwo,
  normalFlow,
  pathline,
  puffPlace,
  readingRate,
  river,
  robotPlace,
  roomTemperature,
  sensorRate,
  steadyHeadings,
  steadyWind,
  streakline,
  turningVelocity,
  turningWind,
  upwindPass,
  windAt,
  windRadius,
  type Pattern,
  type Vec2,
} from "../src/flow"

const DEG = Math.PI / 180
const pair = (values: number[]) => values as unknown as Vec2
const near = (got: Vec2, want: number[], digits: number) => {
  expect(got[0]).toBeCloseTo(want[0]!, digits)
  expect(got[1]).toBeCloseTo(want[1]!, digits)
}

describe("Octave reference", () => {
  it.each(reference.channels)(
    "moves the water of a channel with $end m at the end, $x m from the start",
    ({ end, x, width, speed, growth, gain, arrival, place }) => {
      const channel = { ...river, end }
      expect(channelWidth(x, channel)).toBeCloseTo(width, 12)
      expect(channelSpeed(x, channel)).toBeCloseTo(speed, 12)
      expect(channelGrowth(x, channel)).toBeCloseTo(growth, 12)
      // The reference is a difference of two speeds 0.2 ms apart.
      expect(channelGain(x, channel)).toBeCloseTo(gain, 6)
      expect(buoyArrival(x, channel)).toBeCloseTo(arrival, 12)
      expect(buoyPlace(arrival, channel)).toBeCloseTo(place, 9)
    }
  )

  it("puts the buoy where the integrated speed puts it", () => {
    for (const { end, t, place } of reference.clock)
      t.forEach((time, i) =>
        expect(buoyPlace(time, { ...river, end })).toBeCloseTo(place[i]!, 9)
      )
  })

  it("moves the water beside the middle line towards it", () => {
    for (const { place, velocity } of reference.sideways)
      near(channelVelocity(place[0]!, place[1]!), velocity, 12)
  })

  it.each(reference.readings)(
    "reads the thermometer of a robot at $speed m/s and $degrees degrees",
    ({ speed, degrees, here, total }) => {
      const rate = readingRate(speed, degrees * DEG)
      expect(rate.here).toBeCloseTo(here, 12)
      expect(rate.total).toBeCloseTo(total, 12)
      expect(rate.moving).toBeCloseTo(total - here, 12)
    }
  )

  it("finds every heading with a constant reading", () => {
    for (const { speed, degrees } of reference.headings)
      expect(steadyHeadings(speed).map((a) => +(a / DEG).toFixed(9))).toEqual(
        (degrees as number[]).map((d) => +d.toFixed(9))
      )
    expect(sensorRate(0.1, [0.5, -0.2], [0.4, 0.3]).total).toBeCloseTo(
      reference.tilted,
      12
    )
  })

  it("carries balloon and smoke with the wind", () => {
    for (const { released, now, place, nearest, miss } of reference.puffs) {
      const puff = puffPlace(released, now)
      near(puff, place, 8)
      const pass = upwindPass(puff, now)
      near(pass.nearest, nearest, 8)
      expect(pass.miss).toBeCloseTo(miss, 8)
    }
  })

  it("sees only the motion across an edge", () => {
    for (const { degrees, change, seen, corner } of reference.pixels) {
      const pixel = edgeChange(degrees * DEG)
      near([pixel.ix, pixel.iy], change, 10)
      expect(pixel.it).toBeCloseTo(change[2]!, 10)
      near(normalFlow(pixel), seen, 10)
      const other = edgeChange(degrees * DEG + Math.PI / 2)
      near(motionFromTwo(pixel, other)!, corner, 10)
    }
  })

  it("draws the picture behind the window", () => {
    for (const { degrees, place, t, ...grey } of reference.greys)
      for (const pattern of ["edge", "stripe", "corner"] as const)
        expect(brightness(pattern, degrees * DEG, pair(place), t)).toBeCloseTo(
          grey[pattern],
          9
        )
  })

  it("gives every point of a turning body its velocity", () => {
    for (const { rate, axis, place, velocity, twist } of reference.bodies) {
      near(turningVelocity(rate, pair(axis), pair(place)), velocity, 12)
      near(turningVelocity(rate, pair(axis), [0, 0]), twist.slice(3), 12)
    }
  })
})

describe("agreement of the parts", () => {
  it("lets the picture change at the pixel as the equation says", () => {
    const d = 0.01
    for (const pattern of ["edge", "stripe", "corner"] as const) {
      const across = 0.5
      const n: Vec2 = [Math.cos(across), Math.sin(across)]
      const places: Vec2[] =
        pattern === "edge"
          ? [[0, 0]]
          : pattern === "stripe"
            ? [
                [0, 0],
                [-STRIPE * n[0], -STRIPE * n[1]],
              ]
            : [
                [4 * n[1], -4 * n[0]],
                [-4 * n[0], -4 * n[1]],
              ]
      const at = (x: number, y: number, t: number) =>
        brightness(pattern, across, [x, y], t)
      places.forEach(([x, y], i) => {
        const pixel = edgeChange(edgesOf(pattern, across)[i]!)
        const slope = (a: number, b: number) => (a - b) / (2 * d)
        expect(slope(at(x + d, y, 0), at(x - d, y, 0))).toBeCloseTo(pixel.ix, 8)
        expect(slope(at(x, y + d, 0), at(x, y - d, 0))).toBeCloseTo(pixel.iy, 8)
        expect(slope(at(x, y, d), at(x, y, -d))).toBeCloseTo(pixel.it, 8)
      })
    }
  })

  it("puts the ends of path and smoke at the chimney and the balloon", () => {
    for (const now of [0, 15, 30, 47.5, 60]) {
      const path = pathline(now)
      const smoke = streakline(now)
      expect(path).toHaveLength(61)
      near(path[0]!, [0, 0], 12)
      near(smoke.at(-1)!, [0, 0], 12)
      near(path.at(-1)!, [...smoke[0]!], 12)
      // The way of a younger puff starts at the chimney as well and ends in the smoke.
      const way = pathline(now, turningWind, now / 4)
      near(way[0]!, [0, 0], 12)
      near(way.at(-1)!, [...smoke[15]!], 12)
    }
  })

  it("draws one line three times when the wind never turns", () => {
    const now = 20
    for (const [x, y] of [
      ...pathline(now, steadyWind),
      ...streakline(now, steadyWind),
    ]) {
      expect(y).toBe(0)
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThanOrEqual(40)
    }
    expect(windAt(now, steadyWind)).toEqual([2, 0])
    expect(
      upwindPass(puffPlace(5, now, steadyWind), now, steadyWind).miss
    ).toBe(0)
  })
})

describe("numbers quoted in the flow lesson", () => {
  const at = (value: number, digits = 2) => {
    const text = value.toFixed(digits)
    return Number(text) === 0 ? (0).toFixed(digits) : text
  }

  it("exercise 1: the post always reads the same, the buoy gets faster", () => {
    expect([0, 1, 2, 3, 4].map((x) => at(channelSpeed(x)))).toEqual([
      "0.50",
      "0.57",
      "0.67",
      "0.80",
      "1.00",
    ])
    expect(buoyArrival(2)).toBe(3.5)
    expect(buoyArrival(4)).toBe(6)
    expect(at(buoyPlace(3.5))).toBe("2.00")
    expect(at(channelSpeed(buoyPlace(6)))).toBe("1.00")
    expect(
      [channelSpeed(2), channelGrowth(2), channelGain(2)].map((v) => at(v, 3))
    ).toEqual(["0.667", "0.111", "0.074"])
  })

  it("exercise 1: other widths at the end", () => {
    const even = { ...river, end: 2 }
    const wide = { ...river, end: 3 }
    expect(at(channelSpeed(3, even))).toBe("0.50")
    expect(channelGain(3, even)).toBe(0)
    expect(buoyArrival(2, wide)).toBe(4.5)
    expect(buoyArrival(4, wide)).toBe(10)
    expect(
      [channelSpeed(2, wide), channelGrowth(2, wide), channelGain(2, wide)].map(
        (v) => at(v, 3)
      )
    ).toEqual(["0.400", "-0.040", "-0.016"])
  })

  it("exercise 2: the thermometer of the robot after five seconds", () => {
    const end = (speed: number, degrees: number) => {
      const [x] = robotPlace([3, 3], speed, degrees * DEG, 5)
      return [
        at(readingRate(speed, degrees * DEG).total, 3),
        at(roomTemperature(x, 5), 1),
      ]
    }
    expect(at(roomTemperature(3, 0), 1)).toBe("19.5")
    expect(at(roomTemperature(3, 5), 1)).toBe("20.0")
    expect(end(0, 0)).toEqual(["0.100", "20.0"])
    expect(end(0.4, 0)).toEqual(["0.300", "21.0"])
    expect(end(0.4, 90)).toEqual(["0.100", "20.0"])
    expect(end(0.4, 180)).toEqual(["-0.100", "19.0"])
    expect(end(0.4, 120)).toEqual(["0.000", "19.5"])
    expect(end(0.4, 240)).toEqual(["0.000", "19.5"])
  })

  it("exercise 2: which headings of the slider read 0.000", () => {
    const still = (speed: number) =>
      Array.from({ length: 36 }, (_, i) => 10 * i).filter(
        (d) => at(readingRate(speed, d * DEG).total, 3) === "0.000"
      )
    expect(still(0.4)).toEqual([120, 240])
    expect(still(0.2)).toEqual([180])
    expect(still(0.1)).toEqual([])
    expect(at(readingRate(0.1, 180 * DEG).total, 3)).toBe("0.050")
    expect(isothermSpeed).toBe(0.2)
    expect(isothermPlace(19.5, 0)).toBe(3)
    expect(at(isothermPlace(19.5, 5))).toBe("2.00")
  })

  it("exercise 3: path, smoke and the robot that goes against the wind", () => {
    const distance = ([x, y]: Vec2) => at(Math.hypot(x, y), 1)
    expect(at(windRadius(), 1)).toBe("19.1")
    expect(distance(puffPlace(0, 30))).toBe("38.2")
    expect(distance(puffPlace(0, 60))).toBe("0.0")
    const miss = (age: number) =>
      at(upwindPass(puffPlace(30 - age, 30), 30).miss, 1)
    expect([5, 15, 30].map(miss)).toEqual(["2.6", "19.1", "38.2"])
    for (const now of [15, 30, 45, 60])
      expect(upwindPass(puffPlace(now - 5, now), now).miss).toBeCloseTo(
        windRadius() * (1 - Math.cos(30 * DEG)),
        9
      )
  })

  it("exercise 3: path and smoke are two halves of one circle", () => {
    const radius = windRadius()
    for (const [x, y] of pathline(30)) {
      expect(Math.hypot(x, y - radius)).toBeCloseTo(radius, 9)
      expect(x).toBeGreaterThan(-1e-9)
    }
    for (const [x, y] of streakline(30)) {
      expect(Math.hypot(x, y - radius)).toBeCloseTo(radius, 9)
      expect(x).toBeLessThan(1e-9)
    }
    for (const [x, y] of pathline(60))
      expect(Math.hypot(x, y - radius)).toBeCloseTo(radius, 9)
    for (const [x, y] of streakline(60))
      expect(Math.hypot(x, y + radius)).toBeCloseTo(radius, 9)
  })

  it("exercise 4: one motion, three answers of one pixel", () => {
    const seen = (degrees: number) =>
      normalFlow(edgeChange(degrees * DEG)).map((v) => at(v, 1))
    expect(seen(0)).toEqual(["2.0", "0.0"])
    expect(seen(45)).toEqual(["1.5", "1.5"])
    expect(seen(90)).toEqual(["0.0", "1.0"])
    const [a, b] = edgesOf("corner", 0).map((d) => edgeChange(d))
    expect(motionFromTwo(a!, b!)!.map((v) => at(v, 1))).toEqual(["2.0", "1.0"])
    for (const degrees of [0, 15, 30, 45, 60, 75, 90]) {
      const [front, back] = edgesOf("stripe", degrees * DEG).map((d) =>
        edgeChange(d)
      )
      expect(motionFromTwo(front!, back!)).toBeNull()
    }
  })

  it("3D view: the probe at the origin and the car", () => {
    for (const [d, probe] of [
      [0, 0],
      [4, 2],
      [8, 4],
    ] as const) {
      const [vx, vy] = turningVelocity(0.5, [d, 0], [0, 0])
      expect(Math.hypot(vx, vy)).toBe(probe)
      expect(turningVelocity(0.5, [d, 0], [d, 4])).toEqual([-2, 0])
    }
  })

  it("3D view: the car of Modern Robotics, Example 3.23", () => {
    const axis: Vec2 = [2, -1]
    near(turningVelocity(2, axis, [0, 0]), [-2, -4], 12)
    const [vx, vy] = turningVelocity(2, axis, [4, 0.4])
    near([vx, vy], [-2.8, 4], 12)
    // In the axes of the car, whose x axis points against the fixed one: R = diag(-1, 1, -1).
    near([-vx, vy], [2.8, 4], 12)
  })

  it("exercise 1: a second behind the post the robot is faster than the rate says", () => {
    expect(at(channelSpeed(2) + channelGain(2))).toBe("0.74")
    expect(at(channelSpeed(buoyPlace(4.5)))).toBe("0.76")
  })

  it("exercise 3: a steady wind leads the robot to the chimney", () => {
    for (const age of [5, 15, 20])
      expect(
        at(
          upwindPass(puffPlace(20 - age, 20, steadyWind), 20, steadyWind).miss,
          1
        )
      ).toBe("0.0")
  })

  it("formulas: the river in its short form", () => {
    for (const x of [0, 1, 2, 3, 4]) {
      expect(channelSpeed(x) * channelWidth(x)).toBeCloseTo(1, 12)
      expect(4 / (8 - x)).toBeCloseTo(channelSpeed(x), 12)
      expect(4 / (8 - x) ** 2).toBeCloseTo(channelGrowth(x), 12)
    }
    for (const t of [0, 1, 3.5, 4.5, 6]) {
      const x = buoyPlace(t)
      expect(8 - Math.sqrt(64 - 8 * t)).toBeCloseTo(x, 12)
      expect(4 / Math.sqrt(64 - 8 * t)).toBeCloseTo(channelSpeed(x), 12)
      expect(16 / (64 - 8 * t) ** 1.5).toBeCloseTo(channelGain(x), 12)
    }
    expect((64 - 8 * 3.5) ** 1.5).toBe(216)
    expect(at(16 / 216, 3)).toBe("0.074")
  })

  it("formulas and programs: the headings with a constant reading", () => {
    const degrees = (speed: number) =>
      steadyHeadings(speed).map((angle) => at(angle / DEG))
    expect(degrees(0.4)).toEqual(["120.00", "240.00"])
    expect(degrees(0.2)).toEqual(["180.00"])
    expect(degrees(0.1)).toEqual([])
    expect(degrees(0.5)).toEqual(["113.58", "246.42"])
    expect(-0.2 / 0.5).toBe(-0.4)
  })

  it("formulas: the circle of the turning wind", () => {
    expect(windRadius()).toBeCloseTo(120 / (2 * Math.PI), 12)
    const [wx, wy] = windAt(5)
    expect(at(Math.atan2(wy, wx) / DEG)).toBe("30.00")
    expect(at(19.1 * (1 - Math.cos(30 * DEG)), 1)).toBe("2.6")
  })

  it("exercise 4 and formulas: what the pixels measure", () => {
    const table = (pattern: Pattern, degrees: number) =>
      edgesOf(pattern, degrees * DEG).map((edge) => {
        const { ix, iy, it: later } = edgeChange(edge)
        return [ix, iy, later].map((value) => at(value, 1))
      })
    expect(table("edge", 0)).toEqual([["40.0", "0.0", "-80.0"]])
    expect(table("edge", 45)).toEqual([["28.3", "28.3", "-84.9"]])
    expect(table("edge", 90)).toEqual([["0.0", "40.0", "-40.0"]])
    expect(table("stripe", 0)[1]).toEqual(["-40.0", "0.0", "80.0"])
    expect(table("corner", 0)[1]).toEqual(["0.0", "40.0", "-40.0"])
    // Both (2, 1) and (3, 0) fit the edge at 45 degrees: u + v = 3.
    const { ix, iy, it: later } = edgeChange(45 * DEG)
    expect(2 * ix + iy + later).toBeCloseTo(0, 10)
    expect(3 * ix + later).toBeCloseTo(0, 10)
  })

  it("quiz: the end of the river, the sum of one gauge and one pixel", () => {
    expect([channelSpeed(4), channelGrowth(4), channelGain(4)]).toEqual([
      1, 0.25, 0.25,
    ])
    expect(at(channelSpeed(3) * 6, 1)).toBe("4.8")
    expect(at(buoyPlace(6), 1)).toBe("4.0")
    near(normalFlow({ ix: 30, iy: 0, it: -90 }), [3, 0], 12)
  })
})
