import type { MainModule } from "@mujoco/mujoco"
import {
  CABLE,
  waveSpeed,
  waveStepLimit,
} from "@workspace/kinematics/heat-and-waves"
import type { Sim } from "./mj-shared"

/** Tension of the cable in newtons and stiffness of each piece of string in N/m. */
export const TENSION = 50
export const STIFFNESS = 2000
/** The hand lifts the first bead by HEIGHT for HIT seconds. */
export const HIT = 0.02
export const HEIGHT = CABLE.height
/** Simulated seconds. */
export const SECONDS = 0.2
export const BEAD_COUNTS = [13, 21, 41, 81] as const
/** Time steps in seconds. */
export const TIME_STEPS = [0.00025, 0.0025] as const
/** The two marks between which the speed is measured, in metres. */
export const MARKS = [0.5, 1.5] as const
/** c = sqrt(T / mu) of the cable equation: 22.36 m/s. */
export const FORMULA_SPEED = waveSpeed(TENSION)

export const spacing = (beads: number) => CABLE.length / (beads - 1)
/** The largest stable time step for this spacing: dx / c. */
export const stepLimit = (beads: number) =>
  waveStepLimit(spacing(beads), FORMULA_SPEED)

/**
 * Beads on vertical slide joints, joined by strings. Each string is a spatial tendon
 * with a spring whose rest length is shorter than the spacing, so that it pulls with
 * TENSION when the cable is straight. The first bead follows the hand (a mocap body)
 * and the last one is fixed. No gravity, and MuJoCo's own Euler integrator. The time
 * step is set for each run.
 */
export function chainXml(beads: number): string {
  const dx = spacing(beads)
  const rest = dx - TENSION / STIFFNESS
  const mass = CABLE.density * dx
  let bodies = ""
  let tendons = ""
  for (let i = 0; i < beads; i++) {
    const joint =
      i > 0 && i < beads - 1
        ? `<joint name="j${i}" type="slide" axis="0 0 1"/>`
        : ""
    bodies += `    <body name="b${i}" pos="${i * dx} 0 0"${i === 0 ? ' mocap="true"' : ""}>${joint}<geom type="sphere" size="0.012" mass="${mass}" contype="0" conaffinity="0"/><site name="s${i}"/></body>\n`
    if (i > 0)
      tendons += `    <spatial name="t${i}" stiffness="${STIFFNESS}" springlength="${rest}"><site site="s${i - 1}"/><site site="s${i}"/></spatial>\n`
  }
  return `<mujoco>
  <option timestep="${TIME_STEPS[0]}" gravity="0 0 0" integrator="Euler"/>
  <worldbody>
${bodies}  </worldbody>
  <tendon>
${tendons}  </tendon>
</mujoco>`
}

/** Height of the hand in metres: one smooth lift of 20 ms. */
export const handHeight = (time: number) =>
  time < HIT ? HEIGHT * Math.sin((Math.PI * time) / HIT) ** 2 : 0

export interface Passage {
  /** Seconds at which the bead is highest (lowest for the way back). */
  time: number
  /** Its height in metres then. */
  height: number
}

export interface Sample {
  time: number
  /** Heights of all beads in metres, the hand first and the fixed bead last. */
  heights: number[]
}

export interface Pluck {
  samples: Sample[]
  /** The top of the bump at the two marks on the way out. */
  out: [Passage, Passage]
  /** Metres per second between the two marks. */
  speed: number
  /** The bump at the first mark on its way back from the fixed end. */
  back: Passage
  /** Seconds at which a bead was more than 1 m away, or null. */
  broke: number | null
}

/** The extreme of a series within a time window, refined by a parabola through three samples. */
function extreme(
  times: number[],
  values: number[],
  from: number,
  to: number,
  sign: 1 | -1
): Passage {
  let k = -1
  let top = -Infinity
  values.forEach((value, i) => {
    if (times[i]! >= from && times[i]! <= to && sign * value > top) {
      top = sign * value
      k = i
    }
  })
  if (k <= 0 || k >= values.length - 1)
    return { time: times[Math.max(k, 0)] ?? NaN, height: sign * top }
  const a = sign * values[k - 1]!
  const c = sign * values[k + 1]!
  const shift = (0.5 * (a - c)) / (a - 2 * top + c)
  return {
    time: times[k]! + shift * (times[1]! - times[0]!),
    height: sign * (top - 0.25 * (a - c) * shift),
  }
}

/** Lift the first bead once and follow the chain for SECONDS. One sample per millisecond or per step. */
export function pluck(
  mj: MainModule,
  { model, data }: Sim,
  step: number
): Pluck {
  model.opt.timestep = step
  mj.mj_resetData(model, data)
  const beads = model.nbody - 1
  const count = Math.round(SECONDS / step)
  const stride = Math.max(1, Math.round(0.001 / step))
  const [a, b] = MARKS.map((x) => Math.round(x / spacing(beads))) as [
    number,
    number,
  ]
  const times: number[] = []
  const atA: number[] = []
  const atB: number[] = []
  const samples: Sample[] = []
  let broke: number | null = null
  for (let i = 0; i <= count; i++) {
    const time = i * step
    const hand = handHeight(time)
    data.mocap_pos[2] = hand
    const moving = Array.from(data.qpos as ArrayLike<number>)
    times.push(time)
    atA.push(moving[a - 1]!)
    atB.push(moving[b - 1]!)
    if (i % stride === 0) samples.push({ time, heights: [hand, ...moving, 0] })
    if (moving.some((y) => !Number.isFinite(y) || Math.abs(y) > 1)) {
      broke = time
      if (i % stride !== 0)
        samples.push({ time, heights: [hand, ...moving, 0] })
      break
    }
    mj.mj_step(model, data)
  }
  const c = FORMULA_SPEED
  const first = extreme(times, atA, 0, MARKS[0] / c + 0.03, 1)
  const second = extreme(times, atB, 0, MARKS[1] / c + 0.03, 1)
  const back = extreme(times, atA, 2.5 / c, 3.5 / c + 0.04, -1)
  return {
    samples,
    out: [first, second],
    speed: (MARKS[1] - MARKS[0]) / (second.time - first.time),
    back,
    broke,
  }
}

/** Table row: time in ms and the heights at the two marks in mm. */
export const cableRow =
  (beads: number) =>
  ({ time, heights }: Sample) => [
    time * 1e3,
    heights[Math.round(MARKS[0] / spacing(beads))]! * 1e3,
    heights[Math.round(MARKS[1] / spacing(beads))]! * 1e3,
  ]
