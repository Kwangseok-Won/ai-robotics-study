import { describe, expect, it } from "vitest"
import reference from "../fixtures/hamiltonian.json"
import {
  CIRCLE_MOMENTUM,
  CRANE,
  GRAVITY,
  JOINT_FRICTION,
  LARGEST_PULL,
  PENDULUM,
  balanceAngles,
  beadOnWire,
  borderEnergy,
  borderMomentum,
  correctedEnergy,
  enclosedArea,
  energyContour,
  energyGradient,
  explicitAreaFactor,
  explicitEuler,
  fateOf,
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
  restRegion,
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
/** What the lesson prints for an angle. */
const degrees = (radians: number, digits = 1) => (radians / DEG).toFixed(digits)
/** The patch of the lesson: 60 +- 30 degrees, p = +-1. */
const patch = patchEdge(
  { theta: Math.PI / 3, p: 0 },
  { theta: Math.PI / 6, p: 1 },
  90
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
      expect(later.theta).toBeCloseTo(after[0]!, 6)
      expect(later.p).toBeCloseTo(after[1]!, 6)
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
      7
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

/** Energy that the falling arm with two joints has gained: 1 kg at the end of each 1 m link. */
function armGain(method: string, h: number, count: number): number {
  type Four = [number, number, number, number]
  // Mass matrix and torques of Modern Robotics (8.9) and (8.10) with m = L = 1.
  const change = ([q1, q2, v1, v2]: Four): Four => {
    const [c, s] = [Math.cos(q2), Math.sin(q2)]
    const [a, b] = [3 + 2 * c, 1 + c]
    const both = GRAVITY * Math.cos(q1 + q2)
    const t1 = s * (2 * v1 * v2 + v2 * v2) - 2 * GRAVITY * Math.cos(q1) - both
    const t2 = -s * v1 * v1 - both
    const det = a - b * b
    return [v1, v2, (t1 - b * t2) / det, (a * t2 - b * t1) / det]
  }
  const plus = (x: Four, y: Four, by: number) =>
    x.map((value, i) => value + by * y[i]!) as Four
  let x: Four = [0, 0, 0, 0]
  for (let k = 0; k < count; k++) {
    const k1 = change(x)
    if (method === "explicit") x = plus(x, k1, h)
    else if (method === "semi-implicit") {
      const v = [x[2] + h * k1[2], x[3] + h * k1[3]] as const
      x = [x[0] + h * v[0], x[1] + h * v[1], v[0], v[1]]
    } else {
      const k2 = change(plus(x, k1, h / 2))
      const k3 = change(plus(x, k2, h / 2))
      const k4 = change(plus(x, k3, h))
      x = x.map(
        (value, i) =>
          value + (h / 6) * (k1[i]! + 2 * k2[i]! + 2 * k3[i]! + k4[i]!)
      ) as Four
    }
  }
  const [q1, q2, v1, v2] = x
  const c = Math.cos(q2)
  return (
    ((3 + 2 * c) * v1 ** 2 + 2 * (1 + c) * v1 * v2 + v2 ** 2) / 2 +
    GRAVITY * (2 * Math.sin(q1) + Math.sin(q1 + q2))
  )
}

describe("numbers of the lesson", () => {
  const band = (method: string, h: number, duration = 20, digits = 2) => {
    const { lowest, highest } = run(method, h, duration)
    return [lowest.toFixed(digits), highest.toFixed(digits)]
  }

  it("exercise 1: the explicit method passes the top at 4.40, 5.88, 8.90 and 19.00 s", () => {
    expect(hamiltonian(RELEASE).toFixed(2)).toBe("9.81")
    expect(borderEnergy().toFixed(2)).toBe("19.62")
    const tops = [0.04, 0.03, 0.02, 0.01].map((h) => {
      const { samples, over } = run("explicit", h)
      expect(over).toBe(true)
      return samples.at(-1)!.t.toFixed(2)
    })
    expect(tops).toEqual(["4.40", "5.88", "8.90", "19.00"])
  })

  it("exercise 1: every turn of the explicit pendulum lies above the one before", () => {
    const { turns } = run("explicit", 0.04)
    const heights = [Math.PI / 2, ...turns].map(Math.abs)
    expect(turns.length).toBeGreaterThan(1)
    for (let i = 1; i < heights.length; i++)
      expect(heights[i]!).toBeGreaterThan(heights[i - 1]!)
  })

  it("exercise 1: a swinging pendulum gains energy in every explicit step", () => {
    for (const angle of [10, 45, 90, 135, 170])
      for (const h of [0.01, 0.04]) {
        const start = { theta: angle * DEG, p: 0 }
        let state = start
        for (let t = 0; t < period(hamiltonian(start)); t += h) {
          const gain = hamiltonian(explicitEuler(state, h)) - hamiltonian(state)
          expect(gain).toBeGreaterThan(0)
          state = trueMotion(state, h)
        }
      }
  })

  it("exercise 1: the semi-implicit method stays between 9.29 and 10.37 J", () => {
    expect(band("semi-implicit", 0.04)).toEqual(["9.29", "10.37"])
    expect(run("semi-implicit", 0.04).over).toBe(false)
  })

  it("exercise 1: RK4 loses 0.0002 J in 20 s", () => {
    const { samples, lowest, highest } = run("rk4", 0.04)
    expect((samples.at(-1)!.energy - 9.81).toFixed(4)).toBe("-0.0002")
    expect((lowest - 9.81).toFixed(4)).toBe("-0.0002")
    expect((highest - 9.81).toFixed(4)).toBe("0.0000")
  })

  it("the first step of 0.04 s moves the angle, the speed and the energy as in the table", () => {
    const first = (method: string) => {
      const state = steps[method]!(RELEASE, 0.04)
      return [
        degrees(state.theta),
        state.p.toFixed(2),
        hamiltonian(state).toFixed(2),
      ]
    }
    expect(first("explicit")).toEqual(["90.0", "-0.39", "9.89"])
    expect(first("semi-implicit")).toEqual(["89.1", "-0.39", "9.73"])
    expect(first("rk4")).toEqual(["89.6", "-0.39", "9.81"])
  })

  it("angle first and the torque from the new angle stays between 9.29 and 10.37 J as well", () => {
    let [theta, speed] = [Math.PI / 2, 0]
    const energies = [hamiltonian(RELEASE)]
    for (let k = 0; k < 500; k++) {
      theta += 0.04 * speed
      speed -= 0.04 * GRAVITY * Math.sin(theta)
      energies.push(hamiltonian({ theta, p: speed }))
    }
    expect(Math.min(...energies).toFixed(2)).toBe("9.29")
    expect(Math.max(...energies).toFixed(2)).toBe("10.37")
  })

  it("at equal cost RK4 wins over 20 s and the semi-implicit method over an hour", () => {
    expect(band("semi-implicit", 0.025, 20)).toEqual(["9.48", "10.16"])
    expect(band("semi-implicit", 0.025, 3600)).toEqual(["9.48", "10.16"])
    expect(band("rk4", 0.1, 20)).toEqual(["9.80", "9.81"])
    expect(band("rk4", 0.1, 3600)).toEqual(["7.47", "9.81"])
    // About a quarter of the energy is gone.
    const left = run("rk4", 0.1, 3600).samples.at(-1)!.energy
    expect(1 - left / 9.81).toBeCloseTo(0.24, 2)
    expect(run("rk4", 0.04, 3600).samples.at(-1)!.energy.toFixed(2)).toBe(
      "9.78"
    )
  })

  it("the explicit method hides friction: 99 percent of the energy instead of 37", () => {
    const start = { theta: 10 * DEG, p: 0 }
    const left = (step: Step) => {
      const { samples } = simulate(step, start, 0.01, 10, 0.0981)
      return Math.round((100 * samples.at(-1)!.energy) / hamiltonian(start))
    }
    expect([left(trueMotion), left(explicitEuler)]).toEqual([37, 99])
  })

  it("an arm with two joints gains 7.20 J, 2.55 J and less than 0.00001 J in 5 s", () => {
    for (const method of ["explicit", "semi-implicit", "rk4"] as const) {
      const [second, last] = reference.arm[method]
      expect(armGain(method, 0.01, 100)).toBeCloseTo(second!, 7)
      expect(armGain(method, 0.01, 500)).toBeCloseTo(last!, 6)
    }
    expect(armGain("explicit", 0.01, 500).toFixed(2)).toBe("7.20")
    expect(armGain("semi-implicit", 0.01, 500).toFixed(2)).toBe("2.55")
    // The same number of torques as RK4 with 0.01 s.
    expect(armGain("semi-implicit", 0.0025, 2000).toFixed(2)).toBe("0.61")
    expect(Math.abs(armGain("rk4", 0.01, 500))).toBeLessThan(0.00001)
  })

  it("exercise 2: 2.37 s, 163.6 degrees, and 19.22 and 19.84 J on both sides of 19.62 J", () => {
    expect(period(9.81).toFixed(2)).toBe("2.37")
    const weak = hamiltonian({ theta: 0, p: 6.2 })
    const strong = hamiltonian({ theta: 0, p: 6.3 })
    expect([weak.toFixed(2), strong.toFixed(2)]).toEqual(["19.22", "19.84"])
    expect(degrees(swingAngle(weak)!)).toBe("163.6")
    expect(swingAngle(strong)).toBeNull()
    expect(borderEnergy()).toBeGreaterThan(weak)
    expect(borderEnergy()).toBeLessThan(strong)
  })

  it("exercise 2: one explicit step of 0.1 s goes straight down to 10.29 J, the top comes at 3.10 s", () => {
    const next = explicitEuler(RELEASE, 0.1)
    expect(next.theta).toBe(RELEASE.theta)
    expect(next.p.toFixed(3)).toBe("-0.981")
    expect((next.p ** 2 / 2).toFixed(2)).toBe("0.48")
    expect(hamiltonian(next).toFixed(2)).toBe("10.29")
    const { samples, over } = run("explicit", 0.1, 8)
    expect(over).toBe(true)
    expect(samples.at(-1)!.t.toFixed(2)).toBe("3.10")
  })

  it("exercise 2: the semi-implicit method with 0.1 s stays between 8.58 and 11.31 J", () => {
    expect(band("semi-implicit", 0.1, 8)).toEqual(["8.58", "11.31"])
    expect(band("semi-implicit", 0.1, 20)).toEqual(["8.58", "11.31"])
  })

  it("the motion is the steepest way up turned clockwise by a right angle", () => {
    // The steepest way up turned by 90 degrees clockwise: (a, b) becomes (b, -a).
    for (const state of [RELEASE, { theta: 1, p: -2 }, { theta: 0, p: 6.3 }]) {
      const { theta: a, p: b } = energyGradient(state)
      const now = rates(state)
      expect(now.theta).toBe(b)
      expect(now.p + a).toBe(0)
      expect(a * now.theta + b * now.p).toBe(0)
    }
  })

  it("the lines of equal energy of a swing bend inwards everywhere", () => {
    for (const energy of [2, 7, 9.81, 13, 19]) {
      const [line] = energyContour(energy, 90)
      const bends = line!.slice(0, -1).map((b, i) => {
        const a = line!.at(i === 0 ? -2 : i - 1)!
        const c = line![i + 1]!
        return (
          (b.theta - a.theta) * (c.p - b.p) - (b.p - a.p) * (c.theta - b.theta)
        )
      })
      expect(bends.every((bend) => bend < 0)).toBe(true)
    }
  })

  it("exercise 3: the widths change from 60.0 to 45.8 degrees and from 2.00 to 5.04 at 2.00 s", () => {
    const frames = movePatch(patch, trueMotion, 0.04, 100)
    const width = (k: number) => {
      const { theta, p } = spread(frames[k]!)
      return [degrees(theta), p.toFixed(2)]
    }
    expect(width(0)).toEqual(["60.0", "2.00"])
    expect(width(50)).toEqual(["45.8", "5.04"])
    for (const frame of frames) {
      expect((enclosedArea(frame) / enclosedArea(patch)).toFixed(2)).toBe(
        "1.00"
      )
      // So the two widths never both drop below those of the first rectangle.
      const { theta, p } = spread(frame)
      expect(theta * p).toBeGreaterThan(0.999 * enclosedArea(patch))
    }
  })

  it("exercise 3: after 4 s the area is 1.00, 1.00, 2.20 and 0.14 times the first one", () => {
    const share = (step: Step, friction = 0) => {
      const frames = movePatch(patch, step, 0.04, 100, friction)
      return (enclosedArea(frames.at(-1)!) / enclosedArea(patch)).toFixed(2)
    }
    expect([
      share(trueMotion),
      share(semiImplicitEuler),
      share(explicitEuler),
      share(trueMotion, 0.5),
    ]).toEqual(["1.00", "1.00", "2.20", "0.14"])
    // An edge of 4 x 2000 points gives the same widths; 60 points a side showed 236.1 degrees.
    const wide = spread(movePatch(patch, explicitEuler, 0.04, 100).at(-1)!)
    expect([degrees(wide.theta), wide.p.toFixed(2)]).toEqual(["236.2", "9.92"])
  })

  it("one explicit step of 0.04 s at 60 degrees multiplies a small area by 1.008", () => {
    const factor = explicitAreaFactor(Math.PI / 3, 0.04)
    expect(factor.toFixed(3)).toBe("1.008")
    expect((1 + 0.0016 * 9.81 * 0.5).toFixed(3)).toBe("1.008")
    expect(1.008 ** 100).toBeGreaterThan(2)
    expect(factor ** 100).toBeGreaterThan(2)
    expect(explicitAreaFactor(100 * DEG, 0.04)).toBeLessThan(1)
  })

  it("the torque of a spring keeps the area, the torque against the speed shrinks it", () => {
    // Pendulum with a position control of 5 N m/rad and a speed control of 0.5 N m s/rad.
    const step = (damping: number) => (state: PhaseState, h: number) => {
      const rate = ({ theta, p }: PhaseState) => ({
        theta: p,
        p: -GRAVITY * Math.sin(theta) - 5 * theta - damping * p,
      })
      const move = (by: PhaseState, time: number) => ({
        theta: state.theta + time * by.theta,
        p: state.p + time * by.p,
      })
      const k1 = rate(state)
      const k2 = rate(move(k1, h / 2))
      const k3 = rate(move(k2, h / 2))
      const k4 = rate(move(k3, h))
      return {
        theta:
          state.theta +
          (h / 6) * (k1.theta + 2 * k2.theta + 2 * k3.theta + k4.theta),
        p: state.p + (h / 6) * (k1.p + 2 * k2.p + 2 * k3.p + k4.p),
      }
    }
    const small = patchEdge(
      { theta: Math.PI / 3, p: 0 },
      { theta: 0.01, p: 0.01 },
      10
    )
    const share = (damping: number) => {
      const frames = movePatch(small, step(damping), 0.005, 400)
      return enclosedArea(frames.at(-1)!) / enclosedArea(small)
    }
    expect(share(0)).toBeCloseTo(1, 3)
    expect(share(0.5)).toBeCloseTo(Math.exp(-1), 3)
  })

  it("the tangent at 2.0 rad/s and 90 degrees: L = -7.81, p = 2.00, -H = -11.81", () => {
    const at = (speed: number, mass: number) => {
      const pendulum = { ...PENDULUM, mass }
      const { slope, intercept } = tangentOfLagrangian(
        Math.PI / 2,
        speed,
        pendulum
      )
      return [
        lagrangian(Math.PI / 2, speed, pendulum).toFixed(2),
        slope.toFixed(2),
        intercept.toFixed(2),
      ]
    }
    expect(at(2, 1)).toEqual(["-7.81", "2.00", "-11.81"])
    expect((-7.81 - 2 * 2).toFixed(2)).toBe("-11.81")
    expect(at(2, 2)[1]).toBe("4.00")
    expect(at(0, 1)).toEqual(["-9.81", "0.00", "-9.81"])
  })

  it("at 60 degrees with p = 2 the slopes 8.50 and 2 cancel in the energy rate", () => {
    const state = { theta: Math.PI / 3, p: 2 }
    const gradient = energyGradient(state)
    expect(gradient.theta.toFixed(2)).toBe("8.50")
    expect(gradient.p).toBe(2)
    const now = rates(state)
    expect([now.theta, now.p.toFixed(2)]).toEqual([2, "-8.50"])
  })

  it("1 N m at 3 rad/s against a friction of 0.1 N m s adds 2.1 W", () => {
    const state = { theta: 0.7, p: 3 }
    const gradient = energyGradient(state)
    const now = rates(state, 0.1)
    const gain = gradient.theta * now.theta + gradient.p * (now.p + 1)
    expect(gain.toFixed(1)).toBe("2.1")
    expect(gain).toBeCloseTo(1 * 3 - 0.1 * 3 ** 2, 12)
  })

  it("a quarter of the time step makes a sixteenth of the error in one step", () => {
    const error = (h: number) => hamiltonian(explicitEuler(RELEASE, h)) - 9.81
    expect(error(0.1) / error(0.025)).toBeCloseTo(16, 9)
    expect(19 / 4.4).toBeCloseTo(4.3, 1)
  })

  it("the energy moves within 1.08 J and the corrected energy within 0.013 J", () => {
    const { samples, lowest, highest } = run("semi-implicit", 0.04)
    expect((highest - lowest).toFixed(2)).toBe("1.08")
    const values = samples.map((sample) => correctedEnergy(sample, 0.04))
    expect((Math.max(...values) - Math.min(...values)).toFixed(3)).toBe("0.013")
  })

  it("with 0.6 s the semi-implicit pendulum passes the top at 12.60 s, RK4 loses nearly all", () => {
    // The motion is chaotic with such a step, so the start must not matter here.
    for (const shift of [0, 1e-12, 1e-8, 1e-5]) {
      const start = { theta: Math.PI / 2 + shift, p: 0 }
      const { samples, over } = simulate(semiImplicitEuler, start, 0.6, 20)
      expect(over).toBe(true)
      expect(samples.at(-1)!.t.toFixed(2)).toBe("12.60")
    }
    expect(run("semi-implicit", 0.38, 1000).over).toBe(false)
    expect(run("rk4", 0.6).samples.at(-1)!.energy).toBeLessThan(0.001)
  })

  it("the bead keeps -0.02 J and gains 0.53 J, from 0.02 to 0.55 J", () => {
    const wire = { mass: 1, rate: 2, start: 0.1 }
    const [start, later] = [beadOnWire(0, wire), beadOnWire(1, wire)]
    expect(start.hamiltonian.toFixed(2)).toBe("-0.02")
    expect(later.hamiltonian.toFixed(2)).toBe("-0.02")
    expect(start.energy.toFixed(2)).toBe("0.02")
    expect(later.energy.toFixed(2)).toBe("0.55")
    expect((later.energy - start.energy).toFixed(2)).toBe("0.53")
  })

  it("the observer shows 1.26 N m of a push with 2 N m after 0.02 s", () => {
    expect(observedPush(2, 50, 0.02).toFixed(2)).toBe("1.26")
  })

  it("the load passes 21.8 cm from the axis with 2.3 m/s", () => {
    const near = CRANE.length * Math.sin(otherAngle(0.5))
    expect((100 * near).toFixed(1)).toBe("21.8")
    expect((0.5 / near).toFixed(1)).toBe("2.3")
    expect((0.5 / 0.218).toFixed(1)).toBe("2.3")
    // Its energy allows no more: the whole speed there is sideways.
    const [start] = loadTrack(0.5, 0)
    const height = CRANE.length * (1 - Math.cos(otherAngle(0.5)))
    const fastest = Math.sqrt(2 * (loadEnergy(start!) - GRAVITY * height))
    expect(fastest).toBeCloseTo(0.5 / near, 9)
    expect(CIRCLE_MOMENTUM.toFixed(2)).toBe("2.38")
  })

  it("quiz 1: one explicit step of 0.05 s gives 9.93 J", () => {
    const next = explicitEuler(RELEASE, 0.05)
    expect(next.p.toFixed(4)).toBe("-0.4905")
    expect((next.p ** 2 / 2).toFixed(2)).toBe("0.12")
    expect(hamiltonian(next).toFixed(2)).toBe("9.93")
  })

  it("quiz 3: 6.26 kg m^2/s for 1 kg and 12.53 for 2 kg, both at 6.26 rad/s", () => {
    expect(borderMomentum().toFixed(2)).toBe("6.26")
    expect(borderMomentum({ mass: 2, length: 1 }).toFixed(2)).toBe("12.53")
    expect((2 * Math.sqrt(GRAVITY)).toFixed(2)).toBe("6.26")
  })

  it("quiz 4: after 20 s the methods show -86.9 and -85.5 degrees, 1.4 degrees apart", () => {
    const last = (method: string) => run(method, 0.04).samples.at(-1)!.theta
    const real = trueMotion(RELEASE, 20).theta
    expect(degrees(last("semi-implicit"))).toBe("-86.9")
    expect(degrees(last("rk4"))).toBe("-85.5")
    expect(degrees(real)).toBe("-85.5")
    expect(degrees(real - last("semi-implicit"))).toBe("1.4")
  })

  it("quiz 5: the patch fills about half of the rectangle around it at 2.00 s", () => {
    expect(Math.round(45.8 * 5.04)).toBe(231)
    const states = movePatch(patch, trueMotion, 0.04, 50).at(-1)!
    const { theta, p } = spread(states)
    expect(enclosedArea(states) / (theta * p)).toBeCloseTo(0.52, 2)
  })
})

describe("a motor that never changes its torque", () => {
  const LOW = -7
  const HIGH = 13
  const region = (torque: number) =>
    restRegion(torque, JOINT_FRICTION, LOW, HIGH)

  /** Does the state lie inside the closed line, or inside a copy one turn further? */
  function inside(line: readonly PhaseState[], { theta, p }: PhaseState) {
    let result = false
    for (let turn = -2; turn <= 2; turn++) {
      const x = theta + 2 * Math.PI * turn
      line.forEach((a, i) => {
        const b = line[(i + 1) % line.length]!
        if (a.p > p !== b.p > p)
          if (x < a.theta + ((b.theta - a.theta) * (p - a.p)) / (b.p - a.p))
            result = !result
      })
    }
    return result
  }

  /** Where the line of the region crosses p = 0, and its momentum above the bottom. */
  function crossings(line: readonly PhaseState[]) {
    const at = (key: "p" | "theta", value: number) =>
      line.slice(1).flatMap((b, i) => {
        const a = line[i]!
        const part = (value - a[key]) / (b[key] - a[key])
        const other = key === "p" ? "theta" : "p"
        return part >= 0 && part < 1
          ? [a[other] + part * (b[other] - a[other])]
          : []
      })
    return {
      atRest: Math.min(...at("p", 0)),
      atBottom: Math.max(...at("theta", 0)),
    }
  }

  it("adds the torque to the second equation only", () => {
    const state = { theta: 0.7, p: 3 }
    const plain = rates(state, 0.5)
    const driven = rates(state, 0.5, 4.9)
    expect(driven.theta).toBe(plain.theta)
    expect(driven.p - plain.p).toBeCloseTo(4.9, 12)
  })

  it("balances gravity at 30 and 150 degrees with 4.9 N m, and nowhere from 9.81 N m on", () => {
    const { holds, tips } = balanceAngles(4.9)!
    expect(degrees(holds)).toBe("30.0")
    expect(degrees(tips)).toBe("150.0")
    for (const theta of [holds, tips])
      expect(rates({ theta, p: 0 }, 1, 4.9).p).toBeCloseTo(0, 12)
    expect(LARGEST_PULL).toBeCloseTo(9.81, 12)
    expect(balanceAngles(9.81)).toBeNull()
    expect(balanceAngles(9.8)).not.toBeNull()
  })

  it("comes to rest from the bottom where ode45 does", () => {
    for (const { torque, rest, peak } of reference.fromRest) {
      const fate = fateOf({ theta: 0, p: 0 }, torque)
      expect(fate).toMatchObject({ turns: false, passes: 0 })
      if (!fate.turns) expect(fate.angle).toBeCloseTo(rest, 5)
      expect(balanceAngles(torque)!.holds).toBeCloseTo(rest, 9)
      let highest = 0
      let state: PhaseState = { theta: 0, p: 0 }
      for (let i = 0; i < 1000; i++) {
        state = rungeKutta4(state, 0.005, 1, torque)
        highest = Math.max(highest, state.theta)
      }
      expect(highest).toBeCloseTo(peak, 4)
    }
  })

  it("goes on turning as the energy over the angle says", () => {
    for (const { torque, period: time, ...row } of reference.steadyTurn) {
      const fate = fateOf({ theta: 0, p: 10 }, torque)
      expect(fate.turns).toBe(true)
      if (!fate.turns) continue
      expect(fate.period).toBeCloseTo(time, 4)
      expect(fate.slowest).toBeCloseTo(row.slowest, 2)
      expect(fate.fastest).toBeCloseTo(row.fastest, 2)
      // Per turn friction takes what the motor gives.
      expect(row.friction).toBeCloseTo(2 * Math.PI * torque, 9)
    }
  })

  it("starts to turn for ever at the smallest torques of the reference", () => {
    const { turning, fromRest } = reference.steady
    const push = { theta: 0, p: 10 }
    expect(fateOf(push, turning - 0.001).turns).toBe(false)
    expect(fateOf(push, turning + 0.001).turns).toBe(true)
    expect(region(turning - 0.001)).toBe("all")
    expect(region(turning + 0.001)).not.toBe("all")
    const rest = { theta: 0, p: 0 }
    expect(fateOf(rest, fromRest - 0.001).turns).toBe(false)
    expect(fateOf(rest, fromRest + 0.001).turns).toBe(true)
  })

  it("draws the border between stopping and turning where it is", () => {
    for (const row of reference.stopBorder) {
      const line = region(row.torque) as PhaseState[]
      const { atRest, atBottom } = crossings(line)
      expect(atRest).toBeCloseTo(row.atRest, 2)
      expect(atBottom).toBeCloseTo(row.atBottom, 2)
      expect(balanceAngles(row.torque)!.tips).toBeCloseTo(row.tips, 9)
      const right = line.slice(line.findIndex(({ p }) => p === 0))
      const past = right.findIndex(({ theta }) => theta > row.tips + 1)
      const [a, b] = [right[past - 1]!, right[past]!]
      const part = (row.tips + 1 - a.theta) / (b.theta - a.theta)
      expect(a.p + part * (b.p - a.p)).toBeCloseTo(row.past, 2)
      // A little on either side of the border the fates differ.
      for (const [p, turns] of [
        [row.atBottom - 0.01, false],
        [row.atBottom + 0.01, true],
      ] as const)
        expect(fateOf({ theta: 0, p }, row.torque).turns).toBe(turns)
    }
  })

  it.each(reference.fates.runs)(
    "sorts 54 starts as ode45 does with $torque N m",
    ({ torque, turns }) => {
      const line = region(torque)
      turns.forEach((turning, i) => {
        const start = {
          theta: reference.fates.theta[i]!,
          p: reference.fates.p[i]!,
        }
        expect(fateOf(start, torque).turns).toBe(turning === 1)
        const rests =
          line === "all" ? true : line === null ? false : inside(line, start)
        expect(rests).toBe(turning === 0)
      })
    }
  )

  it("shows the numbers of the lesson", () => {
    const { atRest } = crossings(region(4.9) as PhaseState[])
    expect(degrees(atRest)).toBe("-109.5")
    const from = (p: number, torque: number) => fateOf({ theta: 0, p }, torque)
    expect(from(5.3, 4.9).turns).toBe(false)
    const steady = from(5.4, 4.9)
    expect(steady).toMatchObject({ turns: true })
    if (steady.turns) {
      expect(steady.period.toFixed(2)).toBe("1.42")
      expect(steady.slowest.toFixed(1)).toBe("2.6")
      expect(steady.fastest.toFixed(1)).toBe("6.7")
    }
    expect((2 * Math.PI * 4.9).toFixed(2)).toBe("30.79")
    const rest = reference.fromRest.find((row) => row.torque === 4.9)!
    expect(degrees(rest.peak)).toBe("48.7")
    const strong = reference.fromRest.find((row) => row.torque === 8.5)!
    expect(degrees(strong.peak)).toBe("113.3")
    expect(degrees(strong.rest)).toBe("60.1")
    expect(from(10, 3.8).turns).toBe(false)
    expect(from(10, 3.9).turns).toBe(true)
    expect(from(0, 8.5).turns).toBe(false)
    expect(from(0, 8.6).turns).toBe(true)
  })
})
