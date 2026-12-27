import type { MainModule } from "@mujoco/mujoco"
import { sensorReadings } from "@workspace/kinematics/probability-basics"
import type { Sim } from "./mj-shared"

// The sensor's local +z axis points east, at the wall's west face (x = 1 m).
export const rangeXml = `<mujoco model="wall range">
  <option timestep="0.01" gravity="0 0 0"/>
  <worldbody>
    <geom name="wall" type="box" size="0.05 0.5 0.5" pos="1.05 0 0"/>
    <body name="cart">
      <joint name="slide" type="slide" axis="1 0 0"/>
      <geom type="box" size="0.05 0.05 0.05" pos="-0.05 0 0" mass="1"/>
      <site name="front" zaxis="1 0 0"/>
    </body>
  </worldbody>
  <sensor>
    <rangefinder site="front"/>
  </sensor>
</mujoco>`

export function measureWall(
  mj: MainModule,
  { model, data }: Sim,
  moving: boolean
) {
  mj.mj_resetData(model, data)
  data.qvel[0] = moving ? 0.1 : 0
  let sum = 0
  return sensorReadings().x.map((x, i) => {
    if (i) {
      for (let step = 0; step < 100; step++) mj.mj_step(model, data)
    }
    mj.mj_forward(model, data)
    const distance = 100 * data.sensordata[0]!
    const error = x - 100
    const measured = distance + error
    sum += measured
    return { time: data.time, distance, measured, error, mean: sum / (i + 1) }
  })
}
