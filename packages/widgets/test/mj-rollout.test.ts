/** The rollouts of the four-legged robot in the MPPI lesson. */
import loadMujoco from "@mujoco/mujoco"
import { afterAll, describe, expect, it } from "vitest"
import {
  STEP,
  STEPS,
  createRollouts,
  forward,
  quadrupedXml,
  type Drawing,
} from "../src/mj-rollout-model"

const mj = await loadMujoco()
const rollouts = createRollouts(mj)
afterAll(() => rollouts.dispose())

/** Distance ahead of the standing robot in cm, for each candidate. */
const travel = (count: number, seed: number, way?: Drawing) => {
  const home = forward(rollouts.standing())
  return rollouts
    .run(count, seed, way)
    .map((pose) => 100 * (forward(pose) - home))
}
const furthest = (values: number[]) => Math.max(...values).toFixed(1)

describe("the robot", () => {
  it("stands still on its four feet", () => {
    expect(rollouts.contacts).toBe(4)
    expect(rollouts.degrees).toBe(18)
    const { legs, trunk } = rollouts.standing()
    for (const leg of legs) {
      // The feet are balls of 22 mm. They sink into the floor by about 1 mm.
      const [, height] = leg.at(-1)!
      expect(height).toBeGreaterThan(0.02)
      expect(height).toBeLessThan(0.022)
    }
    for (const [, height] of trunk) expect(height).toBeGreaterThan(0.28)
    expect(rollouts.standing()).toEqual({ legs, trunk })
  })

  it("weighs about as much as a Go1", () => {
    const model = mj.MjModel.from_xml_string(quadrupedXml)
    try {
      const mass = Array.from(model.body_mass as Float64Array)
      expect(mass.reduce((a, b) => a + b, 0)).toBeCloseTo(12.3, 10)
    } finally {
      model.delete()
    }
  })
})

describe("its candidates", () => {
  it("last 0.4 s, as in the paper", () => {
    expect(STEP * STEPS).toBeCloseTo(0.4, 12)
  })

  it("come out the same again, however many follow", () => {
    expect(rollouts.run(30, 1).slice(0, 8)).toEqual(rollouts.run(8, 1))
  })

  it("give the distances that the lesson quotes", () => {
    const joined = travel(240, 1)
    expect(furthest(joined.slice(0, 8))).toBe("5.6")
    expect(furthest(joined.slice(0, 30))).toBe("7.9")
    expect(furthest(joined)).toBe("7.9")
    const apart = travel(240, 1, "every step")
    expect(furthest(apart.slice(0, 30))).toBe("-1.3")
    expect(furthest(apart)).toBe("-1.1")
  }, 60_000)

  it("reach further with four knots than with noise at every step", () => {
    for (const seed of [2, 3, 4, 5]) {
      const [joined, apart] = [travel(30, seed), travel(30, seed, "every step")]
      expect(Math.max(...joined)).toBeGreaterThan(7)
      expect(Math.max(...apart)).toBeLessThan(0)
    }
  }, 60_000)
})
