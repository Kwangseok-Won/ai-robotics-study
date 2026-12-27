import type { MainModule } from "@mujoco/mujoco"
import type { Sim } from "./mj-shared"

// Metres. Only the four arm joints and the ee_gripper_link origin matter.
// The spheres give MuJoCo positive inertia. No torque integration or contact.
export const pxXml = `<mujoco model="PX100 kinematic check">
  <default><geom type="sphere" size=".01" contype="0" conaffinity="0"/></default>
  <worldbody>
    <body><joint axis="0 0 1"/><geom/>
      <body pos="0 0 .0931"><joint axis="0 1 0"/><geom/>
        <body pos=".035 0 .100"><joint axis="0 1 0"/><geom/>
          <body pos=".100 0 0"><joint axis="0 1 0"/><geom/>
            <site name="tip" pos=".113575 0 0"/>
          </body>
        </body>
      </body>
    </body>
  </worldbody>
  <sensor>
    <framepos objtype="site" objname="tip"/>
    <framelinvel objtype="site" objname="tip"/>
  </sensor>
</mujoco>`

export function pxSweep(mj: MainModule, { model, data }: Sim) {
  mj.mj_resetData(model, data)
  data.qpos[2] = -Math.PI / 2
  data.qpos[3] = Math.PI / 2
  data.qvel[0] = 1
  return Array.from({ length: 19 }, (_, i) => {
    const degrees = i * 5
    data.qpos[0] = (degrees * Math.PI) / 180
    mj.mj_forward(model, data)
    const at = (index: number) => {
      const mm = 1000 * data.sensordata[index]!
      return Math.abs(mm) < 1e-10 ? 0 : mm
    }
    return {
      degrees,
      x: at(0),
      y: at(1),
      z: at(2),
      vx: at(3),
      vy: at(4),
      vz: at(5),
    }
  })
}
