import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import { cableTimes } from "@workspace/kinematics/heat-and-waves"
import { beforeAll, describe, expect, it } from "vitest"
import {
  BEAD_COUNTS,
  FORMULA_SPEED,
  HEIGHT,
  SECONDS,
  TENSION,
  cableRow,
  chainXml,
  handHeight,
  pluck,
  spacing,
  stepLimit,
} from "../src/mj-cable-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

function run(beads: number, step: number) {
  const model = mj.MjModel.from_xml_string(chainXml(beads))
  const data = new mj.MjData(model)
  try {
    return pluck(mj, { model, data }, step)
  } finally {
    data.delete()
    model.delete()
  }
}

const ms = (seconds: number, digits = 1) => (seconds * 1e3).toFixed(digits)
const mm = (metres: number) => (metres * 1e3).toFixed(2)

describe("a chain of beads plucked in MuJoCo", () => {
  it("lifts the hand by 10 mm for 20 ms", () => {
    expect(handHeight(0)).toBe(0)
    expect(handHeight(0.01)).toBeCloseTo(HEIGHT, 12)
    expect(handHeight(0.02)).toBe(0)
    expect(handHeight(0.1)).toBe(0)
  })

  it("starts straight and at rest, with the tension of the cable in every string", () => {
    for (const beads of BEAD_COUNTS) {
      const model = mj.MjModel.from_xml_string(chainXml(beads))
      const data = new mj.MjData(model)
      try {
        mj.mj_forward(model, data)
        expect(model.nbody - 1).toBe(beads)
        expect(model.nv).toBe(beads - 2)
        for (const length of data.ten_length as ArrayLike<number> as number[])
          expect(length).toBeCloseTo(spacing(beads), 12)
        // Straight strings pull along the cable only: no bead accelerates.
        for (const a of data.qacc as ArrayLike<number> as number[])
          expect(Math.abs(a)).toBeLessThan(1e-9)
        expect(model.jnt_stiffness[0]).toBe(0)
        expect(
          2000 * (spacing(beads) - model.tendon_lengthspring[0]!)
        ).toBeCloseTo(TENSION, 9)
      } finally {
        data.delete()
        model.delete()
      }
    }
  })

  it("comes closer to the speed of the cable equation with more beads: 21.04, 21.44, 21.75, 22.35 m/s", () => {
    const speeds = BEAD_COUNTS.map((beads) => run(beads, 0.00025).speed)
    expect(speeds.map((v) => v.toFixed(2))).toEqual([
      "21.04",
      "21.44",
      "21.75",
      "22.35",
    ])
    expect(FORMULA_SPEED.toFixed(2)).toBe("22.36")
    expect(FORMULA_SPEED).toBe(cableTimes(50).speed)
  })

  it("loses height with 13 beads (5.59 mm at 1.5 m) and keeps it with 81 (10.08 mm)", () => {
    const few = run(13, 0.00025)
    expect([mm(few.out[0].height), mm(few.out[1].height)]).toEqual([
      "6.83",
      "5.59",
    ])
    const many = run(81, 0.00025)
    expect([mm(many.out[0].height), mm(many.out[1].height)]).toEqual([
      "9.98",
      "10.08",
    ])
    expect([ms(many.out[0].time, 2), ms(many.out[1].time, 2)]).toEqual([
      "32.55",
      "77.29",
    ])
  })

  it("comes back upside down with 81 beads: -10.09 mm at 0.5 m after 167.6 ms", () => {
    const { back, broke, samples } = run(81, 0.00025)
    expect(mm(back.height)).toBe("-10.09")
    expect(ms(back.time)).toBe("167.6")
    expect(broke).toBeNull()
    expect(samples).toHaveLength(201)
    expect(samples.at(-1)!.time).toBeCloseTo(SECONDS, 12)
    expect(samples[0]!.heights).toHaveLength(81)
  })

  it("has the step limit dx / c: 7.454, 4.472, 2.236 and 1.118 ms", () => {
    expect(BEAD_COUNTS.map((beads) => ms(stepLimit(beads), 3))).toEqual([
      "7.454",
      "4.472",
      "2.236",
      "1.118",
    ])
  })

  it("runs with 2.5 ms below the limit: 13 and 21 beads give 21.09 and 21.59 m/s", () => {
    for (const [beads, speed] of [
      [13, "21.09"],
      [21, "21.59"],
    ] as const) {
      const r = run(beads, 0.0025)
      expect(r.broke).toBeNull()
      expect(r.speed.toFixed(2)).toBe(speed)
      expect(r.samples).toHaveLength(81)
    }
  })

  it("blows up with 2.5 ms above the limit: 41 beads leave 1 m at 30.0 ms, 81 beads at 12.5 ms", () => {
    const r = run(41, 0.0025)
    expect(ms(r.broke!)).toBe("30.0")
    expect(
      Math.max(...r.samples.at(-1)!.heights.map(Math.abs))
    ).toBeGreaterThan(1)
    expect(ms(run(81, 0.0025).broke!)).toBe("12.5")
  })

  it("gives the same run again after another time step was used", () => {
    const model = mj.MjModel.from_xml_string(chainXml(41))
    const data = new mj.MjData(model)
    try {
      const first = pluck(mj, { model, data }, 0.00025)
      pluck(mj, { model, data }, 0.0025)
      expect(pluck(mj, { model, data }, 0.00025)).toEqual(first)
      expect(first.speed.toFixed(2)).toBe("21.75")
      expect(mm(first.back.height)).toBe("-8.64")
      const row = cableRow(41)(first.samples[33]!)
      expect(row[0]).toBeCloseTo(33, 9)
      expect(row[1]!.toFixed(1)).toBe("10.1")
    } finally {
      data.delete()
      model.delete()
    }
  })
})
