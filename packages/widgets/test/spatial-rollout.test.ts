/** The 3D drone of the MPPI lesson against equation (38) and Table VI of arXiv:2109.01365v6. */
import { expect, it } from "vitest"
import { rollout } from "../src/spatial-rollout"

const speeds = Array.from({ length: 161 }, (_, i) => i / 10)
const distance = (a: readonly number[], b: readonly number[]) =>
  Math.hypot(...a.map((value, axis) => value - b[axis]!))
const arrow = (speed: number) =>
  rollout.at(speed).strokes.find(({ kind }) => kind === "arrow")!.points

it("lifts the weight and turns the velocity with one thrust", () => {
  for (const speed of speeds) {
    const [from, to] = arrow(speed)
    // One metre of arrow is 10 N. The drone weighs 0.75 kg and the circle has 5 m.
    expect(10 * (to![2] - from![2])).toBeCloseTo(0.75 * 9.81, 10)
    expect(10 * (from![0] - to![0])).toBeCloseTo((0.75 * speed ** 2) / 5, 10)
    expect(to![1]).toBe(0)
  }
})

it("holds the rotor arms square to the thrust", () => {
  for (const speed of speeds) {
    const [from, to] = arrow(speed)
    const arms = rollout.at(speed).strokes.filter(({ kind }) => kind === "link")
    expect(arms).toHaveLength(2)
    for (const { points } of arms) {
      const dot = [0, 1, 2].reduce(
        (sum, axis) =>
          sum +
          (points[1]![axis]! - points[0]![axis]!) * (to![axis]! - from![axis]!),
        0
      )
      expect(dot).toBeCloseTo(0, 12)
      expect(distance(points[0]!, points[1]!)).toBeCloseTo(1.12, 12)
    }
  }
})

it("ends the arrow on the red line at the largest thrust", () => {
  const { strokes, focus } = rollout.at(0)
  const red = strokes.find(({ tone }) => tone === "red")!.points
  for (const point of red) expect(distance(point, focus)).toBeCloseTo(3.4, 12)
  // 34 N are enough for 14.8 m/s but not for 14.9 m/s.
  expect(distance(arrow(14.8)[1]!, focus)).toBeLessThan(3.4)
  expect(distance(arrow(14.9)[1]!, focus)).toBeGreaterThan(3.4)
})

it("stays inside its fixed sphere", () => {
  for (const speed of speeds) {
    const { center, radius, strokes } = rollout.at(speed)
    for (const point of strokes.flatMap(({ points }) => points))
      expect(distance(point, center)).toBeLessThan(radius)
  }
})

it("gives the numbers that the lesson quotes", () => {
  expect(rollout.presets).toEqual([10.2, 13.4, 15.7])
  expect(rollout.presets.map((speed) => rollout.at(speed).result)).toEqual([
    "기울기 64.8° · 필요한 추력 17.3 N · 낼 수 있음",
    "기울기 74.7° · 필요한 추력 27.9 N · 낼 수 있음",
    "기울기 78.7° · 필요한 추력 37.7 N · 한계 34 N을 넘음",
  ])
  expect(rollout.at(0).result).toBe(
    "기울기 0.0° · 필요한 추력 7.4 N · 낼 수 있음"
  )
})
