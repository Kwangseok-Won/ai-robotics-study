import { describe, expect, it } from "vitest"
import reference from "../fixtures/pure-pursuit.json"
import {
  FRONT_OVERHANG,
  HALF_WIDTH,
  LOOKAHEAD_MAX,
  LOOKAHEAD_MIN,
  MAX_STEER,
  SPACING,
  TICK,
  WHEELBASE,
  arcTo,
  cornerPath,
  curvatureAt,
  curvatureFor,
  goalPoint,
  lookaheadRule,
  nearestIndex,
  pathError,
  pathThrough,
  pursue,
  pursuitCurvature,
  steerFor,
  stepCar,
  toCar,
  wheelAngles,
  type PathPoint,
  type Point,
} from "../src/pure-pursuit"

const corner = cornerPath(20, 10, 25)
const straight: PathPoint[] = Array.from({ length: 4001 }, (_, i) => ({
  s: i * SPACING,
  x: i * SPACING,
  y: 0,
  phi: 0,
}))
const errors = (run: ReturnType<typeof pursue>) =>
  run.samples.map((sample) => sample.error)

describe("Octave reference", () => {
  it.each(reference.goals)(
    "steers from $pose to $goal",
    ({ pose, goal, inCar, curvature, steer }) => {
      const [x, y, degrees] = pose as [number, number, number]
      const place = { x, y, phi: (degrees * Math.PI) / 180 }
      const [ahead, left] = toCar(place, goal as [number, number])
      expect(ahead).toBeCloseTo(inCar[0]!, 12)
      expect(left).toBeCloseTo(inCar[1]!, 12)
      expect(pursuitCurvature(ahead, left)).toBeCloseTo(curvature, 12)
      expect(steerFor(pursuitCurvature(ahead, left))).toBeCloseTo(steer, 12)
    }
  )

  it("turns both front wheels around one centre", () => {
    for (const { curvature, angles } of reference.wheels) {
      const [left, right] = wheelAngles(curvature)
      expect(left).toBeCloseTo(angles[0]!, 12)
      expect(right).toBeCloseTo(angles[1]!, 12)
    }
  })

  it("finds the same curvature along the corner", () => {
    for (const { index, curvature } of reference.bends)
      expect(curvatureAt(corner, index)).toBeCloseTo(curvature, 10)
  })

  it.each(reference.runs)(
    "drives at $speed m/s, looking $lookahead m ahead with $delay s of delay, compensation $compensate",
    ({ speed, lookahead, delay, lag, offset, compensate, ...expected }) => {
      const run = pursue(corner, {
        speed,
        lookahead: lookahead || "rule",
        delay,
        lag,
        compensate: Boolean(compensate),
        offset,
      })
      expect(run.lost).toBe(Boolean(expected.lost))
      expect(run.samples).toHaveLength(expected.steps)
      // Octave takes five Runge-Kutta steps per tick, this module one.
      expect(Math.max(...errors(run))).toBeCloseTo(expected.inside, 5)
      expect(Math.min(...errors(run))).toBeCloseTo(expected.outside, 5)
      for (const [index, ...state] of expected.states) {
        const sample = run.samples[index!]!
        const { x, y, phi, steer, command, error } = sample
        const found = [x, y, phi, steer, command, sample.lookahead, error]
        found.forEach((value, i) => expect(value).toBeCloseTo(state[i]!, 5))
      }
    }
  )

  it.each([
    ["sample", 0.899],
    ["compensated", 0.306],
  ] as const)(
    "swings below the shortest look-ahead time, %s: %f s",
    (kind, seconds) => {
      const shortest = reference.shortest[kind]
      expect(shortest).toBeCloseTo(seconds, 3)
      for (const speed of [3, 5, 8])
        for (const [factor, settles] of [
          [0.95, false],
          [1.05, true],
        ] as const) {
          const run = pursue(straight, {
            speed,
            lookahead: factor * shortest * speed,
            compensate: kind === "compensated",
            offset: 0.1,
            seconds: 24,
          })
          const peak = (from: number) =>
            Math.max(
              ...run.samples
                .filter(({ t }) => t >= from && t < from + 6)
                .map(({ error }) => Math.abs(error))
            )
          expect(peak(18) < peak(6), `${speed} m/s, ${factor}`).toBe(settles)
        }
    }
  )
})

describe("geometry", () => {
  it("drives a circle of radius l / tan(psi), equation (13.17)", () => {
    const steer = steerFor(1 / 10)
    expect((steer * 180) / Math.PI).toBeCloseTo(15.589, 3)
    expect(curvatureFor(steer)).toBeCloseTo(0.1, 12)
    let state = { x: 0, y: 0, phi: 0, steer }
    for (let i = 0; i < 400; i++) state = stepCar(state, steer, 5, 0.27)
    expect(Math.hypot(state.x, state.y - 10)).toBeCloseTo(10, 6)
    expect(state.phi).toBeCloseTo((5 * 400 * TICK) / 10, 9)
  })

  it("puts the goal on the look-ahead circle and the arc through it", () => {
    for (const near of [50, 190, 260, 330]) {
      const { x, y, phi } = corner[near]!
      const pose = { x: x + 0.2, y: y - 0.3, phi: phi + 0.1 }
      const goal = goalPoint(corner, pose, nearestIndex(corner, pose), 6)!
      expect(Math.hypot(goal[0] - pose.x, goal[1] - pose.y)).toBeCloseTo(6, 12)
      const [ahead, left] = toCar(pose, goal)
      expect(ahead).toBeGreaterThan(0)
      const radius = 1 / pursuitCurvature(ahead, left)
      expect(Math.hypot(ahead, left - radius)).toBeCloseTo(Math.abs(radius), 9)
      // The goal lies on the path up to the sagitta of one 0.1 m segment.
      const off = Math.min(
        ...corner.map((p) => Math.hypot(p.x - goal[0], p.y - goal[1]))
      )
      expect(off).toBeLessThan(SPACING / 2 + 1e-3)
    }
  })

  it("draws that arc from the rear axle to the goal", () => {
    const pose = { x: 1, y: 2, phi: 0.4 }
    for (const goal of [
      [8, 9],
      [8, -1],
      [1 + 5 * Math.cos(0.4), 2 + 5 * Math.sin(0.4)],
    ] as const) {
      const curvature = pursuitCurvature(...toCar(pose, goal))
      const [start, ...rest] = arcTo(pose, goal)
      expect(start).toEqual([1, 2])
      expect(rest.at(-1)![0]).toBeCloseTo(goal[0], 12)
      expect(rest.at(-1)![1]).toBeCloseTo(goal[1], 12)
      for (const point of rest)
        expect(pursuitCurvature(...toCar(pose, point))).toBeCloseTo(
          curvature,
          12
        )
    }
  })

  it("extends the last segment when the path ends inside the circle", () => {
    const end = corner.at(-1)!
    const pose = { x: end.x, y: end.y - 2, phi: end.phi }
    const goal = goalPoint(corner, pose, nearestIndex(corner, pose), 6)!
    expect(goal[0]).toBeCloseTo(end.x, 9)
    expect(goal[1]).toBeCloseTo(end.y + 4, 9)
  })

  it("loses the path beyond 3 m or 45 degrees", () => {
    const at = (y: number, degrees: number) =>
      nearestIndex(corner, { x: 5, y, phi: (degrees * Math.PI) / 180 })
    expect(at(0, 0)).toBe(50)
    expect(at(2.99, 44)).toBe(50)
    expect(at(3.01, 0)).toBe(-1)
    expect(at(0, 46)).toBe(-1)
    expect(pathError(corner, { x: 5, y: 1.2, phi: 0.3 }, 50)).toBeCloseTo(1.2)
  })

  it("finds the same nearest point when it searches around the last one", () => {
    for (const { speed, lookahead, delay, lag, compensate } of reference.runs)
      for (const sample of pursue(corner, {
        speed,
        lookahead: lookahead || "rule",
        delay,
        lag,
        compensate: Boolean(compensate),
      }).samples)
        expect(sample.near).toBe(nearestIndex(corner, sample))
  })

  it("limits the steering angle", () => {
    expect(steerFor(10)).toBe(MAX_STEER)
    expect(steerFor(-10)).toBe(-MAX_STEER)
    expect(steerFor(0)).toBe(0)
  })
})

describe("look-ahead rule", () => {
  it("adds 2.4 s of driving, shortens in a bend and lengthens far from the path", () => {
    expect(lookaheadRule(5, 0, 0).distance).toBe(12)
    expect(lookaheadRule(5, 0.05, 0).distance).toBeCloseTo(6, 12)
    expect(lookaheadRule(5, 0.05, 0.49).byError).toBe(0)
    expect(lookaheadRule(5, 0.05, -0.5).byError).toBeCloseTo(1.8, 12)
    expect(lookaheadRule(5, 0.05, -0.5).distance).toBeCloseTo(7.8, 12)
  })
  it("stays between 4.35 m and 15 m", () => {
    expect(lookaheadRule(1, 0, 0).distance).toBe(LOOKAHEAD_MIN)
    expect(lookaheadRule(5, 0.1, 0).distance).toBe(LOOKAHEAD_MIN)
    expect(lookaheadRule(8, 0, 0).distance).toBe(LOOKAHEAD_MAX)
  })
})

it("fills in a recorded path at equal steps", () => {
  const recorded = corner
    .filter((_, i) => i % 2 === 0)
    .map(({ x, y }): Point => [x, y])
  const path = pathThrough(recorded)
  expect(Math.abs(path.length - corner.length)).toBeLessThan(3)
  path.forEach(({ s, x, y, phi }, i) => {
    expect(s).toBeCloseTo(i * SPACING, 12)
    const near = nearestIndex(corner, { x, y, phi })
    expect(corner[near]!.s).toBeGreaterThan(s - 0.06)
    expect(corner[near]!.s).toBeLessThan(s + 0.06)
    expect(Math.abs(pathError(corner, { x, y, phi }, near))).toBeLessThan(1e-3)
  })
})

it("samples the corner at equal steps along its length", () => {
  const length = 20 + 5 * Math.PI + 25
  expect(corner.at(-1)!.s).toBeCloseTo(length, 12)
  expect(corner.at(-1)).toMatchObject({ x: 30, phi: Math.PI / 2 })
  expect(corner.at(-1)!.y).toBeCloseTo(35, 12)
  for (let i = 1; i < corner.length; i++) {
    const [a, b] = [corner[i - 1]!, corner[i]!]
    const step = Math.hypot(b.x - a.x, b.y - a.y)
    expect(step).toBeGreaterThan(0.0999)
    expect(step).toBeLessThan(0.1001)
  }
  expect(WHEELBASE).toBe(2.79)
})

describe("numbers quoted in the Autoware lesson", () => {
  const degrees = (radians: number) => (radians * 180) / Math.PI
  const worst = (options: Parameters<typeof pursue>[1]) => {
    const run = pursue(corner, options)
    // The corner turns left, so a car on its inner side is left of the path.
    return {
      off: Math.max(...errors(run).map(Math.abs)),
      inside: Math.max(...errors(run)),
      lostAt: run.lost ? run.samples.at(-1)!.t : undefined,
    }
  }

  it.each([
    { distance: 8, left: 1.5, angle: 7.5, radius: 21.3 },
    { distance: 5, left: 1.5, angle: 18.5, radius: 8.33 },
    { distance: 10, left: 1.5, angle: 4.8, radius: 33.3 },
    { distance: 10, left: 2, angle: 6.4, radius: 25 },
  ])(
    "turns the wheels $angle degrees for a goal $distance m away",
    ({ distance, left, angle, radius }) => {
      const curvature = pursuitCurvature(
        Math.sqrt(distance ** 2 - left ** 2),
        left
      )
      expect(degrees(steerFor(curvature))).toBeCloseTo(angle, 1)
      expect(Math.abs(1 / curvature - radius)).toBeLessThan(0.05)
    }
  )

  it("turns the inner wheel farther", () => {
    const [left, right] = wheelAngles(pursuitCurvature(Math.sqrt(22.75), 1.5))
    expect(degrees(left)).toBeCloseTo(20.4, 1)
    expect(degrees(right)).toBeCloseTo(17.0, 1)
  })

  it("sees a goal fixed to the map 6.93 m ahead and 4.00 m to the left", () => {
    const [ahead, left] = toCar({ x: 0, y: 0, phi: -Math.PI / 6 }, [8, 0])
    expect(ahead).toBeCloseTo(6.93, 2)
    expect(left).toBeCloseTo(4, 12)
    expect(degrees(steerFor(pursuitCurvature(ahead, left)))).toBeCloseTo(
      19.2,
      1
    )
  })

  it.each([
    { speed: 5, lookahead: 8, off: 0.26 },
    { speed: 5, lookahead: 15, off: 1.66 },
    { speed: 3, lookahead: 3, off: 0.15 },
    { speed: 5, lookahead: 3, compensate: true, off: 0.08 },
    { speed: 5, lookahead: 8, delay: 0, lag: 0, off: 0.69 },
    { speed: 5, lookahead: 3, delay: 0, lag: 0, off: 0.09 },
    { speed: 3, lookahead: "rule" as const, off: 0.2 },
    { speed: 5, lookahead: "rule" as const, off: 0.71 },
    { speed: 8, lookahead: "rule" as const, off: 1.05 },
  ])(
    "leaves the path by $off m at $speed m/s looking $lookahead ahead",
    ({ off, ...options }) => {
      const run = worst(options)
      expect(run.lostAt).toBeUndefined()
      expect(run.off.toFixed(2)).toBe(off.toFixed(2))
    }
  )

  it("cuts the corner on its inner side and crosses the line", () => {
    const margin = 3.5 / 2 - HALF_WIDTH
    expect(margin).toBeCloseTo(0.8, 2)
    expect(worst({ speed: 5, lookahead: 15 }).inside).toBeCloseTo(1.66, 2)
    expect(worst({ speed: 8, lookahead: "rule" }).inside).toBeCloseTo(1.05, 2)
    expect(worst({ speed: 5, lookahead: "rule" }).off).toBeLessThan(margin)
  })

  it("leaves the outer front corner 0.16 m inside the line on the exact circle", () => {
    const corner = Math.hypot(10 + HALF_WIDTH, WHEELBASE + FRONT_OVERHANG) - 10
    expect((3.5 / 2 - corner).toFixed(2)).toBe("0.16")
  })

  it.each([
    { speed: 5, lookahead: 3, lostAt: 9.5 },
    { speed: 8, lookahead: 5, lostAt: 6.6 },
  ])(
    "loses the path after $lostAt s at $speed m/s",
    ({ lostAt, ...options }) => {
      expect(worst(options).lostAt!.toFixed(1)).toBe(lostAt.toFixed(1))
    }
  )

  it.each([
    { speed: 3, best: 4.5 },
    { speed: 5, best: 7.5 },
    { speed: 8, best: 10.5 },
  ])(
    "follows the corner best with $best m at $speed m/s",
    ({ speed, best }) => {
      const distances = Array.from({ length: 25 }, (_, i) => 3 + i / 2)
      const off = distances.map((lookahead) => worst({ speed, lookahead }).off)
      // A run that loses the path stops early, so leave those out.
      const kept = off.map((value, i) =>
        worst({ speed, lookahead: distances[i]! }).lostAt ? Infinity : value
      )
      expect(distances[kept.indexOf(Math.min(...kept))]).toBe(best)
      expect(best / speed).toBeGreaterThan(1.3)
      expect(best / speed).toBeLessThanOrEqual(1.5)
    }
  )

  it("separates swinging from settling at 0.90 s, or 0.31 s when it compensates", () => {
    expect(reference.shortest.sample).toBeCloseTo(0.9, 2)
    expect(reference.shortest.compensated).toBeCloseTo(0.31, 2)
    expect(3 / 5).toBeLessThan(reference.shortest.sample)
    expect(5 / 8).toBeLessThan(reference.shortest.sample)
    expect(3 / 3).toBeGreaterThan(reference.shortest.sample)
  })

  it("shortens 12 m to 4.35 m in the corner at 5 m/s", () => {
    const { samples } = pursue(corner, { speed: 5, lookahead: "rule" })
    expect(samples[0]!.lookahead).toBe(12)
    expect(Math.min(...samples.map(({ lookahead }) => lookahead))).toBe(
      LOOKAHEAD_MIN
    )
    expect(lookaheadRule(5, 1 / 10, 0).byCurvature).toBeCloseTo(-12, 12)
    expect(lookaheadRule(8, 0, 0).bySpeed).toBeCloseTo(19.2, 12)
    const seconds = (speed: number) =>
      lookaheadRule(speed, 0, 0).distance / speed
    for (const speed of [1.82, 3, 5, 6.25]) {
      expect(seconds(speed)).toBeCloseTo(2.4, 12)
    }
    expect(seconds(1.8)).toBeGreaterThan(2.4)
    expect(seconds(6.3)).toBeLessThan(2.4)
    expect(seconds(8).toFixed(1)).toBe("1.9")
    const quiz = lookaheadRule(4, 1 / 20, 0.2)
    expect(quiz.bySpeed + quiz.byCurvature + quiz.byError).toBeCloseTo(3.6, 12)
    expect(quiz.distance).toBe(LOOKAHEAD_MIN)
  })
})
