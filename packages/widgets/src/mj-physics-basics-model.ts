import type { MainModule } from "@mujoco/mujoco"
import type { Sim } from "./mj-shared"

// Paired trials at the same initial speed. RK4 integrates each constant-force
// interval; the 0.5 s delay and both stopping times land on exact step boundaries.
export const brakingXml = `<mujoco model="braking">
  <option timestep="0.015625" integrator="RK4" gravity="0 0 -9.81"/>
  <worldbody>
    <body name="immediate" pos="0 0.5 0">
      <joint type="slide" axis="1 0 0"/>
      <geom type="box" size="0.25 0.15 0.10" mass="2"/>
    </body>
    <body name="delayed" pos="0 -0.5 0">
      <joint type="slide" axis="1 0 0"/>
      <geom type="box" size="0.25 0.15 0.10" mass="2"/>
    </body>
  </worldbody>
</mujoco>`

export const sampleInterval = 1 / 8

export function runBraking(mj: MainModule, { model, data }: Sim, speed: 2 | 4) {
  mj.mj_resetData(model, data)
  data.qvel[0] = speed
  data.qvel[1] = speed

  const snapshot = () => ({
    time: data.time,
    x: data.qpos[0] as number,
    v: data.qvel[0] as number,
    delayedX: data.qpos[1] as number,
    delayedV: data.qvel[1] as number,
  })
  const frames = [snapshot()]
  const substeps = Math.round(sampleInterval / model.opt.timestep)
  const samples = (speed + 0.5) / sampleInterval
  for (let i = 0; i < samples; i++) {
    for (let j = 0; j < substeps; j++) {
      data.qfrc_applied[0] = data.qvel[0] > 1e-10 ? -2 : 0
      data.qfrc_applied[1] = data.time >= 0.5 && data.qvel[1] > 1e-10 ? -2 : 0
      mj.mj_step(model, data)
    }
    frames.push(snapshot())
  }
  return frames
}
