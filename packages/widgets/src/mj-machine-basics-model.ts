import type { MainModule } from "@mujoco/mujoco"
import { checkLift } from "@workspace/kinematics/machine-basics"

import type { Sim } from "./mj-shared"

export const lastMs = 60
export const liftXml = `<mujoco model="vertical lift">
  <option gravity="0 0 -9.81" timestep="0.001" integrator="RK4"/>
  <worldbody>
    <body>
      <joint name="height" type="slide" axis="0 0 1"/>
      <geom type="box" size="0.08 0.08 0.08" mass="2"/>
    </body>
  </worldbody>
  <actuator>
    <motor joint="height" forcelimited="true" forcerange="0 1"/>
  </actuator>
</mujoco>`

// The motor acts directly on the load. Project the drum's torque limit
// onto the vertical slide and let MuJoCo clamp the requested force.
export function runLift(mj: MainModule, { model, data }: Sim, ratio: number) {
  const radius = 0.04
  const lift = checkLift(ratio, 2, radius)
  mj.mj_resetData(model, data)
  model.actuator_forcerange[1] = lift.torqueLimit / radius
  data.qvel[0] = lift.ropeSpeed
  data.ctrl[0] = lift.tension
  return Array.from({ length: lastMs + 1 }, (_, ms) => {
    if (ms) mj.mj_step(model, data)
    mj.mj_forward(model, data)
    return {
      ms,
      rise: data.qpos[0]! * 1000,
      speed: data.qvel[0]!,
      acceleration: data.qacc[0]!,
      force: data.actuator_force[0]!,
    }
  })
}
