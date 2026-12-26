import type { MainModule } from "@mujoco/mujoco"
import {
  chooseRoute,
  PRIZE,
  upperProbability,
} from "@workspace/kinematics/policy-gradient"
import type { Sim } from "./mj-shared"

const DT = 0.005
export const FRAME = 0.02
export const RADIUS = 0.1
export const deliveryXml = `<mujoco model="delivery">
  <option timestep="${DT}" integrator="RK4"/>
  <worldbody>
    <body name="carriage">
      <joint type="slide" axis="1 0 0" name="x"/>
      <joint type="slide" axis="0 1 0" name="y"/>
      <geom type="box" size="0.06 0.06 0.04" mass="1"/>
    </body>
  </worldbody>
  <actuator>
    <position joint="x" kp="100" kv="20"/>
    <position joint="y" kp="100" kv="20"/>
  </actuator>
</mujoco>`

/** The policy acts only at S. Both position servos keep running across the turn. */
export function deliver(
  mj: MainModule,
  { model, data }: Sim,
  theta: number,
  draw: number,
  seconds: 1 | 0.2
) {
  const probability = upperProbability(theta)
  const upper = chooseRoute(probability, draw) === "upper"
  const y = upper ? 1 : -1
  mj.mj_resetData(model, data)
  const sample = () => ({ x: data.qpos[0]!, y: data.qpos[1]!, time: data.time })
  const frames = [sample()]
  for (const x of [1, 2]) {
    data.ctrl.set([x, y])
    for (let i = 1; i <= seconds / DT; i++) {
      mj.mj_step(model, data)
      if (i % (FRAME / DT) === 0) frames.push(sample())
    }
  }
  // Score the measured centre at the deadline, regardless of route choice.
  const last = frames.at(-1)!
  const distance = Math.hypot(last.x - 2, last.y - 1)
  return {
    probability,
    upper,
    frames,
    distance,
    reward: distance <= RADIUS ? PRIZE : 0,
  }
}
