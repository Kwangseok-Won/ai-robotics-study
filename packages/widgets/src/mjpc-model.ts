import type { MainModule } from "@mujoco/mujoco"
import {
  dt,
  samplingRun,
  type Settings,
} from "@workspace/kinematics/mujoco-mpc"
import type { Sim } from "./mj-shared"

export const particleXml = `<mujoco>
  <option gravity="0 0 0" timestep="${dt}" integrator="Euler"/>
  <worldbody>
    <body>
      <joint name="rail" type="slide" axis="1 0 0"/>
      <geom type="sphere" size="0.02" mass="1"/>
    </body>
  </worldbody>
  <actuator><motor joint="rail" ctrllimited="true" ctrlrange="-1 1"/></actuator>
</mujoco>`

export function runParticle(
  mj: MainModule,
  { model, data }: Sim,
  settings: Settings
) {
  return samplingRun(settings, ({ x, v }, u) => {
    // The time-invariant rail has no hidden actuator state. Start each prediction
    // at the supplied position and speed, independent of other candidates.
    mj.mj_resetData(model, data)
    data.qpos[0] = x
    data.qvel[0] = v
    data.ctrl[0] = u
    mj.mj_step(model, data)
    return { x: data.qpos[0]!, v: data.qvel[0]! }
  })
}
