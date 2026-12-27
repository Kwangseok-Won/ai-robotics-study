import type { MainModule } from "@mujoco/mujoco"
import type { Sim } from "./mj-shared"
import { recoverPoint } from "@workspace/kinematics/linear-basics"

export const axisXml = `<mujoco model="sensor pair">
<worldbody>
<body name="upper"><joint type="hinge" axis="0 0 1"/><geom type="sphere" size="0.05" mass="1"/></body>
<body name="lower" pos="0 0 0.2"><joint type="hinge" axis="0 0 -1"/><geom type="sphere" size="0.05" mass="1"/></body>
</worldbody>
<sensor>
<framexaxis objtype="body" objname="upper"/>
<framexaxis objtype="body" objname="lower"/>
</sensor>
</mujoco>`
export function measureAxes(mj: MainModule, { model, data }: Sim) {
  return Array.from({ length: 19 }, (_, i) => {
    const degrees = i * 5
    data.qpos[0] = data.qpos[1] = (degrees * Math.PI) / 180
    mj.mj_forward(model, data)
    const p = data.sensordata
    const c = degrees === 90 ? 0 : (p[0]! + p[3]!) / 2
    const s = (p[1]! - p[4]!) / 2
    return { degrees, ...recoverPoint(c, s, 0.1) }
  })
}
