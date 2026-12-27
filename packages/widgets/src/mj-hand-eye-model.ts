import type { MainModule } from "@mujoco/mujoco"
import type { Sim } from "./mj-shared"

// Prescribed motion of the camera. The tip site is offset along camera x.
export const handEyeXml = `<mujoco model="Fixed hand-camera mount">
  <worldbody>
    <body name="mount">
      <joint type="slide" axis="0 1 0"/>
      <joint type="hinge" axis="0 1 0"/>
      <geom type="capsule" fromto="0 0 0 .1 0 0" size=".01"/>
      <site name="camera"/>
      <site name="tip" pos=".1 0 0"/>
    </body>
  </worldbody>
  <sensor>
    <framepos objtype="site" objname="camera"/>
    <framepos objtype="site" objname="tip"/>
    <framepos objtype="site" objname="tip" reftype="site" refname="camera"/>
  </sensor>
</mujoco>`

export function mountSweep(mj: MainModule, { model, data }: Sim) {
  mj.mj_resetData(model, data)
  return Array.from({ length: 19 }, (_, i) => {
    const degrees = i * 5
    data.qpos[0] = (0.1 * degrees) / 90
    data.qpos[1] = (degrees * Math.PI) / 180
    mj.mj_forward(model, data)
    const values = Array.from(data.sensordata as Float64Array, (n) =>
      Math.abs(n) < 1e-10 ? 0 : n
    )
    const point = (i: number) =>
      [values[i]!, values[i + 1]!, values[i + 2]!] as const
    return { degrees, camera: point(0), tip: point(3), offset: point(6) }
  })
}
