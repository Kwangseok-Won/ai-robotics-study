/**
 * The bounded grasp wrench space and the grasp wrench hull of planar contacts, with the
 * grasp quality and the force that a disturbance needs. The definitions are those of
 * the Stanford CS237B notes on grasping (cs237b_lecture_7.pdf, February 2021), Sections
 * 5.1.3 and 5.2: the notes draw their figures without coordinates, so the lesson
 * computes its own example here.
 *
 * Wrenches are written (m, f_x, f_y) as in friction.ts, with the moment divided by a
 * length so that all three components are forces. The octave script
 * fixtures/make_wrench_hull_fixtures.m computes the reference values with Qhull
 * (convhulln) and with a linear program (glpk).
 */

import type { Vec2 } from "./camera"
import { graspWrenches, planarWrenchCone, type PlanarContact } from "./friction"
import type { Vec3 } from "./se3"

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const scaled = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s]

/* ----------------------------- Convex polygons ---------------------------- */

/** Twice the signed area of the triangle a, b, c: positive for a left turn. */
const turn = (a: Vec2, b: Vec2, c: Vec2) =>
  (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

/**
 * Corners of the convex hull of planar points, counterclockwise from the leftmost one
 * (the lowest of these when several tie). Points on an edge are left out, so collinear
 * points give the two ends of their segment, and a repeated point gives one corner.
 */
export function convexPolygon(points: readonly Vec2[], tol = 1e-9): Vec2[] {
  // Points above each other often differ in the last bit of x. Within tol they count as
  // one column, or the chains below would meet that column out of order and lose a
  // corner.
  const sorted = [...points].sort((a, b) =>
    Math.abs(a[0] - b[0]) > tol ? a[0] - b[0] : a[1] - b[1]
  )
  const distinct = sorted.filter(
    (p, i) =>
      !sorted
        .slice(0, i)
        .some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) <= tol)
  )
  if (distinct.length < 3) return distinct
  const half = (ordered: readonly Vec2[]) => {
    const chain: Vec2[] = []
    for (const p of ordered) {
      while (
        chain.length > 1 &&
        turn(chain[chain.length - 2]!, chain[chain.length - 1]!, p) <= tol
      )
        chain.pop()
      chain.push(p)
    }
    return chain.slice(0, -1)
  }
  return [...half(distinct), ...half([...distinct].reverse())]
}

/** Area of a polygon whose corners run counterclockwise. */
export function polygonArea(corners: readonly Vec2[]): number {
  let twice = 0
  corners.forEach((p, i) => {
    const q = corners[(i + 1) % corners.length]!
    twice += p[0] * q[1] - q[0] * p[1]
  })
  return twice / 2
}

/* ------------------------------- Polyhedra -------------------------------- */

export interface HullFace {
  /** Outward unit normal. */
  normal: Vec3
  /**
   * normal . x for the points x of the face: how far the origin lies inside the plane
   * of the face, negative when the origin is outside it.
   */
  offset: number
  /** Corners, counterclockwise seen from outside. */
  corners: Vec3[]
}

/**
 * Faces of the convex hull of spatial points, one per plane, so that coplanar triangles
 * are already joined. Points in one plane give that polygon twice, once per side, and
 * collinear points give no face. It tries the plane of every triple, which is enough for
 * the 27 points that three contacts need.
 */
export function hullFaces(points: readonly Vec3[], tol = 1e-9): HullFace[] {
  const faces: HullFace[] = []
  const add = (normal: Vec3, offset: number, on: readonly Vec3[]) => {
    const known = faces.some(
      (face) =>
        Math.abs(face.offset - offset) <= tol &&
        dot(face.normal, normal) >= 1 - tol
    )
    if (known) return
    // Axes u, v in the plane with u x v = normal, to order the corners.
    const first = on.find((p) => dot(sub(p, on[0]!), sub(p, on[0]!)) > tol)!
    const along = sub(first, on[0]!)
    const u = scaled(along, 1 / Math.sqrt(dot(along, along)))
    const v = cross(normal, u)
    const flat = on.map((p): Vec2 => [dot(p, u), dot(p, v)])
    const corners = convexPolygon(flat, tol).map((q): Vec3 => {
      const at = flat.findIndex(
        (p) => Math.hypot(p[0] - q[0], p[1] - q[1]) <= tol
      )
      return on[at]!
    })
    faces.push({ normal, offset, corners })
  }
  for (let i = 0; i < points.length; i++) {
    for (let k = i + 1; k < points.length; k++) {
      for (let l = k + 1; l < points.length; l++) {
        const a = points[i]!
        const c = cross(sub(points[k]!, a), sub(points[l]!, a))
        const size = Math.sqrt(dot(c, c))
        if (size <= tol) continue
        const normal = scaled(c, 1 / size)
        const heights = points.map((p) => dot(normal, sub(p, a)))
        const above = heights.some((h) => h > tol)
        const below = heights.some((h) => h < -tol)
        if (above && below) continue
        const on = points.filter((_, j) => Math.abs(heights[j]!) <= tol)
        const offset = dot(normal, a)
        if (!above) add(normal, offset, on)
        if (!below) add(scaled(normal, -1), -offset, on)
      }
    }
  }
  return faces
}

/** Volume enclosed by the faces of hullFaces: one pyramid per face, from the origin. */
export function hullVolume(faces: readonly HullFace[]): number {
  let volume = 0
  for (const { normal, offset, corners } of faces) {
    let twice = 0
    for (let i = 1; i + 1 < corners.length; i++)
      twice += dot(
        normal,
        cross(sub(corners[i]!, corners[0]!), sub(corners[i + 1]!, corners[0]!))
      )
    volume += (offset * twice) / 6
  }
  return volume
}

/** Edges of the hull, each once, as pairs of corners. */
export function hullEdges(
  faces: readonly HullFace[],
  tol = 1e-9
): [Vec3, Vec3][] {
  const same = (a: Vec3, b: Vec3) => dot(sub(a, b), sub(a, b)) <= tol * tol
  const edges: [Vec3, Vec3][] = []
  for (const { corners } of faces) {
    corners.forEach((a, i) => {
      const b = corners[(i + 1) % corners.length]!
      const known = edges.some(
        ([p, q]) => (same(p, a) && same(q, b)) || (same(p, b) && same(q, a))
      )
      if (!known) edges.push([a, b])
    })
  }
  return edges
}

/* ----------------------------- Grasp wrenches ----------------------------- */

/** Every sum of one point per set. Its convex hull is the Minkowski sum of the hulls. */
export function minkowskiPoints(sets: readonly (readonly Vec3[])[]): Vec3[] {
  return sets.reduce<Vec3[]>(
    (sums, set) =>
      sums.flatMap((s) =>
        set.map((p): Vec3 => [s[0] + p[0], s[1] + p[1], s[2] + p[2]])
      ),
    [[0, 0, 0]]
  )
}

/**
 * Points whose convex hull is the grasp wrench space W of the notes (Example 5.1.1):
 * every contact i adds a_i1 w_i1 + a_i2 w_i2 with a_i1, a_i2 >= 0 and a_i1 + a_i2 <= 1.
 * The edge wrenches come from forces with the normal component 1, so the bound says that
 * no finger presses with more than 1. The grasp wrench hull, where all weights add up to
 * 1, is the convex hull of graspWrenches itself.
 */
export function wrenchSpacePoints(
  contacts: readonly PlanarContact[],
  mu: number,
  about: Vec2 = [0, 0],
  length = 1
): Vec3[] {
  return minkowskiPoints(
    contacts.map((contact): Vec3[] => [
      [0, 0, 0],
      ...planarWrenchCone(contact, mu, about).map((w): Vec3 => [
        w[0] / length,
        w[1],
        w[2],
      ]),
    ])
  )
}

/** Solution of a x + b y + c z = d by Cramer's rule, or null when det is within tol of 0. */
function solve3(a: Vec3, b: Vec3, c: Vec3, d: Vec3, tol: number): Vec3 | null {
  const bc = cross(b, c)
  const det = dot(a, bc)
  if (Math.abs(det) <= tol) return null
  return [
    dot(d, bc) / det,
    dot(a, cross(d, c)) / det,
    dot(a, cross(b, d)) / det,
  ]
}

/**
 * The least total sum(k) with k >= 0 and sum k_i w_i = target, or Infinity when no such
 * weights exist. For edge wrenches with unit normal forces it is the least total normal
 * force that gives the wrench `target`. The program has a solution with at most three
 * nonzero weights on independent wrenches, so trying every one, two and three of them
 * finds it.
 */
export function leastTotalWeight(
  wrenches: readonly Vec3[],
  target: Vec3,
  tol = 1e-9
): number {
  if (Math.sqrt(dot(target, target)) <= tol) return 0
  let best = Infinity
  const consider = (weights: readonly number[], used: readonly Vec3[]) => {
    if (weights.some((k) => !(k >= -tol))) return
    const rest = used.reduce(
      (r, w, i) => sub(r, scaled(w, weights[i]!)),
      target
    )
    if (Math.sqrt(dot(rest, rest)) > tol) return
    best = Math.min(
      best,
      weights.reduce((sum, k) => sum + Math.max(0, k), 0)
    )
  }
  wrenches.forEach((a, i) => {
    const aa = dot(a, a)
    if (aa > tol) consider([dot(a, target) / aa], [a])
    wrenches.slice(i + 1).forEach((b, j) => {
      const n = cross(a, b)
      const nn = dot(n, n)
      if (nn > tol)
        consider(
          [dot(cross(target, b), n) / nn, dot(cross(a, target), n) / nn],
          [a, b]
        )
      wrenches.slice(i + j + 2).forEach((c) => {
        const weights = solve3(a, b, c, target, tol)
        if (weights) consider(weights, [a, b, c])
      })
    })
  })
  return best
}

/**
 * Least total normal force with which the contacts cancel the external wrench
 * `disturbance`, written (m / length, f_x, f_y) as graspWrenches writes it. Infinity
 * when they cannot cancel it, however hard they press.
 */
export function forceToResist(
  contacts: readonly PlanarContact[],
  mu: number,
  disturbance: Vec3,
  about: Vec2 = [0, 0],
  length = 1
): number {
  return leastTotalWeight(
    graspWrenches(contacts, mu, about, length),
    scaled(disturbance, -1)
  )
}

export interface GraspRegion {
  /** Corner points of the region before the hull is taken. */
  points: Vec3[]
  faces: HullFace[]
  volume: number
  /** The region seen along f_x, as (f_y, m) corners. */
  outline: Vec2[]
}

function region(points: Vec3[]): GraspRegion {
  const faces = hullFaces(points)
  return {
    points,
    faces,
    volume: hullVolume(faces),
    outline: convexPolygon(points.map((w): Vec2 => [w[2], w[0]])),
  }
}

export interface GraspAnalysis {
  /** Edge wrenches (m, f_x, f_y), two per contact, in the order of graspWrenches. */
  edges: Vec3[]
  /** The grasp wrench space W: every normal force is at most 1. */
  space: GraspRegion
  /** The grasp wrench hull: the normal forces add up to 1. */
  hull: GraspRegion
  /**
   * How deep the origin lies inside the hull: the least offset of its faces, 0 on the
   * boundary, negative outside, and -Infinity when the hull has no faces.
   */
  depth: number
  /** Radius of the largest ball about the origin in the hull; 0 without force closure. */
  quality: number
  /** Points where that ball touches the hull. */
  touches: Vec3[]
}

/**
 * Everything the grasp figures of the notes show, for a planar grasp: Figures 5.6 and
 * 5.10 (the wrench space), 5.11 (space against hull), 5.12 (quality) and 5.13 (volume).
 */
export function analyseGrasp(
  contacts: readonly PlanarContact[],
  mu: number,
  about: Vec2 = [0, 0],
  length = 1,
  tol = 1e-9
): GraspAnalysis {
  const edges = graspWrenches(contacts, mu, about, length)
  const hull = region(edges)
  const depth =
    hull.faces.length > 0
      ? Math.min(...hull.faces.map((face) => face.offset))
      : -Infinity
  const quality = depth > tol ? depth : 0
  return {
    edges,
    space: region(wrenchSpacePoints(contacts, mu, about, length)),
    hull,
    depth,
    quality,
    touches:
      quality > 0
        ? hull.faces
            .filter((face) => face.offset - quality <= tol)
            .map((face) => scaled(face.normal, quality))
        : [],
  }
}

/* ------------------------------ Square example ----------------------------- */

/**
 * The lesson's example: a square with corners (-1, -1) and (1, 1) and its centre of mass
 * at the origin. Contact 1 presses down on the top edge, contacts 2 and 3 press up on the
 * bottom edge. The half side 1 is also the length that divides the moments.
 */
export type SquareContact = 1 | 2 | 3

/** The start of the exercise: contact 3 lies straight below contact 1. */
export const SQUARE_POSITIONS: Record<SquareContact, number> = {
  1: -0.5,
  2: 0.5,
  3: -0.5,
}

/** The contact `id` at the horizontal position x on its edge of the square. */
export function squareContact(id: SquareContact, x: number): PlanarContact {
  return id === 1
    ? { p: [x, 1], normalAngle: -Math.PI / 2 }
    : { p: [x, -1], normalAngle: Math.PI / 2 }
}
