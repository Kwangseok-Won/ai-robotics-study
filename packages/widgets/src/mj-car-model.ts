import type { MainModule } from "@mujoco/mujoco"
import {
  FRONT_OVERHANG,
  HALF_WIDTH,
  REAR_OVERHANG,
  STEER_DELAY,
  STEER_LAG,
  TICK,
  TRACK,
  WHEELBASE,
  WHEEL_RADIUS,
  WHEEL_WIDTH,
  aimAt,
  cornerPath,
  curvatureFor,
  pursue,
  wheelAngles,
} from "@workspace/kinematics/pure-pursuit"
import type { Sim } from "./mj-shared"

const RADIUS = 10
export const road = cornerPath(20, RADIUS, 25)
export const LOOKAHEAD = 8
/** Two control ticks between two frames of the drawing. */
export const FRAME = 2 * TICK
const TIMESTEP = TICK / 10
const GRAVITY = 9.81

const length = REAR_OVERHANG + WHEELBASE + FRONT_OVERHANG
const middle = length / 2 - REAR_OVERHANG
const tire = `type="ellipsoid" size="${WHEEL_RADIUS} ${WHEEL_WIDTH / 2} ${WHEEL_RADIUS}" mass="20"`
const sides = [
  ["left", TRACK / 2],
  ["right", -TRACK / 2],
] as const

// The body frame sits on the rear axle, like base_link. The chassis hits nothing: only
// the tires touch the ground. The rear wheels share one motor through a differential.
export const carXml = `<mujoco model="car on a corner">
  <option timestep="${TIMESTEP}" gravity="0 0 -${GRAVITY}" cone="elliptic" integrator="implicitfast"/>
  <worldbody>
    <geom type="plane" size="0 0 1"/>
    <body name="car" pos="0 0 ${WHEEL_RADIUS}">
      <freejoint/>
      <geom type="box" pos="${middle} 0 0.25" size="${length / 2} ${HALF_WIDTH} 0.35" mass="1400" contype="0" conaffinity="0"/>
      ${sides
        .map(
          ([side, y]) => `<body pos="${WHEELBASE} ${y} 0">
        <inertial pos="0 0 0" mass="1" diaginertia="0.1 0.1 0.1"/>
        <joint name="steer ${side}" axis="0 0 1"/>
        <body><joint name="front ${side}" axis="0 1 0"/><geom ${tire}/></body>
      </body>
      <body pos="0 ${y} 0"><joint name="rear ${side}" axis="0 1 0"/><geom ${tire}/></body>`
        )
        .join("\n      ")}
    </body>
  </worldbody>
  <tendon>
    <fixed name="differential">
      <joint joint="rear left" coef="0.5"/>
      <joint joint="rear right" coef="0.5"/>
    </fixed>
  </tendon>
  <actuator>
    <position joint="steer left" kp="20000" kv="400"/>
    <position joint="steer right" kp="20000" kv="400"/>
    <velocity tendon="differential" kv="2000" forcerange="-1500 1500"/>
  </actuator>
</mujoco>`

/** Friction coefficient that keeps a car on the corner: centripetal over gravity. */
export const neededFriction = (speed: number) => speed ** 2 / (RADIUS * GRAVITY)

/** Fastest turn in rad/s that friction allows at this speed in m/s. */
export const fastestTurn = (speed: number, mu: number) => (mu * GRAVITY) / speed

/**
 * The controller of pure-pursuit.ts steers the four-wheeled car. The front wheels get the
 * dead time and the lag of Autoware's planning simulator before the servos turn them.
 */
export function driveCar(
  mj: MainModule,
  { model, data }: Sim,
  speed: number,
  mu: number
) {
  const { samples: ideal } = pursue(road, { speed, lookahead: LOOKAHEAD })
  for (let i = 0; i < model.ngeom; i++) model.geom_friction[3 * i] = mu
  mj.mj_resetData(model, data)
  // Settle on the tires, then start at full speed with rolling wheels.
  for (let i = 0; i < 200; i++) mj.mj_step(model, data)
  data.qvel[0] = speed
  for (const axle of ["front", "rear"])
    for (const [side] of sides) {
      const joint = mj.mj_name2id(
        model,
        mj.mjtObj.mjOBJ_JOINT.value,
        `${axle} ${side}`
      )
      data.qvel[model.jnt_dofadr[joint]] = speed / WHEEL_RADIUS
    }

  const waiting = Array<number>(Math.round(STEER_DELAY / TICK)).fill(0)
  const samples = []
  const end = road.at(-1)!.s - speed * TICK
  let steer = 0
  let near = 0
  let lost = false
  for (let k = 0; ; k++) {
    const [x, y, , w, i, j, l] = data.qpos as number[]
    const phi = Math.atan2(2 * (w! * l! + i! * j!), 1 - 2 * (j! ** 2 + l! ** 2))
    const pose = { x: x!, y: y!, phi }
    const aim = aimAt(road, pose, speed, LOOKAHEAD, near)
    if (!aim) {
      lost = true
      break
    }
    near = aim.near
    if (k % 2 === 0) {
      const forward: number =
        Math.cos(phi) * data.qvel[0] + Math.sin(phi) * data.qvel[1]
      const turning: number = data.qvel[5]
      samples.push({
        ...pose,
        t: k * TICK,
        steer,
        speed: forward,
        error: aim.error,
        /** Turn rate of the simulated car, and by equation (13.16), in rad/s. */
        turning,
        expected: forward * curvatureFor(steer),
        ideal: ideal[Math.min(k, ideal.length - 1)]!,
      })
    }
    if (road[near]!.s >= end) break
    waiting.push(aim.command)
    const command = waiting.shift()!
    for (let step = 0; step < TICK / TIMESTEP; step++) {
      steer += (command - steer) * (1 - Math.exp(-TIMESTEP / STEER_LAG))
      data.ctrl.set([...wheelAngles(curvatureFor(steer)), speed / WHEEL_RADIUS])
      mj.mj_step(model, data)
    }
  }
  return { samples, lost, ideal }
}

const DEG = Math.PI / 180

export function carRow({
  t,
  turning,
  expected,
  error,
  steer,
}: ReturnType<typeof driveCar>["samples"][number]) {
  return [
    t,
    Math.abs(expected - turning) / DEG,
    turning / DEG,
    expected / DEG,
    error,
    steer / DEG,
  ]
}
