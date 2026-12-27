import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { sensorTemperature } from "../src/first-order-ode"
import { cartSolution } from "../src/differential-equations"

it("matches Octave expm and Modern Robotics EulerStep for both ambient profiles", () => {
  const rows = readFileSync(
    new URL("../fixtures/first-order-ode.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(rows).toHaveLength(54)
  for (const row of rows) {
    const [time, initial, ramp, ...values] = row.split(",").map(Number)
    const { temperature, room, slope } = sensorTemperature(
      time!,
      initial!,
      ramp!
    )
    expect([temperature, room, slope, temperature + 0.5 * slope]).toEqual(
      values.map((n) => expect.closeTo(n, 10))
    )
  }
})

it("verifies the derivative and the initial value without differentiating the closed form", () => {
  for (const ramp of [0, 1])
    for (const initial of [10, 25, 40]) {
      expect(sensorTemperature(0, initial, ramp).temperature).toBe(initial)
      const reading = (t: number) =>
        sensorTemperature(t, initial, ramp).temperature
      for (const t of [0.25, 0.5, 1, 1.72, 2.5]) {
        const dt = 1e-5
        const change = (reading(t + dt) - reading(t - dt)) / (2 * dt)
        expect(change).toBeCloseTo(2 * (25 + ramp * t - reading(t)), 7)
      }
    }
})

it("stays at equilibrium in a fixed room and reverses after the room warms", () => {
  expect(sensorTemperature(2, 25, 0).temperature).toBe(25)
  expect(sensorTemperature(1, 25, 1).temperature).toBeCloseTo(25.567668, 6)
  expect(sensorTemperature(1, 10, 0).temperature).toBeCloseTo(22.969971, 6)
  expect(sensorTemperature(1, 40, 0).temperature).toBeCloseTo(27.030029, 6)
  expect(sensorTemperature(0.5, 40, 0).temperature).toBeCloseTo(30.518192, 6)
  expect(sensorTemperature(1, 40, 1).slope).toBeCloseTo(-3.195394, 6)
  expect(sensorTemperature(2, 40, 1).slope).toBeCloseTo(0.432215, 6)
  const turn = Math.log(31) / 2
  expect(turn).toBeCloseTo(1.717, 3)
  expect(sensorTemperature(turn, 40, 1).slope).toBeCloseTo(0, 12)
})

it("checks the source examples and compares progress measured in time constants", () => {
  const k = Math.log(74 / 59) / 3
  expect(k).toBeCloseTo(0.075509216, 9)
  expect(21 + 74 * Math.exp(-3 * k)).toBeCloseTo(80, 10)
  expect(Math.log(37) / k).toBeCloseTo(47.82089, 5)
  expect(20 + 50 * Math.exp(-0.125 * 8)).toBeCloseTo(38.394, 3)
  const y = (x: number) => x ** 3 / 4 + 7 / (4 * x)
  expect(y(1)).toBe(2)
  expect(y(2)).toBe(2.875)
  for (const t of [0.5, 1, 1.5]) {
    const sensor = (sensorTemperature(t, 40, 0).temperature - 25) / 15
    for (const v0 of [0, 4]) {
      expect((cartSolution(2 * t, v0).v - 2) / (v0 - 2)).toBeCloseTo(sensor, 12)
    }
  }
})
