import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import {
  bestSlope,
  regressionLoss,
  regressionSample,
  distanceFeatures,
  fitDistance,
  predictDistance,
} from "../src/ml-basics"

it("starts with the same predictions and MSE on each split", () => {
  for (const model of ["line", "relu"] as const)
    expect(fitDistance(model, 0)).toEqual({
      weights: [0, 0],
      trainLoss: 8 / 3,
      validationLoss: 1,
    })
})

it("reproduces the line updates and a validation error increase", () => {
  expect(fitDistance("line", 1)).toEqual({
    weights: [0, 1],
    trainLoss: 1,
    validationLoss: 0,
  })
  expect(fitDistance("line", 2)).toEqual({
    weights: [0, 1.25],
    trainLoss: 43 / 48,
    validationLoss: 1 / 16,
  })
  const { weights, trainLoss } = fitDistance("line", 8)
  expect(trainLoss).toBeCloseTo(8 / 9, 7)
  expect(predictDistance("line", weights, 0.5)).toBeCloseTo(4 / 3, 4)
})

it("separates left and right features and uses both weights independently", () => {
  expect(distanceFeatures("relu", -1.5)).toEqual([1.5, 0])
  expect(predictDistance("relu", [1, 2], -1.5)).toBe(1.5)
  expect(predictDistance("relu", [1, 2], 1.5)).toBe(3)
  expect(predictDistance("line", [2, 1], -1.5)).toBe(-2)
})

it("fits both halves of the corridor on the first update", () => {
  const fit = fitDistance("relu", 1)
  expect(fit).toEqual({ weights: [1, 1], trainLoss: 0, validationLoss: 0 })
  for (let i = -8; i <= 8; i++) {
    expect(predictDistance("relu", fit.weights, i / 4)).toBe(Math.abs(i / 4))
  }
  expect(fitDistance("relu", 8)).toEqual(fit)
})

it("averages errors before a smaller update", () => {
  expect(fitDistance("relu", 1, 3 / 16)).toEqual({
    weights: [0.5, 0.5],
    trainLoss: 2 / 3,
    validationLoss: 0.25,
  })
  expect(fitDistance("relu", 2, 3 / 16).weights).toEqual([0.75, 0.75])
  expect(fitDistance("line", 1, 3 / 16).weights).toEqual([0, 0.5])
  expect(() => fitDistance("line", 0.5)).toThrow(RangeError)
})

it("matches GNU Octave and Modern Robotics at every model, rate and step", () => {
  const csv = readFileSync(
    new URL("../fixtures/ml-basics.csv", import.meta.url),
    "utf8"
  )
  const rows = csv.trim().split("\n")
  expect(rows).toHaveLength(36)
  for (const row of rows) {
    const [relu, rate, steps, ...expected] = row.split(",").map(Number)
    const fit = fitDistance(relu ? "relu" : "line", steps!, rate)
    const values = [...fit.weights, fit.trainLoss, fit.validationLoss]
    values.forEach((v, i) => expect(v).toBeCloseTo(expected[i]!, 12))
  }
})

it("recomputes the slope and loss from the ten estimated marker centres", () => {
  expect(regressionSample).toHaveLength(10)
  expect(bestSlope).toBeCloseTo(1.526477236, 9)
  expect(regressionLoss(bestSlope)).toBeCloseTo(0.2433131547, 9)
  expect(regressionLoss(0)).toBeCloseTo(0.53197, 9)
  expect(regressionLoss(1.5)).toBeCloseTo(0.2434, 9)
  for (let i = 0; i <= 40; i++)
    expect(regressionLoss(i / 20)).toBeGreaterThanOrEqual(
      regressionLoss(bestSlope)
    )
})
