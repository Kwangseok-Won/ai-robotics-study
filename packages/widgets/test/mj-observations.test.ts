import loadMujoco from "@mujoco/mujoco"
import {
  corridorDefault,
  corridorUpdate,
} from "@workspace/kinematics/particle-filter"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import {
  corridorXml,
  initial,
  observe,
  observationSweep,
} from "../src/mj-observations-model"
import kalman from "../../kinematics/fixtures/kalman-filter.json"
import particles from "../../kinematics/fixtures/particle-filter.json"
import slam from "../../kinematics/fixtures/slam.json"
import type { Sim } from "../src/mj-shared"

describe("MuJoCo corridor observations", () => {
  let mj: Awaited<ReturnType<typeof loadMujoco>>
  let sim: Sim
  beforeAll(async () => {
    mj = await loadMujoco()
    const model = mj.MjModel.from_xml_string(corridorXml)
    sim = { model, data: new mj.MjData(model) }
  })
  afterAll(() => {
    sim.data.delete()
    sim.model.delete()
  })
  function run(lesson: string, options: Partial<typeof initial> = {}) {
    const r = observe(mj, sim, lesson, { ...initial, ...options })
    expect(sim.data.time).toBe(1)
    expect(sim.data.sensordata[0]).toBeCloseTo(r.x, 12)
    return r
  }
  it("mirrors the two possible starts without giving the sign to the filter", () => {
    for (const start of [2, 6]) {
      const beacon = run("particle-filter", { start })
      const both = run("particle-filter", { start, wall: true })
      if (beacon.kind !== "particles" || both.kind !== "particles")
        throw new Error("Expected particle weights")
      expect(beacon.best).toEqual([3, 7])
      expect(both.best).toEqual([start + 1])
      expect(beacon.x).toBe(start + 1)
      expect(beacon.z).toBe(2)
      expect(beacon.estimate).toBeCloseTo(5, 12)
      expect(beacon.result.weights[2]! * 100).toBeCloseTo(39.34, 2)
      expect(beacon.result.weights[2]).toBe(beacon.result.weights[5])
      expect(both.wall).toBe(start + 1)
      expect(both.estimate).toBeCloseTo(start + 1, 6)
      expect(both.result.weights[start === 2 ? 2 : 5]! * 100).toBeCloseTo(
        96.47,
        2
      )
    }
    expect(() =>
      corridorUpdate({ ...corridorDefault, wall: true, wallRange: -1 })
    ).toThrow(RangeError)
  })
  it("keeps the predicted position fixed while the true speed changes", () => {
    expect(run("kalman-filter")).toMatchObject({ x: 3, z: 3, estimate: 3.2 })
    expect(run("kalman-filter", { rStd: 1 })).toMatchObject({
      x: 3,
      z: 3,
      estimate: 3.5,
    })
    for (let speed = 0; speed <= 2; speed += 0.25) {
      const r = run("kalman-filter", { speed })
      expect(r.x).toBe(2 + speed)
      expect(r.estimate).toBeCloseTo(4 + 0.8 * (r.x - 4), 12)
    }
  })
  it("updates unobserved B through the shared covariance after reversing", () => {
    expect(run("slam")).toMatchObject({
      x: 3,
      z: 3,
      estimate: 2.5,
      a: 5.75,
      b: 8.25,
    })
    expect(run("slam", { ignoreCorrelation: true })).toMatchObject({
      x: 3,
      z: 3,
      estimate: 2.5,
      b: 8,
    })
    expect(run("slam", { reverse: 3 })).toMatchObject({
      x: 2,
      z: 4,
      estimate: 2,
      a: 6,
      b: 8,
    })
    expect(run("slam", { reverse: 4 })).toMatchObject({
      x: 1,
      z: 5,
      estimate: 1.5,
      a: 6.25,
      b: 7.75,
    })
  })
  it("distinguishes a biased measurement from the true position despite equal innovations", () => {
    const baseline = run("mahalanobis")
    const biased = run("mahalanobis", { offset: 1 })
    const accurate = run("mahalanobis", { speed: 2 })
    if (
      baseline.kind !== "wall" ||
      biased.kind !== "wall" ||
      accurate.kind !== "wall"
    )
      throw new Error("Expected wall readings")
    expect(baseline.nis).toBeCloseTo(0.8, 12)
    expect(baseline.nees).toBeCloseTo(0.2, 12)
    expect(biased.nis).toBe(0)
    expect(biased.nees).toBeCloseTo(5, 12)
    expect(accurate.nis).toBe(0)
    expect(accurate.nees).toBe(0)
  })

  it("projects all candidate starts and both wall models from the same readings", () => {
    for (const wall of [false, true]) {
      const { rows, readings } = observationSweep(mj, sim, "particle-filter", {
        ...initial,
        wall,
      })
      expect(rows).toHaveLength(7)
      const reference = particles.find(
        (r) => r.u === 1 && r.z === 2 && r.sigma === 0.5 && r.wall === wall
      )!
      expect(rows[1]![3]).toBeCloseTo(reference.mean, 10)
      expect(rows[1]![5]).toBeCloseTo(100 * Math.max(...reference.weights), 10)
      for (const [i, row] of rows.entries()) {
        const r = readings[i]!
        const x = i + 2
        expect(row.slice(0, 5)).toEqual([
          i + 1,
          Math.abs(x - r.estimate),
          x,
          r.estimate,
          Math.abs(5 - x),
        ])
        if (!wall) expect(row[1]).toBeCloseTo(Math.abs(x - 5), 10)
      }
    }
  })

  it("uses the assumed noise and the actual speed independently", () => {
    for (let i = 0; i <= 8; i++) {
      const speed = i / 4
      const { rows } = observationSweep(mj, sim, "kalman-filter", {
        ...initial,
        speed,
      })
      expect(rows).toHaveLength(6)
      for (const [j, row] of rows.entries()) {
        const sd = (j + 1) / 4
        const gain = 1 / (1 + sd * sd)
        const x = 2 + speed
        const estimate = 4 + gain * (x - 4)
        expect(row).toEqual([sd, gain, estimate, x, Math.abs(estimate - x)])
      }
      if (speed === 1) expect(rows[1]![1]).toBeCloseTo(kalman[0]!.kf.gain, 10)
    }
  })

  it("pairs each reverse speed with the new landmark coordinates", () => {
    for (const ignoreCorrelation of [false, true]) {
      const { rows } = observationSweep(mj, sim, "slam", {
        ...initial,
        ignoreCorrelation,
      })
      expect(rows).toHaveLength(13)
      const reference = slam.find(
        (r) => r.ignoreCorrelation === ignoreCorrelation && r.z === 3
      )!
      expect(rows[4]![1]).toBeCloseTo(reference.mean[2]!, 10)
      for (const [i, row] of rows.entries()) {
        const speed = 1 + i / 4
        const innovation = speed - 3
        expect(row).toEqual([
          speed,
          ignoreCorrelation ? 8 : 8 - innovation / 4,
          6 + innovation / 4,
          5 - speed,
          2 - innovation / 2,
          1 + speed,
        ])
      }
    }
  })

  it("preserves the NIS and NEES distinction at every speed and bias", () => {
    for (let i = 0; i <= 8; i++) {
      const speed = i / 4
      const { rows } = observationSweep(mj, sim, "mahalanobis", {
        ...initial,
        speed,
      })
      expect(rows).toHaveLength(9)
      for (const [j, row] of rows.entries()) {
        const bias = (j - 4) / 4
        const x = 2 + speed
        const z = x + bias
        const estimate = 4 + 0.8 * (z - 4)
        expect(row).toEqual([
          bias,
          expect.closeTo((z - 4) ** 2 / 1.25, 10),
          expect.closeTo((estimate - x) ** 2 / 0.2, 10),
          z,
          estimate,
          x,
        ])
      }
    }
  })
})
