import {
  CIRCLE_MOMENTUM,
  CRANE,
  loadEnergy,
  loadTrack,
} from "@workspace/kinematics/hamiltonian"
import { expect, it } from "vitest"
import { closest, hamiltonian } from "../src/spatial-hamiltonian"

const values = Array.from(
  { length: Math.round(hamiltonian.max / 0.07) + 1 },
  (_, i) => Math.min(hamiltonian.max, i * 0.07)
)
const reach = (point: readonly number[]) => Math.hypot(point[0]!, point[1]!)
const track = (momentum: number) =>
  hamiltonian.at(momentum).strokes.find(({ tone }) => tone === "teal")!.points

it("hangs the load on 2 m of cable, pulled aside by 30 degrees", () => {
  expect([CRANE.mass, CRANE.length]).toEqual([1, 2])
  const [start] = track(0.5)
  expect(start![0]).toBeCloseTo(1, 12)
  expect(start![1]).toBe(0)
  // 1 kg at 1 m from the axis: the momentum is the sideways speed.
  const { velocity } = loadTrack(0.5, 0)[0]!
  expect([velocity[0], velocity[2]]).toEqual([0, 0])
  expect(velocity[1]).toBeCloseTo(0.5, 12)
  for (const point of track(0.5))
    expect(Math.hypot(point[0], point[1], point[2] - 2.4)).toBeCloseTo(2, 6)
})

it("never lets a load with angular momentum pass the axis", () => {
  for (const momentum of values) {
    const { focus } = hamiltonian.at(momentum)
    const near = CRANE.length * Math.sin(closest(momentum))
    const distances = track(momentum).map(reach)
    expect(Math.min(...distances)).toBeGreaterThan(near - 1e-3)
    expect(Math.max(...distances)).toBeLessThan(1 + 1e-3)
    // The marked point lies as close to the axis as the energy says.
    expect(reach(focus)).toBeCloseTo(near, 3)
    expect(Math.hypot(focus[0], focus[1], focus[2] - 2.4)).toBeCloseTo(2, 3)
    if (momentum > 0) expect(near).toBeGreaterThan(0)
  }
})

it("keeps the energy and the drawing inside its fixed sphere", () => {
  for (const momentum of values) {
    const { center, radius, strokes } = hamiltonian.at(momentum)
    for (const point of strokes.flatMap(({ points }) => points))
      expect(
        Math.hypot(...point.map((value, axis) => value - center[axis]!))
      ).toBeLessThan(radius)
    const run = loadTrack(momentum, 10)
    for (const sample of run)
      expect(loadEnergy(sample)).toBeCloseTo(loadEnergy(run[0]!), 6)
  }
})

it("gives the numbers that the lesson quotes", () => {
  expect(hamiltonian.presets).toEqual([0, 0.5, 2.38])
  expect(hamiltonian.at(0).result).toBe(
    "축까지 가장 가까운 거리 0.0 cm · 그때 높이는 가장 낮은 점보다 0.0 cm 위"
  )
  expect(hamiltonian.at(0.5).result).toBe(
    "축까지 가장 가까운 거리 21.8 cm · 그때 높이는 가장 낮은 점보다 1.2 cm 위"
  )
  expect(hamiltonian.at(0.01).result).toContain("거리 0.4 cm")
  expect(hamiltonian.at(1).result).toContain("거리 43.3 cm")
  expect(hamiltonian.at(2.38).result).toContain("거리 100.0 cm")
  expect(CIRCLE_MOMENTUM.toFixed(2)).toBe("2.38")
})
