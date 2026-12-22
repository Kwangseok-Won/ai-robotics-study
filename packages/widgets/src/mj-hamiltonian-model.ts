import type { MainModule } from "@mujoco/mujoco"
import type { Sim } from "./mj-shared"

/** Seconds between two frames of the drawing. */
export const FRAME = 0.04
export const DURATION = 20
export const steps = [0.002, 0.01, 0.04] as const
export const torques = [0.5, 1, 2] as const
export type Method = "Euler" | "RK4"

// The pendulum of the exercises: 1 kg at the end of a massless rod of 1 m, angle 0 when it
// hangs. MuJoCo asks for some inertia, so the point mass gets a millionth of a kg m^2.
export const pendulumXml = `<mujoco model="pendulum">
  <option timestep="0.002" integrator="Euler" gravity="0 0 -9.81">
    <flag energy="enable" contact="disable"/>
  </option>
  <worldbody>
    <body name="arm">
      <inertial pos="0 0 -1" mass="1" diaginertia="1e-6 1e-6 1e-6"/>
      <joint name="shoulder" type="hinge" axis="0 -1 0"/>
    </body>
  </worldbody>
  <actuator>
    <motor joint="shoulder"/>
  </actuator>
</mujoco>`

export interface SwingSample {
  t: number
  /** Angle in rad and angular velocity in rad/s. */
  theta: number
  speed: number
  /** Energy since the start and work of the motor in J. */
  energy: number
  work: number
}
export type Swing = ReturnType<typeof swing>

/**
 * Lets the pendulum go at `angle` rad. The motor pushes with `torque` N m in the direction
 * of the motion, so it only ever adds energy. The run ends at the top.
 */
export function swing(
  mj: MainModule,
  { model, data }: Sim,
  {
    angle,
    torque = 0,
    method = "Euler",
    h = 0.002,
    duration = DURATION,
  }: {
    angle: number
    torque?: number
    method?: Method
    h?: number
    duration?: number
  }
) {
  const { mjINT_EULER, mjINT_RK4 } = mj.mjtIntegrator
  model.opt.integrator = (method === "RK4" ? mjINT_RK4 : mjINT_EULER).value
  model.opt.timestep = h
  mj.mj_resetData(model, data)
  data.qpos[0] = angle
  mj.mj_forward(model, data)
  // data.energy holds the potential and the kinetic energy of the current state.
  const total = (): number => data.energy[0] + data.energy[1]
  const start = total()
  const sample = (work: number): SwingSample => ({
    t: data.time,
    theta: data.qpos[0],
    speed: data.qvel[0],
    energy: total() - start,
    work,
  })
  const samples = [sample(0)]
  let [work, lowest, highest, turns] = [0, 0, 0, 0]
  const perFrame = Math.round(FRAME / h)
  let over = false
  for (let i = 1; i <= Math.round(duration / h) && !over; i++) {
    const { theta, speed } = { theta: data.qpos[0], speed: data.qvel[0] }
    const push = speed < 0 ? -torque : torque
    data.ctrl[0] = push
    mj.mj_step(model, data)
    mj.mj_forward(model, data)
    work += push * (data.qpos[0] - theta)
    if (speed * data.qvel[0] < 0) turns++
    lowest = Math.min(lowest, total() - start)
    highest = Math.max(highest, total() - start)
    over = Math.abs(data.qpos[0]) >= Math.PI
    if (over || i % perFrame === 0) samples.push(sample(work))
  }
  return { samples, lowest, highest, turns, over }
}

/** Largest angle in degrees at which this torque holds the pendulum still. */
export const holds = (torque: number) =>
  (Math.asin(torque / 9.81) * 180) / Math.PI

export const energyRow = ({ t, theta, speed, energy }: SwingSample) => [
  t,
  energy,
  (theta * 180) / Math.PI,
  speed,
]

/** The motor pushes along the motion, so its power is never negative. */
export const powerRow =
  (torque: number) =>
  ({ t, theta, speed, energy }: SwingSample) => [
    t,
    torque * Math.abs(speed),
    (theta * 180) / Math.PI,
    speed,
    energy,
  ]
