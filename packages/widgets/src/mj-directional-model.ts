import type { MainModule } from "@mujoco/mujoco"
import {
  bearings,
  slope,
  START,
  temperature,
  type Vec2,
} from "@workspace/kinematics/directional-derivative"
import type { Sim } from "./mj-shared"

export type Heading = "example" | "tangent" | "up"
export type Speed = 1 | 2 | 5

export const FRAME = 0.01
export const sensorXml = `<mujoco model="temperature_probe">
  <option timestep="${FRAME}"/>
  <worldbody>
    <body name="sensor">
      <joint type="slide" axis="1 0 0"/>
      <joint type="slide" axis="0 1 0"/>
      <geom type="sphere" size="0.02" mass="1"/>
    </body>
  </worldbody>
</mujoco>`

/** No horizontal forces. MuJoCo integrates the probe motion; a static field
 * supplies readings at the resulting positions. Stop after one metre. */
export function measure(
  mj: MainModule,
  { model, data }: Sim,
  heading: Heading,
  speed: Speed
) {
  const unit = bearings[heading]
  const derivative = slope(unit)
  const initialRate = derivative * speed
  mj.mj_resetData(model, data)
  data.qpos.set(START)
  data.qvel.set([unit[0] * speed, unit[1] * speed])
  const frames = Array.from(
    { length: 1 + Math.round(1 / (speed * FRAME)) },
    (_, i) => {
      if (i > 0) mj.mj_step(model, data)
      const position: Vec2 = [data.qpos[0]!, data.qpos[1]!]
      return {
        position,
        seconds: data.time,
        distance: Math.hypot(position[0] - START[0], position[1] - START[1]),
        reading: temperature(position),
        estimate: temperature(START) + initialRate * data.time,
      }
    }
  )
  return { frames, derivative, initialRate }
}
