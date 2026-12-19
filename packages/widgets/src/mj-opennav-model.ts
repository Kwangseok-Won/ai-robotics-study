import type { MainModule } from "@mujoco/mujoco"
import { warehousePath } from "@workspace/kinematics/opennav"
import type { Sim } from "./mj-shared"

export const radius = 0.25
const samplesPerMeter = 20

// The sphere's equator lies inside both boxes' vertical spans. Its clearance
// when separated is therefore the planar disk clearance. No ground contacts.
export function warehouseXml(cart: boolean) {
  return `<mujoco model="warehouse path">
  <option gravity="0 0 0"/>
  <worldbody>
    <geom name="shelf" type="box" pos="5 3.5 0.75" size="1 1.5 0.75"/>
    ${cart ? '<geom name="cart" type="box" pos="4.5 5.5 0.375" size="0.5 0.5 0.375"/>' : ""}
    <body pos="0 0 ${radius}">
      <joint type="slide" axis="1 0 0"/>
      <joint type="slide" axis="0 1 0"/>
      <geom name="robot" type="sphere" size="${radius}"/>
    </body>
  </worldbody>
</mujoco>`
}

export function inspectRoute(
  mj: MainModule,
  { model, data }: Sim,
  detour: boolean
) {
  const path = warehousePath(detour)
  const length = path.length - 1
  const geom = (name: string) =>
    mj.mj_name2id(model, mj.mjtObj.mjOBJ_GEOM.value, name)
  const robot = geom("robot")
  const shelf = geom("shelf")
  const cart = geom("cart")
  // Limit the distance query beyond the warehouse diagonal. A negative
  // signed distance means overlap, hence no remaining gap.
  const gap = (id: number) =>
    Math.max(0, mj.mj_geomDistance(model, data, id, robot, 15, null))
  mj.mj_resetData(model, data)
  const samples = Array.from(
    { length: length * samplesPerMeter + 1 },
    (_, i) => {
      // The planner uses 1 m axis-aligned steps. Include each corner once.
      const distance = i / samplesPerMeter
      const j = Math.min(Math.floor(distance), length - 1)
      const [x0, y0] = path[j]!
      const [x1, y1] = path[j + 1]!
      const x = x0 + (x1 - x0) * (distance - j)
      const y = y0 + (y1 - y0) * (distance - j)
      data.qpos.set([x, y])
      mj.mj_forward(model, data)
      const clearance = cart < 0 ? gap(shelf) : Math.min(gap(shelf), gap(cart))
      return { x, y, distance, clearance, contact: data.ncon > 0 }
    }
  )
  const rows = samples.map(({ distance, clearance, x, y, contact }) => [
    distance,
    clearance,
    x,
    y,
    Number(contact),
  ])
  return {
    path,
    length,
    samples,
    rows,
    minimum: Math.min(...samples.map((s) => s.clearance)),
    first: samples.findIndex((s) => s.contact),
  }
}
