import type { MainModule } from "@mujoco/mujoco"
import type { Sim } from "./mj-shared"
import {
  rrrpFK,
  rrrpIK,
  wrapToPi,
  type RrrpJoints,
  type Vec3,
} from "@workspace/kinematics"
import { ARM, scene } from "./yolo-arm-data"

const [l1, l2, l3] = ARM.lengths
export const reach = l1 + l2 + l3
const substeps = 10
export const frameSeconds = 0.02
export const lowerAt = 75
export const lastFrame = 150

// Same link, quill and gripper geometry as apps/yolo-arm/src/yolo_arm/scene.py.
// Add position servos for a two-stage reach without gravity or contact.
export const xml = `<mujoco model="rrrp">
  <option timestep="${frameSeconds / substeps}" gravity="0 0 0" integrator="implicitfast"/>
  <default>
    <joint type="hinge" axis="0 0 1" armature="0.02"/>
    <geom contype="0" conaffinity="0"/>
    <position kp="100" kv="10"/>
  </default>
  <worldbody>
    <body pos="0 0 0.15">
      <joint name="j1"/>
      <geom type="cylinder" size="0.05 0.02" pos="0 0 0.02"/>
      <geom type="capsule" fromto="0 0 0.025 ${l1} 0 0.025" size="0.032"/>
      <body pos="${l1} 0 0.06">
        <joint name="j2"/>
        <geom type="cylinder" size="0.04 0.02"/>
        <geom type="capsule" fromto="0 0 0.01 ${l2} 0 0.01" size="0.027"/>
        <body pos="${l2} 0 0">
          <joint name="j3"/>
          <geom type="cylinder" size="0.032 0.018" pos="0 0 0.01"/>
          <geom type="capsule" fromto="0 0 0.01 ${l3} 0 0.01" size="0.02"/>
          <body pos="${l3} 0 ${ARM.toolHeight - 0.21}">
            <joint name="j4" type="slide" axis="0 0 -1" range="0 0.2"/>
            <geom type="cylinder" fromto="0 0 0.066 0 0 0.25" size="0.009"/>
            <geom type="box" size="0.012 0.068 0.006" pos="0 0 0.066"/>
            <geom type="box" size="0.008 0.004 0.032" pos="0 0.062 0.032"/>
            <geom type="box" size="0.008 0.004 0.032" pos="0 -0.062 0.032"/>
            <site name="tcp"/>
          </body>
        </body>
      </body>
    </body>
  </worldbody>
  <actuator>
    <position joint="j1"/>
    <position joint="j2"/>
    <position joint="j3"/>
    <position joint="j4"/>
  </actuator>
</mujoco>`

export const targets = scene.detections.flatMap(({ name, point, match }) => {
  const truth = scene.objects.find((obj) => obj.name === match)
  if (!point || !truth) return []
  const { solutions } = rrrpIK(ARM, point, Math.atan2(point[1], point[0]))
  return [{ name, point, truth: truth.graspPoint, solutions }]
})

export function at(joints: RrrpJoints): Vec3 {
  const pose = rrrpFK(ARM, joints)
  return [pose[0][3], pose[1][3], pose[2][3]]
}

export function gapMm(a: Vec3, b: Vec3) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 1000
}

export interface Frame {
  joints: RrrpJoints
  tip: Vec3
}

export function reachSamples(frames: Frame[], goal: Vec3, center: Vec3) {
  return frames.map(({ tip, joints }, step) => [
    step * frameSeconds,
    gapMm(tip, center),
    gapMm(tip, goal),
    tip[2] * 1000,
    joints[3] * 1000,
  ])
}

export function simulate(
  mj: MainModule,
  { model, data }: Sim,
  target?: RrrpJoints
): Frame[] {
  mj.mj_resetData(model, data)
  data.qpos.set(scene.arm.parked)
  // Choose each equivalent hinge angle nearest to the parked position.
  if (target) {
    for (let i = 0; i < 3; i++) {
      const start = scene.arm.parked[i]!
      data.ctrl[i] = start + wrapToPi(target[i]! - start)
    }
  }
  const frames: Frame[] = []
  for (let i = 0; i <= lastFrame; i++) {
    if (i > 0) {
      for (let j = 0; j < substeps; j++) mj.mj_step(model, data)
    }
    mj.mj_forward(model, data)
    // Copy the views before advancing the integrator.
    const q = data.qpos
    const p = data.site_xpos
    frames.push({
      joints: [q[0], q[1], q[2], q[3]],
      tip: [p[0], p[1], p[2]],
    })
    if (!target) break
    if (i === lowerAt) data.ctrl[3] = target[3]
  }
  return frames
}
