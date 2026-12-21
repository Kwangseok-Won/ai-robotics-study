import { expect, it } from "vitest"
import fixtures from "../fixtures/mjpc.json"
import {
  examplePlans,
  initialSettings,
  rollout,
  samplingRun,
  pushStep,
  pushSpeed,
} from "../src/mujoco-mpc"

it.each(fixtures)("matches each Octave step at r=$r", ({ r, plans }) => {
  for (const [i, ref] of plans.entries()) {
    expect(examplePlans[i]).toEqual(ref.u)
    const trial = rollout(examplePlans[i]!, r)
    expect(trial.total).toBeCloseTo(ref.total, 12)
    expect(trial.positionCost + trial.speedCost + trial.forceCost).toBeCloseTo(
      ref.total,
      12
    )
    for (const [k, s] of trial.steps.entries()) {
      expect(s.x).toBeCloseTo(ref.x[k]!, 12)
      expect(s.v).toBeCloseTo(ref.v[k]!, 12)
      expect(s.stage).toBeCloseTo(ref.stage[k]!, 12)
    }
  }
})
it("changes the winner at the force penalty crossover", () => {
  const scores = (r: number) => examplePlans.map((u) => rollout(u, r).total)
  expect(scores(0.1).map((x) => x.toFixed(4))).toEqual([
    "1.5625",
    "0.7585",
    "0.6225",
    "1.7505",
  ])
  expect(scores(0).map((x) => x.toFixed(4))).toEqual([
    "1.5625",
    "0.3585",
    "0.5225",
    "1.2505",
  ])
  const tie = scores(0.164 / 3)
  expect(tie[1]).toBeCloseTo(tie[2]!, 12)
  expect(scores(0.05)[1]).toBeLessThan(scores(0.05)[2]!)
  expect(scores(0.06)[1]).toBeGreaterThan(scores(0.06)[2]!)
  expect(rollout(examplePlans[1]).steps[0]!.stage).toBeCloseTo(0.3245, 12)
})
it("keeps the nominal candidate, shifts the winner and executes a single step", () => {
  const frames = samplingRun(initialSettings)
  expect(frames[0]!.candidates[0]!.plan).toEqual(examplePlans[0])
  frames.forEach(({ candidates, best }, round) => {
    expect(candidates).toHaveLength(initialSettings.count)
    expect(best.total).toBe(Math.min(...candidates.map((c) => c.total)))
    expect(
      candidates.flatMap((c) => c.plan).every((u) => Math.abs(u) <= 1)
    ).toBe(true)
    const next = frames[round + 1]
    if (next) {
      expect(best.steps[0]).toMatchObject(next.state)
      expect(next.candidates[0]!.plan).toEqual([
        ...best.plan.slice(1),
        best.plan.at(-1),
      ])
    }
  })
  expect(samplingRun({ ...initialSettings, count: 8 })[0]!.candidates).toEqual(
    frames[0]!.candidates.slice(0, 8)
  )
})
it.each([{ count: 1 }, { sigma: 0 }])(
  "cannot leave rest without exploration, %o",
  (settings) => {
    for (const f of samplingRun({ ...initialSettings, ...settings })) {
      expect(f.best.index).toBe(0)
      expect(f.state.x).toBe(0)
      expect(f.best.total).toBe(1.5625)
    }
  }
)
it("replans after the impulse from the same position but a higher speed", () => {
  const run = samplingRun(initialSettings)
  const pushed = samplingRun({ ...initialSettings, push: true })
  expect(pushed.slice(0, pushStep)).toEqual(run.slice(0, pushStep))
  const a = run[pushStep]!,
    b = pushed[pushStep]!
  expect(a.state.x).toBe(b.state.x)
  expect(b.state.v - a.state.v).toBeCloseTo(pushSpeed, 12)
  expect(a.candidates[0]!.plan).toEqual(b.candidates[0]!.plan)
  expect(b.best.plan[0]).toBeLessThan(a.best.plan[0]!)
})
