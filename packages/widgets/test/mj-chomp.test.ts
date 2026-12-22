import loadMujoco from "@mujoco/mujoco"
import { linkDistance } from "@workspace/kinematics/chomp"
import { expect, it } from "vitest"
import { armXml, foldArm, plan, pole } from "../src/mj-chomp-model"

const mj = await loadMujoco()
const DEG = Math.PI / 180

function fold(updates: number, seconds: number) {
  const model = mj.MjModel.from_xml_string(armXml)
  const data = new mj.MjData(model)
  try {
    const { path, planned } = plan(updates)
    const run = foldArm(mj, { model, data }, path, seconds)
    const turned = (angles: number[]) => Math.min(...angles) / DEG
    return {
      ...run,
      updates,
      seconds,
      planned,
      /** How far the shoulder swings aside, in the plan and in the simulation. */
      swing: turned(path.map((q) => q[0]!)),
      reached: turned(run.samples.map(({ q }) => q[0]!)),
    }
  } finally {
    data.delete()
    model.delete()
  }
}

const runs = [0, 5, 10].flatMap((updates) =>
  [1, 4].map((seconds) => fold(updates, seconds))
)
const find = (updates: number, seconds: number) =>
  runs.find((run) => run.updates === updates && run.seconds === seconds)!
const cm = (metres: number) => (100 * metres).toFixed(1)

it.each(runs)(
  "measures the distance of the arm after $updates updates in $seconds s",
  ({ samples }) => {
    // The frame keeps the smallest distance of ten steps, so it may lie a little lower.
    for (const { q, distance } of samples) {
      const here = linkDistance(q, [pole])
      expect(distance).toBeLessThan(here + 1e-6)
      expect(distance).toBeGreaterThan(here - 0.06)
    }
  }
)

it("gets caught at the pole when the path runs through it", () => {
  for (const seconds of [1, 4]) {
    const { arrived, planned, touch } = find(0, seconds)
    expect(planned).toBeLessThan(0)
    expect(touch).toBeGreaterThan(0)
    expect(arrived).toBe(false)
  }
  for (const run of runs) if (run.updates > 0) expect(run.arrived).toBe(true)
})

it("cuts the bend of the path when it has to hurry", () => {
  for (const updates of [5, 10]) {
    const [fast, slow] = [find(updates, 1), find(updates, 4)]
    expect(fast.lag).toBeGreaterThan(3 * slow.lag)
    expect(fast.reached - fast.swing).toBeGreaterThan(3)
    expect(slow.reached - slow.swing).toBeLessThan(1)
    expect(fast.least).toBeLessThan(slow.least)
    expect(slow.least).toBeLessThan(slow.planned)
  }
})

it("gives the numbers that the lesson quotes", () => {
  const row = (updates: number, seconds: number) => {
    const { planned, least, touch, lag } = find(updates, seconds)
    return [cm(planned), cm(least), touch?.toFixed(2), (lag / DEG).toFixed(1)]
  }
  expect(row(5, 1)).toEqual(["1.4", "-0.8", "0.80", "24.0"])
  expect(row(5, 4)).toEqual(["1.4", "0.9", undefined, "6.0"])
  expect(row(10, 1)).toEqual(["13.9", "6.3", undefined, "24.4"])
  expect(row(0, 1).slice(0, 3)).toEqual(["-25.0", "-1.1", "0.62"])
  // The shoulder has to swing from 120 to 88.6 degrees and back.
  const [fast, slow] = [find(5, 1), find(5, 4)]
  const turned = [fast.swing, slow.swing, fast.reached, slow.reached]
  expect(turned.map((angle) => angle.toFixed(1))).toEqual([
    "88.6",
    "88.6",
    "91.8",
    "89.0",
  ])
  const end = find(0, 1).samples.at(-1)!.q
  expect(end.map((angle) => (angle / DEG).toFixed(1))).toEqual([
    "112.5",
    "110.5",
  ])
})
