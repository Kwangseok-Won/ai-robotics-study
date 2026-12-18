import type { MainModule } from "@mujoco/mujoco"
import { degToRad, radToDeg } from "@workspace/kinematics/planar3r"
import { riccatiJoint } from "@workspace/kinematics/riccati"
import { last as stepsPerSecond } from "./mj-hinge-model"
import type { Sim } from "./mj-shared"

export const finalStep = 2 * stepsPerSecond
export const samplePeriod = 1 / stepsPerSecond

export function riccatiRun(
  mj: MainModule,
  { model, data }: Sim,
  initial: 0 | 1 | 2
) {
  mj.mj_resetData(model, data)
  data.qpos[0] = degToRad(4)
  return Array.from({ length: finalStep + 1 }, (_, step) => {
    // Use the exact sample time, including the endpoint at t = 2.
    const time = step / stepsPerSecond
    const { gain, angle: ideal } = riccatiJoint(initial, time)
    const angle = radToDeg(data.qpos[0])
    const speed = radToDeg(data.qvel[0])
    // The servo holds the command computed from the measured angle, not the
    // ideal trajectory. There is no further control interval at the endpoint.
    const command = step < finalStep ? -gain * angle : null
    if (command !== null) {
      data.ctrl[0] = degToRad(command)
      mj.mj_step(model, data)
    }
    return { time, gain, ideal, angle, speed, command }
  })
}
