import { expect, it } from "vitest"

import {
  EAST,
  LAST,
  NORTH,
  UP,
  WAVE_NORTH,
  pulse,
  waveCell,
} from "../src/spatial-pulse"

const steps = [0, 4, 8, 20, 36, 40]

it("keeps the drawing inside its fixed sphere", () => {
  const first = pulse.at(0)
  for (const step of steps) {
    const { center, radius, strokes, dots, focus } = pulse.at(step)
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

it("offers the initial value among its presets and stays on drawn rows", () => {
  expect(pulse.presets).toContain(pulse.initial)
  expect(pulse.presets.length).toBeLessThanOrEqual(3)
  expect([pulse.min, pulse.max, pulse.step]).toEqual([0, LAST, 4])
})

it("quotes the peaks of the lesson at 0, 20 and 40 steps", () => {
  expect(pulse.at(0).result).toBe(
    "0걸음 · 열 봉우리의 높이 1.000 · 파동의 가장 높은 값 1.000 · 파동 상자의 가운데는 처음 자리에서 0칸"
  )
  expect(pulse.at(20).result).toBe(
    "20걸음 · 열 봉우리의 높이 0.570 · 파동의 가장 높은 값 0.500 · 파동 상자의 가운데는 처음 자리에서 20칸"
  )
  expect(pulse.at(40).result).toBe(
    "40걸음 · 열 봉우리의 높이 0.424 · 파동의 가장 높은 값 0.500 · 파동 상자의 가운데는 처음 자리에서 40칸"
  )
})

it("draws one row every fourth step and the present row in bold", () => {
  for (const step of steps) {
    const { strokes } = pulse.at(step)
    // Two floors, the rows before the present one and the two present rows.
    expect(strokes).toHaveLength(2 + 2 * Math.ceil(step / 4) + 2)
    expect(strokes.filter(({ kind }) => kind === "link")).toHaveLength(2)
    for (const { points } of strokes.slice(2)) expect(points).toHaveLength(121)
  }
})

it("puts the heat peak over the middle and the wave boxes on two straight lines", () => {
  for (const step of steps) {
    const { focus, dots, strokes } = pulse.at(step)
    expect(focus[0]).toBeCloseTo(60 * EAST, 12)
    expect(focus[1]).toBeCloseTo(step * NORTH, 12)
    const heat = strokes.at(-2)!.points
    expect(Math.max(...heat.map((p) => p[2]))).toBe(focus[2])
    expect(waveCell(step)).toBe(60 + step)
    // East position grows by one cell per step: a straight line in the stacked picture.
    expect(dots[0]!.at[0]).toBeCloseTo((60 + step) * EAST, 12)
    expect(dots[1]!.at[0]).toBeCloseTo((60 - step) * EAST, 12)
    expect(dots[0]!.at[1]).toBeCloseTo(WAVE_NORTH + step * NORTH, 12)
    expect(dots[0]!.at[2]).toBeCloseTo((step === 0 ? 1 : 0.5) * UP, 12)
  }
})

it("shows the heat peak sinking: 1.5 m, 0.856 m and 0.635 m", () => {
  expect(pulse.at(0).focus[2].toFixed(3)).toBe("1.500")
  expect(pulse.at(20).focus[2].toFixed(3)).toBe("0.856")
  expect(pulse.at(40).focus[2].toFixed(3)).toBe("0.635")
})
