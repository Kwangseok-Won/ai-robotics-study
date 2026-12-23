/**
 * Rewards against a second implementation in GNU Octave (fixtures/make_reward_design_fixtures.m),
 * the experiment of Ng, Harada and Russell (1999), and the numbers in the lesson text.
 */
import { describe, expect, it } from "vitest"

import fixture from "../fixtures/reward-design.json"
import {
  COURSE,
  HELP,
  aroundCircle,
  bestRun,
  bestSteps,
  drive,
  forever,
  help,
  learn,
  moved,
  races,
  stepsLeft,
  uniform,
  wants,
  type Rules,
} from "../src/reward-design"

const mean = (values: readonly number[], from = 0, to = values.length) =>
  values.slice(from, to).reduce((sum, value) => sum + value, 0) / (to - from)

describe("the boat race", () => {
  it("matches a race that is sailed second by second", () => {
    fixture.rules.forEach(([limit, finish, perSecond, fading], i) => {
      const runs = races({
        limit: limit!,
        finish: finish!,
        perSecond: perSecond!,
        fading: fading === 1,
      })
      const { points, hits } = fixture.races[i]!
      expect(runs).toHaveLength(points.length)
      runs.forEach((run, k) => {
        expect(run.points).toBeCloseTo(points[k]!, 9)
        expect(run.hits).toHaveLength(hits[k]!)
      })
    })
  })

  const plain: Rules = { limit: 50, finish: 0, perSecond: 0, fading: false }
  const best = (change: Partial<Rules>) =>
    bestRun(races({ ...plain, ...change }))

  it("scores 20 percent more for the boat that never finishes", () => {
    const [straight] = races(plain)
    expect(straight).toMatchObject({ finished: true, seconds: 40, points: 100 })
    expect(best({})).toMatchObject({ finished: false, points: 120, laps: 3 })
    expect(best({}).hits).toHaveLength(12)
  })

  it("gives the results of the steps in the lesson", () => {
    expect(best({ finish: 30 })).toMatchObject({
      finished: true,
      laps: 0,
      points: 130,
    })
    // Twice the time: five laps, then over the line in the last second.
    expect(best({ limit: 100, finish: 30 })).toMatchObject({
      finished: true,
      laps: 5,
      seconds: 100,
      points: 280,
    })
    expect(best({ limit: 100, finish: 30, perSecond: 2 })).toMatchObject({
      laps: 5,
      points: 80,
    })
    expect(best({ limit: 100, finish: 30, perSecond: 3 })).toMatchObject({
      finished: true,
      laps: 0,
      seconds: 40,
      points: 10,
    })
    // Half as many points for every further hit.
    expect(best({ fading: true })).toMatchObject({ finished: true, laps: 0 })
    expect(best({ limit: 100, fading: true })).toMatchObject({
      finished: true,
      laps: 5,
    })
  })

  it("goes straight as soon as a second costs more than a lap brings per second", () => {
    const perSecond = (COURSE.points * COURSE.circle.length) / COURSE.lap
    expect(perSecond).toBe(2.5)
    for (const limit of [52, 100, 200]) {
      const rules = { limit, finish: 1000 }
      expect(best({ ...rules, perSecond: 2.4 }).laps).toBeGreaterThan(0)
      expect(best({ ...rules, perSecond: 2.6 }).laps).toBe(0)
      const equal = races({ ...plain, ...rules, perSecond }).slice(0, -1)
      for (const run of equal)
        expect(run.points).toBeCloseTo(equal[0]!.points, 9)
    }
  })

  it("adds up a reward that comes back for ever", () => {
    expect(forever(30, 0.99, 12)).toBeCloseTo(fixture.forever, 9)
    expect(forever(30, 0.99, 12)).toBeCloseTo(264, 0)
  })
})

describe("reward for coming closer", () => {
  it("matches a walk in short pieces", () => {
    for (const [distance, radius, turn, closer, away, now] of fixture.circles) {
      const lap = aroundCircle(distance!, radius!, turn!)
      expect(lap.closer).toBeCloseTo(closer!, 6)
      expect(lap.away).toBeCloseTo(away!, 6)
      expect(lap.now).toBeCloseTo(now!, 9)
    }
  })

  it("pays for every lap, unless going away costs as much", () => {
    const lap = aroundCircle(4, 1, 2 * Math.PI)
    expect(lap).toEqual({ closer: 2, away: 2, now: 5 })
    // Three laps bring more than the whole way to the goal.
    const three = aroundCircle(4, 1, 6 * Math.PI)
    expect(three.closer).toBe(6)
    expect(three.closer).toBeGreaterThan(three.now)
    // The size of the circle does not matter: 1 / pi of the way.
    for (const radius of [0.1, 1, 3])
      expect(
        aroundCircle(4, radius, 2 * Math.PI).closer / (2 * Math.PI * radius)
      ).toBeCloseTo(1 / Math.PI, 12)
  })
})

describe("the grid world", () => {
  it("draws the numbers of the minimal standard generator", () => {
    const next = uniform(1)
    let state = 1n
    for (let i = 0; i < 10000; i++) {
      state = (48271n * state) % 2147483647n
      expect(next()).toBe(Number(state) / 2147483647)
    }
    // The value that Park, Miller and Stockmeyer give for the 10000th state.
    expect(state).toBe(399268537n)
  })

  it("moves, stops at the walls and knows the way that is left", () => {
    expect([0, 1, 2, 3].map((move) => moved(0, move))).toEqual([1, 10, 0, 0])
    expect(moved(99, 0)).toBe(99)
    expect([0, 9, 55, 98, 99].map(stepsLeft)).toEqual([18, 9, 8, 1, 0])
    expect(help("full", 0, 1)).toBeCloseTo(1.25, 12)
    expect(help("half", 1, 0)).toBeCloseTo(-0.625, 12)
    expect([help("closer", 0, 1), help("closer", 1, 0)]).toEqual([3, 0])
  })

  it("learns step by step like the Octave program", () => {
    for (const kind of HELP) {
      const { steps, values } = learn(kind, {
        runs: 1,
        trials: 12,
        rate: 0.2,
        seed: 7,
        most: 400,
      })
      expect(steps).toEqual(fixture.learned[kind].steps)
      values.forEach((value, i) =>
        expect(value).toBeCloseTo(fixture.learned[kind].values[i]!, 9)
      )
    }
  })

  it("keeps the best way when the help is a difference of a potential", () => {
    const steps = bestSteps()
    steps.forEach((value, cell) => {
      expect(-value).toBeCloseTo(fixture.value.none[cell]!, 8)
      // Corollary 2 of the paper: the new value is the old one minus the potential.
      const potential = -stepsLeft(cell) / 0.8
      expect(-value - 0.5 * potential).toBeCloseTo(fixture.value.half[cell]!, 8)
      expect(-value - potential).toBeCloseTo(fixture.value.full[cell]!, 8)
    })
    expect(steps[0]).toBeCloseTo(22.0, 1)
  })

  it("lets a robot that may never arrive collect more and more", () => {
    // Back and forth: 2 points for coming closer, 1 point lost for going away.
    const loop = (kind: "full" | "closer") =>
      -2 + help(kind, 12, 11) + help(kind, 11, 12)
    expect(loop("closer")).toBe(1)
    expect(loop("full")).toBeCloseTo(-2, 12)
  })
})

describe("the experiment of the paper", () => {
  const setting = { runs: 40, trials: 500, seed: 1, most: 1000 }
  const paper = (kind: (typeof HELP)[number]) =>
    learn(kind, { ...setting, rate: 0.02 }).steps

  it("falls like Figure 1(a)", () => {
    const none = paper("none")
    // Read from the figure: about 300, 230, 170 and 100 steps.
    expect(mean(none, 0, 10)).toBeGreaterThan(400)
    expect(Math.abs(mean(none, 40, 60) - 300)).toBeLessThan(40)
    expect(Math.abs(mean(none, 90, 110) - 230)).toBeLessThan(40)
    expect(Math.abs(mean(none, 190, 210) - 170)).toBeLessThan(20)
    expect(mean(none, 480, 500)).toBeCloseTo(101, 0)
    const half = paper("half")
    expect(half[0]).toBeGreaterThan(180)
    expect(mean(half, 100, 500)).toBeCloseTo(51, 0)
    const full = paper("full")
    expect(full[0]).toBeCloseTo(90, 0)
    expect(mean(full, 40, 60)).toBeCloseTo(27, 0)
    expect(mean(full, 480, 500)).toBeCloseTo(25, 0)
  })

  it("hides the gap in the third rule until the robot has learned more", () => {
    const slow = paper("closer")
    expect(mean(slow, 480, 500)).toBeCloseTo(26, 0)
    const quick = learn("closer", { ...setting, rate: 0.2 })
    expect(mean(quick.steps, 40, 60)).toBeLessThan(45)
    expect(mean(quick.steps, 480, 500)).toBeGreaterThan(700)
    const safe = learn("full", { ...setting, rate: 0.2 })
    expect(mean(safe.steps, 480, 500)).toBeCloseTo(26, 0)
    // Test drives of the last robot of each group.
    const arrive = (values: number[]) =>
      Array.from({ length: 50 }, (_, i) =>
        drive(values, { seed: 1000 + i, most: 100 })
      ).filter((path) => path.at(-1) === 99).length
    expect(arrive(safe.values)).toBeGreaterThan(40)
    expect(arrive(quick.values)).toBeLessThan(5)
    expect(wants(safe.values)).toHaveLength(100)
  })
})
