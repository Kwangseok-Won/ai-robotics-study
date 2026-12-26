import { expect, it } from "vitest"
import { elbowBranches } from "../src/spatial-jacobian"
import { solveJacobian } from "@workspace/kinematics/jacobian-lab"

it("exchanges unit link headings without changing the target", () => {
  for (let d = -90; d <= 90; d++) {
    const { strokes, focus, center, radius, result } = elbowBranches.at(d)
    const { x, y } = solveJacobian(d)
    expect(focus).toEqual([x, y, 0])
    expect(strokes).toHaveLength(d === 0 ? 1 : 2)
    for (const { points } of strokes) {
      expect(points[0]).toEqual([0, 0, 0])
      expect(points[2]).toEqual(focus)
      const [a, b] = points[1]!
      expect(Math.hypot(a, b)).toBeCloseTo(1, 10)
      expect(Math.hypot(x - a, y - b)).toBeCloseTo(1, 10)
      for (const [px, py] of points)
        expect(Math.hypot(px - center[0], py - center[1])).toBeLessThan(radius)
    }
    if (!d) expect(result).toContain("det J = 0")
    else expect(strokes[1]!.points[1]).toEqual([x - 1, y, 0])
  }
})
it("checks the two finite position corrections in the velocity lesson", () => {
  const a = 0.1
  expect(2 * Math.cos(a)).toBeCloseTo(1.99, 4)
  expect(1 + Math.sin(a)).toBeCloseTo(1.09983, 5)
  expect(Math.cos(a)).toBeCloseTo(0.995, 5)
  expect(0.01 / (0.01 ** 2 + 0.1 ** 2)).toBeCloseTo(0.9901, 4)
})
