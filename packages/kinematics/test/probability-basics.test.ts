import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { alarmCounts, sensorReadings } from "../src/probability-basics"

function fixture(suffix = "") {
  return readFileSync(
    new URL(`../fixtures/probability-basics${suffix}.csv`, import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
    .map((row) => row.split(",").map(Number))
}

it("reproduces Octave's population moments and each observation's mass", () => {
  const rows = fixture()
  expect(rows).toHaveLength(11 * 2 * 3)
  const pairings = ["rising", "falling", "ends"] as const
  for (const [offset, spread, pairing, ...expected] of rows) {
    const s = sensorReadings(offset, spread, pairings[pairing! - 1]!)
    const actual = [
      ...s.x,
      ...s.y,
      s.meanX,
      s.meanY,
      s.varX,
      s.varY,
      s.sdX,
      s.covariance,
      s.correlation,
    ]
    actual.forEach((v, i) => expect(v).toBeCloseTo(expected[i]!, 12))
    expect(s.distribution).toEqual([
      { value: 100 + offset! - spread!, probability: 0.25 },
      { value: 100 + offset!, probability: 0.5 },
      { value: 100 + offset! + spread!, probability: 0.25 },
    ])
    expect(s.products).toEqual(
      s.x.map((v, i) => (v - 100 - offset!) * (s.y[i]! - 100))
    )
  }
})

it("distinguishes offset, spread and pairing", () => {
  expect(sensorReadings().sdX).toBeCloseTo(1.4142, 4)
  expect(sensorReadings().correlation).toBeCloseTo(0.7071, 4)
  expect(sensorReadings(3)).toMatchObject({
    meanX: 103,
    varX: 2,
    covariance: 2,
  })
  expect(sensorReadings(0, 4)).toMatchObject({
    meanX: 100,
    varX: 8,
    covariance: 4,
  })
  expect(sensorReadings(0, 2, "falling").covariance).toBe(-2)
  expect(sensorReadings(0, 2, "ends").correlation).toBe(0)
  expect(() => sensorReadings(0, 0)).toThrow(RangeError)
})

it("matches all four counts and the inverse conditional from enumerated inspections", () => {
  const rows = fixture("-alarms")
  expect(rows).toHaveLength(150)
  for (const [
    prior,
    rate,
    hits,
    missed,
    falseAlarms,
    quiet,
    posterior,
  ] of rows) {
    const batch = alarmCounts(prior!, rate!)
    expect(batch).toEqual({
      total: 1000,
      occupied: hits! + missed!,
      empty: falseAlarms! + quiet!,
      hits,
      missed,
      falseAlarms,
      quiet,
      alarms: hits! + falseAlarms!,
      posterior,
    })
    expect(batch.hits / batch.occupied).toBe(0.9)
  }
  expect(alarmCounts(10, 10)).toMatchObject({
    hits: 90,
    missed: 10,
    falseAlarms: 90,
    quiet: 810,
    alarms: 180,
    posterior: 0.5,
  })
  expect(alarmCounts(50, 10).posterior).toBe(0.9)
  expect(alarmCounts(1, 10).posterior).toBeCloseTo(1 / 12, 12)
  expect(alarmCounts(1, 0).posterior).toBe(1)
  expect(() => alarmCounts(0, 0)).toThrow(RangeError)
  expect(() => alarmCounts(10, 1)).toThrow(RangeError)
})
