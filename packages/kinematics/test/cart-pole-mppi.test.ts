/**
 * The cart and pole of the MPPI lesson against three references: episodes recorded with
 * Gymnasium 1.4.0 (tools/rollout/record_env.py), Octave (fixtures/
 * make_cart_pole_mppi_fixtures.m) and the numbers that the lesson quotes.
 */
import { describe, expect, it } from "vitest"

import reference from "../fixtures/cart-pole-mppi.json"
import recorded from "../fixtures/inverted-pendulum.json"
import {
  CART_MASS,
  COUNTS,
  ENV_LIMIT,
  ENV_STEP,
  HELD,
  PLANNING_MS,
  POLE_INERTIA,
  POLE_MASS,
  STEPS,
  TERMINAL,
  advance,
  balance,
  blendPlans,
  costOf,
  effectiveCount,
  envStep,
  leansOf,
  planWeights,
  samplePlans,
  throughKnots,
  ticksLate,
  type PoleState,
  type Threads,
} from "../src/cart-pole-mppi"

const near = (values: readonly number[], digits = 10) =>
  values.map((value) => expect.closeTo(value, digits))
const seeds = Array.from({ length: 20 }, (_, i) => i + 1)

describe("InvertedPendulum-v5", () => {
  it("has the masses and the inertia that MuJoCo derives from the file", () => {
    expect([CART_MASS, POLE_MASS, POLE_INERTIA]).toEqual(
      near([recorded.cartMass, recorded.poleMass, recorded.poleInertia], 12)
    )
    expect([ENV_STEP, ENV_LIMIT]).toEqual([
      recorded.secondsPerStep,
      recorded.limit,
    ])
  })

  const policies = {
    nothing: () => 0,
    pushLeft: () => -1,
    withTheLean: (s: PoleState) => 10 * s[1],
    withTheRates: (s: PoleState) => 10 * s[1] + 2 * s[3] + s[0] + s[2],
  }

  it.each(Object.keys(policies) as (keyof typeof policies)[])(
    "repeats the recorded episode of %s",
    (name) => {
      const episode = recorded[name]
      let state = episode.first as PoleState
      let total = 0
      let steps = 0
      let terminated = false
      while (!terminated && steps < ENV_LIMIT) {
        const action = Math.max(-3, Math.min(3, policies[name](state)))
        const result = envStep(state, action)
        if (steps < episode.actions.length) {
          expect(action).toBeCloseTo(episode.actions[steps]!, 10)
          expect(result.state).toEqual(near(episode.observations[steps]!))
        }
        state = result.state
        total += result.reward
        terminated = result.terminated
        steps++
      }
      expect([steps, total, terminated]).toEqual([
        episode.steps,
        episode.return,
        episode.terminated,
      ])
      expect(episode.truncated).toBe(!terminated)
      expect(state).toEqual(near(episode.last, 8))
    }
  )

  it("keeps the action within 3", () => {
    const state: PoleState = [0, 0.05, 0, 0]
    expect(envStep(state, 7)).toEqual(envStep(state, 3))
  })
})

describe("rollouts", () => {
  it("ends with the Riccati solution of the upright pole", () => {
    expect(TERMINAL).toEqual(reference.terminal.map((row) => near(row, 4)))
  })

  it.each(reference.rollouts)(
    "matches Octave from $start through $knots",
    ({ start, knots, middle, final, cost }) => {
      const forces = throughKnots(knots)
      expect(forces).toHaveLength(STEPS)
      expect(forces[20]).toBeCloseTo(middle, 9)
      const state = [...start] as PoleState
      for (const force of forces) advance(state, force)
      expect(state).toEqual(near(final, 9))
      expect(costOf(start as PoleState, forces) / cost).toBeCloseTo(1, 9)
      expect(leansOf(start as PoleState, forces).at(-1)).toBe(state[1])
    }
  )
})

describe("MPPI", () => {
  const start: PoleState = [0, 0.05, 0, 0]
  const plans = [0, 20, 40, 60].map((force) => {
    const forces: number[] = Array(STEPS).fill(force)
    return { forces, cost: costOf(start, forces) }
  })
  const costs = plans.map(({ cost }) => cost)

  it("scores the four plans of the lesson", () => {
    expect(costs).toEqual(near(reference.handCosts, 6))
    expect(costs.map((cost) => cost.toFixed(1))).toEqual([
      "318.8",
      "125.8",
      "1332.8",
      "3526.8",
    ])
  })

  it.each(reference.mixes)(
    "blends them at a temperature of $temperature",
    ({ temperature, weights, force, effective, cost }) => {
      const mine = planWeights(costs, temperature)
      expect(mine).toEqual(near(weights))
      expect(effectiveCount(mine)).toBeCloseTo(effective, 9)
      const blend = blendPlans(plans, mine)
      expect(blend).toEqual(near(Array(STEPS).fill(force), 9))
      expect(costOf(start, blend)).toBeCloseTo(cost, 6)
    }
  )

  it("weighs equal costs equally", () => {
    expect(planWeights([5, 5, 5, 5], 0.1)).toEqual([0.25, 0.25, 0.25, 0.25])
  })

  it("draws the same plans again for the same seed", () => {
    const nominal: number[] = Array(STEPS).fill(10)
    const drawn = samplePlans(start, nominal, 2000, 7)
    expect(samplePlans(start, nominal, 2000, 7)).toEqual(drawn)
    const first = drawn.map(({ forces }) => forces[0]!)
    const mean = first.reduce((a, b) => a + b, 0) / first.length
    const spread = Math.sqrt(
      first.reduce((sum, force) => sum + (force - mean) ** 2, 0) / first.length
    )
    // 2000 draws around 10 N with a standard deviation of 20 N.
    expect(Math.abs(mean - 10)).toBeLessThan(1.5)
    expect(Math.abs(spread - 20)).toBeLessThan(1)
  })
})

describe("late plans", () => {
  it.each([
    [1, [2, 3, 5, 9, 17, 35]],
    [5, [1, 1, 2, 3, 6, 12]],
    [12, [1, 1, 1, 2, 4, 8]],
  ] as const)("sends the plans of %i threads at tick %j", (threads, ticks) => {
    expect(PLANNING_MS[threads].map(ticksLate)).toEqual(ticks)
  })

  it("sends each plan when it is ready and holds its first force", () => {
    const { frames, rounds, fell } = balance({ count: 60, late: 3, seed: 1 })
    expect(fell).toBe(false)
    expect(frames).toHaveLength(601)
    for (const [tick, { force, round, state }] of frames.entries()) {
      // Measured at 3 k, ready at 3 k + 3, replaced at 3 k + 6.
      expect(round).toBe(Math.floor(tick / 3) - 1)
      expect(force).toBe(round < 0 ? 0 : rounds[round]!.forces[0])
      if (tick % 3 === 0) expect(rounds[tick / 3]!.start).toEqual(state)
    }
  })

  it("plans from the state that the known force leads to", () => {
    const run = balance({ count: 30, late: 5, seed: 1, ahead: true })
    // The plan that was ready at 1 s started from a prediction for 1 s.
    const round = run.rounds.find(({ tick }) => tick === 95)!
    expect(round.start).toEqual(run.frames[100]!.state)
  })

  // The tables of the lesson. Settings with the same count and delay share their runs.
  const settings = (threads: Threads, from: keyof typeof HELD) =>
    COUNTS.map((count, i) => {
      const late = ticksLate(PLANNING_MS[threads][i]!)
      const key = `${count} plans, ${late} ticks late, ${from}`
      return { count, late, ahead: from === "predicted", key }
    })
  const tables = (["measured", "predicted"] as const).flatMap((from) =>
    ([1, 5, 12] as const).map((threads) => ({ from, threads }))
  )
  const different = new Map(
    tables
      .flatMap(({ from, threads }) => settings(threads, from))
      .map((setting) => [setting.key, setting])
  )
  const held = new Map<string, number>()
  it.each([...different.values()])(
    "counts the runs that stand with $key",
    ({ key, ...setting }) => {
      const runs = seeds.map((seed) => balance({ ...setting, seed }))
      held.set(key, runs.filter(({ fell }) => !fell).length)
    },
    60_000
  )

  it.each(tables)(
    "shows those counts for $threads threads from the $from state",
    ({ from, threads }) => {
      expect(settings(threads, from).map(({ key }) => held.get(key))).toEqual(
        HELD[from][threads]
      )
    }
  )

  it("compares the delays with the growth of the lean", () => {
    // Octave: the fastest eigenvalue of the upright pole. The lean grows like exp(rate t).
    const { growth } = reference
    expect(growth.toFixed(2)).toBe("4.54")
    expect((Math.log(2) / growth).toFixed(2)).toBe("0.15")
    expect(
      [0.06, 0.12].map((time) => Math.exp(growth * time).toFixed(1))
    ).toEqual(["1.3", "1.7"])
    // The same rate appears in the rollouts, up to the step of 10 ms.
    const state: PoleState = [0, 1e-6, 0, 0]
    for (let k = 0; k < 200; k++) advance(state, 0)
    const before = state[1]
    advance(state, 0)
    expect(Math.log(state[1] / before) / 0.01 / growth).toBeCloseTo(1, 1)
  })

  // With 30 plans that arrive after one tick: how often the pole stands, how far it leans
  // on average (rms) and how much the force changes from one command to the next (rms).
  it.each([
    [0.001, 20, "1.5", "15"],
    [0.01, 20, "1.6", "8"],
    [0.1, 20, "2.4", "5"],
    [1, 5, "3.7", "4"],
  ] as const)(
    "trades precision for smooth forces at a temperature of %f",
    (temperature, standing, lean, change) => {
      const runs = seeds
        .map((seed) => balance({ count: 30, late: 1, seed, temperature }))
        .filter(({ fell }) => !fell)
      const mean = (values: number[]) =>
        values.reduce((sum, value) => sum + value, 0) / values.length
      const rms = (values: number[]) =>
        Math.sqrt(mean(values.map((value) => value * value)))
      expect(runs).toHaveLength(standing)
      const leans = runs.map(({ frames }) => rms(frames.map((f) => f.state[1])))
      expect(((mean(leans) * 180) / Math.PI).toFixed(1)).toBe(lean)
      const changes = runs.map(({ frames }) =>
        rms(frames.slice(1).map((frame, i) => frame.force - frames[i]!.force))
      )
      expect(mean(changes).toFixed(0)).toBe(change)
    },
    60_000
  )
})
