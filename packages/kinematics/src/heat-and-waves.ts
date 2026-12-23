/**
 * The heat equation and the wave equation on one row of cells (lesson heat-and-waves).
 *
 * Both rules compute the same quantity for a cell: the sum of its two neighbours minus
 * twice its own value, which is twice "mean of the neighbours minus me".
 *
 *   heat:  u += r (left - 2u + right)                      r = alpha dt / dx^2
 *   wave:  v += C^2 (left - 2u + right), then u += v       C = c dt / dx
 *
 * The heat rule is the explicit scheme of Strang, MIT 18.086 section 5.4, equation (14).
 * The wave rule with v first is the leapfrog scheme of section 5.3, equation (11), written
 * as two lines in the order of the semi-implicit Euler method.
 */

/* --------------------------------- The row --------------------------------- */

/** Cells 0 to 120. The two end cells are held at 0. */
export const CELLS = 121
/** First and last cell of the box of height 1 at the start. */
export const BOX: readonly [number, number] = [58, 62]
/** The cell whose value the first exercise shows. */
export const PROBE = 70

export function startRow(): Float64Array {
  const u = new Float64Array(CELLS)
  for (let i = BOX[0]; i <= BOX[1]; i++) u[i] = 1
  return u
}

/** left - 2u + right for every inner cell, and 0 for the two held end cells. */
export function neighbourDifference(u: Float64Array): Float64Array {
  const d = new Float64Array(u.length)
  for (let i = 1; i < u.length - 1; i++)
    d[i] = u[i - 1]! - 2 * u[i]! + u[i + 1]!
  return d
}

/** The row after 0, 1, ..., steps steps of the heat rule with the ratio r. */
export function heatRows(r: number, steps: number): Float64Array[] {
  let u = startRow()
  const rows = [u]
  for (let n = 0; n < steps; n++) {
    const d = neighbourDifference(u)
    u = u.map((value, i) => value + r * d[i]!)
    rows.push(u)
  }
  return rows
}

export type WaveStart = "rest" | "push"

/**
 * The row after 0, 1, ..., steps steps of the wave rule with the Courant number c.
 * v is the change of u per step. "rest": the row is let go without speed, so v starts
 * half a kick back and the first step gives u + (C^2 / 2)(left - 2u + right).
 * "push": the whole shape moves one cell to the right per step, v = u - (u one cell
 * to the right), which is exact for c = 1.
 */
export function waveRows(
  c: number,
  steps: number,
  start: WaveStart = "rest"
): Float64Array[] {
  let u = startRow()
  const first = neighbourDifference(u)
  let v =
    start === "push"
      ? u.map((value, i) => (i < u.length - 1 ? value - u[i + 1]! : 0))
      : first.map((d) => -0.5 * c * c * d)
  if (start === "push") v[0] = 0
  const rows = [u]
  for (let n = 0; n < steps; n++) {
    const d = neighbourDifference(u)
    v = v.map((value, i) => value + c * c * d[i]!)
    u = u.map((value, i) => value + v[i]!)
    u[0] = 0
    u[u.length - 1] = 0
    rows.push(u)
  }
  return rows
}

export interface RowFacts {
  max: number
  min: number
  /** The largest size of a value, whatever its sign. */
  largest: number
  sum: number
  /** Cell of the largest value (the first one of several). */
  peak: number
  /** How many cells hold more than 0.01. */
  wide: number
}

export function rowFacts(u: Float64Array): RowFacts {
  let max = -Infinity
  let min = Infinity
  let sum = 0
  let peak = 0
  let wide = 0
  u.forEach((value, i) => {
    if (value > max) {
      max = value
      peak = i
    }
    if (value < min) min = value
    sum += value
    if (value > 0.01) wide++
  })
  return { max, min, largest: Math.max(max, -min), sum, peak, wide }
}

/**
 * Width of the heat bump in cells after n steps: the root of its variance. The box of
 * five cells starts with (5^2 - 1) / 12 = 2, and each step adds 2r, like the steps of
 * a random walk.
 */
export const heatWidth = (r: number, steps: number) =>
  Math.sqrt(2 + 2 * r * steps)

/** The same width measured on a row: the standard deviation of the cell numbers. */
export function rowWidth(u: Float64Array): number {
  let sum = 0
  let first = 0
  u.forEach((value, i) => {
    sum += value
    first += value * i
  })
  const mean = first / sum
  let second = 0
  u.forEach((value, i) => {
    second += value * (i - mean) * (i - mean)
  })
  return Math.sqrt(second / sum)
}

/* ------------------------------ The thermal pad ----------------------------- */

/**
 * A pad that starts at 25 C; its motor side is held at 80 C from time 0. The
 * diffusivity is an example value near rubber, chosen for this lesson.
 */
export const PAD = {
  /** Thermal diffusivity in m^2/s. */
  alpha: 1.0e-7,
  /** Cell size in metres. */
  cell: 0.05e-3,
  /** Time step in seconds. */
  step: 6.25e-3,
  start: 25,
  hot: 80,
  /** The temperature whose arrival the exercise times. */
  mark: 50,
} as const

/** r = alpha dt / dx^2 of the pad: 0.25. */
export const PAD_RATIO = (PAD.alpha * PAD.step) / (PAD.cell * PAD.cell)

/** insulated: no heat leaves the far side. housing: the far side is held at 25 C. */
export type FarSide = "insulated" | "housing"

/** Cells across a pad; the nodes are 0 (motor side) to this number (far side). */
export const padCells = (thicknessMm: number) =>
  Math.round((thicknessMm * 1e-3) / PAD.cell)

function padStart(cells: number): Float64Array {
  const u = new Float64Array(cells + 1).fill(PAD.start)
  u[0] = PAD.hot
  return u
}

/** One step of the heat rule across the pad. An insulated end sees its own mirror image. */
export function padStep(u: Float64Array, far: FarSide): Float64Array {
  const last = u.length - 1
  const next = new Float64Array(u.length)
  next[0] = u[0]!
  for (let i = 1; i < last; i++)
    next[i] = u[i]! + PAD_RATIO * (u[i - 1]! - 2 * u[i]! + u[i + 1]!)
  next[last] =
    far === "insulated"
      ? u[last]! + PAD_RATIO * (2 * u[last - 1]! - 2 * u[last]!)
      : PAD.start
  return next
}

/** Frames of the playback, and the time of the last one as alpha t / L^2. */
export const PAD_FRAMES = 160
export const PAD_LAST = 0.8

export interface PadRun {
  /** Seconds of each frame. */
  seconds: number[]
  /** Temperature at every node, for each frame. */
  profiles: Float64Array[]
  /** Node that the exercise watches: the far side, or the middle when the far side is held. */
  watched: number
  /** Physics steps between two frames. */
  stride: number
}

/**
 * The pad from 0 to PAD_LAST L^2 / alpha in PAD_FRAMES frames. The thickness is a
 * multiple of 0.5 mm, so that a whole number of steps lies between two frames.
 */
export function padRun(thicknessMm: number, far: FarSide): PadRun {
  const cells = padCells(thicknessMm)
  const stride = Math.round((PAD_LAST * cells * cells) / PAD_RATIO / PAD_FRAMES)
  let u = padStart(cells)
  const profiles = [u]
  const seconds = [0]
  for (let frame = 1; frame <= PAD_FRAMES; frame++) {
    for (let n = 0; n < stride; n++) u = padStep(u, far)
    profiles.push(u)
    seconds.push(frame * stride * PAD.step)
  }
  return {
    seconds,
    profiles,
    watched: far === "insulated" ? cells : cells / 2,
    stride,
  }
}

/**
 * Seconds until the watched node of the pad passes a temperature, between two steps
 * by a straight line. NaN when it has not come within 3 L^2 / alpha.
 */
export function padCrossing(
  thicknessMm: number,
  far: FarSide,
  level: number = PAD.mark
): number {
  const cells = padCells(thicknessMm)
  const node = far === "insulated" ? cells : cells / 2
  const limit = Math.round((3 * cells * cells) / PAD_RATIO)
  let u = padStart(cells)
  for (let n = 1; n <= limit; n++) {
    const next = padStep(u, far)
    if (next[node]! >= level) {
      const share = (level - u[node]!) / (next[node]! - u[node]!)
      return (n - 1 + share) * PAD.step
    }
    u = next
  }
  return NaN
}

/**
 * The far side of an insulated pad from the series solution of the heat equation, as
 * the share of the jump that is still missing: (T - hot) / (start - hot) at the time
 * fourier = alpha t / L^2.
 */
export function padFarShare(fourier: number, terms = 200): number {
  let sum = 0
  for (let k = 0; k < terms; k++) {
    const odd = 2 * k + 1
    sum +=
      ((k % 2 === 0 ? 4 : -4) / (Math.PI * odd)) *
      Math.exp((-odd * odd * Math.PI * Math.PI * fourier) / 4)
  }
  return sum
}

/** alpha t / L^2 at which the far side of an insulated pad reaches 50 C: 0.3434. */
export function padMarkFourier(): number {
  const target = (PAD.mark - PAD.hot) / (PAD.start - PAD.hot)
  let low = 0.01
  let high = 3
  for (let i = 0; i < 80; i++) {
    const middle = (low + high) / 2
    if (padFarShare(middle) > target) low = middle
    else high = middle
  }
  return low
}

/** The largest stable time step of the heat rule in seconds: dx^2 / (2 alpha). */
export const heatStepLimit = (cell: number, alpha: number) =>
  (cell * cell) / (2 * alpha)

/* --------------------------------- The cable -------------------------------- */

export const CABLE = {
  /** Length in metres. */
  length: 2,
  /** Mass per length in kg/m. */
  density: 0.1,
  /** Height of the bump in metres. */
  height: 0.01,
  /** Length of the bump in metres. */
  bump: 0.2,
  /** The point whose height the exercise shows, in metres from the left end. */
  mark: 1,
} as const

/** Speed of a wave on a string in m/s: c = sqrt(T / mu). */
export const waveSpeed = (tension: number, density: number = CABLE.density) =>
  Math.sqrt(tension / density)

/** The bump as a function of the distance from its top: height cos^2 over 0.2 m. */
export function bumpShape(distance: number): number {
  if (Math.abs(distance) >= CABLE.bump / 2) return 0
  const c = Math.cos((Math.PI * distance) / CABLE.bump)
  return CABLE.height * c * c
}

export type FarEnd = "fixed" | "free"

/**
 * Height of the cable at x metres when the top of the bump has travelled `travelled`
 * metres (c times the time): the shape moving right plus its mirror image coming back
 * from the far end, f(x - ct) + s f(x + ct - 2L) with s = -1 for a fixed end and +1
 * for a free one (d'Alembert, Strang 5.3 equation (4)). Valid until the returning
 * bump meets the left end, that is for travelled <= 2L - bump / 2.
 */
export function cableHeight(x: number, travelled: number, end: FarEnd): number {
  const sign = end === "fixed" ? -1 : 1
  return (
    bumpShape(x - travelled) +
    sign * bumpShape(x + travelled - 2 * CABLE.length)
  )
}

/** Times in seconds at which the top of the bump passes the mark and the far end. */
export function cableTimes(tension: number) {
  const speed = waveSpeed(tension)
  return {
    speed,
    atMark: CABLE.mark / speed,
    atEnd: CABLE.length / speed,
    backAtMark: (2 * CABLE.length - CABLE.mark) / speed,
  }
}

/** The largest stable time step of the wave rule in seconds: dx / c. */
export const waveStepLimit = (cell: number, speed: number) => cell / speed

/* ---------------------------------- Sound ---------------------------------- */

/** Speed of sound in air in m/s at a temperature in degrees Celsius (the linear rule). */
export const soundSpeed = (celsius: number) => 331.5 + 0.6 * celsius

/** Seconds until the echo from a wall at `distance` metres returns. */
export const echoTime = (distance: number, celsius: number) =>
  (2 * distance) / soundSpeed(celsius)

/** The distance that a sensor reports when its program assumes another temperature. */
export const echoReading = (
  distance: number,
  celsius: number,
  assumed: number
) => (soundSpeed(assumed) * echoTime(distance, celsius)) / 2

/* ----------------------------- The three classes ---------------------------- */

export type PdeClass = "elliptic" | "parabolic" | "hyperbolic"

/**
 * Class of A u_xx + 2B u_xy + C u_yy + ... = 0 by the sign of B^2 - AC, the convention
 * of the three Wikipedia articles. b is the half coefficient B of the mixed term.
 */
export function pdeClass(a: number, b: number, c: number): PdeClass {
  const d = b * b - a * c
  return d < 0 ? "elliptic" : d > 0 ? "hyperbolic" : "parabolic"
}
