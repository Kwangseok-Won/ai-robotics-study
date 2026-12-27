import type { MainModule } from "@mujoco/mujoco"
import type { Sim } from "./mj-shared"

// Positions in metres. E is fixed to B. The hinge angle is prescribed, not integrated.
export const wristXml = `<mujoco model="Wrist and tool frames">
  <compiler angle="degree"/>
  <worldbody>
    <body name="B" pos=".03 .01 0">
      <joint type="hinge" axis="0 0 1"/>
      <geom type="capsule" fromto="0 0 0 .02 0 0" size=".002"/>
      <body name="E" pos=".02 0 0" euler="0 0 -90">
        <site name="P"/>
        <site name="Q" pos=".01 0 0"/>
      </body>
    </body>
  </worldbody>
  <sensor>
    <framepos objtype="site" objname="P"/>
    <framepos objtype="site" objname="Q"/>
  </sensor>
</mujoco>`

export function wristSweep(mj: MainModule, { model, data }: Sim) {
  mj.mj_resetData(model, data)
  return Array.from({ length: 19 }, (_, i) => {
    const degrees = i * 5
    data.qpos[0] = (degrees * Math.PI) / 180
    mj.mj_forward(model, data)
    const cm = (index: number) => {
      const value = 100 * data.sensordata[index]!
      return Math.abs(value) < 1e-10 ? 0 : value
    }
    return { degrees, px: cm(0), py: cm(1), qx: cm(3), qy: cm(4) }
  })
}
