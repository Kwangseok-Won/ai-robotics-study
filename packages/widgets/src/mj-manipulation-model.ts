import type { MainModule } from "@mujoco/mujoco"
import { CARRIED_BLOCK, carriedBlock } from "@workspace/kinematics/manipulation"
import type { Sim } from "./mj-shared"

/** Metres per length unit of Example 12.9. */
export const UNIT = 0.04
export const RADIUS = 0.4 * UNIT
const G = 9.81
const HAND = 100
const STEP = 0.0005
/** Physics steps between two samples. */
const SAMPLE = 10
export const LAST = 80
export const SAMPLE_SECONDS = STEP * SAMPLE

const [low, , top] = CARRIED_BLOCK.corners.map(([x, y]) => [x * UNIT, y * UNIT])
const half = [(top![0]! - low![0]!) / 2, (top![1]! - low![1]!) / 2]
const place = (x: number, y: number) => `${x} 0 ${y}`
const { lower, upper } = CARRIED_BLOCK

/**
 * The hand is a heavy sled that a force pushes to the left. Its two fingers weigh almost nothing,
 * so their force sensors read the contact forces.
 */
export const carriedXml = `<mujoco>
  <option timestep="${STEP}" gravity="0 0 -${G}" cone="elliptic" impratio="10" integrator="implicitfast"/>
  <worldbody>
    <body name="hand">
      <joint name="hand" type="slide" axis="1 0 0"/>
      <geom type="box" size="0.02 0.02 0.02" pos="0 0.2 0" mass="${HAND}" contype="0" conaffinity="0"/>
      <body pos="${place(lower[0] * UNIT, lower[1] * UNIT - RADIUS)}">
        <geom name="lower" type="sphere" size="${RADIUS}" mass="1e-6" condim="3" solref="0.002 1" solimp="0.99 0.999 0.0001"/>
        <site name="lower"/>
      </body>
      <body pos="${place(upper[0] * UNIT + RADIUS, upper[1] * UNIT)}">
        <geom type="sphere" size="${RADIUS}" mass="1e-6" condim="1" solref="0.002 1" solimp="0.99 0.999 0.0001"/>
        <site name="upper"/>
      </body>
    </body>
    <body>
      <joint name="x" type="slide" axis="1 0 0"/>
      <joint name="z" type="slide" axis="0 0 1"/>
      <joint name="turn" type="hinge" axis="0 -1 0"/>
      <inertial pos="0 0 0" mass="1" diaginertia="0.002 0.005 0.004"/>
      <geom name="block" type="box" size="${half[0]} 0.03 ${half[1]}" pos="${place((low![0]! + top![0]!) / 2, (low![1]! + top![1]!) / 2)}" condim="1" friction="0 0 0"/>
    </body>
  </worldbody>
  <sensor>
    <force site="lower"/>
    <force site="upper"/>
  </sensor>
</mujoco>`

export function carryBlock(
  mj: MainModule,
  { model, data }: Sim,
  acceleration: number,
  mu: number
) {
  const id = (type: "GEOM" | "JOINT", name: string): number =>
    mj.mj_name2id(model, mj.mjtObj[`mjOBJ_${type}`].value, name)
  model.geom_friction[3 * id("GEOM", "lower")] = mu
  mj.mj_resetData(model, data)
  const at = (name: string): number =>
    data.qpos[model.jnt_qposadr[id("JOINT", name)]]
  const push = model.jnt_dofadr[id("JOINT", "hand")]
  // The hand pushes itself and the block.
  data.qfrc_applied[push] = -(HAND + 1) * acceleration * G
  const samples = Array.from({ length: LAST + 1 }, (_, i) => {
    if (i > 0) for (let j = 0; j < SAMPLE; j++) mj.mj_step(model, data)
    const [fx, , fz, ux] = data.sensordata as Float64Array
    return {
      time: i * SAMPLE_SECONDS,
      /** Of the block, seen from the hand. */
      x: at("x") - at("hand"),
      y: at("z"),
      angle: at("turn"),
      hand: at("hand"),
      /** Forces on the block over its weight. */
      friction: fx! / G,
      normal: fz! / G,
      push: -ux! / G,
    }
  })
  return { law: carriedBlock(acceleration, mu), samples }
}

type Run = ReturnType<typeof carryBlock>

export const carryRow = (
  { time, friction, angle }: Run["samples"][number],
  law: Run["law"]
) => [
  time,
  Math.abs(friction - law.friction),
  friction,
  law.friction,
  Math.abs((angle * 180) / Math.PI),
]
