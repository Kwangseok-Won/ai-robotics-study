/**
 * A point that moves across the flat patches of table 2.2 (Modern Robotics, p. 26): the
 * square of the torus, the strip of the cylinder and the rectangle of longitude and
 * latitude. The motion on the surface is steady; its picture on the patch leaves through
 * one edge and comes back in where that edge is glued.
 *
 *   torus     theta1 in [0, 360), theta2 in [0, 360)          both pairs of edges glued
 *   cylinder  x on the whole line, theta in [0, 360)          top and bottom glued
 *   sphere    longitude [-180, 180), latitude [-90, 90]       left and right glued,
 *                                                             top and bottom one point each
 *
 * Angles are in degrees. The cylinder has the radius 1, so that a motion along it by s
 * degrees covers the same length as a turn by s, s * pi / 180.
 * Pure math; the figure lives in @workspace/widgets.
 */

export type PatchName = "torus" | "cylinder" | "sphere"
export type PatchMove = "across" | "up"
export type PatchPoint = readonly [number, number]

export interface Patch {
  /** Where the motion starts. */
  start: PatchPoint
  /** Range of the first coordinate; null when it has no end. */
  across: readonly [number, number] | null
  /** Range of the second coordinate. */
  up: readonly [number, number]
}

export const PATCHES: Record<PatchName, Patch> = {
  torus: { start: [240, 240], across: [0, 360], up: [0, 360] },
  cylinder: { start: [0, 240], across: null, up: [0, 360] },
  sphere: { start: [60, 30], across: [-180, 180], up: [-90, 90] },
}

/** A straight piece of the track on the patch, between two edges or ends. */
export interface PatchPiece {
  /** The motion runs from `from` to `to` while s runs from `begin` to `end`. */
  from: PatchPoint
  to: PatchPoint
  begin: number
  end: number
}

const DEG = Math.PI / 180

/** The same angle in the half-open range [low, low + 360). */
const wrap = (angle: number, low: number) =>
  angle - 360 * Math.floor((angle - low) / 360)

/** Values of s in (0, s] at which the motion reaches an edge of the patch. */
export function edgeCrossings(
  name: PatchName,
  move: PatchMove,
  s: number
): number[] {
  const { start, across, up } = PATCHES[name]
  const range = move === "across" ? across : up
  if (range === null) return []
  const first = range[1] - start[move === "across" ? 0 : 1]
  // Over the poles the latitude meets an edge every half turn.
  const period = name === "sphere" && move === "up" ? 180 : 360
  const found: number[] = []
  for (let c = first; c <= s; c += period) found.push(c)
  return found
}

/**
 * The coordinates after the motion by s >= 0. The longitude is null at a pole, where
 * every longitude names the same point.
 */
export function movedPoint(
  name: PatchName,
  move: PatchMove,
  s: number
): [number | null, number] {
  const [u, v] = PATCHES[name].start
  if (name === "cylinder")
    return move === "across" ? [u + s * DEG, v] : [u, wrap(v + s, 0)]
  if (name === "torus")
    return move === "across" ? [wrap(u + s, 0), v] : [u, wrap(v + s, 0)]
  if (move === "across") return [wrap(u + s, -180), v]
  // A great circle through the poles: the angle t from the equator goes round once.
  const t = wrap(v + s, -90)
  if (t === -90 || t === 90) return [null, t]
  return t < 90 ? [u, t] : [wrap(u + 180, -180), 180 - t]
}

/** The track on the patch from s = 0 to s, cut where it meets an edge. */
export function patchTrack(
  name: PatchName,
  move: PatchMove,
  s: number
): PatchPiece[] {
  const { start, across, up } = PATCHES[name]
  const cuts = edgeCrossings(name, move, s).filter((c) => c < s)
  const pieces: PatchPiece[] = []
  let from: PatchPoint = start
  let begin = 0
  for (const end of [...cuts, s]) {
    const length = end - begin
    let to: PatchPoint
    if (move === "across")
      to = [from[0] + (name === "cylinder" ? length * DEG : length), from[1]]
    else {
      // Past the north pole the latitude falls, past the south pole it rises again.
      const falling = name === "sphere" && pieces.length % 2 === 1
      to = [from[0], from[1] + (falling ? -length : length)]
    }
    pieces.push({ from, to, begin, end })
    // Where the glued edge lets the point back in.
    if (move === "across") from = [across ? across[0] : to[0], to[1]]
    else if (name === "sphere") from = [wrap(to[0] + 180, -180), to[1]]
    else from = [to[0], up[0]]
    begin = end
  }
  return pieces
}
