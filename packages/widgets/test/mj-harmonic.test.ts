import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import {
  cellAt,
  pits,
  pullPush,
} from "@workspace/kinematics/harmonic-potential"
import { beforeAll, describe, expect, it } from "vitest"
import {
  FORCE,
  GOAL,
  LAST,
  ROOM,
  START,
  forceAt,
  middle,
  roomXml,
  rollBall,
  slopeAt,
  type MapKind,
} from "../src/mj-harmonic-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

function run(kind: MapKind, mass: number) {
  const model = mj.MjModel.from_xml_string(roomXml)
  const data = new mj.MjData(model)
  try {
    const samples = rollBall(mj, { model, data }, kind, mass)
    const arrived = samples.find((s) => s.away < 0.05 && s.speed < 0.02)
    return { samples, end: samples[LAST]!, arrived }
  } finally {
    data.delete()
    model.delete()
  }
}

describe("a ball pushed down the two maps in MuJoCo", () => {
  it("stops in the pit of the pull and push map, 3.24 m from the goal", () => {
    const { end, arrived } = run("pull", 1)
    expect(arrived).toBeUndefined()
    expect(end.speed).toBeLessThan(1e-4)
    expect(end.away.toFixed(2)).toBe("3.24")
    expect(end.length.toFixed(2)).toBe("0.85")
    // The pit of the table of cells is the cell (21, 20), and the ball rests in it.
    const [pit] = pits(ROOM, pullPush(ROOM))
    const [x, y] = middle(cellAt(ROOM, pit!))
    expect(Math.abs(end.x - x)).toBeLessThan(0.125)
    expect(Math.abs(end.y - y)).toBeLessThan(0.125)
    expect(Math.hypot(end.fx, end.fy)).toBeLessThan(1e-3)
  })

  it("arrives on the mean map after 15.4 s and 12.44 m with 1 kg", () => {
    const { end, arrived, samples } = run("mean", 1)
    expect(arrived!.time.toFixed(1)).toBe("15.4")
    expect(end.length.toFixed(2)).toBe("12.44")
    expect(end.away).toBeLessThan(0.01)
    expect(end.nearest.toFixed(2)).toBe("0.80")
    // Force over damping: the ball settles at 1 m/s.
    expect(Math.max(...samples.map((s) => s.speed)).toFixed(2)).toBe("1.00")
  })

  it("swings wider with more mass: 13.57 m and 20.0 s with 2 kg", () => {
    const { end, arrived } = run("mean", 2)
    expect(arrived!.time.toFixed(1)).toBe("20.0")
    expect(end.length.toFixed(2)).toBe("13.57")
    expect(end.nearest.toFixed(2)).toBe("0.90")
  })

  it("is still circling the goal after 25 s with 4 kg", () => {
    const { end, arrived } = run("mean", 4)
    expect(arrived).toBeUndefined()
    expect(end.away.toFixed(2)).toBe("0.10")
    expect(end.length.toFixed(2)).toBe("15.14")
  })

  it("stays in the pit of the pull and push map whatever the mass", () => {
    for (const mass of [2, 4]) {
      const { end } = run("pull", mass)
      expect(end.away.toFixed(2)).toBe("3.24")
      expect(end.speed).toBeLessThan(0.002)
    }
  })

  it("gives the same motion again after the mass was changed", () => {
    const first = run("mean", 1).end
    run("mean", 4)
    expect(run("mean", 1).end).toEqual(first)
  })
})

describe("the force taken from the maps", () => {
  it("has the size 2 N on the mean map although the slope is about 0.00003 per metre", () => {
    const [gx, gy] = slopeAt("mean", ...START)
    expect(Math.hypot(gx, gy)).toBeGreaterThan(2e-5)
    expect(Math.hypot(gx, gy)).toBeLessThan(4e-5)
    const [fx, fy] = forceAt("mean", ...START)
    expect(Math.hypot(fx, fy)).toBeCloseTo(FORCE, 12)
    // West first: away from the goal, around the wall.
    expect(fx).toBeLessThan(0)
  })

  it("pulls towards the goal with 0.79 N at the start of the pull and push map", () => {
    const [fx, fy] = forceAt("pull", ...START)
    expect(fx.toFixed(2)).toBe("0.79")
    expect(Math.abs(fy)).toBeLessThan(1e-9)
  })

  it("is zero at the goal of the mean map", () => {
    expect(forceAt("mean", ...GOAL)).toEqual([0, 0])
  })
})
