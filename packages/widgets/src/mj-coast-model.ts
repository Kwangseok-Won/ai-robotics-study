import type { MainModule } from "@mujoco/mujoco"
import { sensorReading } from "@workspace/kinematics/gaussian-fields"
import { sensorXml } from "./mj-math-basics-model"
import { axisXml } from "./mj-linear-basics-model"
import { dhXml } from "./mj-dh-model"
import { wristXml } from "./mj-homogeneous-model"
import { fieldXml } from "./mj-field-model"
import { xml as patrolXml } from "./mj-twin-model"
import type { Sim } from "./mj-shared"

// All eight mechanisms have independent hinge axes. Keep the lesson's own
// offsets and sensors. Only the vertical DH plane needs gravity compensation.
const pair = {
  xml: axisXml,
  turns: 0.25,
  seconds: 2,
  label: "센서 축",
  unit: "",
  plane: "xy",
  extent: 1,
}
const field = {
  turns: 1,
  seconds: 2 * Math.PI,
  label: "센서",
  unit: "m",
  plane: "xy",
  extent: 1,
}
export const coasting = {
  "math-basics": {
    xml: sensorXml,
    turns: 0.25,
    seconds: 2,
    label: "표적",
    unit: "m",
    plane: "xy",
    extent: 5,
  },
  "linear-basics": pair,
  "linear-algebra": pair,
  "vector-fields": { ...field, xml: fieldXml(0) },
  "gaussian-vision": { ...field, xml: fieldXml(1) },
  "denavit-hartenberg": {
    xml: dhXml,
    turns: 0.5,
    seconds: 2,
    label: "표식 M",
    unit: "cm",
    plane: "xz",
    extent: 1,
  },
  "homogeneous-transforms": {
    xml: wristXml,
    turns: 0.25,
    seconds: 2,
    label: "도구 끝 Q",
    unit: "cm",
    plane: "xy",
    extent: Math.sqrt(5),
  },
  "robot-digital-twin": {
    xml: patrolXml,
    turns: 1,
    seconds: 40,
    label: "순찰 지점",
    unit: "m",
    plane: "동·북",
    extent: 20,
  },
}
export type CoastLesson = keyof typeof coasting
export type Point = readonly [number, number]

export function coast(
  mj: MainModule,
  { model, data }: Sim,
  lesson: CoastLesson,
  braking: boolean
) {
  const config = coasting[lesson]
  const axes = config === pair
  const unit = config.unit === "cm" ? 100 : 1
  const vertical = config.plane === "xz"
  const dt = config.seconds / 1000
  model.opt.timestep = dt
  model.opt.gravity.fill(0)
  // For a hinge with inertia J, damping J ln(2)/T halves its speed over T.
  for (let i = 0; i < model.nv; i++) {
    model.dof_damping[i] = braking
      ? (model.dof_M0[i] * Math.LN2) / config.seconds
      : 0
  }
  mj.mj_resetData(model, data)
  data.qvel.fill((2 * Math.PI * config.turns) / config.seconds)
  const frames = []
  for (let i = 0; i <= 100; i++) {
    if (i) for (let j = 0; j < 10; j++) mj.mj_step(model, data)
    // Read all sites, axes and velocities at the same, post-integration time.
    mj.mj_forward(model, data)
    const v = data.sensordata
    const project = (a: ArrayLike<number>, idx: number): Point => [
      unit * a[idx]!,
      unit * a[idx + (vertical ? 2 : 1)]!,
    ]
    const origin = project(data.xanchor, 0)
    const end = axes
      ? project(v, 0)
      : project(data.site_xpos, 3 * (model.nsite - 1))
    const second = axes
      ? project(v, 3)
      : model.nsite === 2
        ? project(data.site_xpos, 0)
        : null
    const area = axes ? Math.abs(v[0] * v[4] - v[1] * v[3]) : null
    const reading =
      lesson === "gaussian-vision" || lesson === "vector-fields"
        ? sensorReading(v[0], v[1], v[3], v[4])
        : null
    const speed =
      lesson === "robot-digital-twin" ? Math.hypot(v[0], v[1]) : null
    frames.push({
      time: i * 10 * dt,
      angle: Number(data.qpos[0]),
      omega: Number(data.qvel[0]),
      origin,
      end,
      second,
      area,
      reading,
      speed,
    })
  }
  return frames
}
