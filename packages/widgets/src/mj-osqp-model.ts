import type { MainModule } from "@mujoco/mujoco"
import { jointSolution } from "@workspace/kinematics/osqp"
import { degToRad, radToDeg } from "@workspace/kinematics/planar3r"
import { last as stepsPerSecond } from "./mj-hinge-model"
import type { Sim } from "./mj-shared"

// Apply each pair as planned, without replanning from the measured state.
const plans = {
  qp: jointSolution(1.5, false)!,
  clip: [-1.5, -1], // Clip the unconstrained solution (-2, -1) componentwise.
} as const
export type Plan = keyof typeof plans
export const finalStep = 2 * stepsPerSecond

export function plannedAngle(plan: Plan, time: number) {
  const [a, b] = plans[plan]
  return 4 + a * Math.min(time, 1) + b * Math.max(0, time - 1)
}

export function trackPlan(mj: MainModule, { model, data }: Sim, plan: Plan) {
  mj.mj_resetData(model, data)
  data.qpos[0] = degToRad(4)
  return Array.from({ length: finalStep + 1 }, (_, step) => {
    const time = step / stepsPerSecond
    const angle = radToDeg(data.qpos[0])
    const speed = radToDeg(data.qvel[0])
    // Change speed at t = 1 s, keeping the rotor's position and velocity.
    const command = step === finalStep ? null : plans[plan][time < 1 ? 0 : 1]
    if (command !== null) {
      data.ctrl[0] = degToRad(command)
      mj.mj_step(model, data)
    }
    return { time, angle, speed, command, ideal: plannedAngle(plan, time) }
  })
}
