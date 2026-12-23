import type { MainModule } from "@mujoco/mujoco"
import {
  ARM,
  forward,
  gap,
  postureToward,
  type Point,
} from "@workspace/kinematics/arm-triangles"
import type { Sim } from "./mj-shared"

const DEG = Math.PI / 180
const TIMESTEP = 0.002
const STEPS_PER_FRAME = 10
/** Seconds between two frames of the drawing. */
export const FRAME = STEPS_PER_FRAME * TIMESTEP
/** The servos get their commands on a ramp of MOVE seconds and then hold them. */
export const MOVE = 1
const HOLD = 1
export const LAST = Math.round((MOVE + HOLD) / FRAME)

export const { l1, l2 } = ARM
/** The cup of the first exercise: 0.40 m from the shoulder in the direction 30 degrees. */
export const CUP_DISTANCE = 0.4
export const CUP_DIRECTION = 30 * DEG
export const cup: Point = [
  CUP_DISTANCE * Math.cos(CUP_DIRECTION),
  CUP_DISTANCE * Math.sin(CUP_DIRECTION),
]
/** Stiffness of both position servos in N m / rad. */
export const KP = 20
export const UPPER_RADIUS = 0.012
export const FORE_RADIUS = 0.009
export const POST_RADIUS = 0.015
/** The post stands 0.20 m from the shoulder, 26 degrees to one side of the cup. */
const POST_DISTANCE = 0.2
const POST_ASIDE = 26 * DEG

export type Side = "righty" | "lefty"

/** Where the post stands when it is in the way of the elbow on this side. */
export function postAt(side: Side): Point {
  const direction =
    CUP_DIRECTION + (side === "lefty" ? POST_ASIDE : -POST_ASIDE)
  return [
    POST_DISTANCE * Math.cos(direction),
    POST_DISTANCE * Math.sin(direction),
  ]
}

/** The joint angles that the formulas of page 220 give for the cup. */
export const target = (side: Side) =>
  postureToward(l1, l2, CUP_DISTANCE, CUP_DIRECTION, side)

// Both joints turn about vertical axes, so gravity does not load the servos. The arm lies
// 3 cm above the table and starts stretched out towards the cup.
export const trianglesXml = `<mujoco model="two postures and a post">
  <option timestep="${TIMESTEP}" integrator="implicitfast"/>
  <default><geom friction="0.3"/></default>
  <worldbody>
    <body name="post" pos="0 0 0.03">
      <geom name="post" type="cylinder" size="${POST_RADIUS} 0.05" mass="0.2"/>
      <site name="post"/>
    </body>
    <body pos="0 0 0.03">
      <joint name="shoulder" axis="0 0 1"/>
      <geom name="upper arm" type="capsule" fromto="0 0 0 ${l1} 0 0" size="${UPPER_RADIUS}" mass="0.6"/>
      <body pos="${l1} 0 0">
        <joint name="elbow" axis="0 0 1"/>
        <geom name="forearm" type="capsule" fromto="0 0 0 ${l2} 0 0" size="${FORE_RADIUS}" mass="0.4"/>
      </body>
    </body>
  </worldbody>
  <actuator>
    <position joint="shoulder" kp="${KP}" kv="2"/>
    <position joint="elbow" kp="${KP}" kv="1"/>
  </actuator>
  <sensor>
    <force site="post"/>
  </sensor>
</mujoco>`

/**
 * Position servos turn the arm from the stretched posture to the righty or lefty angles
 * while a post stands in the way of the elbow on the side `blocked`.
 */
export function reachCup(
  mj: MainModule,
  { model, data }: Sim,
  side: Side,
  blocked: Side
) {
  const post = mj.mj_name2id(model, mj.mjtObj.mjOBJ_BODY.value, "post")
  const place = postAt(blocked)
  model.body_pos[3 * post] = place[0]
  model.body_pos[3 * post + 1] = place[1]
  mj.mj_resetData(model, data)
  const start = [CUP_DIRECTION, 0]
  const goal = target(side)
  const end = [goal.theta1, goal.theta2]
  data.qpos.set(start)
  const samples = []
  const steps = LAST * STEPS_PER_FRAME
  for (let k = 0; k <= steps; k++) {
    const part = Math.min(1, (k * TIMESTEP) / MOVE)
    const command = start.map((q, i) => q + part * (end[i]! - q))
    data.ctrl.set(command)
    // The first half of a step computes positions and sensors for the state before it.
    mj.mj_forward(model, data)
    if (k % STEPS_PER_FRAME === 0) {
      const [theta1, theta2] = Array.from(data.qpos as ArrayLike<number>) as [
        number,
        number,
      ]
      const [fx, fy] = data.sensordata as Float64Array
      const { elbow, hand } = forward(l1, l2, { theta1, theta2 })
      samples.push({
        time: k * TIMESTEP,
        theta1,
        theta2,
        command,
        elbow,
        hand,
        /** Distance between the hand and the cup in metres. */
        miss: gap(hand, cup),
        /** Size of the force between the post and the arm in newtons. */
        force: Math.hypot(fx!, fy!),
        /** Torque of the shoulder servo in N m. */
        torque: data.qfrc_actuator[0] as number,
      })
    }
    if (k < steps) mj.mj_step(model, data)
  }
  return { samples, goal, post: place }
}

export const trianglesRow = ({
  time,
  miss,
  force,
  theta1,
  theta2,
}: ReturnType<typeof reachCup>["samples"][number]) => [
  time,
  100 * miss,
  force,
  theta1 / DEG,
  theta2 / DEG,
]
