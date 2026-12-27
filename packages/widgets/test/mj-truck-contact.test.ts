import loadMujoco from "@mujoco/mujoco"
import { truckLoad } from "@workspace/kinematics/engineering-dynamics"
import { beforeAll, expect, it } from "vitest"
import { simulateTable, tableXml } from "../src/mj-truck-contact"

let mj: Awaited<ReturnType<typeof loadMujoco>>
beforeAll(async () => {
  mj = await loadMujoco()
})

function run(height: number, acceleration: number) {
  const model = mj.MjModel.from_xml_string(tableXml(height))
  const data = new mj.MjData(model)
  try {
    const frames = simulateTable(mj, { model, data }, acceleration)
    expect(frames).toHaveLength(81)
    expect(frames[0]!.a).toBeCloseTo(500, 2)
    expect(frames[0]!.b).toBeCloseTo(500, 2)
    expect(frames.at(-1)!.t).toBe(1.6)
    // The normal impulse at both feet and the top must explain the final
    // vertical momentum, including periods of flight and tabletop impact.
    let impulse = 0
    for (let i = 5; i < frames.length; i += 5) {
      const { a, b, top } = frames[i]!
      expect(Math.min(a, b, top)).toBeGreaterThanOrEqual(0)
      impulse += (a + b + top - 1000) * 0.1
    }
    expect(impulse).toBeCloseTo(100 * data.qvel[1], 2)
    return frames
  } finally {
    data.delete()
    model.delete()
  }
}

it.each([
  [0.6, 2],
  [0.3, 2],
  [0.3, 2.8],
])(
  "keeps both supports loaded at height %s and acceleration %s",
  (height, acceleration) => {
    const f = run(height, acceleration).at(-1)!
    const loads = truckLoad(acceleration, height)
    expect(f.a).toBeCloseTo(loads.left, 0)
    expect(f.b).toBeCloseTo(loads.right, 0)
    expect(f.x).toBeCloseTo(0, 3)
    expect(f.angle).toBeCloseTo(0, 1)
    expect(f.top).toBe(0)
  }
)

it.each([2.8, 3.3])(
  "lifts A before the tall tabletop hits the floor at acceleration %s",
  (acceleration) => {
    const frames = run(0.6, acceleration)
    const lift = frames[10]!
    expect(lift.a).toBe(0)
    expect(lift.b).toBeGreaterThan(990)
    expect(lift.angle).toBeLessThan(0)
    expect(lift.z).toBeGreaterThan(0.6)
    expect(lift.top).toBe(0)
    const impact = frames.find((f) => f.top > 0)!
    expect(impact.t).toBeGreaterThan(lift.t)
    expect(impact.angle).toBeLessThan(-65)
    const end = frames.at(-1)!
    expect(end.angle).toBeLessThan(-170)
    expect(end.a + end.b).toBe(0)
    expect(end.z).toBeCloseTo(0.04, 2)
  }
)

it("slides the low table without overturning", () => {
  const frames = run(0.3, 3.3)
  for (const f of frames) {
    expect(f.top).toBe(0)
    expect(Math.abs(f.angle)).toBeLessThan(0.1)
    // The ideal relative acceleration is a - μg. The compliant contacts
    // introduce a small transient, so compare distances within two cm.
    expect(Math.abs(f.x - 0.5 * (3.3 - 0.3 * 10) * f.t ** 2)).toBeLessThan(0.02)
  }
})
