import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import { beforeAll, expect, it } from "vitest"
import {
  occupancySweep,
  velocitySweep,
  velocityXml,
} from "../src/mj-math-model"
import { scannerXml } from "../src/mj-sensors-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

it("measures both world-frame Jacobian columns without moving the 2R arm", () => {
  const model = mj.MjModel.from_xml_string(velocityXml)
  const data = new mj.MjData(model)
  try {
    const { readings, rows } = velocitySweep(mj, { model, data })
    expect(data.time).toBe(0)
    expect(rows).toHaveLength(361)
    for (const [i, row] of rows.entries()) {
      const angle = i - 180
      const phi = ((30 + angle) * Math.PI) / 180
      const bx = -0.8 * Math.sin(phi)
      const by = 0.8 * Math.cos(phi)
      const det = 0.8 * Math.sin((angle * Math.PI) / 180)
      expect(row).toEqual(
        [angle, det, det, bx - 0.5, by + Math.sqrt(3) / 2, bx, by].map((x) =>
          expect.closeTo(x, 12)
        )
      )
      expect(readings[i]!.det).toBe(row[1])
    }
    expect(readings[270]!.a).toEqual([
      expect.closeTo(-1.1928, 4),
      expect.closeTo(0.466, 4),
    ])
    expect(readings[180]!.a).toEqual([
      expect.closeTo(-0.9, 4),
      expect.closeTo(1.5588, 4),
    ])
    expect(readings[90]!.det).toBeCloseTo(-0.8, 12)
  } finally {
    data.delete()
    model.delete()
  }
})

it("uses the first range return and agrees with Bayes' rule for both outcomes", () => {
  const model = mj.MjModel.from_xml_string(scannerXml)
  const data = new mj.MjData(model)
  try {
    for (const box of [true, false]) {
      const { distance, near, rows } = occupancySweep(mj, { model, data }, box)
      expect(distance).toBeCloseTo(box ? 1.5 : 3, 10)
      expect(near).toBe(box)
      expect(rows).toHaveLength(7)
      for (const [n, row] of rows.entries()) {
        const occupied = (box ? 7 : 3) ** n
        const empty = (box ? 3 : 7) ** n
        expect(row[0]).toBe(n)
        expect(row[1]).toBeCloseTo(occupied / (occupied + empty), 12)
        expect(row[2]).toBeCloseTo(Math.log(occupied / empty), 12)
      }
      expect(rows[3]![1]).toBeCloseTo(box ? 0.927027 : 0.072973, 6)
    }
  } finally {
    data.delete()
    model.delete()
  }
})
