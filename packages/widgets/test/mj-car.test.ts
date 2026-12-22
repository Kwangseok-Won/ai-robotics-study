import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import {
  carRow,
  carXml,
  driveCar,
  fastestTurn,
  neededFriction,
} from "../src/mj-car-model"

const mj = await loadMujoco()

function drive(speed: number, mu: number) {
  const model = mj.MjModel.from_xml_string(carXml)
  const data = new mj.MjData(model)
  try {
    const run = driveCar(mj, { model, data }, speed, mu)
    const errors = run.samples.map(({ error }) => error)
    return {
      ...run,
      inside: Math.max(...errors),
      outside: -Math.min(...errors),
      gap: Math.max(...run.samples.map((sample) => carRow(sample)[1]!)),
    }
  } finally {
    data.delete()
    model.delete()
  }
}

const runs = [3, 5, 8].flatMap((speed) =>
  [0.8, 0.5, 0.3, 0.2, 0.1].map((mu) => ({ speed, mu, ...drive(speed, mu) }))
)
const find = (speed: number, mu: number) =>
  runs.find((run) => run.speed === speed && run.mu === mu)!

it("needs more friction the faster it corners", () => {
  expect(neededFriction(3)).toBeCloseTo(0.09, 2)
  expect(neededFriction(5)).toBeCloseTo(0.25, 2)
  expect(neededFriction(8)).toBeCloseTo(0.65, 2)
})

it.each(runs)(
  "keeps the path at $speed m/s with friction $mu only when that is enough",
  ({ speed, mu, lost, samples }) => {
    expect(lost).toBe(mu < neededFriction(speed))
    for (const { turning, speed: forward } of samples)
      expect(Math.abs(turning)).toBeLessThan(fastestTurn(forward, mu) + 0.02)
  }
)

it("drives like the bicycle model while the tires hold", () => {
  for (const [speed, mu] of [
    [3, 0.8],
    [3, 0.2],
    [5, 0.8],
    [5, 0.5],
  ] as const) {
    const { samples, gap } = find(speed, mu)
    expect(gap, `${speed} m/s, ${mu}`).toBeLessThan(0.7)
    for (const { x, y, ideal } of samples)
      expect(Math.hypot(x - ideal.x, y - ideal.y)).toBeLessThan(0.12)
  }
})

it("gives the numbers that the lesson quotes", () => {
  const grip = find(5, 0.8)
  expect(grip.inside).toBeCloseTo(0.22, 2)
  expect(grip.outside).toBeCloseTo(0.27, 2)
  const ice = find(5, 0.2)
  expect(ice.samples.at(-1)!.t).toBeCloseTo(7.6, 1)
  expect(find(3, 0.2).outside).toBeCloseTo(0.42, 2)
  const fast = find(8, 0.8)
  expect(fast.inside).toBeCloseTo(1.59, 2)
  expect(fast.outside).toBeCloseTo(1.37, 2)
})
