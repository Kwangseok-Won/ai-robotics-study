import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import { beforeAll, describe, expect, it } from "vitest"
import {
  LAST,
  NOISE,
  driveAndRange,
  rangeRow,
  rangingXml,
  type Route,
} from "../src/mj-triangulation-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

function run(route: Route, pillars: 2 | 3, noise: number) {
  const model = mj.MjModel.from_xml_string(rangingXml)
  const data = new mj.MjData(model)
  try {
    const samples = driveAndRange(mj, { model, data }, route, pillars, noise)
    const end = samples[LAST]!
    return {
      samples,
      end,
      lost: samples.filter(({ fix }) => !fix).length,
      /** Centimetres with one digit, as the experiment shows them. */
      worst: (100 * end.worst).toFixed(1),
      error: (100 * end.error).toFixed(1),
    }
  } finally {
    data.delete()
    model.delete()
  }
}

describe("a robot that ranges to pillars in MuJoCo", () => {
  it("measures the distances between the centres", () => {
    const { samples } = run("stay", 3, 0)
    // From (0.5, 1.5) to (0, 0), (4, 0) and (0, 3).
    expect(samples[0]!.distances.map((d) => d.toFixed(4))).toEqual([
      "1.5811",
      "3.8079",
      "1.5811",
    ])
    for (const { robot, distances } of samples) {
      expect(distances[0]).toBeCloseTo(Math.hypot(robot[0], robot[1]), 9)
      expect(distances[1]).toBeCloseTo(Math.hypot(robot[0] - 4, robot[1]), 9)
      expect(distances[2]).toBeCloseTo(Math.hypot(robot[0], robot[1] - 3), 9)
    }
  })

  it("finds the robot from two exact distances while it stays above the line", () => {
    const { end, worst, lost } = run("stay", 2, 0)
    expect(end.robot.map((v) => v.toFixed(2))).toEqual(["3.46", "1.50"])
    expect(worst).toBe("0.0")
    expect(lost).toBe(0)
  })

  it("puts the robot on the wrong side once it has crossed the line", () => {
    const { samples, end, error, worst } = run("cross", 2, 0)
    expect(end.robot.map((v) => v.toFixed(2))).toEqual(["3.46", "-1.46"])
    expect(end.fix!.map((v) => v.toFixed(2))).toEqual(["3.46", "1.46"])
    expect(error).toBe("292.7")
    expect(worst).toBe("292.7")
    // The error is twice the distance to the line.
    for (const { robot, error } of samples.filter(({ robot }) => robot[1] < 0))
      expect(error).toBeCloseTo(-2 * robot[1], 2)
    // The robot crosses the line between 4.0 s and 4.1 s.
    expect(samples[40]!.robot[1]).toBeGreaterThan(0)
    expect(samples[41]!.robot[1]).toBeLessThan(0)
  })

  it("stays right with the third pillar", () => {
    const { end, worst } = run("cross", 3, 0)
    expect(end.fix!.map((v) => v.toFixed(2))).toEqual(["3.46", "-1.46"])
    expect(worst).toBe("0.0")
  })

  it("loses the position near the line when the distances are noisy", () => {
    const two = run("cross", 2, NOISE)
    expect(two.lost).toBe(8)
    expect(two.worst).toBe("283.9")
    const three = run("cross", 3, NOISE)
    expect(three.lost).toBe(0)
    expect(three.worst).toBe("19.6")
    const quiet = run("stay", 2, NOISE)
    expect(quiet.lost).toBe(0)
    expect(quiet.worst).toBe("13.9")
    // The samples without a position lie within 0.3 m of the line.
    for (const { robot, fix } of two.samples)
      if (!fix) expect(Math.abs(robot[1])).toBeLessThan(0.3)
  })

  it("gives the same run twice and writes a row for every sample", () => {
    const first = run("cross", 2, NOISE).samples
    expect(run("cross", 2, NOISE).samples).toEqual(first)
    const rows = first.map(rangeRow)
    expect(rows).toHaveLength(LAST + 1)
    for (const row of rows)
      for (const value of row) expect(value).toBeTypeOf("number")
    expect(rows.every((row) => row.every(Number.isFinite))).toBe(true)
  })
})
