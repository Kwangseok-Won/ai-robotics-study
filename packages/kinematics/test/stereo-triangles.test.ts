import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import {
  STEREO_CAMERA,
  STEREO_LIMITS,
  STEREO_START,
  depthFromDisparity,
  stereoColumns,
  stereoPlan,
} from "../src/stereo-triangles"

interface StereoCase {
  baseline: number
  depth: number
  u: [number, number]
  /** The point found again from the two pixels, by linear triangulation. */
  triangulated: [number, number, number]
}

const { cases } = JSON.parse(
  readFileSync(
    new URL("../fixtures/stereo-triangles.json", import.meta.url),
    "utf8"
  )
) as { cases: StereoCase[] }

const { fx: f } = STEREO_CAMERA

/** A number as the lesson and the figure write it: two decimals, no trailing zeros. */
const shown = (value: number) => String(Number(value.toFixed(2)))

/** Every value of a slider. */
const values = ({ min, max, step }: typeof STEREO_LIMITS.depth) =>
  Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) =>
    Number((min + i * step).toFixed(2))
  )

describe("stereoColumns", () => {
  it("projects like the camera matrices of the two poses in Octave", () => {
    expect(cases).toHaveLength(24)
    for (const c of cases) {
      const { u, disparity } = stereoColumns(c.baseline, c.depth)
      expect(u[0]).toBeCloseTo(c.u[0], 9)
      expect(u[1]).toBeCloseTo(c.u[1], 9)
      expect(disparity).toBeCloseTo(c.u[0] - c.u[1], 9)
    }
  })

  it("keeps the point inside both images at every slider position", () => {
    for (const baseline of values(STEREO_LIMITS.baseline))
      for (const depth of values(STEREO_LIMITS.depth))
        for (const u of stereoColumns(baseline, depth).u) {
          expect(u).toBeGreaterThanOrEqual(0)
          expect(u).toBeLessThanOrEqual(STEREO_CAMERA.width)
        }
  })
})

describe("depthFromDisparity", () => {
  it("finds the depth that linear triangulation finds", () => {
    for (const c of cases) {
      const { disparity } = stereoColumns(c.baseline, c.depth)
      expect(depthFromDisparity(f, c.baseline, disparity)).toBeCloseTo(
        c.triangulated[2],
        9
      )
    }
  })
})

describe("stereoPlan", () => {
  const plane = 1

  it("draws two similar triangles: disparity to f as baseline to depth", () => {
    for (const { baseline, depth } of cases) {
      const { disparity } = stereoColumns(baseline, depth)
      const { cameras, hits, copy, point } = stereoPlan(baseline, depth, plane)
      const base = hits[0][0] - copy[0]
      expect(base / plane).toBeCloseTo(baseline / depth, 12)
      expect(disparity / f).toBeCloseTo(baseline / depth, 12)
      // The sides are parallel: from camera 1 to hits[0] and copy, and from the
      // cameras to the point.
      const parallel = (a: readonly number[], b: readonly number[]) =>
        a[0]! * b[1]! - a[1]! * b[0]!
      const ray = (camera: readonly number[]) => [
        point[0] - camera[0]!,
        point[1] - camera[1]!,
      ]
      expect(parallel(hits[0], ray(cameras[0]))).toBeCloseTo(0, 12)
      expect(parallel(copy, ray(cameras[1]))).toBeCloseTo(0, 12)
      // The copy has the offset of the second image.
      expect(copy[0]).toBeCloseTo(hits[1][0] - baseline, 12)
    }
  })

  it("agrees with the triangles of the book, (T + x_R - x_L) / (Z - f) = T / Z", () => {
    for (const { baseline, depth } of cases) {
      const { hits } = stereoPlan(baseline, depth, plane)
      const gap = hits[1][0] - hits[0][0]
      expect(gap / (depth - plane)).toBeCloseTo(baseline / depth, 12)
    }
  })
})

describe("the numbers of the lesson", () => {
  const at = (baseline: number, depth: number) => {
    const { u, disparity } = stereoColumns(baseline, depth)
    return [...u, disparity].map(shown)
  }

  it("starts from the worked example", () => {
    const { baseline, depth } = STEREO_START
    expect(at(baseline, depth)).toEqual(["257.5", "132.5", "125"])
    // Both points lie to the left of the middle of their images.
    expect(stereoColumns(baseline, depth).offset.map(shown)).toEqual([
      "-62.5",
      "-187.5",
    ])
    expect(shown(depthFromDisparity(f, baseline, 125))).toBe("2")
    expect(shown(f / 125)).toBe("4")
    expect(shown(depth / baseline)).toBe("4")
  })

  it("halves the disparity when the depth doubles", () => {
    expect(at(0.5, 4)).toEqual(["288.75", "226.25", "62.5"])
    expect(shown(4 / 0.5)).toBe("8")
  })

  it("widens the disparity with the baseline", () => {
    expect(at(0.7, 4)).toEqual(["288.75", "201.25", "87.5"])
  })
})
