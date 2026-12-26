import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import { checkLift, gearRatios, LIFT, turnInput } from "../src/machine-basics"

describe("constant-speed drum drive", () => {
  it.each([
    [2, 0.48, 0.24, null, false],
    [4, 0.96, 0.12, 10, true],
    [6, 1.44, 0.08, 15, false],
  ] as const)(
    "compares the drive at G = %i",
    (ratio, limit, speed, time, meets) => {
      const lift = checkLift(ratio)
      expect(lift.tension).toBeCloseTo(19.62)
      expect(lift.drumTorque).toBeCloseTo(0.7848, 6)
      expect(lift.torqueLimit).toBeCloseTo(limit)
      expect(lift.ropeSpeed).toBeCloseTo(speed)
      if (time === null) expect(lift.duration).toBeNull()
      else expect(lift.duration).toBeCloseTo(time)
      expect(lift.meets).toBe(meets)
    }
  )

  it("distinguishes the required operating point from the available torque", () => {
    const lift = checkLift(4)
    expect(lift.drumSpeed).toBeCloseTo(3)
    expect(lift.motorTorque).toBeCloseTo(0.24525, 6)
    expect(lift.motorPower).toBeCloseTo(2.943, 6)
    expect(lift.outputPower).toBeCloseTo(2.3544, 6)
    expect(lift.loss).toBeCloseTo(0.5886, 6)
    expect(lift.drumTorque / (0.8 * LIFT.motorTorqueLimit)).toBeCloseTo(3.27)
    expect(
      (0.04 * LIFT.motorSpeed * LIFT.deadline) / LIFT.distance
    ).toBeCloseTo(4.8)
  })

  it("changes the viable gear pair when the radius halves", () => {
    const lift = checkLift(2, 2, 0.02)
    expect(lift.drumTorque).toBeCloseTo(0.3924, 6)
    expect(lift.duration).toBeCloseTo(10)
    expect(lift.meets).toBe(true)
    expect(checkLift(4, 2, 0.02).duration).toBeCloseTo(20)
  })

  it("rejects every option at 3 kg or low efficiency, for different reasons", () => {
    expect(gearRatios.some((g) => checkLift(g, 3).meets)).toBe(false)
    const weak = checkLift(4, 2, 0.04, 0.6)
    expect(weak.torqueLimit).toBeCloseTo(0.72)
    expect(weak.enoughTorque).toBe(false)
    const slow = checkLift(6, 2, 0.04, 0.6)
    expect(slow.enoughTorque).toBe(true)
    expect(slow.enoughSpeed).toBe(false)
  })

  it("matches the ideal 2:1 reduction and accepts exactly 12 seconds", () => {
    const ideal = checkLift(2, 1, 0.04, 1)
    expect(ideal.torqueLimit).toBeCloseTo(0.6)
    expect(ideal.drumSpeed).toBeCloseTo(6)
    expect(ideal.loss).toBe(0)
    expect(checkLift(6, 2, 0.05).meets).toBe(true)
    expect(checkLift(6, 2, 0.05).duration).toBeCloseTo(12)
  })
})

it("matches moments and rim velocities from Modern Robotics in GNU Octave", () => {
  const rows = readFileSync(
    new URL("../fixtures/machine-basics.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
    .slice(1)
  expect(rows).toHaveLength(18)
  for (const row of rows) {
    const [ratio, mass, radius, efficiency, torque, speed, motor, loss, meets] =
      row.split(",").map(Number) as [
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
      ]
    const lift = checkLift(ratio, mass, radius, efficiency)
    expect(lift.drumTorque).toBeCloseTo(torque, 10)
    expect(lift.ropeSpeed).toBeCloseTo(speed, 10)
    expect(lift.motorTorque).toBeCloseTo(motor, 10)
    expect(lift.loss).toBeCloseTo(loss, 10)
    expect(lift.meets).toBe(Boolean(meets))
  }
})

it("winds a quarter circumference on one motor turn with 80 teeth", () => {
  const turn = turnInput(360, 4, 4)
  expect(turn.drumDegrees).toBe(90)
  expect(turn.woundCm).toBeCloseTo(6.283185, 6)
  expect(turnInput(360, 2, 4).woundCm).toBeCloseTo(12.56637, 5)
})
