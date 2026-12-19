import type { MainModule, MjData } from "@mujoco/mujoco"
import {
  type JointAngles,
  type LinkLengths,
  degToRad,
  planar3rTrig,
  radToDeg,
} from "@workspace/kinematics/planar3r"

export const lengths: LinkLengths = [1, 0.8, 0.4]
export const example: JointAngles = [30, 45, -60]
export const stepSeconds = 0.002
export const lastStep = 2500
export const sampleStride = 25
export const modelXml = `<mujoco model="planar3r">
  <option timestep="${stepSeconds}" gravity="0 0 0" integrator="implicitfast"/>
  <default>
    <joint type="hinge" axis="0 0 1" armature="0.05"/>
    <geom type="capsule" size="0.04" contype="0" conaffinity="0"/>
    <position kp="64" kv="16"/>
  </default>
  <worldbody>
    <body>
      <joint name="q1"/>
      <geom fromto="0 0 0 1 0 0" mass="1"/>
      <body pos="1 0 0">
        <joint name="q2"/>
        <geom fromto="0 0 0 0.8 0 0" mass="0.8"/>
        <body pos="0.8 0 0">
          <joint name="q3"/>
          <geom fromto="0 0 0 0.4 0 0" mass="0.4"/>
          <site name="tip" pos="0.4 0 0"/>
        </body>
      </body>
    </body>
  </worldbody>
  <actuator>
    <position joint="q1"/>
    <position joint="q2"/>
    <position joint="q3"/>
  </actuator>
</mujoco>`

export type Point = [number, number]
export function radians(degrees: JointAngles): JointAngles {
  return [degToRad(degrees[0]), degToRad(degrees[1]), degToRad(degrees[2])]
}

export function goalPoint(target: JointAngles): Point {
  const { x, y } = planar3rTrig(lengths, target)
  return [x, y]
}
export function gapMillimetres(tip: Point, goal: Point) {
  return Math.hypot(tip[0] - goal[0], tip[1] - goal[1]) * 1000
}

export interface ArmFrame {
  step: number
  time: number
  angles: JointAngles
  tip: Point
  trail: Point[]
}

// Copy values out of the Wasm heap. The typed views can change on the next step.
function tip(data: MjData): Point {
  const site = data.site_xpos
  return [site[0], site[1]]
}

export function createArm(mj: MainModule) {
  const model = mj.MjModel.from_xml_string(modelXml)
  let data: MjData
  try {
    data = new mj.MjData(model)
  } catch (error) {
    model.delete()
    throw error
  }
  let step = 0
  let trail: Point[] = []
  function read(): ArmFrame {
    // mj_step integrates qpos, but derived coordinates can still be one step old.
    mj.mj_forward(model, data)
    const q = data.qpos
    return {
      step,
      time: data.time,
      angles: [q[0], q[1], q[2]],
      tip: tip(data),
      trail: trail.slice(),
    }
  }

  return {
    reset() {
      mj.mj_resetData(model, data)
      step = 0
      trail = []
      const initial = read()
      trail.push(initial.tip)
      return initial
    },
    advance(count: number, target: JointAngles) {
      data.ctrl.set(target)
      const end = Math.min(step + count, lastStep)
      while (step < end) {
        mj.mj_step(model, data)
        step++
        // One sample every 20 ms, independent of display refresh rate.
        if (step % 10 === 0) {
          mj.mj_forward(model, data)
          trail.push(tip(data))
        }
      }
      return read()
    },
    // Compute the entire run in separate state. Opening the table must not
    // change playback time, velocity, controls or the End-effector trail.
    samples(target: JointAngles) {
      const goal = goalPoint(target)
      const scratch = new mj.MjData(model)
      try {
        mj.mj_resetData(model, scratch)
        scratch.ctrl.set(target)
        return Array.from({ length: lastStep / sampleStride + 1 }, (_, i) => {
          if (i > 0) {
            for (let j = 0; j < sampleStride; j++) mj.mj_step(model, scratch)
          }
          mj.mj_forward(model, scratch)
          const position = tip(scratch)
          return [
            i * sampleStride * stepSeconds,
            gapMillimetres(position, goal),
            ...position,
            radToDeg(scratch.qpos[0]),
            radToDeg(scratch.qpos[1]),
            radToDeg(scratch.qpos[2]),
          ]
        })
      } finally {
        scratch.delete()
      }
    },
    // Replaying the same command restores all state, including the path to this sample.
    seekSample(index: number, target: JointAngles): ArmFrame {
      const start = this.reset()
      return index === 0 ? start : this.advance(index * sampleStride, target)
    },
    dispose() {
      data.delete()
      model.delete()
    },
  }
}

export type Arm = ReturnType<typeof createArm>
