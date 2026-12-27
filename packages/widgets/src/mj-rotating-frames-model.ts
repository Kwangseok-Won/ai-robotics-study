import type { MainModule } from "@mujoco/mujoco"
import type { Sim } from "./mj-shared"

// No gravity, contact, damping or controller in this planar snapshot.
export const railXml = `<mujoco model="Rotating rail">
 <option gravity="0 0 0"/>
 <worldbody>
  <body>
   <joint type="hinge" axis="0 0 1"/>
   <geom type="box" size="1.4 .03 .03" pos="1.4 0 0" mass="2" contype="0" conaffinity="0"/>
   <body pos="2 0 0">
    <joint type="slide" axis="1 0 0"/>
    <geom type="sphere" size=".09" mass="1" contype="0" conaffinity="0"/>
    <site name="P"/>
   </body>
  </body>
 </worldbody>
 <sensor>
  <framelinvel objtype="site" objname="P"/>
  <framelinacc objtype="site" objname="P"/>
 </sensor>
</mujoco>`

export function railSweep(mj: MainModule, { model, data }: Sim) {
  mj.mj_resetData(model, data)
  return Array.from({ length: 17 }, (_, i) => {
    const speed = (i - 8) / 8
    data.qvel[0] = 1
    data.qvel[1] = speed
    // Balance the bias forces to keep both generalized speeds constant
    // while still measuring nonzero Cartesian acceleration at P.
    mj.mj_forward(model, data)
    data.qfrc_applied.set(data.qfrc_bias)
    mj.mj_forward(model, data)
    const d = data.sensordata
    return { speed, vx: d[0]!, vy: d[1]!, ax: d[3]!, ay: d[4]! }
  })
}
