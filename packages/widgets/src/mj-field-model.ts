import type { MainModule } from "@mujoco/mujoco"
import { sensorReading } from "@workspace/kinematics/gaussian-fields"
import type { Sim } from "./mj-shared"

export function fieldXml(offset: 0 | 1) {
  return `<mujoco model="sweeping sensor">
 <option gravity="0 0 0"/>
 <worldbody>
  <body pos="${offset} 0 0">
   <joint type="hinge" axis="0 0 1"/>
   <geom type="capsule" fromto="0 0 0 1 0 0" size="0.02" mass="1"/>
   <site name="tip" pos="1 0 0"/>
  </body>
 </worldbody>
 <sensor>
  <framepos objtype="site" objname="tip"/>
  <framelinvel objtype="site" objname="tip"/>
 </sensor>
</mujoco>`
}

// Independent forward-kinematics samples, ordered by the time q/omega.
export function scanField(mj: MainModule, { model, data }: Sim) {
  mj.mj_resetData(model, data)
  return Array.from({ length: 73 }, (_, i) => {
    const degrees = i * 5
    data.qpos[0] = (degrees * Math.PI) / 180
    data.qvel[0] = 1
    mj.mj_forward(model, data)
    const u = data.sensordata
    return { degrees, ...sensorReading(u[0]!, u[1]!, u[3]!, u[4]!) }
  })
}
