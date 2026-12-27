import type { MainModule } from "@mujoco/mujoco"
import { calculusMotion } from "@workspace/kinematics/calculus-basics"
import type { Sim } from "./mj-shared"

export function calculusXml(steps: number) {
  return `<mujoco model="return trip">
    <option timestep="${2 / steps}" integrator="Euler" gravity="0 0 0"/>
    <worldbody>
      <body>
        <joint type="slide" axis="1 0 0"/>
        <geom type="box" mass="1" size="0.1 0.05 0.05"/>
      </body>
    </worldbody>
  </mujoco>`
}

// MuJoCo's Euler integrator updates position with the new velocity.
export function compareEuler(mj: MainModule, { model, data }: Sim) {
  mj.mj_resetData(model, data)
  data.qpos[0] = 1
  data.qvel[0] = -2
  data.qfrc_applied[0] = 2
  return calculusMotion(Math.round(2 / model.opt.timestep)).map((frame, i) => {
    if (i > 0) mj.mj_step(model, data)
    return { ...frame, mjX: data.qpos[0]!, mjV: data.qvel[0]! }
  })
}
