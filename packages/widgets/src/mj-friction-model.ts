import type { MainModule } from "@mujoco/mujoco"
import { coulombState } from "@workspace/kinematics/friction"
import type { Sim } from "./mj-shared"

export const lastFrame = 50
export const frameSeconds = 1 / lastFrame
const substeps = 10
const mass = 1
const gravity = 10

export const blockXml = `<mujoco model="pull">
  <option timestep="${frameSeconds / substeps}" gravity="0 0 -${gravity}" cone="elliptic"/>
  <worldbody>
    <geom type="plane" size="0 0 0.1"/>
    <body pos="0 0 0.1">
      <joint type="slide" axis="1 0 0"/>
      <joint type="slide" axis="0 0 1"/>
      <geom type="box" size="0.15 0.1 0.1" mass="${mass}"/>
    </body>
  </worldbody>
</mujoco>`

export function pullBlock(
  mj: MainModule,
  { model, data }: Sim,
  pull: number,
  mu: number
) {
  // Sliding friction is the first of three coefficients on each geom.
  model.geom_friction[0] = model.geom_friction[3] = mu
  mj.mj_resetData(model, data)
  // Settle under gravity before starting the clock and applying the load.
  for (let i = 0; i < 150; i++) mj.mj_step(model, data)
  data.qfrc_applied[0] = pull
  const law = coulombState(mass * gravity, pull, mu)
  const samples = Array.from({ length: lastFrame + 1 }, (_, i) => {
    if (i > 0) {
      for (let j = 0; j < substeps; j++) mj.mj_step(model, data)
    }
    const time = i * frameSeconds
    const distance: number = data.qpos[0]
    const ideal = ((law.net / mass) * time * time) / 2
    return { time, distance, ideal }
  })
  return { law, samples }
}

export function frictionRow({
  time,
  distance,
  ideal,
}: ReturnType<typeof pullBlock>["samples"][number]) {
  return [time, Math.abs(distance - ideal) * 1000, distance, ideal]
}
