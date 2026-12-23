import { horizon } from "@workspace/kinematics/fisheye"
import { expect, it } from "vitest"

import { fisheye, sinks } from "../src/spatial-fisheye"

const DEG = Math.PI / 180
const said = (degrees: number) => fisheye.at(degrees).result

it("keeps the horizon straight through a pinhole and bends it through a fisheye lens", () => {
  expect(said(0)).toBe(
    "60° 옆의 지평선은 가운데보다 핀홀 사진에서 0.00 f, 어안 사진에서 0.00 f 낮습니다."
  )
  expect(said(28)).toContain("핀홀 사진에서 0.00 f, 어안 사진에서 0.20 f")
  expect(said(45)).toContain("핀홀 사진에서 0.00 f, 어안 사진에서 0.33 f")
  // The curve of the kinematics package has a point every 178 / 180 degrees.
  for (const lens of ["pinhole", "equidistant"] as const) {
    const curve = horizon(lens, 1, 28 * DEG, 0)
    const beside = curve[Math.round(90 + (60 * 180) / 178)]!
    expect(beside[1] - curve[90]![1]).toBeCloseTo(sinks(lens, 28 * DEG), 1)
  }
})

it("puts the horizon of the pinhole camera on rays that are level with the lens", () => {
  for (const degrees of [0, 13, 28, 45]) {
    const { strokes, dots, center, radius, focus } = fisheye.at(degrees)
    const pinhole = strokes.find(({ tone }) => tone === "teal")!
    for (const [, , up] of pinhole.points) expect(up).toBeCloseTo(1, 9)
    // The picture stays a flat board: every point is 1 m ahead of the lens.
    const ahead = [0, Math.cos(degrees * DEG), -Math.sin(degrees * DEG)]
    for (const point of [...pinhole.points, focus]) {
      const depth = [0, 1, 2].reduce(
        (sum, i) => sum + ahead[i]! * (point[i]! - [0, 0, 1][i]!),
        0
      )
      expect(depth).toBeCloseTo(1, 9)
    }
    for (const point of [
      ...strokes.flatMap(({ points }) => points),
      ...dots.map(({ at }) => at),
    ])
      expect(
        Math.hypot(...point.map((value, i) => value - center[i]!))
      ).toBeLessThan(radius)
  }
})
