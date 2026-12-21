import { expect, it } from "vitest"
import { jointIterations, qpLimits } from "@workspace/kinematics/osqp"
import {
  feasibleSegment,
  positionLabels,
  surfaceGrid,
  vertex,
} from "../src/osqp-surface-model"

it.each([false, true])(
  "projects both input coordinates even with hard = %s",
  (hard) => {
    const { x, z } = jointIterations(1.5, hard)[2]!
    const solution = hard ? null : ([-1.5, -1.25] as const)
    const children = Array.from({ length: 10 }, () => ({ style: {} }))
    const host = { children } as unknown as HTMLElement
    positionLabels(
      host,
      { current: x, projected: [z[0]!, z[1]!], limit: 1.5, hard, solution },
      ([a, b]) => [-a / 3, -b / 3]
    )
    const markers = children.slice(7).filter((c) => "visibility" in c.style)
    const inputs = [x, [z[0]!, z[1]!], ...(solution ? [solution] : [])]
    expect(markers.map((c) => c.style)).toEqual(
      inputs.map(([a, b]) => ({
        left: (-a! / 3) * 100 + "%",
        top: (-b! / 3) * 100 + "%",
        visibility: "visible",
      }))
    )
  }
)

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
