import type { MainModule } from "@mujoco/mujoco"
import {
  LANDMARKS,
  threeRangeFix,
  twoRangeFix,
  type Point,
} from "@workspace/kinematics/triangulation"
import type { Sim } from "./mj-shared"

const STEP = 0.002
/** Physics steps between two measurements. */
const SAMPLE = 50
export const LAST = 80
export const SAMPLE_SECONDS = STEP * SAMPLE
/** Radius of the robot and of the pillars. The distance sensors measure between surfaces. */
export const RADIUS = 0.1
/** Standard deviation of the noise that is added to each distance. */
export const NOISE = 0.05
export const START: Point = [0.5, 1.5]
export const GOALS = { stay: [3.5, 1.5], cross: [3.5, -1.5] } as const
export type Route = keyof typeof GOALS

/**
 * The robot is a ball on two slide joints that position servos pull along a straight path. Three
 * distance sensors measure from its surface to the surface of each pillar.
 */
export const rangingXml = `<mujoco>
  <option timestep="${STEP}" gravity="0 0 0"/>
  <worldbody>
    ${LANDMARKS.map(
      ([x, y], i) =>
        `<geom name="pillar${i + 1}" type="sphere" size="${RADIUS}" pos="${x} ${y} 0" contype="0" conaffinity="0"/>`
    ).join("\n    ")}
    <body pos="${START[0]} ${START[1]} 0">
      <joint name="x" type="slide" axis="1 0 0"/>
      <joint name="y" type="slide" axis="0 1 0"/>
      <geom name="robot" type="sphere" size="${RADIUS}" mass="1" contype="0" conaffinity="0"/>
    </body>
  </worldbody>
  <actuator>
    <position joint="x" kp="400" kv="40"/>
    <position joint="y" kp="400" kv="40"/>
  </actuator>
  <sensor>
    ${LANDMARKS.map(
      (_, i) => `<distance geom1="robot" geom2="pillar${i + 1}" cutoff="20"/>`
    ).join("\n    ")}
  </sensor>
</mujoco>`

/** The same numbers in every browser: mulberry32 and a sum of twelve uniform numbers. */
function noiseSource(seed: number) {
  let state = seed
  const uniform = () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return () => {
    let sum = -6
    for (let i = 0; i < 12; i++) sum += uniform()
    return sum
  }
}

/**
 * Drives the robot from START to the goal of the route and fixes its position ten times a second
 * from the distances to two or three pillars. With two pillars the robot takes the crossing above
 * the line through them, because it started there.
 */
export function driveAndRange(
  mj: MainModule,
  { model, data }: Sim,
  route: Route,
  pillars: 2 | 3,
  noise: number
) {
  mj.mj_resetData(model, data)
  const normal = noiseSource(20261223)
  const goal = GOALS[route]
  let worst = 0
  const samples = Array.from({ length: LAST + 1 }, (_, i) => {
    if (i > 0)
      for (let j = 0; j < SAMPLE; j++) {
        const part = ((i - 1) * SAMPLE + j + 1) / (LAST * SAMPLE)
        data.ctrl[0] = part * (goal[0] - START[0])
        data.ctrl[1] = part * (goal[1] - START[1])
        mj.mj_step(model, data)
      }
    // The sensors of a step belong to the state before it, so compute them again.
    mj.mj_forward(model, data)
    const robot: Point = [START[0] + data.qpos[0], START[1] + data.qpos[1]]
    // Every sample draws three numbers, so that the third pillar changes no other distance.
    const distances = Array.from(data.sensordata as Float64Array).map(
      (gap) => gap + 2 * RADIUS + noise * normal()
    )
    const fix =
      pillars === 3
        ? threeRangeFix(distances)
        : twoRangeFix(LANDMARKS[1]![0], distances[0]!, distances[1]!)
    const error = fix
      ? Math.hypot(fix[0] - robot[0], fix[1] - robot[1])
      : Number.NaN
    if (fix) worst = Math.max(worst, error)
    return { time: i * SAMPLE_SECONDS, robot, distances, fix, error, worst }
  })
  return samples
}

export type RangeSample = ReturnType<typeof driveAndRange>[number]

export const rangeRow = ({ time, robot, fix, error }: RangeSample) => [
  time,
  fix ? 100 * error : 0,
  robot[0],
  robot[1],
  fix ? fix[0] : 0,
  fix ? fix[1] : 0,
]
