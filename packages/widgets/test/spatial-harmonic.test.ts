import { expect, it } from "vitest"

import { harmonic, surfaceHeight, TOP } from "../src/spatial-harmonic"

const shares = [0, 25, 50, 75, 100]

it("keeps the drawing inside its fixed sphere", () => {
  const first = harmonic.at(0)
  for (const percent of shares) {
    const { center, radius, strokes, dots, focus } = harmonic.at(percent)
    expect([center, radius]).toEqual([first.center, first.radius])
    const points = [
      ...strokes.flatMap(({ points }) => points),
      ...dots.map(({ at }) => at),
      focus,
    ]
    for (const point of points)
      expect(
        Math.hypot(...point.map((value, axis) => value - center[axis]!))
      ).toBeLessThan(radius)
  }
})

it("offers the initial value among its presets", () => {
  expect(harmonic.presets).toContain(harmonic.initial)
  expect(harmonic.presets.length).toBeLessThanOrEqual(3)
})

it("draws the walk of 50 steps from the start cell to the goal on the surface", () => {
  for (const percent of shares) {
    const { strokes, focus, dots } = harmonic.at(percent)
    const path = strokes.at(-1)!.points
    expect(path).toHaveLength(51)
    expect(path[0]).toEqual(focus)
    expect(path[0]!.slice(0, 2)).toEqual([18.5 * 0.25, 20.5 * 0.25])
    expect(path.at(-1)).toEqual(dots[0]!.at)
    expect(path.at(-1)![2]).toBe(0)
    // Every step goes down, however the height is drawn.
    for (let k = 1; k < path.length; k++)
      expect(path[k]![2]).toBeLessThan(path[k - 1]![2])
  }
})

it("keeps every free cell between the floor and the top", () => {
  for (let i = 0; i < 1600; i++)
    for (const share of [0, 0.5, 1]) {
      const height = surfaceHeight(i, share)
      expect(height).toBeGreaterThanOrEqual(0)
      expect(height).toBeLessThanOrEqual(TOP + 1e-9)
    }
})

it("quotes the first drop of the lesson: 0.026 mm plain and 46.8 mm in powers of ten", () => {
  expect(harmonic.at(0).result).toBe(
    "출발 칸의 높이 3.000 m · 첫걸음에 내려가는 높이 0.026 mm · 길 50걸음"
  )
  expect(harmonic.at(100).result).toContain("첫걸음에 내려가는 높이 46.8 mm")
})

it("breaks the surface lines at the walls", () => {
  const lines = harmonic.at(0).strokes.filter(({ tone }) => tone === "slate")
  // 20 rows and columns, and the U wall cuts some of them in two.
  expect(lines.length).toBeGreaterThan(20)
  for (const { points } of lines) expect(points.length).toBeGreaterThan(1)
})
