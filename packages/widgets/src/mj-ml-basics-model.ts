import type { MainModule } from "@mujoco/mujoco"
import { corridorPredictions } from "@workspace/kinematics/ml-basics"
import type { Sim } from "./mj-shared"

const timestep = 0.01
const stepsPerFrame = 5
export const frameInterval = timestep * stepsPerFrame
export const dockOptions = [0, 0.5] as const
export type Dock = (typeof dockOptions)[number]

// A free slide joint preserves the 1 m/s initial speed. World sites are
// passive reference frames, so switching docks cannot disturb the trajectory.
export const corridorXml = `<mujoco model="robot and two dock locations">
  <option timestep="${timestep}" gravity="0 0 0"/>
  <worldbody>
    <site name="dock"/>
    <site name="moved" pos="${dockOptions[1]} 0 0"/>
    <body name="cart">
      <joint name="slide" type="slide" axis="1 0 0"/>
      <geom type="box" size="0.1 0.1 0.05" mass="1"/>
      <site name="center"/>
    </body>
  </worldbody>
  <sensor>
    <jointpos joint="slide"/>
    <framepos objtype="site" objname="center" reftype="site" refname="dock"/>
    <framepos objtype="site" objname="center" reftype="site" refname="moved"/>
  </sensor>
</mujoco>`

export function driveCorridor(
  mj: MainModule,
  { model, data }: Sim,
  dock: Dock
) {
  mj.mj_resetData(model, data)
  data.qpos[0] = -2
  data.qvel[0] = 1
  const first = dock === 0 ? 1 : 4
  return Array.from({ length: 1 + 4 / frameInterval }, (_, i) => {
    if (i) {
      for (let k = 0; k < stepsPerFrame; k++) mj.mj_step(model, data)
    }
    // The last step advanced the state but its position sensors still
    // refer to the start of that step.
    mj.mj_forward(model, data)
    const u = data.sensordata
    const x = u[0]!
    const actual = Math.hypot(u[first]!, u[first + 1]!, u[first + 2]!)
    return { time: data.time, x, actual, ...corridorPredictions(x, dock) }
  })
}
