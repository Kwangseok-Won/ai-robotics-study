import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import { beforeAll, expect, it } from "vitest"
import warehouse from "../../kinematics/fixtures/opennav.json"
import { inspectRoute, warehouseXml } from "../src/mj-opennav-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

// Independent 2D distance check against the exported box corners.
function diskGap(x: number, y: number, corners: number[][]) {
  const left = corners[0]![0]!,
    top = corners[0]![1]!
  const right = corners[2]![0]!,
    bottom = corners[2]![1]!
  return Math.max(
    0,
    Math.hypot(
      Math.max(left - x, 0, x - right),
      Math.max(bottom - y, 0, y - top)
    ) - 0.25
  )
}

it.each([
  { cart: false, detour: false },
  { cart: true, detour: false },
  { cart: true, detour: true },
])(
  "checks every 5 cm along the route with cart=$cart and detour=$detour",
  ({ cart, detour }) => {
    const model = mj.MjModel.from_xml_string(warehouseXml(cart))
    const data = new mj.MjData(model)
    try {
      const trial = inspectRoute(mj, { model, data }, detour)
      const { length, samples, first, minimum, path, rows } = trial
      expect(length).toBe(detour ? warehouse.withCart : warehouse.withoutCart)
      expect(path[0]).toEqual(warehouse.start)
      expect(path.at(-1)).toEqual(warehouse.goal)
      expect(samples).toHaveLength(20 * length + 1)
      for (const [i, { x, y, contact, clearance }] of samples.entries()) {
        const previous = samples[i - 1]
        if (previous)
          expect(Math.hypot(previous.x - x, previous.y - y)).toBeCloseTo(
            0.05,
            10
          )
        const gap = Math.min(
          diskGap(x, y, warehouse.shelf.world),
          cart ? diskGap(x, y, warehouse.cart.world) : Infinity
        )
        expect(clearance).toBeCloseTo(gap, 10)
        expect(contact).toBe(gap === 0)
        expect(rows[i]).toEqual([i / 20, clearance, x, y, Number(contact)])
      }
      if (cart && !detour) {
        expect(minimum).toBe(0)
        expect(samples[first]).toMatchObject({
          distance: 3.25,
          x: 3.75,
          y: 5.5,
          contact: true,
        })
        expect(samples.filter((s) => s.contact)).toHaveLength(31)
      } else {
        expect(first).toBe(-1)
        expect(minimum).toBeCloseTo(0.25, 10)
      }
    } finally {
      data.delete()
      model.delete()
    }
  }
)
