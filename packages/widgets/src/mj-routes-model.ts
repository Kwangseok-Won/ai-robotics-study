import type { MainModule } from "@mujoco/mujoco"
import {
  CUPBOARD_FLOOR,
  FEW_TURNS,
  MANY_TURNS,
  routeAround,
  turnsOf,
  type Cell,
  type Join,
} from "@workspace/kinematics/graph-routes-floor"
import type { Sim } from "./mj-shared"

export const CELL = 0.3
const ROWS = 6
const COLUMNS = 8
export const ROOM = { x: (COLUMNS * CELL) / 2, y: (ROWS * CELL) / 2 }
/** Middle of the cupboard and half its width: one big cell. */
export const BLOCK = { x: -CELL, y: 0, half: CELL }
/** Half the side of the square body: its corners stay within half a cell when it turns. */
export const HALF = 0.1
const HALF_TRACK = 0.08
const RADIUS = 0.04
/** The rim of a wheel gains or loses at most this speed in m/s per second. */
export const ACCELERATION = 0.5
/** The simulated robot plans to brake a little more gently than it could. */
const BRAKE = 0.9 * ACCELERATION
const TIMESTEP = 0.005
/** Time between two frames of the drawing. */
export const FRAME = 0.1

export type Spot = readonly [number, number]
/** Middle of a small cell in metres, x to the right and y up. */
export const spotOf = ([row, column]: Cell): Spot => [
  (column - (COLUMNS - 1) / 2) * CELL,
  ((ROWS - 1) / 2 - row) * CELL,
]
const corners = (joins: readonly Join[]) =>
  turnsOf(routeAround(CUPBOARD_FLOOR, joins)[0]!).map(spotOf)
/** Corners of two routes through the same 44 cells. */
export const routes = { few: corners(FEW_TURNS), many: corners(MANY_TURNS) }

const wall = (x: number, y: number, a: number, b: number) =>
  `<geom type="box" pos="${x} ${y} 0.05" size="${a} ${b} 0.05"/>`

// Two driven wheels in the middle of the body and two casters without friction.
export const robotXml = `<mujoco model="robot that sweeps a floor">
  <option timestep="${TIMESTEP}" cone="elliptic" integrator="implicitfast"/>
  <worldbody>
    <geom type="plane" size="0 0 1"/>
    ${wall(-ROOM.x - 0.02, 0, 0.02, ROOM.y)}
    ${wall(ROOM.x + 0.02, 0, 0.02, ROOM.y)}
    ${wall(0, -ROOM.y - 0.02, ROOM.x, 0.02)}
    ${wall(0, ROOM.y + 0.02, ROOM.x, 0.02)}
    ${wall(BLOCK.x, BLOCK.y, BLOCK.half, BLOCK.half)}
    <body pos="0 0 ${RADIUS}">
      <freejoint/>
      <geom type="box" size="${HALF} ${HALF} 0.03" pos="0 0 0.02" mass="3"/>
      <geom type="sphere" size="0.01" pos="0.07 0 -0.03" mass="0.05" condim="1" priority="1"/>
      <geom type="sphere" size="0.01" pos="-0.07 0 -0.03" mass="0.05" condim="1" priority="1"/>
      ${[
        ["left", HALF_TRACK],
        ["right", -HALF_TRACK],
      ]
        .map(
          ([side, y]) =>
            `<body pos="0 ${y} 0"><joint name="${side}" axis="0 1 0" armature="0.005"/><geom type="ellipsoid" size="${RADIUS} 0.01 ${RADIUS}" mass="0.1"/></body>`
        )
        .join("\n      ")}
    </body>
  </worldbody>
  <actuator>
    <velocity joint="left" kv="0.5"/>
    <velocity joint="right" kv="0.5"/>
  </actuator>
</mujoco>`

/** Shortest time for a distance from standstill to standstill. */
export const legTime = (distance: number, speed: number) =>
  distance >= speed ** 2 / ACCELERATION
    ? distance / speed + speed / ACCELERATION
    : 2 * Math.sqrt(distance / ACCELERATION)

/** Time for a quarter turn on the spot: the rims move along a quarter circle. */
export const turnTime = (speed: number) =>
  legTime((HALF_TRACK * Math.PI) / 2, speed)

export const legsOf = (spots: readonly Spot[]) =>
  spots.map(([x, y], i) => {
    const [a, b] = spots[(i + 1) % spots.length]!
    return Math.abs(a - x) + Math.abs(b - y)
  })

/** Time for a closed route by the two formulas. */
export const plannedTime = (spots: readonly Spot[], speed: number) =>
  legsOf(spots).reduce((sum, leg) => sum + legTime(leg, speed), 0) +
  spots.length * turnTime(speed)

export interface Sample {
  t: number
  x: number
  y: number
  phi: number
  /** Metres driven and corners turned so far. */
  metres: number
  turns: number
}

/**
 * Drives a closed route: straight to the next corner, stop, a quarter turn on the spot, stop.
 * Only the pose that the simulation reports decides when the next part begins.
 */
export function sweep(
  mj: MainModule,
  { model, data }: Sim,
  spots: readonly Spot[],
  speed: number
) {
  mj.mj_resetData(model, data)
  data.qpos[0] = spots[0]![0]
  data.qpos[1] = spots[0]![1]
  for (let i = 0; i < 100; i++) mj.mj_step(model, data)

  const samples: Sample[] = []
  let metres = 0
  let turns = 0
  let steps = 0
  const pose = () => {
    const [x, y, , w, i, j, k] = data.qpos as number[]
    return {
      x: x!,
      y: y!,
      phi: Math.atan2(2 * (w! * k! + i! * j!), 1 - 2 * (j! ** 2 + k! ** 2)),
    }
  }
  const step = (left: number, right: number) => {
    const now = pose()
    if (steps % Math.round(FRAME / TIMESTEP) === 0)
      samples.push({ ...now, t: steps * TIMESTEP, metres, turns })
    data.ctrl.set([left / RADIUS, right / RADIUS])
    mj.mj_step(model, data)
    steps++
    metres += Math.hypot(data.qpos[0] - now.x, data.qpos[1] - now.y)
  }
  /**
   * Speeds the rims up to `speed` and brakes in time, until nothing of the distance is left,
   * then waits until the robot stands. `wheels` turns the rim speed into both wheel speeds.
   */
  const run = (
    left: () => number,
    wheels: (rim: number) => [number, number]
  ) => {
    let rim = 0
    for (let rest = left(); rest > 0.0002; rest = left()) {
      rim = Math.min(
        rim + ACCELERATION * TIMESTEP,
        speed,
        Math.sqrt(2 * BRAKE * rest)
      )
      step(...wheels(rim))
    }
    while (
      Math.hypot(data.qvel[0], data.qvel[1]) > 0.01 ||
      HALF_TRACK * Math.abs(data.qvel[5]) > 0.01
    )
      step(0, 0)
  }
  const off = (heading: number) => {
    const { phi } = pose()
    return Math.atan2(Math.sin(heading - phi), Math.cos(heading - phi))
  }

  const count = spots.length
  const headings = spots.map(([x, y], i) => {
    const [a, b] = spots[(i + 1) % count]!
    return Math.atan2(b - y, a - x)
  })
  headings.forEach((heading, i) => {
    const goal = spots[(i + 1) % count]!
    const [c, s] = [Math.cos(heading), Math.sin(heading)]
    run(
      () => c * (goal[0] - data.qpos[0]) + s * (goal[1] - data.qpos[1]),
      (rim) => {
        const aside =
          s * (data.qpos[0] - goal[0]) - c * (data.qpos[1] - goal[1])
        const turn = HALF_TRACK * rim * (20 * aside + 8 * off(heading))
        return [rim - turn, rim + turn]
      }
    )
    const next = headings[(i + 1) % count]!
    const side = Math.sign(off(next))
    run(
      () => HALF_TRACK * side * off(next),
      (rim) => [-side * rim, side * rim]
    )
    turns++
  })
  samples.push({ ...pose(), t: steps * TIMESTEP, metres, turns })
  return samples
}

/** Time, lead of the first robot, and what both have done by then. */
export function raceRow(first: Sample[], second: Sample[], step: number) {
  const a = first[Math.min(step, first.length - 1)]!
  const b = second[Math.min(step, second.length - 1)]!
  const lead = a.metres - b.metres
  return [
    Math.max(a.t, b.t),
    // At the end both robots stand less than a millimetre from the goal.
    Math.abs(lead) < 1e-3 ? 0 : lead,
    a.metres,
    b.metres,
    a.turns,
    b.turns,
  ]
}
