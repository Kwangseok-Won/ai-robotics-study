import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import { beforeAll, expect, it } from "vitest"
import {
  armDiskClearance,
  CSPACE_OBSTACLES,
  gridCoords,
  potentialAt,
  twoLinkPoints,
} from "@workspace/kinematics"
import ref from "../../kinematics/fixtures/cspace.json"
import type { Sim } from "../src/mj-shared"
import {
  edgeRow,
  edgeSamples,
  fieldMotion,
  fieldRow,
  inspectPose,
  jointSweep,
  sliderXml,
  twoLinkXml,
} from "../src/mj-planning-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

function check(xml: string, run: (sim: Sim) => void) {
  const model = mj.MjModel.from_xml_string(xml)
  const data = new mj.MjData(model)
  try {
    run({ model, data })
  } finally {
    data.delete()
    model.delete()
  }
}

it("reproduces all Octave 2R obstacle bits and each signed disk clearance", () => {
  check(twoLinkXml, (sim) => {
    const grid = ref.grid.map((_, index) => {
      const [a, b] = gridCoords(index, ref.k)
      const { elbow, tip, distances, collision } = inspectPose(mj, sim, [
        a * 10,
        b * 10,
      ])
      const angle = (n: number) => (n * Math.PI) / 18
      const expected = twoLinkPoints(angle(a), angle(b), ref.arm)
      const close = (v: number) => expect.closeTo(v, 10)
      expect(elbow).toEqual(expected.elbow.map(close))
      expect(tip).toEqual(expected.tip.map(close))
      expect(distances).toEqual(
        CSPACE_OBSTACLES.map((d) =>
          close(armDiskClearance(angle(a), angle(b), ref.arm, d))
        )
      )
      expect(collision).toBe(sim.data.ncon > 0)
      return distances.reduce(
        (bits, d, i) => (d <= 0 ? bits | (1 << i) : bits),
        0
      )
    })
    expect(grid).toEqual(ref.grid)
    expect(inspectPose(mj, sim, [230, 360]).distances).toEqual(
      inspectPose(mj, sim, [230, 0]).distances.map((n) => expect.closeTo(n, 10))
    )
  })
})

it("compares the closest disk over a full turn of joint 2 at fixed joint 1", () => {
  check(twoLinkXml, (sim) => {
    const rows = jointSweep(mj, sim, 230)
    expect(rows).toHaveLength(37)
    for (const [i, row] of rows.entries()) {
      const distances = CSPACE_OBSTACLES.map((d) =>
        armDiskClearance((230 * Math.PI) / 180, (i * Math.PI) / 18, ref.arm, d)
      )
      expect(row).toEqual([
        i * 10,
        expect.closeTo(Math.min(...distances), 10),
        ...distances.map((d) => expect.closeTo(d, 10)),
      ])
    }
    expect(rows[0]![1]).toBeCloseTo(-0.3112, 4)
    expect(rows[6]![1]).toBeCloseTo(0.1971, 4)
    expect(rows[36]![1]).toBeCloseTo(rows[0]![1]!, 10)
  })
})

it("detects the collision between free nodes on the diagonal and none at the sampled axis steps", () => {
  check(twoLinkXml, (sim) => {
    const path = edgeSamples(8).map((angles) => inspectPose(mj, sim, angles))
    expect(path).toHaveLength(11)
    expect(path[0]!.collision).toBe(false)
    expect(path.at(-1)!.collision).toBe(false)
    expect(path.filter((p) => p.collision).map((p) => p.angles[0])).toEqual([
      194, 195, 196, 197, 198,
    ])
    expect(path[5]!.distances[0]).toBeCloseTo(-0.0243, 4)
    const detour = edgeSamples(4)
    expect(detour).toHaveLength(21)
    expect(detour[10]).toEqual([190, 70])
    const around = detour.map((a) => inspectPose(mj, sim, a))
    expect(around.every((p) => !p.collision)).toBe(true)
    const closest = (poses: typeof path) =>
      poses.map(edgeRow).reduce((a, b) => (a[1]! <= b[1]! ? a : b))
    expect(closest(path)).toEqual([
      6,
      expect.closeTo(-0.0289, 4),
      196,
      66,
      ...path[6]!.distances,
    ])
    expect(closest(around)).toEqual([
      16,
      expect.closeTo(0.0029, 4),
      196,
      70,
      ...around[16]!.distances,
    ])
  })
})

it.each([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1])(
  "matches semi-implicit Euler with damping %s",
  (damping) => {
    check(sliderXml, (sim) => {
      const frames = fieldMotion(mj, sim, damping)
      expect(frames).toHaveLength(121)
      let x = 1,
        v = 0
      for (const [i, frame] of frames.entries()) {
        expect(frame.time).toBeCloseTo(i / 10, 10)
        expect(frame.x).toBeCloseTo(x, 8)
        expect(frame.velocity).toBeCloseTo(v, 8)
        for (let j = 0; j < 10; j++) {
          v += 0.01 * (potentialAt([x, 0], 0.6, 0).force[0] - damping * v)
          x += 0.01 * v
        }
      }
      const peak = Math.max(...frames.map((p) => p.x))
      if (damping === 1) {
        expect(peak).toBeLessThan(4)
        expect(fieldRow(frames[30]!)).toEqual([
          expect.closeTo(3, 10),
          expect.closeTo(0.356, 3),
          expect.closeTo(3.347, 3),
          expect.closeTo(-1.002, 3),
        ])
      }
      if (damping === 0.2) expect(peak).toBeGreaterThan(8.1)
      expect(fieldMotion(mj, sim, damping)).toEqual(frames)
    })
  }
)
