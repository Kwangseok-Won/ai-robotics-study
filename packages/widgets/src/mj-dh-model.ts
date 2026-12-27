import type { MainModule } from "@mujoco/mujoco"
import type { Sim } from "./mj-shared"

// Tilt the new z axis towards -y, then place the pivot 1 cm along it.
export const dhXml = `<mujoco model="DH marker">
  <compiler angle="degree"/>
  <worldbody>
    <body pos=".02 0 0" euler="90 0 0">
      <body pos="0 0 .01">
        <joint type="hinge" axis="0 0 1"/>
        <geom type="capsule" fromto="0 0 0 .01 0 0" size=".001"/>
        <site name="O"/>
        <site name="M" pos=".01 0 0"/>
      </body>
    </body>
  </worldbody>
  <sensor>
    <framepos objtype="site" objname="O"/>
    <framepos objtype="site" objname="M"/>
  </sensor>
</mujoco>`

export function dhSweep(mj: MainModule, { model, data }: Sim) {
  mj.mj_resetData(model, data)
  return Array.from({ length: 19 }, (_, i) => {
    const phi = i * 10
    data.qpos[0] = (phi * Math.PI) / 180
    mj.mj_forward(model, data)
    const cm = (index: number) => {
      const n = 100 * data.sensordata[index]!
      return Math.abs(n) < 1e-10 ? 0 : n
    }
    return {
      phi,
      ox: cm(0),
      oy: cm(1),
      oz: cm(2),
      x: cm(3),
      y: cm(4),
      z: cm(5),
    }
  })
}
