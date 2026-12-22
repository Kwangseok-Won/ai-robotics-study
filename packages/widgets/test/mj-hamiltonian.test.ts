import loadMujoco from "@mujoco/mujoco"
import { semiImplicitEuler, simulate } from "@workspace/kinematics/hamiltonian"
import { describe, expect, it } from "vitest"
import {
  FRAME,
  energyRow,
  holds,
  pendulumXml,
  powerRow,
  steps,
  swing,
  type Method,
} from "../src/mj-hamiltonian-model"

const mj = await loadMujoco()

function run(options: Parameters<typeof swing>[2], xml = pendulumXml) {
  const model = mj.MjModel.from_xml_string(xml)
  const data = new mj.MjData(model)
  try {
    return swing(mj, { model, data }, options)
  } finally {
    data.delete()
    model.delete()
  }
}
const RELEASE = Math.PI / 2
const off = (method: Method, h: number) => run({ angle: RELEASE, method, h })

describe("without a motor", () => {
  it.each(steps)(
    "MuJoCo's Euler with %s s is the semi-implicit method of the exercises",
    (h) => {
      const { samples } = off("Euler", h)
      const own = simulate(
        semiImplicitEuler,
        { theta: RELEASE, p: 0 },
        h,
        20
      ).samples
      const perFrame = Math.round(FRAME / h)
      expect(samples).toHaveLength(501)
      samples.forEach(({ t, theta, speed, energy }, i) => {
        const same = own[i * perFrame]!
        expect(t).toBeCloseTo(same.t, 9)
        expect(theta).toBeCloseTo(same.theta, 3)
        expect(speed).toBeCloseTo(same.p, 3)
        expect(energy).toBeCloseTo(same.energy - 9.81, 3)
      })
    }
  )

  it("lets the energy wobble less the smaller the time step is", () => {
    const shown = (h: number, digits: number) => {
      const { lowest, highest, over } = off("Euler", h)
      expect(over).toBe(false)
      return [lowest.toFixed(digits), highest.toFixed(digits)]
    }
    expect(shown(0.04, 2)).toEqual(["-0.52", "0.56"])
    expect(shown(0.01, 2)).toEqual(["-0.13", "0.14"])
    expect(shown(0.002, 4)).toEqual(["-0.0269", "0.0270"])
  })

  it("loses 0.0002 J in 20 s with RK4 and 0.04 s", () => {
    const { samples, lowest, highest } = off("RK4", 0.04)
    expect(lowest.toFixed(4)).toBe("-0.0002")
    expect(highest.toFixed(4)).toBe("0.0000")
    expect(samples.at(-1)!.energy.toFixed(4)).toBe("-0.0002")
  })

  it("moves the same with the integrators that the lab leaves out", () => {
    const energies = (name: string) => {
      const model = mj.MjModel.from_xml_string(
        pendulumXml.replace('integrator="Euler"', `integrator="${name}"`)
      )
      const data = new mj.MjData(model)
      try {
        model.opt.timestep = 0.04
        data.qpos[0] = RELEASE
        return Array.from({ length: 500 }, () => {
          mj.mj_step(model, data)
          mj.mj_forward(model, data)
          return (data.energy[0] + data.energy[1]) as number
        })
      } finally {
        data.delete()
        model.delete()
      }
    }
    const euler = energies("Euler")
    for (const name of ["implicit", "implicitfast", "discrete"])
      energies(name).forEach((energy, i) =>
        expect(energy, name).toBeCloseTo(euler[i]!, 9)
      )
  })
})

describe("with a weak motor", () => {
  const pump = (torque: number) => run({ angle: 0, torque, duration: 25 })

  it.each([
    [0.5, 2.9, 18, "22.50", "22.21"],
    [1, 5.9, 8, "11.45", "19.68"],
    [2, 11.8, 4, "5.77", "25.18"],
  ] as const)(
    "%s N m holds %s degrees and still gets over the top after %s turns",
    (torque, angle, turns, seconds, gained) => {
      const result = pump(torque)
      const end = result.samples.at(-1)!
      expect(holds(torque)).toBeCloseTo(angle, 1)
      expect(torque).toBeLessThan(9.81)
      expect(result.over).toBe(true)
      expect(result.turns).toBe(turns)
      expect(end.t.toFixed(2)).toBe(seconds)
      expect(end.energy.toFixed(2)).toBe(gained)
      expect(end.energy).toBeGreaterThan(19.62)
    }
  )

  it("gets the most power while it passes the bottom", () => {
    const { samples } = pump(1)
    const rows = samples.map(powerRow(1))
    const best = rows.reduce((a, b) => (b[1]! > a[1]! ? b : a))
    expect(Math.abs(best[2]!)).toBeLessThan(15)
    expect(best[1]).toBeCloseTo(Math.abs(best[3]!), 12)
    expect(rows.every((row) => row[1]! >= 0)).toBe(true)
    expect(energyRow(samples[10]!)[1]).toBe(samples[10]!.energy)
  })

  it("gains what the motor puts in", () => {
    for (const torque of [0.5, 1, 2])
      for (const { energy, work } of pump(torque).samples)
        expect(Math.abs(energy - work)).toBeLessThan(0.06)
    const end = pump(1).samples.at(-1)!
    expect(end.work.toFixed(2)).toBe("19.68")
  })
})
