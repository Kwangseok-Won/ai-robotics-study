import type { MainModule } from "@mujoco/mujoco"
import { degToRad, radToDeg } from "@workspace/kinematics/planar3r"
import type { Sim } from "./mj-shared"

export type Rail = "horizontal" | "inclined"

// Compare separate copies of the same end mass. Its own inertia is included.
// Both rotate about world z. Only the second can slide along its guide.
// A hinge followed by a slide makes the guide rotate with the first joint.
export function releaseXml(rail: Rail) {
  const inclined = rail === "inclined"
  const z = inclined ? 2 * Math.sqrt(3) : 1.5
  const axis = inclined ? `1 0 ${Math.sqrt(3)}` : "1 0 0"
  const tip = (free: boolean) => `
    <body pos="2 0 ${z}">
      <joint type="hinge" pos="-2 0 0" axis="0 0 1"/>
      ${free ? `<joint type="slide" axis="${axis}"/>` : ""}
      <geom type="sphere" size=".05" mass="1" contype="0" conaffinity="0"/>
      <site/>
    </body>`
  return `<mujoco>
    <option gravity="0 0 0" timestep=".005" integrator="RK4"/>
    <worldbody>${tip(false)}${tip(true)}</worldbody>
  </mujoco>`
}

export function releaseFrames(
  mj: MainModule,
  { model, data }: Sim,
  degreesPerSecond: number
) {
  mj.mj_resetData(model, data)
  const speed = degToRad(degreesPerSecond)
  data.qvel.set([speed, speed, 0])
  return Array.from({ length: 51 }, (_, i) => {
    if (i > 0) for (let n = 0; n < 4; n++) mj.mj_step(model, data)
    mj.mj_forward(model, data)
    const [fixedX, fixedY, , x, y, z] = data.site_xpos
    return {
      time: data.time,
      fixedX,
      fixedY,
      x,
      y,
      z,
      radius: Math.hypot(x, y),
      extension: data.qpos[2]!,
      rate: radToDeg(data.qvel[1]!),
      slideRate: data.qvel[2]!,
    }
  })
}
