import { readFileSync } from "node:fs"
import { expect, it } from "vitest"

import { bearingToAngle, mapPoint } from "../src/bearing"

const reference: {
  distance: number
  bearings: { bearing: number; angle: number; point: [number, number] }[]
} = JSON.parse(
  readFileSync(new URL("../fixtures/bearing.json", import.meta.url), "utf8")
)

it.each(reference.bearings)(
  "turns north clockwise by $bearing° like Modern Robotics",
  ({ bearing, angle, point }) => {
    const mine = bearingToAngle(bearing)
    // At a bearing of 270 degrees round-off may put atan2 on either side of 180.
    expect(Math.abs(((mine - angle + 540) % 360) - 180)).toBeLessThan(1e-12)
    const [x, y] = mapPoint(reference.distance, mine)
    expect(x).toBeCloseTo(point[0], 12)
    expect(y).toBeCloseTo(point[1], 12)
  }
)

it("stays in (-180, 180] and never returns -0", () => {
  for (let bearing = -720; bearing <= 720; bearing += 5) {
    const angle = bearingToAngle(bearing)
    expect(angle).toBeGreaterThan(-180)
    expect(angle).toBeLessThanOrEqual(180)
    expect(Object.is(angle, -0)).toBe(false)
  }
})

it("agrees with the unconverted bearing only halfway between the axes", () => {
  const same = []
  for (let bearing = 0; bearing < 360; bearing += 5) {
    const [a, b] = [bearingToAngle(bearing), bearing].map((t) => mapPoint(2, t))
    if (Math.hypot(a![0] - b![0], a![1] - b![1]) < 1e-9) same.push(bearing)
  }
  expect(same).toEqual([45, 225])
})

it("matches the numbers quoted in the lesson", () => {
  expect([60, 90, 210].map(bearingToAngle)).toEqual([30, 0, -120])
  expect(mapPoint(2, 30).map((v) => v.toFixed(3))).toEqual(["1.732", "1.000"])
  expect(mapPoint(2, 60).map((v) => v.toFixed(3))).toEqual(["1.000", "1.732"])
})
