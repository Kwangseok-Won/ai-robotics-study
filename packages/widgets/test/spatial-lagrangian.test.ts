import { expect, it } from "vitest"
import { lagrangian } from "../src/spatial-lagrangian"

const angles = Array.from({ length: 37 }, (_, i) => 5 * i)
const distance = (a: readonly number[], b: readonly number[]) =>
  Math.hypot(...a.map((value, axis) => value - b[axis]!))
const pose = (angle: number) => {
  const { strokes, focus } = lagrangian.at(angle)
  const [shoulder, elbow, hand] = strokes.find(
    ({ tone }) => tone === "blue"
  )!.points
  return { shoulder: shoulder!, elbow: elbow!, hand: hand!, focus, strokes }
}
/** The two torques as numbers, read from the text on the screen. */
const torques = (angle: number) =>
  [...lagrangian.at(angle).result.matchAll(/joint \d (−?)([\d.]+) N·m/g)].map(
    ([, minus, size]) => (minus ? -Number(size) : Number(size))
  )

it("keeps both links 1 m long in one upright plane", () => {
  for (const angle of angles) {
    const { shoulder, elbow, hand, focus } = pose(angle)
    expect(distance(shoulder, elbow)).toBeCloseTo(1, 12)
    expect(distance(elbow, hand)).toBeCloseTo(1, 12)
    expect(elbow[2]).toBe(shoulder[2])
    expect(hand[2] - elbow[2]).toBeCloseTo(
      Math.sin((angle * Math.PI) / 180),
      12
    )
    // The plane goes through the vertical axis of the post.
    expect(hand[0] * elbow[1] - hand[1] * elbow[0]).toBeCloseTo(0, 12)
    expect(focus).toEqual(hand)
  }
})

it("holds each weight at its horizontal distance from the joint", () => {
  for (const angle of angles) {
    const { shoulder, elbow, hand } = pose(angle)
    const level = (from: readonly number[], to: readonly number[]) =>
      ((to[0]! - from[0]!) * elbow[0] + (to[1]! - from[1]!) * elbow[1]) /
      Math.hypot(elbow[0], elbow[1])
    const [first, second] = torques(angle)
    expect(first).toBeCloseTo(
      9.81 * (level(shoulder, elbow) + level(shoulder, hand)),
      1.9
    )
    expect(second).toBeCloseTo(9.81 * level(elbow, hand), 1.9)
  }
})

it("draws each weight straight down, in front of the arm", () => {
  for (const angle of angles) {
    const { elbow, hand, strokes } = pose(angle)
    const arrows = strokes.filter(({ kind }) => kind === "arrow")
    expect(arrows).toHaveLength(2)
    for (const [i, mass] of [elbow, hand].entries()) {
      const [from, to] = arrows[i]!.points
      expect(from![2]).toBe(mass[2])
      expect(to!.slice(0, 2)).toEqual(from!.slice(0, 2))
      expect(to![2]).toBeLessThan(from![2])
      // The step to the front is square to the plane of the arm: no lever arm changes.
      const front = [from![0] - mass[0], from![1] - mass[1]] as const
      expect(front[0] * elbow[0] + front[1] * elbow[1]).toBeCloseTo(0, 12)
      expect(Math.hypot(...front)).toBeCloseTo(0.06, 12)
    }
  }
})

it("stays inside its fixed sphere", () => {
  for (const angle of angles) {
    const { center, radius, strokes } = lagrangian.at(angle)
    for (const point of strokes.flatMap(({ points }) => points))
      expect(distance(point, center)).toBeLessThan(radius)
  }
})

it("gives the numbers that the lesson quotes", () => {
  expect(lagrangian.presets).toEqual([0, 90, 180])
  expect(lagrangian.at(0).result).toBe(
    "버티는 토크 joint 1 29.43 N·m, joint 2 9.81 N·m · joint 1에서 추 2까지 수평 거리 2.00 m"
  )
  expect(lagrangian.at(90).result).toBe(
    "버티는 토크 joint 1 19.62 N·m, joint 2 0.00 N·m · joint 1에서 추 2까지 수평 거리 1.00 m"
  )
  expect(lagrangian.at(180).result).toBe(
    "버티는 토크 joint 1 9.81 N·m, joint 2 −9.81 N·m · joint 1에서 추 2까지 수평 거리 0.00 m"
  )
})
