import type { MainModule } from "@mujoco/mujoco"
import type { Sim } from "./mj-shared"

// The sites represent fixed offsets in the sensor frame, not measured objects in a static room.
export const sensorXml = `<mujoco model="local to world">
  <worldbody>
    <body pos="2 1 0">
      <joint type="hinge" axis="0 0 1"/>
      <geom type="sphere" size="0.1" mass="1"/>
      <site name="corner" pos="3 0 0"/>
      <site name="target" pos="3 4 0"/>
    </body>
  </worldbody>
  <sensor>
    <framepos objtype="site" objname="corner"/>
    <framepos objtype="site" objname="target"/>
  </sensor>
</mujoco>`

export function measurePoints(mj: MainModule, { model, data }: Sim) {
  return Array.from({ length: 73 }, (_, i) => {
    const degrees = i * 5
    data.qpos[0] = (degrees * Math.PI) / 180
    mj.mj_forward(model, data)
    const p = data.sensordata
    return { degrees, cornerX: p[0]!, cornerY: p[1]!, x: p[3]!, y: p[4]! }
  })
}
