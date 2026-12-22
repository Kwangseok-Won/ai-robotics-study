import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import { balls } from "../../kinematics/fixtures/flow.json"
import {
  RADIUS,
  airPlace,
  ballRow,
  ballXml,
  letGo,
  postSpeed,
} from "../src/mj-flow-model"

const mj = await loadMujoco()

function run(grams: number, withAir: boolean) {
  const model = mj.MjModel.from_xml_string(ballXml(grams))
  const data = new mj.MjData(model)
  try {
    return letGo(mj, { model, data }, withAir)
  } finally {
    data.delete()
    model.delete()
  }
}

const runs = balls.map((want) => ({
  want,
  ...run(want.grams, want.start > 0),
}))
const find = (grams: number, start: number) =>
  runs.find(({ want }) => want.grams === grams && want.start === start)!
const arrival = (grams: number, start: number) =>
  find(grams, start).samples.at(-1)!.t.toFixed(2)
const passing = (grams: number, start: number) =>
  find(grams, start).atPost.toFixed(2)

it.each(runs)(
  "moves $want.grams g from $want.start m/s as the drag formula says",
  ({ want, samples, atPost }) => {
    ;[2, 4, 6].forEach((t, i) => {
      const sample = samples.find((now) => Math.abs(now.t - t) < 1e-9)!
      expect(Math.abs(sample.x - want.states[2 * i]!)).toBeLessThan(0.003)
      expect(Math.abs(sample.speed - want.states[2 * i + 1]!)).toBeLessThan(
        0.001
      )
    })
    expect(Math.abs(samples.at(-1)!.t - want.passes[1]!)).toBeLessThan(0.004)
    expect(Math.abs(atPost - want.atPost)).toBeLessThan(0.001)
  }
)

it("never lets a ball overtake the air", () => {
  for (const { samples } of runs) {
    for (const sample of samples.slice(1)) {
      const [t, gap, speed, air, x, ideal] = ballRow(sample)
      expect(gap).toBeGreaterThan(0)
      expect(speed! + gap!).toBeCloseTo(air!, 12)
      expect(x!).toBeLessThan(ideal! + (t! >= 6 ? 0.01 : 0))
    }
    expect(samples.at(-1)!.x).toBeCloseTo(4, 2)
  }
})

it("lets the air leave the channel after 6 seconds", () => {
  expect(airPlace(0)).toEqual([0, 0.3])
  expect(airPlace(3.5)[0]).toBeCloseTo(2, 12)
  expect(airPlace(6)[0]).toBeCloseTo(4, 12)
  expect(airPlace(9)).toEqual(airPlace(6))
  expect(airPlace(6)[1]).toBeCloseTo(0.15, 12)
})

it("gives the numbers that the lesson quotes", () => {
  expect(postSpeed.toFixed(2)).toBe("0.67")
  // Started with the air: arrival, and the speed next to the post.
  expect([5, 10, 20].map((grams) => arrival(grams, 0.5))).toEqual([
    "6.99",
    "7.23",
    "7.46",
  ])
  expect([5, 10, 20].map((grams) => passing(grams, 0.5))).toEqual([
    "0.55",
    "0.53",
    "0.52",
  ])
  expect(postSpeed - find(5, 0.5).atPost).toBeGreaterThan(0.1)
  // Started at rest.
  expect([5, 10, 20].map((grams) => arrival(grams, 0))).toEqual([
    "8.26",
    "9.37",
    "11.01",
  ])
  expect([5, 10, 20].map((grams) => passing(grams, 0))).toEqual([
    "0.54",
    "0.49",
    "0.44",
  ])
})

it("lets the gap shrink and grow again after a start from rest", () => {
  const rows = find(5, 0).samples.map(ballRow)
  const gaps = rows.map(([, gap]) => gap!)
  const least = gaps.indexOf(Math.min(...gaps))
  expect(gaps[0]!.toFixed(3)).toBe("0.500")
  expect(gaps[least]!.toFixed(2)).toBe("0.12")
  expect(Math.round(rows[least]![0]!)).toBe(4)
  expect(gaps.at(-1)!.toFixed(2)).toBe("0.22")
})

it("compares the lightest ball with the air that it displaces", () => {
  const grams = 1000 * 1.2 * (4 / 3) * Math.PI * RADIUS ** 3
  expect(grams.toFixed(1)).toBe("5.0")
})
