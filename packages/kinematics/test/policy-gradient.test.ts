import { expect, it } from "vitest"
import reference from "../fixtures/policy-gradient.json"
import {
  GAMMA,
  PRIZE,
  RETURN,
  batchAt,
  batchSweep,
  chooseRoute,
  clipSample,
  epochs,
  policyStep,
  replay,
  tdStep,
  upperProbability,
} from "../src/policy-gradient"

it("updates only the visited state and gives terminal transitions no bootstrap term", () => {
  const values = { s: 1, u: 4, d: 1 }
  const sample = tdStep(values, { from: "s", to: "d", reward: 0 }, 0.9)
  expect(sample.target).toBeCloseTo(0.9)
  expect(sample.after).toEqual({ s: 0.95, u: 4, d: 1 })
  expect(tdStep(values, { from: "u", to: null, reward: 4 }, 1).delta).toBe(0)
  expect(values.s).toBe(1)
})

it("replays the ordered TD errors and values computed by Octave", () => {
  expect(GAMMA).toBe(reference.gamma)
  expect(PRIZE).toBe(reference.reward)
  const trace = replay(["upper", "upper", "upper", "upper"])
  for (const { episode, deltaS, deltaU, s, u, d } of reference.td) {
    const first = trace[2 * episode - 2]!
    const last = trace[2 * episode - 1]!
    expect(first.delta).toBeCloseTo(deltaS)
    expect(last.delta).toBeCloseTo(deltaU)
    expect(last.after.s).toBeCloseTo(s)
    expect(last.after.u).toBeCloseTo(u)
    expect(last.after.d).toBe(d)
  }
  expect(trace[7]!.after.s).toBeCloseTo(2.475)
  expect(replay(["upper", "lower", "upper"])[5]!.after.s).toBeCloseTo(0.9)
  expect(replay(["upper", "upper"], 0)[3]!.after).toEqual({ s: 0, u: 3, d: 0 })
})

it("uses the same draw to compare two policies", () => {
  const { pOld, pNew } = reference.policy
  expect(chooseRoute(pOld, 0.55)).toBe("lower")
  expect(chooseRoute(pNew, 0.55)).toBe("upper")
  expect(chooseRoute(pOld, 0.5)).toBe("lower")
  expect(chooseRoute(upperProbability(0.2), 0.55)).toBe("lower")
  expect(chooseRoute(upperProbability(0.21), 0.55)).toBe("upper")
})

it("compares the two single-sample estimates with the exact derivative", () => {
  const ref = reference.policy
  for (const route of ["upper", "lower"] as const) {
    const g = policyStep(ref.theta, route, true, reference.eta)
    expect(g.p).toBe(ref.pOld)
    expect(g.baseline).toBeCloseTo(ref.baseline)
    expect(g.advantage).toBeCloseTo(
      route === "upper" ? ref.advUpper : ref.advLower
    )
    expect(g.gradient).toBeCloseTo(
      route === "upper" ? ref.gradUpper : ref.gradLower
    )
    expect(g.thetaNew).toBeCloseTo(ref.thetaNew)
    expect(g.pNew).toBeCloseTo(ref.pNew, 12)
    expect(g.exactGradient).toBeCloseTo(ref.gradient)
  }
  expect(policyStep(0, "upper", false).gradient).toBeCloseTo(1.8)
  expect(policyStep(0, "lower", false).gradient).toBeCloseTo(0)
  for (const theta of [-2, -1, 0, 0.45, 1, 2]) {
    const h = 1e-5
    const numerical =
      (RETURN * (upperProbability(theta + h) - upperProbability(theta - h))) /
      (2 * h)
    for (const centered of [true, false]) {
      const up = policyStep(theta, "upper", centered)
      const down = policyStep(theta, "lower", centered)
      expect(up.p * up.gradient + (1 - up.p) * down.gradient).toBeCloseTo(
        numerical,
        8
      )
      expect(up.exactGradient).toBeCloseTo(numerical, 8)
    }
  }
})

it("compares a signed clipped surrogate with Octave on both sides and at the boundaries", () => {
  for (const {
    p,
    ratioUpper,
    ratioLower,
    upper,
    lower,
    mean,
  } of reference.ppo) {
    const v = batchAt(p, reference.epsilon)
    expect(v.upper.ratio).toBeCloseTo(ratioUpper)
    expect(v.lower.ratio).toBeCloseTo(ratioLower)
    expect(v.upper.value).toBeCloseTo(upper)
    expect(v.lower.value).toBeCloseTo(lower)
    expect(v.mean).toBeCloseTo(mean)
  }
  expect(clipSample(2, 0, 0.2).value).toBe(0)
  expect(batchAt(0.8, 0.4).mean).toBeCloseTo(0.72)
  expect(batchAt(0.8).raw).toBeCloseTo(1.08)
  for (const epsilon of [0.1, 0.2, 0.3, 0.4]) {
    const rows = batchSweep(epsilon)
    expect(rows).toHaveLength(99)
    rows.forEach(([p, mean, raw], i) => {
      expect(p).toBe((i + 1) / 100)
      expect(raw).toBeCloseTo(RETURN * (p! - 0.5), 10)
      expect(mean).toBeCloseTo(RETURN * Math.min(p! - 0.5, epsilon / 2), 10)
    })
  }
})

it("keeps old probabilities fixed across epochs, even for a step past the flat region", () => {
  const trace = epochs(0.5)
  expect(trace[1]!.theta).toBeCloseTo(0.45)
  expect(trace[1]!.boundary).toBeCloseTo(0.6)
  expect(trace[1]!.p).toBeCloseTo(reference.policy.pNew)
  expect(trace[1]!.gradient).toBe(0)
  expect(trace[8]!.p).toBe(trace[1]!.p)
  expect(trace[8]!.q).toBeGreaterThan(trace[8]!.p)
  expect(epochs(0.1)[4]!.p).toBeLessThan(0.6)
  expect(epochs(0.1)[5]!.p).toBeGreaterThan(0.6)
  expect(epochs(2)[1]!.p).toBeCloseTo(0.858149, 5)
})
