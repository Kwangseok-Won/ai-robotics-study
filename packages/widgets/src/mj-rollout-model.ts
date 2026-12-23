/**
 * Rollouts of a four-legged robot in the MuJoCo WebAssembly module: every candidate starts
 * from the same standing state and gets its own joint targets for 0.4 s.
 *
 * The robot is a plain model of this lesson, about as large as the one in arXiv:2409.10469:
 * a trunk, four legs with three joints each and four feet that press on the floor. The
 * noise, the knots and the number of steps are those of the paper and its code.
 */

import type { MainModule, MjData, MjModel } from "@mujoco/mujoco"
import { gaussian, throughKnots } from "@workspace/kinematics/cart-pole-mppi"

/** Seconds per step and steps per rollout. */
export const STEP = 0.01
export const STEPS = 40
/** The controller of the paper sends a command this often, in milliseconds. */
export const PERIOD_MS = 10

const THIGH = 0.21
const legs = [
  ["front-left", 0.19, 0.05],
  ["front-right", 0.19, -0.05],
  ["rear-left", -0.19, 0.05],
  ["rear-right", -0.19, -0.05],
] as const

const leg = ([name, x, y]: (typeof legs)[number]) => {
  const out = Math.sign(y) * 0.08
  return `<body pos="${x} ${y} 0">
        <joint name="${name}-hip" axis="1 0 0"/>
        <geom fromto="0 0 0 0 ${out} 0" size="0.03" mass="0.6"/>
        <body pos="0 ${out} 0">
          <joint name="${name}-thigh" axis="0 1 0"/>
          <geom fromto="0 0 0 0 0 -${THIGH}" size="0.018" mass="0.9"/>
          <site name="${name}-thigh"/>
          <body pos="0 0 -${THIGH}">
            <joint name="${name}-calf" axis="0 1 0"/>
            <geom fromto="0 0 0 0 0 -${THIGH}" size="0.012" mass="0.15"/>
            <site name="${name}-knee"/>
            <geom name="${name}-foot" type="sphere" size="0.022" pos="0 0 -${THIGH}" mass="0.05" contype="1" friction="0.8"/>
            <site name="${name}-foot" pos="0 0 -${THIGH}"/>
          </body>
        </body>
      </body>`
}

const joints = legs.flatMap(([name]) =>
  ["hip", "thigh", "calf"].map((part) => `${name}-${part}`)
)
/** Hip, thigh and calf of a standing leg, in radians. */
const stance = [0, 0.8, -1.6]
const standing = legs.flatMap(() => stance)

export const quadrupedXml = `<mujoco model="quadruped">
  <option timestep="${STEP}" cone="pyramidal"/>
  <default>
    <joint damping="1" armature="0.01"/>
    <geom type="capsule" contype="0" conaffinity="0"/>
    <position kp="60" kv="1"/>
  </default>
  <worldbody>
    <geom name="floor" type="plane" size="3 3 0.1" conaffinity="1"/>
    <body name="trunk" pos="0 0 0.32">
      <freejoint/>
      <geom type="box" size="0.19 0.05 0.045" mass="5.5"/>
      ${legs.map(leg).join("\n      ")}
    </body>
  </worldbody>
  <actuator>
    ${joints.map((name) => `<position joint="${name}"/>`).join("\n    ")}
  </actuator>
  <keyframe>
    <key qpos="0 0 0.32 1 0 0 0 ${standing.join(" ")}" ctrl="${standing.join(" ")}"/>
  </keyframe>
</mujoco>`

/** Side view of one pose: x and z of the points of each leg, and of the two trunk ends. */
export interface Pose {
  legs: [number, number][][]
  trunk: [number, number][]
}

/** How far ahead the middle of the trunk is, in metres. */
export const forward = ({ trunk: [front, rear] }: Pose) =>
  (front![0] + rear![0]) / 2

/** Standard deviation of the targets at a knot, in radians: walk_hw.yml of the authors. */
const spread = [0.06, 0.1, 0.1]

/** Where the noise goes: the cubic of the paper, or its comparison "Direct" in Fig. 6. */
export type Drawing = "knots" | "every step"

export type Rollouts = ReturnType<typeof createRollouts>

export function createRollouts(mj: MainModule) {
  const model: MjModel = mj.MjModel.from_xml_string(quadrupedXml)
  let data: MjData
  try {
    data = new mj.MjData(model)
  } catch (error) {
    model.delete()
    throw error
  }
  // Let the robot settle on its feet for 2 s before the first plan.
  mj.mj_resetDataKeyframe(model, data, 0)
  for (let i = 0; i < 2 / STEP; i++) mj.mj_step(model, data)
  const start = {
    time: data.time,
    qpos: Float64Array.from(data.qpos),
    qvel: Float64Array.from(data.qvel),
    warm: Float64Array.from(data.qacc_warmstart),
  }
  const contacts = data.ncon

  /**
   * Joint targets of one candidate, one row of 12 per step. The noise of each joint goes to
   * four knots that a cubic joins, or anew to every step.
   */
  function targets(normal: () => number, way: Drawing) {
    const columns = standing.map((angle, i) => {
      const noisy = () => angle + spread[i % 3]! * normal()
      return way === "every step"
        ? Array.from({ length: STEPS }, noisy)
        : throughKnots([noisy(), noisy(), noisy(), noisy()])
    })
    return Array.from({ length: STEPS }, (_, k) =>
      Float64Array.from(columns, (column) => column[k]!)
    )
  }

  function roll(plan: Float64Array[]) {
    data.time = start.time
    data.qpos.set(start.qpos)
    data.qvel.set(start.qvel)
    data.qacc_warmstart.set(start.warm)
    for (const row of plan) {
      data.ctrl.set(row)
      mj.mj_step(model, data)
    }
  }

  function pose(): Pose {
    mj.mj_forward(model, data)
    const sites = data.site_xpos
    const site = (i: number): [number, number] => [
      sites[3 * i]!,
      sites[3 * i + 2]!,
    ]
    const drawn = legs.map((_, i) => [
      site(3 * i),
      site(3 * i + 1),
      site(3 * i + 2),
    ])
    return { legs: drawn, trunk: [drawn[0]![0]!, drawn[2]![0]!] }
  }

  return {
    contacts,
    degrees: model.nv,
    /** Where the robot stands before the rollouts. */
    standing() {
      roll([])
      return pose()
    },
    /** The last pose of each candidate. */
    run(count: number, seed: number, way: Drawing = "knots") {
      const normal = gaussian(seed)
      return Array.from({ length: count }, () => {
        roll(targets(normal, way))
        return pose()
      })
    },
    /** Median time of this many rollouts on this device, in milliseconds. */
    time(count: number) {
      const normal = gaussian(1)
      const plans = Array.from({ length: count }, () =>
        targets(normal, "knots")
      )
      const times: number[] = []
      const begin = performance.now()
      do {
        const from = performance.now()
        for (const plan of plans) roll(plan)
        times.push(performance.now() - from)
      } while (performance.now() - begin < 250)
      return times.sort((a, b) => a - b)[times.length >> 1]!
    },
    dispose() {
      data.delete()
      model.delete()
    },
  }
}
