import type { MainModule } from "@mujoco/mujoco"
import { springState } from "@workspace/kinematics/ode-systems"
import type { Sim } from "./mj-shared"

export const sampleSeconds = 0.025
export const springXml = `<mujoco model="spring on rail">
  <option timestep="${sampleSeconds}" integrator="RK4" gravity="0 0 0"/>
  <worldbody>
    <body>
      <joint name="rail" type="slide" axis="1 0 0" stiffness="8"/>
      <geom type="box" size="0.1 0.1 0.1" mass="2"/>
    </body>
  </worldbody>
  <actuator><motor joint="rail"/></actuator>
</mujoco>`

export function springTrajectory(
  mj: MainModule,
  { model, data }: Sim,
  force: number,
  v0: number
) {
  mj.mj_resetData(model, data)
  data.qpos[0] = 0.5
  data.qvel[0] = v0
  data.ctrl[0] = force
  return Array.from({ length: 1 + Math.round(4 / sampleSeconds) }, (_, k) => {
    if (k) mj.mj_step(model, data)
    // Recompute qfrc_passive for the recorded position after the RK4 update.
    mj.mj_forward(model, data)
    const t = k * sampleSeconds
    return {
      t,
      x: data.qpos[0]!,
      v: data.qvel[0]!,
      a: data.qacc[0]!,
      drive: data.qfrc_actuator[0]!,
      spring: data.qfrc_passive[0]!,
      exact: springState(t, v0, force),
    }
  })
}
