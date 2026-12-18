import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { jointEstimateControl, jointFeedback, kalmanUpdate } from "../src/index"

it("corrects the prior before choosing the joint input", () => {
  const step = jointEstimateControl(3, 0.5, 2)
  expect(step.kalmanGain).toBeCloseTo(0.8, 12)
  expect(step.mean).toBeCloseTo(3.2, 12)
  expect(step.variance).toBeCloseTo(0.2, 12)
  expect(step.controlGain).toBe(0.5)
  expect(step.input).toBeCloseTo(-1.6, 12)
  expect(step.next).toBeCloseTo(1.6, 12)
  expect(step.rawInput).toBe(-1.5)
  expect(step.excessCost).toBeCloseTo(0.04, 12)
})

it("matches the Octave least squares and EulerStep results for every setting", () => {
  const rows: (Omit<ReturnType<typeof jointEstimateControl>, "prior"> & {
    y: number
    sigma: number
    r: number
  })[] = JSON.parse(
    readFileSync(new URL("../fixtures/lqg.json", import.meta.url), "utf8")
  )
  const keys = new Set<string>()
  for (const { y, sigma, r, ...reference } of rows) {
    keys.add(`${y}/${sigma}/${r}`)
    const { prior, ...result } = jointEstimateControl(y, sigma, r)
    expect(prior).toBe(4)
    expect(Object.keys(result).sort()).toEqual(Object.keys(reference).sort())
    for (const key of Object.keys(result) as (keyof typeof result)[]) {
      expect(result[key]).toBeCloseTo(reference[key], 10)
    }
    // The wall example has the same numerical prior and a different unit.
    const { kf } = kalmanUpdate({ u: 1, qStd: 0.6, rStd: sigma, z: y })
    expect(result.mean).toBeCloseTo(kf.mean, 12)
    expect(result.variance).toBeCloseTo(kf.variance, 12)
    expect(result.controlGain).toBe(r === 2 ? 0.5 : 0.25)
    expect(result.excessCost === 0).toBe(y === 4)
  }
  expect(rows).toHaveLength(30)
  expect(keys.size).toBe(rows.length)
})

it("rejects measurements, uncertainty or weights outside this exercise", () => {
  for (const y of [1, 7, 2.5, NaN])
    expect(() => jointEstimateControl(y, 1, 2)).toThrow(RangeError)
  for (const s of [0, -1, 3, Infinity])
    expect(() => jointEstimateControl(3, s, 2)).toThrow(RangeError)
  for (const r of [0, -2, 12, NaN])
    expect(() => jointEstimateControl(3, 1, r)).toThrow(RangeError)
})

it("distinguishes the average cost in exercise four from the largest cost", () => {
  const { feedbackMean, cases } = jointFeedback(0, 1)
  expect(feedbackMean).toBe(36)
  expect(cases.map((c) => c.feedbackCost)).toEqual([26, 30, 38, 50])
})

it("keeps the lesson's example and printed commands in sync with the model", () => {
  const lesson = readFileSync(
    new URL("../../../content/lessons/lqr-mpc.mdx", import.meta.url),
    "utf8"
  ).replaceAll("\r\n", "\n")
  for (const ext of ["m", "sce"]) {
    const file = `content/lessons/code/joint_lqg.${ext}`
    const source = readFileSync(
      new URL(`../../../${file}`, import.meta.url),
      "utf8"
    )
      .replaceAll("\r\n", "\n")
      .trimEnd()
    expect(lesson.split(`title="${file}"\n`)[1]?.split("\n```")[0]).toBe(source)
  }
  const output = lesson
    .split("sigma R    L    K  mean  input   next    raw  extra\n")[1]
    ?.split("\n```")[0]
  const expected = [0.5, 2].flatMap((sigma) =>
    [2, 6].map((r) => {
      const s = jointEstimateControl(3, sigma, r)
      return [
        sigma.toFixed(1),
        String(r),
        ...[
          s.kalmanGain,
          s.controlGain,
          s.mean,
          s.input,
          s.next,
          s.rawInput,
        ].map((x) => x.toFixed(2)),
        s.excessCost.toFixed(3),
      ]
    })
  )
  expect(output?.split("\n").map((line) => line.trim().split(/\s+/))).toEqual(
    expected
  )
})
