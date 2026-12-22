/**
 * The figures that content/lessons/lqr-mpc.mdx rebuilds from the text of its sources.
 * The fixtures come from fixtures/make_lqr_figures_fixtures.m, which reaches the same
 * numbers another way. The numbers that the lesson and the captions quote are compared
 * as the strings the reader sees.
 */
import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import {
  CART_FACTORS,
  CART_TICK,
  CART_TICKS,
  cartLoopTick,
} from "../src/cart-loop"
import { PARABOLAS, twoIntervalCost } from "../src/cost-parabola"
import {
  HORIZON_LIMITS,
  MAX_HORIZON,
  endlessCost,
  horizonPlan,
  shortestHorizon,
} from "../src/horizon-cost"
import {
  LANE_SPEED,
  LANE_TICK,
  LONGEST_TURN,
  sidewaysSpeed,
  steerToLane,
} from "../src/lane-steering"
import { identity4, mul4, type Mat4 } from "../src/se3"
import {
  SPRING_CONTROLLERS,
  SPRING_STIFFNESSES,
  springMotion,
  springPolynomial,
  springSamples,
  springTop,
  springTurn,
  type SpringController,
} from "../src/spring-input"
import {
  PULL,
  STATE_WEIGHTS,
  TWO_MASS_A,
  TWO_MASS_TICK,
  TWO_MASS_TICKS,
  twoMassRun,
  type StateWeighting,
} from "../src/two-mass-lqr"

interface SpringCase {
  controller: SpringController
  stiffness: number
  ticks: number[]
  y: number[]
  v: number[]
  u: number[]
  /** When the top and the mass are equally far from their rest heights. */
  turn: number
  /** The largest y within two seconds. */
  highest: number
}

interface ParabolaCase {
  x0: number
  /** Both inputs from qp, and the least cost. */
  best: [number, number]
  least: number
  ratios: number[]
  x1: number[]
  total: number[]
}

interface HorizonCase {
  limit: number
  steps: number
  /** The smallest end error that the limit allows, from glpk. */
  left: number
  /** Least cost without a fixed end, from qp over 40 intervals. */
  endless: number
  /** Least cost and its errors from qp; null and empty without a plan. */
  cost: number | null
  states: number[]
}

interface LaneCase {
  /** 1 when the car turns back for as many intervals as it turned. */
  back: 0 | 1
  turn: number
  headings: number[]
  offsets: number[]
  /** The last offset without the small-angle approximation. */
  curved: number
}

interface WeightCase {
  name: StateWeighting
  weights: number[]
  gain: number[]
  /** Support, speed and position of the lower mass every 0.1 s. */
  u: number[]
  v: number[]
  x: number[]
}

const fixture = JSON.parse(
  readFileSync(new URL("../fixtures/lqr-figures.json", import.meta.url), "utf8")
) as {
  spring: SpringCase[]
  parabola: ParabolaCase[]
  horizon: HorizonCase[]
  cart: {
    gain: number[]
    ticks: { time: number; state: number[]; parts: number[]; force: number }[]
  }
  lane: LaneCase[]
  weights: WeightCase[]
}

describe("spring whose top is moved by two controllers", () => {
  it.each(fixture.spring)(
    "matches pole placement and expm for $controller with k/m = $stiffness",
    (reference) => {
      const { controller, stiffness } = reference
      const samples = springSamples(controller, stiffness)
      expect(samples).toHaveLength(201)
      for (const [i, tick] of reference.ticks.entries()) {
        const sample = samples[tick]!
        expect(sample.t).toBe(tick / 100)
        expect(sample.y).toBeCloseTo(reference.y[i]!, 11)
        expect(sample.v).toBeCloseTo(reference.v[i]!, 11)
        expect(sample.u).toBeCloseTo(reference.u[i]!, 10)
      }
      expect(springTurn(controller)).toBeCloseTo(reference.turn, 10)
      expect(Math.max(...samples.map((s) => s.y))).toBeCloseTo(
        reference.highest,
        4
      )
    }
  )

  it("covers both controllers with every spring of the figure", () => {
    expect(fixture.spring.map((c) => [c.controller, c.stiffness])).toEqual(
      SPRING_CONTROLLERS.flatMap((c) => SPRING_STIFFNESSES.map((s) => [c, s]))
    )
  })

  it("starts with the mass at rest and ends with the top above it", () => {
    for (const c of SPRING_CONTROLLERS) {
      const start = springMotion(c, 0)
      expect(start.y).toBe(0)
      expect(start.v).toBe(0)
      expect(start.a).toBeCloseTo(springPolynomial(c).product, 12)
      // Both heights are measured from rest, so they settle at the same value.
      expect(springTop(springMotion(c, 20), 2)).toBeCloseTo(1, 12)
    }
  })

  it("needs 1.92 times the first move in B, whatever the spring is", () => {
    for (const stiffness of [0.3, ...SPRING_STIFFNESSES, 40]) {
      const [a, b] = SPRING_CONTROLLERS.map((c) =>
        springTop(springMotion(c, 0), stiffness)
      )
      expect((b! / a!).toFixed(2)).toBe("1.92")
    }
  })

  it("supports the numbers of the lesson", () => {
    const first = (c: SpringController, stiffness: number) =>
      springTop(springMotion(c, 0), stiffness).toFixed(2)
    expect(first("A", 2)).toBe("7.16")
    expect(first("B", 2)).toBe("13.75")
    expect(first("A", 8)).toBe("1.79")
    expect(first("B", 8)).toBe("3.44")
    expect(springPolynomial("A").product.toFixed(2)).toBe("14.33")
    expect(springPolynomial("B").product.toFixed(1)).toBe("27.5")
    expect(springTurn("A").toFixed(2)).toBe("0.42")
    expect(springTurn("B").toFixed(2)).toBe("0.26")
    // One step of the slider later the spring is shorter than at rest.
    for (const [c, tick] of [
      ["A", 43],
      ["B", 27],
    ] as const) {
      const sample = springSamples(c, 2)[tick]!
      expect(sample.u).toBeLessThan(sample.y)
    }
  })
})

describe("cost parabolas of two intervals", () => {
  it.each(fixture.parabola)("matches qp from x0 = $x0", (reference) => {
    const { x0, best, least } = reference
    const optimum = twoIntervalCost(x0, PARABOLAS.gain)
    expect(optimum.a).toBeCloseTo(best[0], 11)
    expect(best[1]).toBeCloseTo(0, 11)
    expect(optimum.x2).toBe(optimum.x1)
    expect(optimum.total).toBeCloseTo(least, 11)
    expect(optimum.least).toBeCloseTo(least, 11)
    for (const [i, ratio] of reference.ratios.entries()) {
      const plan = twoIntervalCost(x0, ratio)
      expect(plan.x1).toBeCloseTo(reference.x1[i]!, 12)
      expect(plan.total).toBeCloseTo(reference.total[i]!, 11)
      expect(plan.error + plan.input + plan.rest).toBe(plan.total)
    }
  })

  it("touches the new parabola only at the gain 1/3", () => {
    expect(PARABOLAS.now).toBeCloseTo(5 / 3, 14)
    expect(PARABOLAS.last).toBe(1)
    expect(PARABOLAS.gain).toBeCloseTo(1 / 3, 14)
    for (let x0 = -4; x0 <= 4; x0 += 0.5)
      for (let i = 0; i <= 30; i++) {
        const { total, least } = twoIntervalCost(x0, i / 30)
        if (i === 10 || x0 === 0) expect(total).toBeCloseTo(least, 12)
        else expect(total).toBeGreaterThan(least + 1e-4)
      }
  })

  it("supports the numbers of the lesson", () => {
    const best = twoIntervalCost(4, 1 / 3)
    expect(best.error).toBe(16)
    expect(best.input.toFixed(2)).toBe("3.56")
    expect(best.rest.toFixed(2)).toBe("7.11")
    expect(best.total.toFixed(2)).toBe("26.67")
    expect(best.a.toFixed(2)).toBe("-1.33")
    expect(best.x1.toFixed(2)).toBe("2.67")
    expect(twoIntervalCost(4, 0).total).toBe(32)
    expect(twoIntervalCost(4, 1).total).toBe(48)
  })
})

describe("least cost against the number of intervals", () => {
  it("covers every limit and length of the figure", () => {
    expect(fixture.horizon.map((c) => [c.limit, c.steps])).toEqual(
      HORIZON_LIMITS.flatMap((u) =>
        Array.from({ length: MAX_HORIZON }, (_, i) => [u, i + 1])
      )
    )
  })

  it.each(fixture.horizon)(
    "matches glpk and qp for U = $limit and T = $steps",
    ({ limit, steps, left, endless, cost, states }) => {
      const plan = horizonPlan(limit, steps)
      expect(plan.states).toHaveLength(steps + 1)
      expect(plan.states[steps]).toBeCloseTo(left, 12)
      expect(steps >= shortestHorizon(limit)).toBe(left < 1e-9)
      expect(endlessCost(limit)).toBeCloseTo(endless, 9)
      if (cost === null) {
        expect(plan.cost).toBeNull()
        return
      }
      expect(plan.cost).toBeCloseTo(cost, 9)
      for (const [k, x] of states.entries())
        expect(plan.states[k]).toBeCloseTo(x, 7)
    }
  )

  it("is optimal by the KKT conditions of the convex problem", () => {
    for (const limit of [0.5, 0.8, ...HORIZON_LIMITS, 3])
      for (let steps = shortestHorizon(limit); steps <= 20; steps++) {
        const { states, inputs } = horizonPlan(limit, steps)
        // What one more degree of u_k would cost, before the two constraints.
        const slope = inputs.map(
          (u, k) =>
            4 * u + 2 * states.slice(k + 1, steps).reduce((a, x) => a + x, 0)
        )
        // The equality x_T = 0 has one multiplier for all commands. A command at -U
        // may have a larger slope, which its own multiplier >= 0 takes up.
        const shared = Math.min(...slope)
        for (const [k, u] of inputs.entries()) {
          expect(u).toBeGreaterThanOrEqual(-limit)
          expect(u).toBeLessThanOrEqual(0)
          if (u > -limit + 1e-12) expect(slope[k]).toBeCloseTo(shared, 10)
        }
        expect(states[steps]).toBeCloseTo(0, 12)
      }
  })

  it("never gets dearer with one more interval and tends to the endless cost", () => {
    for (const limit of HORIZON_LIMITS) {
      const first = shortestHorizon(limit)
      for (let steps = first + 1; steps <= MAX_HORIZON; steps++) {
        const cost = horizonPlan(limit, steps).cost!
        expect(cost).toBeLessThan(horizonPlan(limit, steps - 1).cost!)
        expect(cost).toBeGreaterThan(endlessCost(limit))
      }
      expect(horizonPlan(limit, 30).cost).toBeCloseTo(endlessCost(limit), 12)
    }
  })

  it("supports the numbers of the lesson", () => {
    expect(horizonPlan(1, 3)).toMatchObject({
      states: [4, 3, 2, 1],
      cost: null,
    })
    expect(shortestHorizon(1)).toBe(4)
    expect(horizonPlan(1, 4).cost).toBe(38)
    const five = horizonPlan(1, 5)
    expect(five.cost!.toFixed(1)).toBe("37.2")
    expect(five.states.map((x) => Number(x.toFixed(10)))).toEqual([
      4, 3, 2, 1, 0.4, 0,
    ])
    expect(horizonPlan(1, 8).cost!.toFixed(3)).toBe("37.003")
    expect(endlessCost(1)).toBe(37)
    expect(horizonPlan(4, 1).cost).toBe(48)
    expect(horizonPlan(4, 2).cost!.toFixed(1)).toBe("35.2")
    expect(endlessCost(2)).toBe(32)
    expect(endlessCost(4)).toBe(32)
  })
})

describe("feedback loop of the cart, one measurement at a time", () => {
  it("matches the gain from the Hamiltonian", () => {
    for (const [i, k] of fixture.cart.gain.entries())
      expect(CART_FACTORS[i]).toBeCloseTo(-k, 8)
  })

  it("covers every picture of the figure", () => {
    expect(fixture.cart.ticks.map((t) => t.time)).toEqual(
      Array.from({ length: CART_TICKS + 1 }, (_, i) => i * CART_TICK)
    )
  })

  it.each(fixture.cart.ticks.map((reference, tick) => ({ tick, reference })))(
    "matches expm at measurement $tick",
    ({ tick, reference }) => {
      const { time, state, parts, force } = cartLoopTick(tick)
      expect(time).toBe(reference.time)
      for (let i = 0; i < 4; i++) {
        expect(state[i]).toBeCloseTo(reference.state[i]!, 10)
        expect(parts[i]).toBeCloseTo(reference.parts[i]!, 8)
      }
      expect(force).toBeCloseTo(reference.force, 8)
      expect(parts.reduce((sum, part) => sum + part, 0)).toBeCloseTo(force, 12)
    }
  )

  it("supports the numbers of the lesson", () => {
    const shown = (tick: number) => {
      const { parts, force } = cartLoopTick(tick)
      return [...parts, force].map((n) => n.toFixed(3))
    }
    expect(shown(0)).toEqual(["0.316", "0.000", "23.524", "0.000", "23.840"])
    expect(shown(1)[3]).toBe("-13.470")
    expect(shown(1)[4]).toBe("7.850")
    expect(cartLoopTick(3).time).toBe(0.75)
    expect(shown(3)[4]).toBe("-2.102")
    // The cart still moves to the right while the force already points to the left.
    expect(cartLoopTick(3).state[1]).toBeGreaterThan(0.4)
  })
})

describe("car that returns to the centre of its lane", () => {
  it("covers every turn of the figure", () => {
    expect(fixture.lane.map((c) => [c.back, c.turn])).toEqual(
      [0, 1].flatMap((back) =>
        Array.from({ length: LONGEST_TURN }, (_, i) => [back, i + 1])
      )
    )
  })

  it.each(fixture.lane)(
    "matches expm for $turn intervals (back: $back)",
    ({ back, turn, headings, offsets, curved }) => {
      const run = steerToLane(turn, back === 1)
      expect(run.headings).toHaveLength(headings.length)
      for (const [k, heading] of headings.entries()) {
        expect(run.headings[k]).toBeCloseTo(heading, 11)
        expect(run.offsets[k]).toBeCloseTo(offsets[k]!, 11)
      }
      // The rates are what the formula of slide 14-22 needs to reach the headings.
      for (const [k, rate] of run.rates.entries())
        expect(run.headings[k]! + rate * LANE_TICK).toBeCloseTo(
          run.headings[k + 1]!,
          12
        )
      expect(Math.abs(run.offsets.at(-1)! - curved)).toBeLessThan(0.0005)
    }
  )

  it("supports the numbers of the lesson", () => {
    expect(LANE_SPEED.toFixed(2)).toBe("22.35")
    // 1.6 s towards the centre, then a straight wheel.
    const kept = steerToLane(8, false)
    expect(kept.headings.at(-1)!.toFixed(1)).toBe("-1.6")
    expect(Math.abs(kept.offsets[12]!)).toBeLessThan(0.005)
    expect(12 * LANE_TICK).toBeCloseTo(2.4, 12)
    expect(kept.offsets.at(-1)!.toFixed(2)).toBe("-1.00")
    // One interval, as on slide 14-24.
    const pulse = steerToLane(1, false)
    expect(pulse.headings.at(-1)!.toFixed(1)).toBe("-0.2")
    expect(sidewaysSpeed(pulse.headings.at(-1)!).toFixed(2)).toBe("-0.08")
    const drift = pulse.offsets.slice(1).map((y, k) => pulse.offsets[k]! - y)
    for (const step of drift.slice(1)) expect(step).toBeCloseTo(drift[1]!, 12)
    // Turning back with half of the way left ends at the centre.
    const half = steerToLane(8, true)
    expect(half.offsets[8]!.toFixed(2)).toBe("0.50")
    expect(half.headings[16]).toBe(0)
    expect(16 * LANE_TICK).toBeCloseTo(3.2, 12)
    expect(half.offsets.at(-1)!.toFixed(2)).toBe("0.00")
    // Waiting for 0.4 s more goes past it.
    const late = steerToLane(10, true)
    expect(late.offsets[10]!.toFixed(2)).toBe("0.22")
    expect(late.offsets.at(-1)!.toFixed(2)).toBe("-0.56")
  })
})

describe("two masses below a movable support", () => {
  const weightings = Object.keys(STATE_WEIGHTS) as StateWeighting[]
  const start = (name: StateWeighting) => twoMassRun(name).frames[0]!.u
  const after = (name: StateWeighting, seconds: number) =>
    twoMassRun(name).frames[Math.round(seconds / TWO_MASS_TICK)]!

  it("covers every weighting of the figure", () => {
    expect(fixture.weights.map((c) => c.name)).toEqual(weightings)
    expect(TWO_MASS_TICKS * TWO_MASS_TICK).toBeCloseTo(4, 12)
  })

  it.each(fixture.weights)(
    "matches the Hamiltonian gain and expm for $name",
    ({ name, weights, gain, u, v, x }) => {
      expect(STATE_WEIGHTS[name]).toEqual(weights)
      const run = twoMassRun(name)
      expect(run.frames).toHaveLength(2 * u.length - 1)
      for (const [i, k] of gain.entries())
        expect(run.gain[i]).toBeCloseTo(k, 10)
      for (const [i, support] of u.entries()) {
        const frame = run.frames[2 * i]!
        expect(frame.u).toBeCloseTo(support, 10)
        expect(frame.v).toBeCloseTo(v[i]!, 10)
        expect(frame.x).toBeCloseTo(x[i]!, 10)
      }
    }
  )

  it.each(weightings)("ends the Riccati equation at the gain of %s", (name) => {
    // A'P + PA - PBB'P + Q is the change of P per second of remaining time. It starts at
    // P = 0 and stands still long before 20 s.
    const Q = STATE_WEIGHTS[name]
    const gainOf = (P: Mat4) => P[0].map((p) => PULL * p)
    const add = (P: Mat4, h: number, D: Mat4) =>
      P.map((row, i) => row.map((p, j) => p + h * D[i]![j]!)) as Mat4
    const rate = (P: Mat4) => {
      const PA = mul4(P, TWO_MASS_A)
      const K = gainOf(P)
      return P.map((row, i) =>
        row.map(
          (_, j) =>
            PA[i]![j]! + PA[j]![i]! - K[i]! * K[j]! + (i === j ? Q[i]! : 0)
        )
      ) as Mat4
    }
    const h = 0.05
    let P = identity4().map((row) => row.map(() => 0)) as Mat4
    for (let step = 0; step < 400; step++) {
      const a = rate(P)
      const b = rate(add(P, h / 2, a))
      const c = rate(add(P, h / 2, b))
      const d = rate(add(P, h, c))
      P = add(add(add(add(P, h / 6, a), h / 3, b), h / 3, c), h / 6, d)
    }
    for (const [i, k] of gainOf(P).entries())
      expect(twoMassRun(name).gain[i]).toBeCloseTo(k, 9)
  })

  it("starts with a push that only the position weights decide", () => {
    // The return difference at frequency zero: (1 + K x)² = 1 + x'Qx at the rest state x.
    for (const name of weightings) {
      const [, upper, , lower] = STATE_WEIGHTS[name]
      expect(start(name)).toBeCloseTo(Math.sqrt(1 + upper + lower), 10)
    }
  })

  it("supports the numbers of the lesson", () => {
    const two = (values: number[]) => values.map((value) => value.toFixed(2))
    expect(two(weightings.map(start))).toEqual([
      "1.73",
      "4.58",
      "14.18",
      "14.18",
    ])
    expect((start("100I") / start("I")).toFixed(1)).toBe("8.2")
    expect(two(weightings.map((name) => after(name, 2).x))).toEqual([
      "0.57",
      "0.64",
      "0.68",
      "1.04",
    ])
    const fastest = weightings.map((name) =>
      Math.max(...twoMassRun(name).frames.map((frame) => frame.v))
    )
    expect(two(fastest)).toEqual(["0.50", "0.51", "0.52", "0.86"])
    // The slides draw the support 1 higher.
    expect(two(weightings.slice(0, 3).map((name) => start(name) + 1))).toEqual([
      "2.73",
      "5.58",
      "15.18",
    ])
  })
})
