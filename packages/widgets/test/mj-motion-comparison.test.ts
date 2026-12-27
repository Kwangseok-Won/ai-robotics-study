import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import { elbowXml } from "../src/mj-dynamics"
import { elbowRun } from "../src/mj-elbow-motion"
import { railRun, railXml } from "../src/mj-rotating-frames-model"

it("advances both arms using torques and reproduces the Modern Robotics reference", async () => {
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(elbowXml)
  const data = new mj.MjData(model)
  try {
    const updated = elbowRun(mj, { model, data }, true)
    const fixed = elbowRun(mj, { model, data }, false)
    expect(updated).toHaveLength(51)
    expect(fixed).toHaveLength(51)
    expect(fixed[0]).toEqual(updated[0])
    expect(model.opt.timestep).toBe(0.002)
    updated.forEach((point, i) => {
      const t = i * 0.02
      // Semi-implicit Euler integrates constant acceleration with the new speed.
      const a = 0.5 * t * (t + model.opt.timestep)
      expect(point.time).toBeCloseTo(t, 10)
      expect(point.elbowAcceleration).toBeCloseTo(2, 10)
      expect(point.elbow[0]).toBeCloseTo(Math.cos(a), 10)
      expect(point.elbow[1]).toBeCloseTo(Math.sin(a), 10)
      expect(point.tip[0]).toBeCloseTo(Math.cos(a) + Math.cos(3 * a), 10)
      expect(point.tip[1]).toBeCloseTo(Math.sin(a) + Math.sin(3 * a), 10)
      expect(fixed[i]!.shoulderTorque).toBeCloseTo(13, 10)
      expect(fixed[i]!.elbowTorque).toBeCloseTo(4.5, 10)
    })
    // GNU Octave: use the same M, G, S as make_engineering_dynamics_fixtures.m.
    // For 500 steps of 0.002 s, call ForwardDynamics then update v before q.
    // Read the final tip with FKinSpace and acceleration with ForwardDynamics.
    const end = fixed[50]!
    expect(end.tip[0]).toBeCloseTo(1.1381, 4)
    expect(end.tip[1]).toBeCloseTo(1.559, 4)
    expect(end.elbowAcceleration).toBeCloseTo(-5.4275, 4)
    expect(end.elbowAcceleration.toFixed(2)).toBe("-5.43")
    expect(updated[50]!.shoulderTorque).toBeCloseTo(0.1211, 4)
    expect(updated[50]!.elbowTorque).toBeCloseTo(5.0718, 4)
  } finally {
    data.delete()
    model.delete()
  }
})

it("holds the rail at 1 rad/s and distinguishes a free slider from a constant-speed one", async () => {
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(railXml)
  const data = new mj.MjData(model)
  try {
    const held = railRun(mj, { model, data }, true)
    const free = railRun(mj, { model, data }, false)
    expect(held).toHaveLength(51)
    expect(free).toHaveLength(51)
    expect(model.opt.timestep).toBe(0.002)
    held.forEach((point, i) => {
      const t = i * 0.01
      const released = free[i]!
      expect(point.speed).toBeCloseTo(1, 10)
      expect(point.radius).toBeCloseTo(2 + t, 10)
      expect(point.force).toBeCloseTo(-point.radius, 10)
      expect(released.force).toBe(0)
      // Without a radial force, r'' = r. Allow the Euler discretization error.
      expect(released.radius).toBeCloseTo(2 * Math.cosh(t) + Math.sinh(t), 2)
      expect(released.speed).toBeCloseTo(2 * Math.sinh(t) + Math.cosh(t), 2)
      for (const run of [point, released]) {
        expect(run.time).toBeCloseTo(t, 10)
        expect(run.railEnd[0]).toBeCloseTo(2.8 * Math.cos(t), 10)
        expect(run.railEnd[1]).toBeCloseTo(2.8 * Math.sin(t), 10)
        expect(run.tip[0]).toBeCloseTo(run.radius * Math.cos(t), 10)
        expect(run.tip[1]).toBeCloseTo(run.radius * Math.sin(t), 10)
        expect(run.radius).toBeLessThan(2.8)
      }
    })
    expect(free[50]!.radius.toFixed(2)).toBe("2.78")
    expect(free[50]!.speed.toFixed(2)).toBe("2.17")
  } finally {
    data.delete()
    model.delete()
  }
})
