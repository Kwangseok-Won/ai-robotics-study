import type { MainModule } from "@mujoco/mujoco"
import {
  CELL,
  cellIndex,
  pullPush,
  settle,
  uRoom,
} from "@workspace/kinematics/harmonic-potential"
import type { Sim } from "./mj-shared"

export type MapKind = "pull" | "mean"

export const ROOM = uRoom()
/** Side of the room in metres. */
export const SIDE = ROOM.size * CELL
export const BALL = 0.1
/** The largest force on the ball in newtons, and the damping in N s/m. */
export const FORCE = 2
export const DAMPING = 2
/** Within this distance of the goal a spring takes over, so that the ball can stop. */
export const NEAR = 2 * CELL
const STEP = 0.005
/** Physics steps between two samples. */
const SAMPLE = 40
export const LAST = 125
export const SAMPLE_SECONDS = STEP * SAMPLE

/** Middle of a cell in metres. */
export const middle = ([x, y]: readonly [number, number]) =>
  [(x + 0.5) * CELL, (y + 0.5) * CELL] as const
export const START = middle(ROOM.start)
export const GOAL = middle(ROOM.goal)

/** Walls as boxes: [centre x, centre y, half width, half height] in metres. */
export const WALLS: [number, number, number, number][] = (
  [
    [0, 0, 39, 0],
    [0, 39, 39, 39],
    [0, 0, 0, 39],
    [39, 0, 39, 39],
    [24, 12, 24, 27],
    [14, 12, 24, 12],
    [14, 27, 24, 27],
  ] as const
).map(([x0, y0, x1, y1]) => [
  ((x0 + x1 + 1) * CELL) / 2,
  ((y0 + y1 + 1) * CELL) / 2,
  ((x1 - x0 + 1) * CELL) / 2,
  ((y1 - y0 + 1) * CELL) / 2,
])

/** A ball on two slide joints in a room without gravity. The force comes from the map. */
export const roomXml = `<mujoco>
  <option timestep="${STEP}" gravity="0 0 0"/>
  <worldbody>
${WALLS.map(([x, y, w, h]) => `    <geom type="box" pos="${x} ${y} 0" size="${w} ${h} 0.2"/>`).join("\n")}
    <body name="ball" pos="${START[0]} ${START[1]} 0">
      <joint name="x" type="slide" axis="1 0 0" damping="${DAMPING}"/>
      <joint name="y" type="slide" axis="0 1 0" damping="${DAMPING}"/>
      <geom type="sphere" size="${BALL}" mass="1" condim="1"/>
    </body>
  </worldbody>
</mujoco>`

/** The slope of a table in every cell by central differences, per metre. */
function slopes(field: Float64Array, wallValue: (own: number) => number) {
  const { size, wall } = ROOM
  const gx = new Float64Array(field.length)
  const gy = new Float64Array(field.length)
  for (let y = 1; y < size - 1; y++)
    for (let x = 1; x < size - 1; x++) {
      const i = cellIndex(ROOM, [x, y])
      if (wall[i]) continue
      const value = (j: number) => (wall[j] ? wallValue(field[i]!) : field[j]!)
      gx[i] = (value(i + 1) - value(i - 1)) / (2 * CELL)
      gy[i] = (value(i + size) - value(i - size)) / (2 * CELL)
    }
  return { gx, gy }
}

let tables: Record<MapKind, ReturnType<typeof slopes>> | undefined
/** Computed at the first run, because the mean map takes 1922 sweeps. */
const table = (kind: MapKind) =>
  (tables ??= {
    // A wall cell of the pull and push map holds no number: no slope towards it.
    pull: slopes(pullPush(ROOM), (own) => own),
    // A wall cell of the mean map holds 1.
    mean: slopes(settle(ROOM).field, () => 1),
  })[kind]

/** The slope of the map at a point in metres, between the middles of four cells. */
export function slopeAt(kind: MapKind, x: number, y: number) {
  const { gx, gy } = table(kind)
  const limit = ROOM.size - 1
  const u = Math.min(limit, Math.max(0, x / CELL - 0.5))
  const v = Math.min(limit, Math.max(0, y / CELL - 0.5))
  const i = Math.min(limit - 1, Math.floor(u))
  const j = Math.min(limit - 1, Math.floor(v))
  const a = u - i
  const b = v - j
  const mix = (g: Float64Array) => {
    const at = (dx: number, dy: number) => g[cellIndex(ROOM, [i + dx, j + dy])]!
    return (
      (1 - a) * (1 - b) * at(0, 0) +
      a * (1 - b) * at(1, 0) +
      (1 - a) * b * at(0, 1) +
      a * b * at(1, 1)
    )
  }
  return [mix(gx), mix(gy)] as const
}

/**
 * The force on the ball in newtons. The pull and push map gives its own downhill slope,
 * capped at FORCE. The slope of the mean map is about 0.00003 per metre at the start,
 * so there the force has the size FORCE and only the direction of the slope.
 */
export function forceAt(kind: MapKind, x: number, y: number) {
  const [gx, gy] = slopeAt(kind, x, y)
  const size = Math.sqrt(gx * gx + gy * gy)
  if (kind === "mean") {
    const dx = GOAL[0] - x
    const dy = GOAL[1] - y
    const away = Math.sqrt(dx * dx + dy * dy)
    if (away < NEAR) return [(FORCE * dx) / NEAR, (FORCE * dy) / NEAR] as const
    return size === 0
      ? ([0, 0] as const)
      : ([(-FORCE * gx) / size, (-FORCE * gy) / size] as const)
  }
  const scale = size > FORCE ? FORCE / size : 1
  return [-gx * scale, -gy * scale] as const
}

export function rollBall(
  mj: MainModule,
  { model, data }: Sim,
  kind: MapKind,
  mass: number
) {
  const ball = mj.mj_name2id(model, mj.mjtObj.mjOBJ_BODY.value, "ball")
  model.body_mass[ball] = mass
  // MuJoCo keeps the inertia of each joint from the last compile until this call.
  mj.mj_setConst(model, data)
  mj.mj_resetData(model, data)
  let length = 0
  let nearest = wallGap(...START)
  const samples = Array.from({ length: LAST + 1 }, (_, i) => {
    if (i > 0)
      for (let j = 0; j < SAMPLE; j++) {
        const [fx, fy] = forceAt(
          kind,
          START[0] + data.qpos[0]!,
          START[1] + data.qpos[1]!
        )
        data.qfrc_applied[0] = fx
        data.qfrc_applied[1] = fy
        mj.mj_step(model, data)
        const speed = Math.sqrt(
          data.qvel[0]! * data.qvel[0]! + data.qvel[1]! * data.qvel[1]!
        )
        length += speed * STEP
        nearest = Math.min(
          nearest,
          wallGap(START[0] + data.qpos[0]!, START[1] + data.qpos[1]!)
        )
      }
    const x = START[0] + data.qpos[0]!
    const y = START[1] + data.qpos[1]!
    const [fx, fy] = forceAt(kind, x, y)
    const dx = GOAL[0] - x
    const dy = GOAL[1] - y
    return {
      time: i * SAMPLE_SECONDS,
      x,
      y,
      fx,
      fy,
      speed: Math.sqrt(
        data.qvel[0]! * data.qvel[0]! + data.qvel[1]! * data.qvel[1]!
      ),
      away: Math.sqrt(dx * dx + dy * dy),
      length,
      /** Smallest gap between the ball and a wall so far, in metres. */
      nearest,
    }
  })
  return samples
}

/** Gap between the surface of the ball at (x, y) and the nearest wall, in metres. */
export function wallGap(x: number, y: number): number {
  let gap = Infinity
  for (const [cx, cy, w, h] of WALLS) {
    const dx = Math.max(0, Math.abs(x - cx) - w)
    const dy = Math.max(0, Math.abs(y - cy) - h)
    gap = Math.min(gap, Math.sqrt(dx * dx + dy * dy) - BALL)
  }
  return gap
}

export type Sample = ReturnType<typeof rollBall>[number]

export const ballRow = ({ time, away, speed, fx, fy, length }: Sample) => [
  time,
  away,
  speed,
  Math.sqrt(fx * fx + fy * fy),
  length,
]
