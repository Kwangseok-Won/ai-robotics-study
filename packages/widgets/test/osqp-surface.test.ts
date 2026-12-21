import { expect, it } from "vitest"
import { jointIterations, qpLimits } from "@workspace/kinematics/osqp"
import { feasibleSegment, surfaceGrid, vertex } from "../src/osqp-surface-model"

it("draws the same cost and texture in both coordinate systems", () => {
  const three = surfaceGrid(-1)
  const babylon = surfaceGrid(1)
  expect(three.indices).toEqual(babylon.indices)
  expect(three.uvs).toEqual(babylon.uvs)
  expect(Math.max(...three.indices)).toBe(three.positions.length / 3 - 1)
  for (const [a, b, cost] of [
    [0, 0, 64],
    [-2, -1, 32],
    [-2, -2, 36],
  ] as const) {
    const [x, y, z] = vertex([a, b], 1)
    expect(vertex([a, b], -1)).toEqual([x, y, -z])
    expect(y * 17 + 46).toBeCloseTo(cost)
  }
})

it("shows the whole ADMM trajectory inside the displayed quadrant", () => {
  for (const limit of qpLimits) {
    for (const hard of [true, false]) {
      const inputs = jointIterations(limit, hard).flatMap((step) => step.x)
      expect(Math.min(...inputs)).toBeGreaterThanOrEqual(-3)
      expect(Math.max(...inputs)).toBeLessThanOrEqual(0)
    }
  }
})

it("clips the terminal constraint to the box, including the isolated point", () => {
  expect(feasibleSegment(1)).toBeNull()
  expect(feasibleSegment(1.5)).toBeNull()
  expect(feasibleSegment(2)).toEqual([
    [-2, -2],
    [-2, -2],
  ])
  expect(feasibleSegment(2.5)).toEqual([
    [-2.5, -1.5],
    [-1.5, -2.5],
  ])
  expect(feasibleSegment(3)).toEqual([
    [-3, -1],
    [-1, -3],
  ])
})
