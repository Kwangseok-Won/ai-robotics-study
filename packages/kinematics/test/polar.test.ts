import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { cartesianToPolar, polarPoint, wallHit } from "../src/polar"

type Pair = [number, number]
const reference: {
  points: { r: number; theta: number; yaw: number; local: Pair; world: Pair }[]
  wall: { theta: number; hit: { range: number; y: number } | null }[]
} = JSON.parse(
  readFileSync(new URL("../fixtures/polar.json", import.meta.url), "utf8")
)

const printed = (n: number) => Number(n.toFixed(4))

describe("signed polar coordinates in sensor and world frames", () => {
  it.each(reference.points)(
    "matches Octave and Modern Robotics for ($r, $theta°) at yaw $yaw°",
    ({ r, theta, yaw, local, world }) => {
      const p = polarPoint(r, theta, yaw)
      expect(p.x).toBeCloseTo(local[0], 12)
      expect(p.y).toBeCloseTo(local[1], 12)
      expect(p.worldX).toBeCloseTo(world[0], 12)
      expect(p.worldY).toBeCloseTo(world[1], 12)
    }
  )

  it("matches a single rotation by the summed angles at all 76,125 slider settings", () => {
    let worst = 0
    for (let r = -5; r <= 5; r += 0.5) {
      for (let theta = -360; theta <= 360; theta += 5) {
        const positive = (theta + (r < 0 ? 180 : 0) + 360) % 360
        const bearing = positive > 180 ? positive - 360 : positive
        const local = polarPoint(r, theta, 0)
        expect(local.range).toBeCloseTo(Math.abs(r), 12)
        if (r === 0) expect(local.bearingDeg).toBeNull()
        else expect(local.bearingDeg).toBeCloseTo(bearing, 10)
        for (let yaw = -180; yaw <= 180; yaw += 15) {
          const { worldX, worldY } = polarPoint(r, theta, yaw)
          const a = ((theta + yaw) * Math.PI) / 180
          worst = Math.max(
            worst,
            Math.abs(worldX - (1 + r * Math.cos(a))),
            Math.abs(worldY - (-1 + r * Math.sin(a)))
          )
        }
      }
    }
    expect(worst).toBeLessThan(1e-12)
  })

  it("reproduces the lesson's equivalent pairs and signed radii", () => {
    const read = (r: number, theta: number, yaw = 30) => {
      const p = polarPoint(r, theta, yaw)
      return [p.x, p.y, p.worldX, p.worldY, p.range, p.bearingDeg!].map(printed)
    }
    expect(read(2, 60)).toEqual([1, 1.7321, 1, 1, 2, 60])
    expect(read(-2, 240)).toEqual(read(2, 60))
    expect(read(2, -300)).toEqual(read(2, 60))
    expect(read(-2, 60)).toEqual([-1, -1.7321, 1, -3, 2, -120])
    expect(read(2, 60, 0)).toEqual([1, 1.7321, 2, 0.7321, 2, 60])
    expect(read(2, 60, 90)).toEqual([1, 1.7321, -0.7321, 0, 2, 60])
    expect(read(3, 240, 0)).toEqual([-1.5, -2.5981, -0.5, -3.5981, 3, -120])
    expect(read(-3, 60, 0)).toEqual(read(3, 240, 0))
    expect(read(4, 210, 0)).toEqual([-3.4641, -2, -2.4641, -3, 4, -150])
  })

  it("preserves quadrants, the positive 180° endpoint and the undefined bearing at the pole", () => {
    for (const [x, y, d, b] of [
      [-3, 4, 5, 126.8699],
      [-3, 5, 5.831, 120.9638],
      [-1, -1, 1.4142, -135],
      [-1, 1, 1.4142, 135],
      [0, 1, 1, 90],
      [0, -1, 1, -90],
      [-1, -0, 1, 180],
      [1, -0, 1, 0],
    ] as const) {
      const { range, bearingDeg } = cartesianToPolar(x, y)
      expect([printed(range), printed(bearingDeg!)]).toEqual([d, b])
    }
    expect(polarPoint(0, 90, 30)).toEqual({
      x: 0,
      y: 0,
      worldX: 1,
      worldY: -1,
      range: 0,
      bearingDeg: null,
    })
    expect(polarPoint(2, -180, 0).y).toBe(0)
    expect(polarPoint(-2, -90, 0).x).toBe(0)
    expect(cartesianToPolar(0, 1e-18).bearingDeg).toBe(90)
  })
})

describe("the wall at x = 3 m", () => {
  it.each(reference.wall)(
    "matches the Octave intersection at $theta°",
    ({ theta, hit }) => {
      const p = wallHit(theta)
      if (!hit) return expect(p).toBeNull()
      expect(p?.range).toBeCloseTo(hit.range, 12)
      expect(p?.y).toBeCloseTo(hit.y, 12)
    }
  )
  it("checks all 73 scan settings against the beam endpoint and the wall", () => {
    for (let theta = -180; theta <= 180; theta += 5) {
      const hit = wallHit(theta)
      const beam = polarPoint(6, theta, 0)
      if (beam.x < 3 - 1e-12) {
        expect(hit).toBeNull()
      } else {
        const point = polarPoint(hit!.range, theta, 0)
        expect(point.x).toBeCloseTo(3, 12)
        expect(point.y).toBeCloseTo(hit!.y, 12)
        expect(hit!.range).toBeLessThanOrEqual(6)
      }
    }
  })

  it("includes both 6 m endpoints and excludes out-of-range or backward rays", () => {
    expect(wallHit(0)).toEqual({ range: 3, y: 0 })
    expect(printed(wallHit(30)!.range)).toBe(3.4641)
    expect(printed(wallHit(30)!.y)).toBe(1.7321)
    for (const sign of [1, -1]) {
      const edge = wallHit(sign * 60)!
      expect(edge.range).toBe(6)
      expect(printed(edge.y)).toBe(sign * 5.1962)
      expect(wallHit(sign * 300)).toEqual(wallHit(-sign * 60))
      expect(wallHit(sign * 60.0001)).toBeNull()
    }
  })
})

it("rejects nonfinite inputs", () => {
  expect(() => polarPoint(Infinity, 60, 0)).toThrow(RangeError)
  expect(() => polarPoint(1, NaN, 0)).toThrow(RangeError)
  expect(() => polarPoint(1, 60, Infinity)).toThrow(RangeError)
  expect(() => cartesianToPolar(NaN, 0)).toThrow(RangeError)
  expect(() => wallHit(-Infinity)).toThrow(RangeError)
})
