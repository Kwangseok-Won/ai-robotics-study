import type { MainModule, MjData } from "@mujoco/mujoco"
import { sigmoid } from "@workspace/kinematics/norm-probability"
import { ORB_CAMERA } from "@workspace/kinematics/orb-slam"
import { scanAngles } from "@workspace/kinematics/rviz-gazebo"
import { cameraXml } from "./mj-sensors-model"
import { handEyeXml } from "./mj-hand-eye-model"
import { xml as rvizXml } from "./mj-rviz-model"
import { wallXml } from "./mj-tf-model"
import type { Sim } from "./mj-shared"

// With the same wall and box as in the static scan, either turn the beam or
// send the box across it. The two degrees of freedom have horizontal motion.
const scanner = `<mujoco>
  <worldbody>
    <geom type="plane" size="0 0 0.1" pos="3 0 0" zaxis="-1 0 0"/>
    <body>
      <joint type="hinge" axis="0 0 1"/>
      <geom type="sphere" size=".02"/>
      <site name="ray" zaxis="1 0 0"/>
    </body>
    <body pos="1.75 0 0">
      <joint type="slide" axis="0 1 0"/>
      <geom type="box" size=".25 .5 .5"/>
    </body>
  </worldbody>
  <sensor><rangefinder site="ray" data="dist point"/></sensor>
</mujoco>`

// Observe the same corner with one sliding camera rather than a stereo pair.
const { cx, cy, fx, uLeft } = ORB_CAMERA
const movingCamera = `<mujoco>
  <worldbody>
    <site name="corner" pos="${(4 * (uLeft - cx)) / fx} 0 -4"/>
    <body>
      <joint type="slide" axis="1 0 0"/>
      <geom type="box" size=".02 .02 .02"/>
      <camera name="cam" resolution="${2 * cx} ${2 * cy}" sensorsize=".0064 .0048" focalpixel="${fx} ${fx}"/>
    </body>
  </worldbody>
  <sensor><camprojection site="corner" camera="cam"/></sensor>
</mujoco>`

export const sensorMotionModels = {
  "robot-vision": cameraXml,
  "polar-coordinates": scanner,
  "norm-softmax": scanner,
  "orb-slam": movingCamera,
  "rviz-gazebo": rvizXml,
  "hand-eye-calibration": handEyeXml,
  "tf-frames": wallXml,
}

export type SensorLesson = keyof typeof sensorMotionModels

function launch(lesson: SensorLesson, data: MjData) {
  switch (lesson) {
    case "robot-vision":
      data.qpos.set([2, 0.25, 0.5])
      data.qvel.set([2, 0, 4.905])
      break
    case "orb-slam":
      data.qvel[0] = 2 * ORB_CAMERA.baseline
      break
    case "polar-coordinates":
      data.qpos[0] = -Math.PI / 6
      data.qvel[0] = Math.PI / 3
      break
    case "norm-softmax":
      data.qpos[1] = -1.2
      data.qvel[1] = 2.4
      break
    case "hand-eye-calibration":
      data.qvel[0] = 0.1
      break
    case "rviz-gazebo":
      data.qpos[0] = 1
      data.qvel[0] = 2
      break
    case "tf-frames":
      data.qvel[0] = 1
      break
  }
}

function measure(lesson: SensorLesson, data: MjData, first: number) {
  const time = data.time
  const s = data.sensordata as Float64Array
  switch (lesson) {
    case "robot-vision":
      return {
        kind: lesson,
        time,
        x: data.site_xpos[0] as number,
        z: data.site_xpos[2] as number,
        u: s[0]!,
        v: s[1]!,
      } as const
    case "orb-slam": {
      const baseline = data.cam_xpos[0] as number
      const shift = first - s[0]!
      return {
        kind: lesson,
        time,
        baseline,
        u: s[0]!,
        shift,
        depth: shift > 0 ? (fx * baseline) / shift : null,
      } as const
    }
    case "polar-coordinates":
    case "norm-softmax": {
      const distance = s[0]!
      // One observation with equal prior odds. The scene changes, so never
      // accumulate the whole movie as independent readings of a fixed cell.
      const probability = sigmoid(Math.log(distance <= 2 ? 7 / 3 : 3 / 7))
      return {
        kind: lesson,
        time,
        distance,
        x: s[1]!,
        y: s[2]!,
        boxY: data.qpos[1] as number,
        angle: ((data.qpos[0] as number) * 180) / Math.PI,
        probability,
      } as const
    }
    case "hand-eye-calibration":
      return {
        kind: lesson,
        time,
        travel: s[1]!,
        x: s[3]!,
        z: s[5]!,
        offset: s[6]!,
      } as const
    case "rviz-gazebo": {
      const rays = scanAngles.map((_, i) => ({
        range: s[4 * i]!,
        x: s[4 * i + 1]!,
        y: s[4 * i + 2]! - 1,
      }))
      return {
        kind: lesson,
        time,
        sensor: data.site_xpos[0] as number,
        rays,
      } as const
    }
    case "tf-frames":
      return {
        kind: lesson,
        time,
        sensor: s[0]!,
        range: s[3]!,
        live: s[0]! + s[3]!,
        stale: s[0]! + first,
      } as const
  }
}

export type SensorFrame = ReturnType<typeof measure>

export function sensorMotion(
  mj: MainModule,
  { model, data }: Sim,
  lesson: SensorLesson
) {
  mj.mj_resetData(model, data)
  launch(lesson, data)
  mj.mj_forward(model, data)
  const first = data.sensordata[lesson === "tf-frames" ? 3 : 0] as number
  const substeps = Math.round(0.01 / model.opt.timestep)
  return Array.from({ length: 101 }, (_, i) => {
    if (i > 0) {
      for (let k = 0; k < substeps; k++) mj.mj_step(model, data)
      // Sensors must refer to the updated pose, not the start of the step.
      mj.mj_forward(model, data)
    }
    return measure(lesson, data, first)
  })
}
