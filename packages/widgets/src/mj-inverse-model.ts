import type { MainModule } from "@mujoco/mujoco"
import type { Sim } from "./mj-shared"

// A one-metre rod, pinned at the origin. Only Izz about its centre enters
// the planar motion. Give the unused longitudinal axis a small positive inertia.
export const rodXml = `<mujoco model="rod on a fixed elbow">
  <option gravity="0 -9.8 0" timestep="0.002" integrator="RK4"/>
  <worldbody>
    <body>
      <joint name="elbow" type="hinge" axis="0 0 1"/>
      <inertial pos="0.5 0 0" mass="3" diaginertia="1e-6 0.25 0.25"/>
    </body>
  </worldbody>
</mujoco>`

// Each sample is a separate instant, starting from rest, not a trajectory.
export function inverseSweep(
  mj: MainModule,
  { model, data }: Sim,
  alpha: number
) {
  return Array.from({ length: 181 }, (_, degrees) => {
    mj.mj_resetData(model, data)
    data.qpos[0] = (degrees * Math.PI) / 180
    data.qacc[0] = alpha
    mj.mj_inverse(model, data)
    const torque = data.qfrc_inverse[0] as number
    const gravity = data.qfrc_bias[0] as number
    const x = data.xipos[3] as number
    const y = data.xipos[4] as number
    // Send the computed torque back through forward dynamics at the same pose.
    data.qfrc_applied[0] = torque
    data.qacc[0] = 0
    mj.mj_forward(model, data)
    const recovered = data.qacc[0] as number
    return { degrees, x, y, torque, gravity, recovered }
  })
}

export type RodSample = ReturnType<typeof inverseSweep>[number]
export function torqueRow({
  degrees,
  torque,
  x,
  gravity,
  recovered,
}: RodSample) {
  return [degrees, torque, x, gravity, recovered]
}

export type RodDrive = "free" | "hold" | "update"

// A zero-order hold for one physics step. At each sample the torque is the
// input for the following step, computed at the displayed position.
export function rodMotion(
  mj: MainModule,
  { model, data }: Sim,
  start: RodSample,
  drive: RodDrive
) {
  mj.mj_resetData(model, data)
  const q0 = (start.degrees * Math.PI) / 180
  data.qpos[0] = q0
  const frames = []
  for (let k = 0; k <= 400; k++) {
    const time = k * model.opt.timestep
    let torque = drive === "free" ? 0 : start.torque
    if (drive === "update") {
      data.qacc[0] = start.recovered
      mj.mj_inverse(model, data)
      torque = data.qfrc_inverse[0] as number
    }
    data.qfrc_applied[0] = torque
    if (k % 5 === 0) {
      frames.push({
        time,
        torque,
        q: data.qpos[0] as number,
        omega: data.qvel[0] as number,
        goal: q0 + (start.recovered * time * time) / 2,
      })
    }
    if (k < 400) mj.mj_step(model, data)
  }
  return frames
}
