import type { MainModule } from "@mujoco/mujoco"
import { cartSolution } from "@workspace/kinematics/differential-equations"
import type { Sim } from "./mj-shared"

export const sampleSeconds = 0.05
export const dragCartXml = `<mujoco model="cart with viscous drag">
  <option timestep="${sampleSeconds}" integrator="RK4" gravity="0 0 0"/>
  <worldbody>
    <body>
      <joint name="rail" type="slide" axis="1 0 0" damping="2"/>
      <geom type="box" size="0.15 0.1 0.1" mass="2"/>
    </body>
  </worldbody>
  <actuator><motor joint="rail"/></actuator>
</mujoco>`

export function dragTrajectory(
  mj: MainModule,
  { model, data }: Sim,
  v0: number
) {
  mj.mj_resetData(model, data)
  data.qvel[0] = v0
  data.ctrl[0] = 4
  return Array.from({ length: 1 + Math.round(2 / sampleSeconds) }, (_, k) => {
    if (k) mj.mj_step(model, data)
    // Read forces at the sample time rather than at an internal RK stage.
    mj.mj_forward(model, data)
    const t = k * sampleSeconds
    return {
      t,
      x: data.qpos[0]!,
      v: data.qvel[0]!,
      a: data.qacc[0]!,
      drive: data.qfrc_actuator[0]!,
      drag: data.qfrc_passive[0]!,
      exact: cartSolution(t, v0),
    }
  })
}
