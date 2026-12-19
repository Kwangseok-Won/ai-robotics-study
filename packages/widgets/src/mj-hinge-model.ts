import type { MainModule } from "@mujoco/mujoco"
import { jointLqr, jointMpc } from "@workspace/kinematics/lqr-mpc"
import { rotAxisAngle } from "@workspace/kinematics/matrix-exp"
import { jointPaths } from "@workspace/kinematics/non-euclidean"
import { degToRad, radToDeg } from "@workspace/kinematics/planar3r"
import type { Vec3 } from "@workspace/kinematics/se3"
import type { Sim } from "./mj-shared"

const tilted: Vec3 = [0, Math.sqrt(3) / 2, 0.5]
export const last = 100
const arcs = jointPaths(-170, false)
export const arcSpeeds = [arcs.wrapped, arcs.direct]
export const controlSpeeds = [
  jointLqr(4).first,
  jointMpc(4, "matched", 0).first,
  jointMpc(4, "short", 0).first,
]

// A marker 1 m from the pivot. The rotor has unit inertia about every axis.
export function hingeXml(lesson: string) {
  const axis = lesson === "matrix-exponential" ? tilted.join(" ") : "0 0 1"
  return `<mujoco>
    <option gravity="0 0 0" timestep="${1 / last}" integrator="RK4"/>
    <worldbody>
      <body>
        <inertial pos="0 0 0" mass="2.5" diaginertia="1 1 1"/>
        <joint name="rotor" type="hinge" axis="${axis}"/>
        <site pos="1 0 0"/>
      </body>
    </worldbody>
    ${lesson === "lqr-mpc" ? '<actuator><velocity joint="rotor" kv="4"/></actuator>' : ""}
  </mujoco>`
}

export function firstColumn(degrees: number) {
  return rotAxisAngle(tilted, degToRad(degrees)).map((row) => row[0])
}

// One second, in degrees per second. Snapshot each sample before the next step.
export function hingeRun(
  mj: MainModule,
  { model, data }: Sim,
  lesson: string,
  speed: number
) {
  mj.mj_resetData(model, data)
  if (lesson === "lqr-mpc") {
    data.qpos[0] = degToRad(4)
    data.ctrl[0] = degToRad(speed)
  } else {
    if (lesson === "non-euclidean") data.qpos[0] = degToRad(170)
    data.qvel[0] = degToRad(speed)
  }
  return Array.from({ length: last + 1 }, (_, i) => {
    if (i) mj.mj_step(model, data)
    mj.mj_forward(model, data)
    const tip = data.site_xpos
    return {
      time: data.time,
      angle: radToDeg(data.qpos[0]),
      speed: radToDeg(data.qvel[0]),
      point: [tip[0], tip[1], tip[2]] as Vec3,
    }
  })
}

// Height reveals the tilted axis. The planar arcs meet at equal x and y
// despite having different unwrapped joint angles.
export function rotationSamples(
  frames: ReturnType<typeof hingeRun>,
  tilted: boolean
) {
  return frames.map(({ time, angle, point: [x, y, z] }) =>
    tilted ? [time, z, angle, x, y] : [time, x, angle, y]
  )
}
