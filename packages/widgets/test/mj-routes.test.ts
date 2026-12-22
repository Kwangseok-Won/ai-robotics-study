import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import {
  ACCELERATION,
  BLOCK,
  CELL,
  HALF,
  ROOM,
  legTime,
  legsOf,
  plannedTime,
  raceRow,
  robotXml,
  routes,
  sweep,
  turnTime,
} from "../src/mj-routes-model"

const mj = await loadMujoco()
const speeds = [0.25, 0.5, 1]

function drive(name: keyof typeof routes, speed: number) {
  const model = mj.MjModel.from_xml_string(robotXml)
  const data = new mj.MjData(model)
  try {
    return sweep(mj, { model, data }, routes[name], speed)
  } finally {
    data.delete()
    model.delete()
  }
}
const runs = speeds.flatMap((speed) =>
  (["few", "many"] as const).map((name) => ({
    speed,
    name,
    spots: routes[name],
    samples: drive(name, speed),
  }))
)
const time = (name: string, speed: number) =>
  runs.find((run) => run.name === name && run.speed === speed)!.samples.at(-1)!
    .t

it("plans two routes of 44 cells with 12 and 18 turns", () => {
  expect(routes.few).toHaveLength(12)
  expect(routes.many).toHaveLength(18)
  for (const spots of Object.values(routes))
    expect(legsOf(spots).reduce((sum, leg) => sum + leg, 0)).toBeCloseTo(
      44 * CELL,
      12
    )
})

it("computes the time of a straight leg like a trapezoid of the speed", () => {
  for (const speed of speeds)
    for (const distance of [0.0126, 0.3, 0.9, 2.1]) {
      // Integrate the speed: up to the top or half way, then down again.
      const top = Math.min(speed, Math.sqrt(ACCELERATION * distance))
      const ramps = top ** 2 / ACCELERATION
      const total = (2 * top) / ACCELERATION + (distance - ramps) / top
      expect(legTime(distance, speed)).toBeCloseTo(total, 12)
    }
  expect(turnTime(0.5)).toBeCloseTo(1, 1)
})

it.each(runs)(
  "sweeps every cell with $name turns at $speed m/s and touches nothing",
  ({ speed, spots, samples }) => {
    const visited = new Set<string>()
    for (const { x, y, phi } of samples) {
      visited.add(`${Math.round(x / CELL + 3.5)} ${Math.round(y / CELL + 2.5)}`)
      for (const [a, b] of [
        [HALF, HALF],
        [HALF, -HALF],
        [-HALF, HALF],
        [-HALF, -HALF],
      ] as const) {
        const cx = x + a * Math.cos(phi) - b * Math.sin(phi)
        const cy = y + a * Math.sin(phi) + b * Math.cos(phi)
        expect(Math.abs(cx)).toBeLessThan(ROOM.x)
        expect(Math.abs(cy)).toBeLessThan(ROOM.y)
        expect(
          Math.max(Math.abs(cx - BLOCK.x), Math.abs(cy - BLOCK.y))
        ).toBeGreaterThan(BLOCK.half)
      }
    }
    expect(visited.size).toBe(44)
    const end = samples.at(-1)!
    expect(Math.hypot(end.x - spots[0]![0], end.y - spots[0]![1])).toBeLessThan(
      0.002
    )
    expect(Math.abs(end.phi)).toBeLessThan(0.01)
    expect(end.turns).toBe(spots.length)
    expect(end.metres).toBeCloseTo(13.2, 1)
    // The simulated robot needs the planned time within one percent.
    expect(Math.abs(end.t / plannedTime(spots, speed) - 1)).toBeLessThan(0.01)
  }
)

it("gives the numbers that the lesson quotes", () => {
  const rounded = (value: number) => Number(value.toFixed(1))
  expect(speeds.map((speed) => rounded(time("few", speed)))).toEqual([
    70.6, 50.2, 46.0,
  ])
  expect(speeds.map((speed) => rounded(time("many", speed)))).toEqual([
    79.4, 62.0, 59.7,
  ])
  expect(rounded(plannedTime(routes.few, 0.5))).toBe(50.3)
  expect(rounded(plannedTime(routes.many, 0.5))).toBe(62.1)
  expect(rounded(time("many", 0.5) - time("few", 0.5))).toBe(11.8)
  expect(rounded(time("few", 0.5) - time("few", 1))).toBe(4.2)
  expect(rounded(time("many", 0.25) - time("few", 0.25))).toBe(8.8)
  expect(Math.max(...legsOf(routes.few), ...legsOf(routes.many))).toBeCloseTo(
    2.1,
    12
  )
})

it("compares both robots at the same time", () => {
  const [a, b] = runs.filter(({ speed }) => speed === 0.5)
  const last = b!.samples.length - 1
  const row = raceRow(a!.samples, b!.samples, last)
  expect(row[0]).toBeCloseTo(time("many", 0.5), 12)
  expect(row[1]).toBe(0)
  expect(row.slice(4)).toEqual([12, 18])
  // The table of the lab points at the largest lead.
  const rows = b!.samples.map((_, k) => raceRow(a!.samples, b!.samples, k))
  const best = rows.reduce((top, next) => (next[1]! > top[1]! ? next : top))
  expect(best[0]!.toFixed(1)).toBe("48.3")
  expect(best[1]!.toFixed(2)).toBe("2.91")
  // The robot with fewer turns is never behind, so the plot starts at 0 m.
  expect(Math.min(...rows.map((next) => next[1]!))).toBe(0)
})
