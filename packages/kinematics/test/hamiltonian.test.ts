import { describe, expect, it } from "vitest"
import reference from "../fixtures/hamiltonian.json"
import {
  CIRCLE_MOMENTUM,
  CRANE,
  GRAVITY,
  PENDULUM,
  beadOnWire,
  borderEnergy,
  borderMomentum,
  correctedEnergy,
  enclosedArea,
  energyContour,
  energyGradient,
  explicitAreaFactor,
  explicitEuler,
  hamiltonian,
  lagrangian,
  loadEnergy,
  loadTrack,
  movePatch,
  observedPush,
  otherAngle,
  patchEdge,
  period,
  potentialEnergy,
  rates,
  rungeKutta4,
  semiImplicitEuler,
  simulate,
  spread,
  swingAngle,
  tangentOfLagrangian,
  trueMotion,
  type PhaseState,
  type Step,
} from "../src/hamiltonian"

const DEG = Math.PI / 180
const RELEASE: PhaseState = { theta: Math.PI / 2, p: 0 }
const steps: Record<string, Step> = {
  explicit: explicitEuler,
  "semi-implicit": semiImplicitEuler,
  rk4: rungeKutta4,
}
const run = (method: string, h: number, duration = 20) =>
  simulate(steps[method]!, RELEASE, h, duration)
const degrees = (radians: number, digits = 1) => (radians / DEG).toFixed(digits)
/** The patch of the lesson: 60 +- 30 degrees, p = +-1. */
const patch = patchEdge(
  { theta: Math.PI / 3, p: 0 },
  { theta: Math.PI / 6, p: 1 },
  60
)

describe("Octave reference", () => {
  it.each(reference.runs)(
    "swings from 90 degrees with $method and $h s",
    ({ method, h, steps: count, over, end, first, turns, ...energy }) => {
      const { samples, ...result } = run(method, h)
      const last = samples.at(-1)!
      expect(samples).toHaveLength(count + 1)
      expect(result.over).toBe(over === 1)
      expect(last.theta).toBeCloseTo(end[0]!, 8)
      expect(last.p).toBeCloseTo(end[1]!, 8)
      expect(samples[1]!.theta).toBeCloseTo(first[0]!, 12)
      expect(samples[1]!.p).toBeCloseTo(first[1]!, 12)
      expect(last.energy).toBeCloseTo(energy.last, 8)
      expect(result.lowest).toBeCloseTo(energy.lowest, 8)
      expect(result.highest).toBeCloseTo(energy.highest, 8)
      expect(result.turns).toHaveLength(turns.length)
      result.turns.forEach((turn, i) => expect(turn).toBeCloseTo(turns[i]!, 8))
    }
  )

  it.each(reference.hour)(
    "keeps $method with $h s for $t s",
    ({ method, h, t, ...energy }) => {
      const result = run(method, h, t)
      expect(result.lowest).toBeCloseTo(energy.lowest, 8)
      expect(result.highest).toBeCloseTo(energy.highest, 8)
      expect(result.samples.at(-1)!.energy).toBeCloseTo(energy.last, 6)
    }
  )

  it.each(reference.states)(
    "moves from $start on one line of equal energy",
    ({ start, energy, angle, period: time, after }) => {
      const state = { theta: start[0]!, p: start[1]! }
      expect(hamiltonian(state)).toBeCloseTo(energy, 12)
      expect(swingAngle(energy) ?? -1).toBeCloseTo(angle, 9)
      expect(period(energy)).toBeCloseTo(time, 9)
      const later = trueMotion(state, 1.3)
      expect(later.theta).toBeCloseTo(after[0]!, 7)
      expect(later.p).toBeCloseTo(after[1]!, 7)
      for (const line of energyContour(energy))
        for (const point of line)
          expect(hamiltonian(point)).toBeCloseTo(energy, 10)
    }
  )

  it("needs 19.62 J and a momentum of 6.264 to reach the top", () => {
    expect(borderEnergy()).toBeCloseTo(reference.border[0]!, 12)
    expect(borderMomentum()).toBeCloseTo(reference.border[1]!, 12)
    expect(period(borderEnergy())).toBe(Infinity)
    expect(swingAngle(borderEnergy())).toBeNull()
  })

  it("keeps the corrected energy of the semi-implicit method", () => {
    for (const { h, energy, corrected } of reference.corrected) {
      const { samples } = run("semi-implicit", h)
      const values = samples.map((sample) => correctedEnergy(sample, h))
      const all = samples.map((sample) => sample.energy)
      expect(Math.min(...all)).toBeCloseTo(energy[0]!, 9)
      expect(Math.max(...all)).toBeCloseTo(energy[1]!, 9)
      expect(Math.min(...values)).toBeCloseTo(corrected[0]!, 9)
      expect(Math.max(...values)).toBeCloseTo(corrected[1]!, 9)
    }
  })

  it("changes the area of the patch as the determinant says", () => {
    const [motion, friction, explicit, semi] = reference.patch
    const start = enclosedArea(patch)
    expect(start).toBeCloseTo((Math.PI / 3) * 2, 12)
    const move = (step: Step, b = 0) => movePatch(patch, step, 0.04, 100, b)
    for (const { frames, friction: b } of [motion!, friction!]) {
      const moved = move(trueMotion, b)
      for (const { t, area, theta, p } of frames!) {
        const states = moved[Math.round(t / 0.04)]!
        expect(enclosedArea(states) / start).toBeCloseTo(area, 3)
        expect(enclosedArea(states) / start).toBeCloseTo(
          Math.exp(-(b ?? 0) * t),
          3
        )
        expect(spread(states).theta).toBeCloseTo(theta, 3)
        expect(spread(states).p).toBeCloseTo(p, 3)
      }
    }
    for (const [step, ratios] of [
      [explicitEuler, explicit!.ratios],
      [semiImplicitEuler, semi!.ratios],
    ] as const)
      ratios!.forEach((ratio, i) => {
        const states = move(step)[[25, 50, 100][i]!]!
        expect(enclosedArea(states) / start / ratio).toBeCloseTo(1, 2)
      })
  })

  it("hides friction, turns a bead and feels a push", () => {
    const { friction, shown, real } = reference.hidden
    const start = { theta: 10 * DEG, p: 0 }
    const wrong = simulate(explicitEuler, start, 0.01, 10, friction)
    const right = simulate(trueMotion, start, 0.01, 10, friction)
    expect(wrong.samples.at(-1)!.energy / hamiltonian(start)).toBeCloseTo(
      shown,
      9
    )
    expect(right.samples.at(-1)!.energy / hamiltonian(start)).toBeCloseTo(
      real,
      8
    )

    const wire = { mass: 1, rate: 2, start: 0.1 }
    const bead = beadOnWire(1, wire)
    expect(bead.r).toBeCloseTo(reference.bead.r, 9)
    expect(bead.energy).toBeCloseTo(reference.bead.energy, 9)
    expect(bead.hamiltonian).toBeCloseTo(reference.bead.hamiltonian, 9)
    expect(beadOnWire(0, wire).energy).toBeCloseTo(reference.bead.start, 12)
    expect(bead.energy - beadOnWire(0, wire).energy).toBeCloseTo(
      reference.bead.work,
      6
    )

    expect(observedPush(2, 50, 0.02)).toBeCloseTo(reference.observer.after, 9)
    expect(observedPush(2, 50, reference.observer.delay)).toBeCloseTo(0.5, 9)
  })

  it("carries the load between two heights", () => {
    expect(CIRCLE_MOMENTUM).toBeCloseTo(reference.crane.circle, 12)
    for (const { momentum, other, energy, after } of reference.crane.loads) {
      expect(otherAngle(momentum)).toBeCloseTo(other, 7)
      const track = loadTrack(momentum, 3)
      expect(loadEnergy(track[0]!)).toBeCloseTo(energy, 12)
      track
        .at(-1)!
        .at.forEach((value, axis) => expect(value).toBeCloseTo(after[axis]!, 7))
      for (const { at, velocity } of track) {
        expect(Math.hypot(...at)).toBeCloseTo(CRANE.length, 7)
        expect(at[0] * velocity[1] - at[1] * velocity[0]).toBeCloseTo(
          momentum,
          7
        )
      }
    }
  })
})

describe("the two equations", () => {
  const state = { theta: Math.PI / 3, p: 2 }

  it("are the slopes of the energy", () => {
    const e = 1e-6
    const slope = (by: Partial<PhaseState>) =>
      (hamiltonian({
        theta: state.theta + (by.theta ?? 0),
        p: state.p + (by.p ?? 0),
      }) -
        hamiltonian({
          theta: state.theta - (by.theta ?? 0),
          p: state.p - (by.p ?? 0),
        })) /
      (2 * e)
    const gradient = energyGradient(state)
    expect(gradient.theta).toBeCloseTo(slope({ theta: e }), 6)
    expect(gradient.p).toBeCloseTo(slope({ p: e }), 6)
    const now = rates(state)
    expect(now.theta).toBeCloseTo(gradient.p, 12)
    expect(now.p).toBeCloseTo(-gradient.theta, 12)
    // Along the motion the two parts cancel.
    expect(gradient.theta * now.theta + gradient.p * now.p).toBeCloseTo(0, 12)
  })

  it("read the energy from the tangent to the Lagrangian", () => {
    for (const mass of [0.5, 1, 2])
      for (const speed of [-3, 0, 2]) {
        const pendulum = { ...PENDULUM, mass }
        const { slope, intercept } = tangentOfLagrangian(
          state.theta,
          speed,
          pendulum
        )
        const e = 1e-5
        expect(slope).toBeCloseTo(
          (lagrangian(state.theta, speed + e, pendulum) -
            lagrangian(state.theta, speed - e, pendulum)) /
            (2 * e),
          6
        )
        expect(-intercept).toBeCloseTo(
          hamiltonian({ theta: state.theta, p: slope }, pendulum),
          12
        )
        expect(-intercept).toBeCloseTo(
          (mass * speed ** 2) / 2 + potentialEnergy(state.theta, pendulum),
          12
        )
      }
  })

  it("grow the area of one explicit step by h^2 g cos(theta) / l", () => {
    for (const theta of [0.3, 1, 2.5]) {
      const small = patchEdge({ theta, p: 1 }, { theta: 1e-4, p: 1e-4 }, 4)
      const moved = small.map((point) => explicitEuler(point, 0.1))
      expect(enclosedArea(moved) / enclosedArea(small)).toBeCloseTo(
        explicitAreaFactor(theta, 0.1),
        6
      )
      expect(explicitAreaFactor(theta, 0.1)).toBeCloseTo(
        1 + 0.01 * GRAVITY * Math.cos(theta),
        12
      )
    }
  })
})

void degrees
