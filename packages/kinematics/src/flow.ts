/**
 * Flow fields read by a sensor that stays and by a sensor that moves.
 *
 * Every quantity comes from one rule. What a sensor reads changes each second by the change
 * at its place plus its own velocity times the slope of the field. A sensor on a post has no
 * velocity and keeps the first part (Eulerian reading); for a sensor that drifts with the flow
 * the sum is the material derivative.
 * Metres and seconds, angles in radians, x to the right and y up unless a comment says more.
 */

export type Vec2 = [number, number]

const FULL_TURN = 2 * Math.PI

/** Reading of a moving sensor per second, split into its two parts. */
export interface Rate {
  /** What changes at the place of the sensor. */
  here: number
  /** What changes because the sensor moves: velocity times slope of the field. */
  moving: number
  total: number
}

/** The rule of the file header for a field with the slope `gradient` and the local rate `here`. */
export function sensorRate(here: number, gradient: Vec2, velocity: Vec2): Rate {
  const moving = velocity[0] * gradient[0] + velocity[1] * gradient[1]
  return { here, moving, total: here + moving }
}

/* ------------------------- A river that changes width ------------------------- */

/** A channel seen from above. Its width changes evenly from `start` to `end`. */
export interface Channel {
  /** Width at x = 0 and at x = length. */
  start: number
  end: number
  length: number
  /** Water that passes each second, per metre of depth: speed times width (m^2/s). */
  flow: number
}

export const river: Channel = { start: 2, end: 1, length: 4, flow: 1 }

export const channelWidth = (x: number, c: Channel = river) =>
  c.start - ((c.start - c.end) * x) / c.length

/** The same amount of water passes every place: speed = flow / width. No time in it. */
export const channelSpeed = (x: number, c: Channel = river) =>
  c.flow / channelWidth(x, c)

/** du/dx, how much faster the water is one metre further. */
export function channelGrowth(x: number, c: Channel = river): number {
  const width = channelWidth(x, c)
  return (c.flow * (c.start - c.end)) / (c.length * width * width)
}

/** u du/dx, what a drifting buoy gains each second. The flow is steady, so this is all. */
export const channelGain = (x: number, c: Channel = river) =>
  channelSpeed(x, c) * channelGrowth(x, c)

/** The flow at any place of the channel; y is measured from the middle line. */
export const channelVelocity = (
  x: number,
  y: number,
  c: Channel = river
): Vec2 => [channelSpeed(x, c), -channelGrowth(x, c) * y]

/** Where a buoy is that started at x = 0 at t = 0. It solves dx/dt = channelSpeed(x). */
export function buoyPlace(t: number, c: Channel = river): number {
  const root = Math.sqrt(
    c.start * c.start - (2 * (c.start - c.end) * c.flow * t) / c.length
  )
  return (2 * c.flow * t) / (c.start + root)
}

/** When that buoy passes x. */
export const buoyArrival = (x: number, c: Channel = river) =>
  (x * (c.start + channelWidth(x, c))) / (2 * c.flow)

/* ------------------------ A room that is being warmed ------------------------ */

/** T = base + slope x + warming t: warmer to the right, and warmer every second (deg C). */
export const room = { base: 18, slope: 0.5, warming: 0.1 } as const

export const roomTemperature = (x: number, t: number) =>
  room.base + room.slope * x + room.warming * t

/** The place x of the line of equal temperature. It wanders to the cold side. */
export const isothermPlace = (temperature: number, t: number) =>
  (temperature - room.base - room.warming * t) / room.slope

/** Speed of that line, 0.2 m/s. A slower robot cannot keep its reading. */
export const isothermSpeed = room.warming / room.slope

const heading = (speed: number, angle: number): Vec2 => [
  speed * Math.cos(angle),
  speed * Math.sin(angle),
]

/** What a robot's thermometer gains per second. Heading 0 points to the warm side. */
export const readingRate = (speed: number, angle: number): Rate =>
  sensorRate(room.warming, [room.slope, 0], heading(speed, angle))

export function robotPlace(
  start: Vec2,
  speed: number,
  angle: number,
  t: number
): Vec2 {
  const [vx, vy] = heading(speed, angle)
  return [start[0] + vx * t, start[1] + vy * t]
}

/** The headings with a constant reading: none, one or two between 0 and a full turn. */
export function steadyHeadings(speed: number): number[] {
  const cosine = -isothermSpeed / speed
  if (!(cosine >= -1)) return []
  const angle = Math.acos(cosine)
  return angle === Math.PI ? [angle] : [angle, FULL_TURN - angle]
}

/* ----------------------- A chimney in a wind that turns ----------------------- */

/** A wind of constant strength, the same everywhere. It starts to the right (t = 0). */
export interface Wind {
  speed: number
  /** Seconds for one counterclockwise turn of its direction; Infinity: it never turns. */
  period: number
}

export const turningWind: Wind = { speed: 2, period: 60 }
export const steadyWind: Wind = { speed: 2, period: Infinity }

const windAngle = (t: number, wind: Wind) => (FULL_TURN * t) / wind.period

/** The direction in which the air goes at the time t. */
export const windAt = (t: number, wind: Wind = turningWind) =>
  heading(wind.speed, windAngle(t, wind))

/** Radius of the circle that a balloon flies: speed over turning rate. */
export const windRadius = (wind: Wind = turningWind) =>
  (wind.speed * wind.period) / FULL_TURN

/**
 * Where a puff is at `now` that left the chimney at the origin at `released`: the
 * integral of the wind over this time, which is exact because the wind has the same
 * value everywhere. The balloon is the puff of released = 0.
 */
export function puffPlace(
  released: number,
  now: number,
  wind: Wind = turningWind
): Vec2 {
  if (wind.period === Infinity) return [wind.speed * (now - released), 0]
  const radius = windRadius(wind)
  const a = windAngle(released, wind)
  const b = windAngle(now, wind)
  return [
    radius * (Math.sin(b) - Math.sin(a)),
    radius * (Math.cos(a) - Math.cos(b)),
  ]
}

/** The points of a line at 61 times that are spread evenly over `from` to `to`. */
const trace = (from: number, to: number, point: (t: number) => Vec2) =>
  Array.from({ length: 61 }, (_, i) => point(from + ((to - from) * i) / 60))

/** Pathline: one puff at all times from `released` to `now`. */
export const pathline = (
  now: number,
  wind: Wind = turningWind,
  released = 0
): Vec2[] => trace(released, now, (t) => puffPlace(released, t, wind))

/** Streakline: all puffs at one time. The first point is the oldest one. */
export const streakline = (now: number, wind: Wind = turningWind): Vec2[] =>
  trace(0, now, (released) => puffPlace(released, now, wind))

/**
 * A robot at `place` goes straight against the wind of `now`. Where it is nearest to the
 * chimney, and how far away from it then.
 */
export function upwindPass(
  place: Vec2,
  now: number,
  wind: Wind = turningWind
): { nearest: Vec2; miss: number } {
  const [wx, wy] = windAt(now, wind)
  const along = (place[0] * wx + place[1] * wy) / (wind.speed * wind.speed)
  const nearest: Vec2 = [place[0] - along * wx, place[1] - along * wy]
  return { nearest, miss: Math.hypot(nearest[0], nearest[1]) }
}

/* --------------------- The same rule in a camera picture --------------------- */

/** How the brightness changes at one pixel: per pixel to the right, down, and per frame. */
export interface PixelChange {
  ix: number
  iy: number
  it: number
}

/** Motion of the picture in pixels per frame, to the right and down. */
export const pictureMotion: Vec2 = [2, 1]
/** Grey levels per pixel across a soft edge. */
export const edgeContrast = 40

/**
 * A pixel on a straight edge that moves with `motion`. `across` is the direction across
 * the edge towards the bright side, measured from the right to the bottom. A point of the
 * picture keeps its brightness, so ix u + iy v + it = 0.
 */
export function edgeChange(
  across: number,
  motion: Vec2 = pictureMotion,
  contrast: number = edgeContrast
): PixelChange {
  const [ix, iy] = heading(contrast, across)
  return { ix, iy, it: -(ix * motion[0] + iy * motion[1]) }
}

/** The shortest motion that explains one pixel: the part across the edge. */
export function normalFlow({ ix, iy, it }: PixelChange): Vec2 {
  const k = -it / (ix * ix + iy * iy)
  return [k * ix, k * iy]
}

/** The motion that explains two pixels, or null when their edges are parallel. */
export function motionFromTwo(a: PixelChange, b: PixelChange): Vec2 | null {
  const det = a.ix * b.iy - a.iy * b.ix
  const size = Math.hypot(a.ix, a.iy) * Math.hypot(b.ix, b.iy)
  if (Math.abs(det) <= 1e-9 * size) return null
  return [(a.iy * b.it - b.iy * a.it) / det, (b.ix * a.it - a.ix * b.it) / det]
}

/** What the window of the camera shows: one edge, a stripe with two, or a corner. */
export type Pattern = "edge" | "stripe" | "corner"
/** Width of the dark stripe in pixels. */
export const STRIPE = 6
const MIDDLE = 128
const HALF_RANGE = 100

/**
 * Brightness 28 to 228 of the pixel `place` (right, down from the middle of the window),
 * `t` frames after the edge or the corner was in the middle. The object is dark.
 */
export function brightness(
  pattern: Pattern,
  across: number,
  place: Vec2,
  t: number
): number {
  const dx = place[0] - pictureMotion[0] * t
  const dy = place[1] - pictureMotion[1] * t
  const [nx, ny] = heading(1, across)
  const first = nx * dx + ny * dy
  const second =
    pattern === "stripe"
      ? -STRIPE - first
      : pattern === "corner"
        ? nx * dy - ny * dx
        : -Infinity
  const level = edgeContrast * Math.max(first, second)
  return MIDDLE + Math.max(-HALF_RANGE, Math.min(HALF_RANGE, level))
}

/** Directions across the edges that the pattern shows. */
export function edgesOf(pattern: Pattern, across: number): number[] {
  if (pattern === "stripe") return [across, across + Math.PI]
  if (pattern === "corner") return [across, across + Math.PI / 2]
  return [across]
}

/* ------------------------------ A turning body ------------------------------ */

/**
 * A body turns with `rate` (rad/s, counterclockwise) about a vertical axis through `axis`.
 * Velocity of its point that is at `place` right now, for a body as large as we like. At
 * the origin of {s} this is v_s of the spatial twist, -w x r (Modern Robotics 3.3.2).
 */
export const turningVelocity = (
  rate: number,
  axis: Vec2,
  place: Vec2
): Vec2 => [-rate * (place[1] - axis[1]), rate * (place[0] - axis[0])]
