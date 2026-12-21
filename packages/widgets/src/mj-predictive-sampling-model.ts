import type { MainModule } from "@mujoco/mujoco"
import type { VelocityPlan } from "@workspace/kinematics/predictive-sampling"
import { degToRad, radToDeg } from "@workspace/kinematics/planar3r"
import { last } from "./mj-hinge-model"
import type { Sim } from "./mj-shared"

/** Reset between plans, never between consecutive commands of one plan. */
export function rollJoint(
  mj: MainModule,
  { model, data }: Sim,
  plan: VelocityPlan
) {
  mj.mj_resetData(model, data)
  data.qpos[0] = degToRad(4)
  const angles = [radToDeg(data.qpos[0])]
  for (const command of plan) {
    data.ctrl[0] = degToRad(command)
    for (let i = 0; i < last; i++) {
      mj.mj_step(model, data)
      angles.push(radToDeg(data.qpos[0]))
    }
  }
  return { angles, q1: angles[last]!, q2: angles[2 * last]! }
}
