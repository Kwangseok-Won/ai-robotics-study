import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import {
  crossingLatLon,
  crossingPoint,
  longitudeRate,
  longitudeTurn,
  peakLongitudeRate,
} from "../src/pole-crossing"

interface Fixtures {
  samples: {
    eps_deg: number
    s_deg: number
    p: [number, number, number]
    lat: number
    lon: number
    rate: number
  }[]
  turns: { eps_deg: number; half_deg: number; turn: number }[]
}

const fixtures = JSON.parse(
  readFileSync(
    new URL("../fixtures/pole-crossing.json", import.meta.url),
    "utf8"
  )
) as Fixtures

const DEG = Math.PI / 180

/** The strings that the widget writes, with one decimal. */
const degrees = (rad: number) => (rad / DEG).toFixed(1)
const rate = (value: number) => value.toFixed(1)

describe("pole crossing against Octave (rotation by expm, cart2sph, quadrature)", () => {
  it("follows the same points, latitudes, longitudes and rates", () => {
    expect(fixtures.samples).toHaveLength(55)
    for (const f of fixtures.samples) {
      const eps = f.eps_deg * DEG
      const s = f.s_deg * DEG
      crossingPoint(eps, s).forEach((x, i) =>
        expect(x).toBeCloseTo(f.p[i]!, 13)
      )
      const { lat, lon } = crossingLatLon(eps, s)
      expect(lat).toBeCloseTo(f.lat, 12)
      // Close to the pole a rounding error of the point turns the longitude more.
      expect(Math.abs(lon! - f.lon)).toBeLessThan(1e-12)
      expect(Math.abs(longitudeRate(eps, s) / f.rate - 1)).toBeLessThan(1e-11)
    }
  })

  it("turns the longitude by the integral of the rate", () => {
    expect(fixtures.turns).toHaveLength(15)
    for (const f of fixtures.turns)
      expect(
        Math.abs(longitudeTurn(f.eps_deg * DEG, f.half_deg * DEG) - f.turn)
      ).toBeLessThan(1e-12)
  })
})

describe("the pole", () => {
  it("is reached only for eps = 0, where the longitude has no value", () => {
    expect(crossingLatLon(0, 0)).toEqual({ lat: Math.PI / 2, lon: null })
    expect(longitudeRate(0, 0)).toBe(Infinity)
    expect(peakLongitudeRate(0)).toBe(Infinity)
    expect(crossingLatLon(1 * DEG, 0).lon).toBe(0)
  })

  it("makes the longitude jump by 180 degrees on a path through it", () => {
    for (const s of [1e-6, 0.1, 30 * DEG, 89 * DEG]) {
      expect(crossingLatLon(0, -s).lon).toBe(-Math.PI / 2)
      expect(crossingLatLon(0, s).lon).toBe(Math.PI / 2)
      expect(longitudeRate(0, s)).toBe(0)
      expect(crossingLatLon(0, s).lat).toBeCloseTo(Math.PI / 2 - s, 12)
    }
  })

  it("lets the largest rate grow without limit while the path hardly moves", () => {
    let last = 0
    for (const deg of [30, 10, 1, 0.1, 0.001]) {
      const eps = deg * DEG
      const peak = longitudeRate(eps, 0)
      expect(peak).toBeCloseTo(peakLongitudeRate(eps), 6)
      expect(peak).toBeGreaterThan(last)
      last = peak
      for (const s of [-80, -5, 2, 40])
        expect(longitudeRate(eps, s * DEG)).toBeLessThan(peak)
      // No point of the path is farther than eps from the path through the pole.
      for (let s = -90; s <= 90; s += 5) {
        const [p, q] = [crossingPoint(eps, s * DEG), crossingPoint(0, s * DEG)]
        const cos = p[0] * q[0] + p[1] * q[1] + p[2] * q[2]
        expect(Math.acos(Math.min(1, cos))).toBeLessThan(eps + 1e-7)
      }
    }
    expect(last).toBeGreaterThan(50000)
  })

  it("has the rate of a walk along the parallel through the closest point", () => {
    // One radian along a circle of radius sin(eps) covers 1 / sin(eps) of longitude.
    for (const deg of [30, 10, 1, 0.1]) {
      const eps = deg * DEG
      const [x, y] = crossingPoint(eps, 0)
      expect(longitudeRate(eps, 0)).toBeCloseTo(1 / Math.hypot(x, y), 9)
    }
  })
})

describe("numbers that lesson 5 and the widget quote", () => {
  it("turns the longitude by 180 degrees between -90 s and 90 s for every eps", () => {
    for (const deg of [30, 10, 1, 0.1]) {
      const eps = deg * DEG
      expect(degrees(longitudeTurn(eps, 90 * DEG))).toBe("180.0")
      expect(degrees(crossingLatLon(eps, -90 * DEG).lon!)).toBe("-90.0")
      expect(degrees(crossingLatLon(eps, 90 * DEG).lon!)).toBe("90.0")
    }
  })

  it("turns the longitude in the middle 20 s", () => {
    const turn = (deg: number) => degrees(longitudeTurn(deg * DEG, 10 * DEG))
    expect(turn(30)).toBe("38.9")
    expect(turn(10)).toBe("90.9")
    expect(turn(1)).toBe("168.7")
    expect(turn(0.1)).toBe("178.9")
    expect(turn(0)).toBe("180.0")
  })

  it("has these largest rates in degrees per second", () => {
    expect(rate(peakLongitudeRate(30 * DEG))).toBe("2.0")
    expect(rate(peakLongitudeRate(10 * DEG))).toBe("5.8")
    expect(rate(peakLongitudeRate(1 * DEG))).toBe("57.3")
    expect(rate(peakLongitudeRate(0.1 * DEG))).toBe("573.0")
  })

  it("starts the widget at 58.5 and -73.3 degrees", () => {
    const { lat, lon } = crossingLatLon(10 * DEG, -30 * DEG)
    expect(degrees(lat)).toBe("58.5")
    expect(degrees(lon!)).toBe("-73.3")
    expect(rate(longitudeRate(10 * DEG, -30 * DEG))).toBe("0.6")
  })
})
