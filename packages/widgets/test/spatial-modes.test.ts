import { expect, it } from "vitest"

import {
  freeRotors,
  modes as modesOf,
  rotorMatrix,
} from "@workspace/kinematics/vibration"
import {
  HEIGHTS,
  SHAFTS,
  START,
  STILL,
  ZOOM,
  modes,
  shaftAngles,
  twistAt,
} from "../src/spatial-modes"

const A = rotorMatrix()
const { ratios, omegas } = modesOf(A)
const times = Array.from({ length: 103 }, (_, i) => i / 100)

it("shows the angles that the lesson quotes", () => {
  expect(modes.presets.map((seconds) => modes.at(seconds).result)).toEqual([
    "모드 1(왼쪽): 1번 5.00°, 2번 8.09° · 모드 2(오른쪽): 1번 5.00°, 2번 −3.09°",
    "모드 1(왼쪽): 1번 1.93°, 2번 3.12° · 모드 2(오른쪽): 1번 −4.99°, 2번 3.08°",
    "모드 1(왼쪽): 1번 −5.00°, 2번 −8.09° · 모드 2(오른쪽): 1번 −1.94°, 2번 1.20°",
  ])
  expect(modes.presets).toContain(modes.initial)
  expect(modes.max).toBeCloseTo((2 * Math.PI) / omegas[0], 2)
})

it("lets each shaft move as the free motion from its mode shape", () => {
  for (const seconds of times) {
    const [slow, fast] = shaftAngles(seconds)
    const one = freeRotors(A, [START, START * ratios[0]], seconds)
    const two = freeRotors(A, [START, START * ratios[1]], seconds)
    for (const i of [0, 1]) {
      expect(slow[i]).toBeCloseTo(one[i]!, 12)
      expect(fast[i]).toBeCloseTo(two[i]!, 12)
    }
    // The shape never changes: the second rotor is always the same multiple of the first.
    expect(slow[1]).toBeCloseTo(ratios[0] * slow[0], 12)
    expect(fast[1]).toBeCloseTo(ratios[1] * fast[0], 12)
  }
})

it("marks the point of mode 2 that never turns", () => {
  expect((STILL - HEIGHTS[0]) / (HEIGHTS[1] - HEIGHTS[0])).toBeCloseTo(0.618, 3)
  for (const seconds of times) {
    const [slow, fast] = shaftAngles(seconds)
    expect(twistAt(fast, STILL)).toBeCloseTo(0, 12)
    expect(twistAt(fast, HEIGHTS[0])).toBeCloseTo(fast[0], 12)
    expect(twistAt(slow, HEIGHTS[1])).toBeCloseTo(slow[1], 12)
    expect(twistAt(slow, 0)).toBeCloseTo(0, 12)
    expect(modes.at(seconds).focus).toEqual([SHAFTS[1], 0, STILL])
  }
})

it("draws the spokes of the rotors as arrows turned by the enlarged angle", () => {
  for (const seconds of times) {
    const angles = shaftAngles(seconds)
    const arrows = modes
      .at(seconds)
      .strokes.filter(({ kind }) => kind === "arrow")
    expect(arrows).toHaveLength(4)
    arrows.forEach(({ points }, i) => {
      const shaft = Math.floor(i / 2)
      const from = points[0]!
      const to = points[1]!
      expect(from).toEqual([SHAFTS[shaft], 0, HEIGHTS[i % 2]])
      const drawn = Math.atan2(to[0]! - from[0]!, -(to[1]! - from[1]!))
      expect((drawn * 180) / Math.PI).toBeCloseTo(
        ZOOM * angles[shaft]![i % 2]!,
        9
      )
    })
  }
})

it("keeps the drawing inside its fixed sphere and on or above the ground", () => {
  for (const seconds of times) {
    const { center, radius, strokes, dots } = modes.at(seconds)
    expect(radius).toBe(3.4)
    const points = [
      ...strokes.flatMap(({ points }) => points),
      ...dots.map(({ at }) => at),
    ]
    for (const point of points) {
      expect(
        Math.hypot(...point.map((value, axis) => value - center[axis]!))
      ).toBeLessThan(radius)
      expect(point[2]).toBeGreaterThanOrEqual(0)
    }
  }
})
