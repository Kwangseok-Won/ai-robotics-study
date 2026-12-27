import type { MainModule } from "@mujoco/mujoco"
import { poseAngle } from "@workspace/kinematics/great-circle"
import { radToDeg } from "@workspace/kinematics/planar3r"
import { pxXml } from "./mj-px100-model"
import { velocityXml as elbowXml } from "./mj-math-model"
import { velocityXml, boardXml } from "./mj-frame-sensors"
import { singleTurn, twoTurnsXml } from "./mj-two-turns-model"
import type { Sim } from "./mj-shared"

const quarter = Math.PI / 2
const turn = singleTurn(90, 90, "computed")
const armModels = {
  "modern-robotics-course": {
    xml: pxXml,
    start: [0, 0, -quarter, quarter],
    goal: [quarter, 0, -quarter, quarter],
  },
  "determinant-gradient": {
    xml: elbowXml,
    start: [Math.PI / 6, quarter],
    goal: [Math.PI / 6, 0],
  },
  adjoint: { xml: velocityXml, start: [0], goal: [Math.PI / 6] },
  "projective-transforms": {
    xml: boardXml,
    start: [0],
    goal: [Math.asin(0.6)],
  },
  "great-circle": {
    xml: twoTurnsXml(turn.axis),
    start: [0, 0, 0],
    goal: [quarter, quarter, (turn.angle * Math.PI) / 180],
  },
}

export type ArmLesson = keyof typeof armModels
export function armXml(lesson: ArmLesson) {
  return armModels[lesson].xml
}

// Convert the simulated sensor outputs into the quantity in each lesson.
// For the elbow, the second link is 0.8 m and the first is 1 m.
function measure(lesson: ArmLesson, q: number[], s: number[]) {
  switch (lesson) {
    case "modern-robotics-course":
      return [
        radToDeg(q[0]!),
        s[0]! * 1000,
        s[1]! * 1000,
        Math.hypot(s[3]!, s[4]!, s[5]!) * 1000,
      ]
    case "determinant-gradient":
      return [0.8 * Math.sin(q[1]!), radToDeg(q[1]!), s[0]!, s[1]!]
    case "adjoint":
      return [s[1]!, s[4]!, radToDeg(q[0]!)]
    case "projective-transforms":
      return [160 * (s[3]! / s[5]! - s[0]! / s[2]!), s[5]!, radToDeg(q[0]!)]
    case "great-circle":
      return [
        poseAngle([s[0]!, s[1]!, s[2]!, s[3]!], [s[4]!, s[5]!, s[6]!, s[7]!]),
        radToDeg(q[1]!),
        radToDeg(q[0]!),
        radToDeg(q[2]!),
      ]
  }
}

export function armFrames(
  mj: MainModule,
  { model, data }: Sim,
  lesson: ArmLesson,
  strong: boolean
) {
  // The grippers deliberately occupy the same space. They are independent.
  if (lesson === "great-circle")
    model.opt.disableflags |= mj.mjtDisableBit.mjDSBL_CONTACT.value
  model.opt.timestep = 0.002
  const { start, goal } = armModels[lesson]
  mj.mj_resetData(model, data)
  data.qpos.set(start)
  const frames = []
  const kd = strong ? 20 : 5
  for (let k = 0; k <= 1000; k++) {
    if (k % 20 === 0) {
      mj.mj_forward(model, data)
      const q = Array.from(data.qpos as Float64Array)
      const s = Array.from(data.sensordata as Float64Array)
      frames.push({
        time: data.time,
        values: measure(lesson, q, s),
        sites: Array.from(data.site_xpos as Float64Array),
        // The two grippers are the last two bodies in twoTurnsXml.
        rotations:
          lesson === "great-circle"
            ? Array.from((data.xmat as Float64Array).slice(-18))
            : [],
      })
    }
    if (k === 1000) break
    // Computed torque control with a proportional position term and viscous
    // damping. After initialization only the solver changes position/velocity.
    for (let i = 0; i < goal.length; i++) {
      const later = lesson === "great-circle" && i === 0 && k < 500
      const target = later ? 0 : goal[i]!
      data.qacc[i] = 100 * (target - data.qpos[i]!) - kd * data.qvel[i]!
    }
    mj.mj_inverse(model, data)
    data.qfrc_applied.set(data.qfrc_inverse)
    mj.mj_step(model, data)
  }
  return frames
}

export type ArmFrame = ReturnType<typeof armFrames>[number]
