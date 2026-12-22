import loadMujoco from "@mujoco/mujoco"
import { jointTorque, unitArm } from "@workspace/kinematics/lagrangian"
import { expect, it } from "vitest"
import fixtures from "../../kinematics/fixtures/lagrangian.json"
import {
  armXml,
  elbowDegrees,
  elbowRow,
  holdElbow,
  type Parts,
} from "../src/mj-lagrangian-model"

const mj = await loadMujoco()

function withArm<T>(use: (sim: Parameters<typeof holdElbow>[1]) => T): T {
  const model = mj.MjModel.from_xml_string(armXml)
  const data = new mj.MjData(model)
  try {
    return use({ model, data })
  } finally {
    data.delete()
    model.delete()
  }
}
const hold = (speed: number, velocity: boolean, gravity: boolean) =>
  withArm((sim) => holdElbow(mj, sim, speed, { velocity, gravity } as Parts))
const end = (run: ReturnType<typeof hold>) => run.samples.at(-1)!

it("agrees with equation (8.10) in random states", () => {
  withArm(({ model, data }) => {
    // The fixed sequence of a linear congruential generator, so every run is the same.
    let seed = 81
    const next = (reach: number) => {
      seed = (seed * 48271) % 2147483647
      return reach * ((2 * seed) / 2147483647 - 1)
    }
    for (let i = 0; i < 1000; i++) {
      const theta = [next(3), next(3)] as const
      const speed = [next(5), next(5)] as const
      const acceleration = [next(9), next(9)] as const
      data.qpos.set(theta)
      data.qvel.set(speed)
      data.qacc.set(acceleration)
      mj.mj_inverse(model, data)
      const torque = jointTorque(theta, speed, acceleration, unitArm)
      for (const joint of [0, 1])
        expect(
          Math.abs(data.qfrc_inverse[joint] - torque[joint]!)
        ).toBeLessThan(1e-7)
    }
  })
})

it.each([1, 2])(
  "keeps the elbow at 90 degrees with all parts, %d rad/s",
  (speed) => {
    const { samples, straight } = hold(speed, true, true)
    expect(straight).toBe(false)
    expect(samples).toHaveLength(101)
    expect(samples.at(-1)!.t).toBeCloseTo(2, 12)
    for (const sample of samples) {
      expect(elbowDegrees(sample)).toBeCloseTo(90, 5)
      expect(sample.speed).toBeCloseTo(speed, 8)
      expect(sample.inverse).toBeCloseTo(sample.needed, 7)
      expect(elbowRow(sample)[1]).toBe(0)
    }
  }
)

it("opens the elbow as fast as the independent integration when a part is missing", () => {
  // elbows of the fixtures: ode45 with tight tolerances, no MuJoCo.
  for (const { speed, velocity, gravity, straight, after } of fixtures.elbows) {
    const run = hold(speed, Boolean(velocity), Boolean(gravity))
    expect(run.straight).toBe(true)
    expect(end(run).t).toBeCloseTo(straight, 2)
    for (const [i, t] of [0.2, 0.4].entries()) {
      const sample = run.samples.find((s) => Math.abs(s.t - t) < 1e-9)!
      // The first-order method is off by up to half a step of 1 ms, and the elbow of
      // the quickest run covers 0.33 degrees in one step there.
      expect(Math.abs(elbowDegrees(sample) - after[i]!)).toBeLessThan(0.17)
    }
    for (const sample of run.samples) expect(sample.speed).toBeCloseTo(speed, 8)
  }
})

it("gives the numbers that the lesson quotes", () => {
  const time = (...setting: Parameters<typeof hold>) =>
    end(hold(...setting)).t.toFixed(2)
  expect(time(1, false, true)).toBe("1.85")
  expect(time(2, false, true)).toBe("0.93")
  expect(time(1, true, false)).toBe("0.57")
  expect(time(1, false, false)).toBe("0.55")
  const [start] = hold(1, false, true).samples
  expect(start!.needed.toFixed(2)).toBe("10.81")
  expect(start!.inverse.toFixed(2)).toBe("10.81")
  expect(start!.given.toFixed(2)).toBe("9.81")
  // Every 0.001 s with the semi-implicit Euler method, which MuJoCo calls Euler.
  withArm(({ model }) => {
    expect(model.opt.timestep).toBe(0.001)
    expect(model.opt.integrator).toBe(mj.mjtIntegrator.mjINT_EULER.value)
  })
})
