/**
 * Coulomb friction, friction cones, wrench cones and planar force closure.
 *
 * Modern Robotics (Lynch and Park, May 2017 preprint):
 * - Section 12.2.1 (pp. 484-487): Coulomb friction f_t <= mu f_n; the friction cone
 *   sqrt(f_x^2 + f_y^2) <= mu f_z, f_z >= 0 (12.16); the friction angle
 *   alpha = atan(mu), the half-angle of the cone; the inscribed four-sided pyramid
 *   with the edges (mu, 0, 1), (-mu, 0, 1), (0, mu, 1), (0, -mu, 1); the wrench
 *   F = ([p] f, f); the wrench cone WC = pos({F1, F2}) and the composite wrench cone
 *   (Figures 12.18 and 12.19).
 * - Section 12.1.7.2 (p. 480): the linear program (12.14) that tests whether the
 *   columns of F positively span the wrench space.
 * - Section 12.2.3 (pp. 489-494): force closure, and Figure 12.22, two fingers on an
 *   equilateral triangle.
 *
 * Conventions:
 * - A contact force is the force the contact applies TO the body, and a contact
 *   normal points into the body. In the contact frame the normal is +z.
 * - Angles are in radians.
 * - A planar wrench is (m_z, f_x, f_y), the order of the textbook; a spatial wrench
 *   is (m_x, m_y, m_z, f_x, f_y, f_z).
 */

import type { Vec2 } from "./camera"
import type { Vec3, Vec6 } from "./se3"

/* ----------------------------- Coulomb friction ---------------------------- */

/** Friction angle alpha = atan(mu), the half-angle of the friction cone. */
export function frictionAngle(mu: number): number {
  return Math.atan(mu)
}

/** Friction coefficient mu = tan(alpha) of a cone with the half-angle alpha. */
export function frictionCoefficient(alpha: number): number {
  return Math.tan(alpha)
}

/**
 * mu f_z - sqrt(f_x^2 + f_y^2), the slack of (12.16): the tangential force the
 * contact could still add before it slips. Zero on the surface of the cone.
 */
export function coneSlack(f: Vec3, mu: number): number {
  return mu * f[2] - Math.hypot(f[0], f[1])
}

/** true when f satisfies (12.16): inside the friction cone or on its surface. */
export function inFrictionCone(f: Vec3, mu: number, tol = 1e-12): boolean {
  return f[2] >= -tol && coneSlack(f, mu) >= -tol
}

/** Angle between the force and the contact normal, from 0 to pi. */
export function angleFromNormal(f: Vec3): number {
  return Math.atan2(Math.hypot(f[0], f[1]), f[2])
}

/**
 * The smallest friction coefficient whose cone holds f: f_t / f_n for positive
 * normal force, 0 for the zero vector, Infinity when no cone holds the force.
 */
export function requiredFriction(f: Vec3): number {
  const ft = Math.hypot(f[0], f[1])
  if (f[2] > 0) return ft / f[2]
  return f[2] === 0 && ft === 0 ? 0 : Infinity
}

export interface CoulombState {
  /** Largest friction force before sliding starts, mu_s times the normal force. */
  limit: number
  /** true while static friction can balance the tangential load. */
  sticks: boolean
  /**
   * Size of the friction force: equal to the tangential load while the contact
   * sticks, mu_k times the normal force once it slides.
   */
  friction: number
  /** Tangential load minus friction: 0 while the contact sticks. */
  net: number
  /** Kinetic friction force, mu_k times the normal force, which acts while sliding. */
  kinetic: number
}

/**
 * A contact pressed with the normal force `normal` and loaded sideways with the
 * tangential force `demand` (both magnitudes). It sticks while
 * demand <= mu_s normal; otherwise it slides against the friction mu_k normal.
 * The textbook uses one coefficient, mu_s = mu_k = mu.
 *
 * The inequality includes the boundary, as f_t <= mu f_n does in the textbook. The
 * relative tolerance tol keeps a load that equals the limit in exact arithmetic,
 * such as sin(45 deg) against 1 * cos(45 deg), on the sticking side in every
 * JavaScript engine.
 */
export function coulombState(
  normal: number,
  demand: number,
  muS: number,
  muK: number = muS,
  tol = 1e-12
): CoulombState {
  const n = Math.max(0, normal)
  const limit = muS * n
  const kinetic = muK * n
  const sticks = demand <= limit + tol * Math.max(demand, limit)
  const friction = sticks ? demand : kinetic
  return { limit, sticks, friction, net: demand - friction, kinetic }
}

export interface InclineState extends CoulombState {
  /** Normal force, weight times cos(theta). */
  normal: number
  /** Pull of gravity along the slope, weight times sin(theta). */
  demand: number
  /** Acceleration down the slope divided by g: 0 while the body sticks. */
  accelOverG: number
}

/**
 * A body of the given weight resting on a plane tilted by theta (0 to pi/2). Gravity
 * makes the angle theta with the normal of the plane, so the body stays while
 * tan(theta) <= mu_s, that is theta <= alpha. Once it slides its acceleration is
 * g (sin(theta) - mu_k cos(theta)).
 */
export function inclineState(
  theta: number,
  muS: number,
  muK: number = muS,
  weight = 1
): InclineState {
  const normal = weight * Math.cos(theta)
  const demand = weight * Math.sin(theta)
  const state = coulombState(normal, demand, muS, muK)
  return { ...state, normal, demand, accelOverG: state.net / weight }
}

/* ------------------------- Pyramid approximations --------------------------- */

/**
 * inscribed: the vertices of the polygon lie on the circle of radius mu, so the
 * pyramid lies inside the cone and underestimates friction. circumscribed: the sides
 * of the polygon touch the circle, so the pyramid contains the cone and
 * overestimates friction.
 */
export type PyramidKind = "inscribed" | "circumscribed"

function checkSides(n: number): void {
  if (!Number.isInteger(n) || n < 3)
    throw new RangeError("a pyramid needs at least 3 sides")
}

/**
 * Edges (f_x, f_y, 1) of an n-sided pyramid around the friction cone.
 *
 * inscribed: edge i points to the angle phase + 2 pi i / n at the radius mu. With
 * n = 4 and phase = 0 these are the textbook's (mu, 0, 1), (0, mu, 1), (-mu, 0, 1)
 * and (0, -mu, 1). circumscribed: the sides touch the circle at those angles, so
 * edge i points to phase + pi / n + 2 pi i / n at the radius mu / cos(pi / n); with
 * n = 4 and phase = 0 this is the box |f_x| <= mu f_z, |f_y| <= mu f_z.
 */
export function pyramidEdges(
  mu: number,
  n = 4,
  kind: PyramidKind = "inscribed",
  phase = 0
): Vec3[] {
  checkSides(n)
  const step = (2 * Math.PI) / n
  const radius = kind === "inscribed" ? mu : mu / Math.cos(Math.PI / n)
  const first = kind === "inscribed" ? phase : phase + Math.PI / n
  const edges: Vec3[] = []
  for (let i = 0; i < n; i++) {
    const a = first + i * step
    edges.push([radius * Math.cos(a), radius * Math.sin(a), 1])
  }
  return edges
}

/** Distance from the axis to each side per unit normal force, and the side angles. */
function pyramidFaces(mu: number, n: number, kind: PyramidKind, phase: number) {
  checkSides(n)
  const step = (2 * Math.PI) / n
  return {
    step,
    apothem: kind === "inscribed" ? mu * Math.cos(Math.PI / n) : mu,
    first: kind === "inscribed" ? phase + Math.PI / n : phase,
  }
}

/**
 * Slack of the pyramid: the smallest of apothem f_z - f_t . u_i over the n sides
 * with the outward directions u_i. Zero on the surface, negative outside.
 */
export function pyramidSlack(
  f: Vec3,
  mu: number,
  n = 4,
  kind: PyramidKind = "inscribed",
  phase = 0
): number {
  const { step, apothem, first } = pyramidFaces(mu, n, kind, phase)
  let slack = Infinity
  for (let i = 0; i < n; i++) {
    const a = first + i * step
    const s = apothem * f[2] - (f[0] * Math.cos(a) + f[1] * Math.sin(a))
    if (s < slack) slack = s
  }
  return slack
}

/** true when f lies in the pyramid or on its surface. */
export function inPyramid(
  f: Vec3,
  mu: number,
  n = 4,
  kind: PyramidKind = "inscribed",
  phase = 0,
  tol = 1e-12
): boolean {
  return f[2] >= -tol && pyramidSlack(f, mu, n, kind, phase) >= -tol
}

/**
 * Largest tangential force per unit normal force that the pyramid allows in the
 * direction gamma. The cone allows mu in every direction; the inscribed pyramid
 * allows between mu cos(pi / n) and mu, the circumscribed one between mu and
 * mu / cos(pi / n).
 */
export function tangentialCapacity(
  gamma: number,
  mu: number,
  n = 4,
  kind: PyramidKind = "inscribed",
  phase = 0
): number {
  const { step, apothem, first } = pyramidFaces(mu, n, kind, phase)
  let best = -Infinity
  for (let i = 0; i < n; i++) {
    const c = Math.cos(gamma - (first + i * step))
    if (c > best) best = c
  }
  return apothem / best
}

/** Smallest tangential capacity of the inscribed n-sided pyramid over mu. */
export function inscribedWorstRatio(n: number): number {
  checkSides(n)
  return Math.cos(Math.PI / n)
}

/** Area of the inscribed n-sided polygon over the area of the circle. */
export function inscribedAreaRatio(n: number): number {
  checkSides(n)
  return (n / (2 * Math.PI)) * Math.sin((2 * Math.PI) / n)
}

/** Largest tangential capacity of the circumscribed n-sided pyramid over mu. */
export function circumscribedWorstRatio(n: number): number {
  checkSides(n)
  return 1 / Math.cos(Math.PI / n)
}

/** Area of the circumscribed n-sided polygon over the area of the circle. */
export function circumscribedAreaRatio(n: number): number {
  checkSides(n)
  return (n / Math.PI) * Math.tan(Math.PI / n)
}

/**
 * Nonnegative weights k with sum_i k_i edge_i = f for a force in the inscribed
 * pyramid, where edge_i = pyramidEdges(mu, n, "inscribed", phase)[i]; null when f
 * lies outside. The weights of a pyramid with four or more sides are not unique.
 * These are a e_i + b e_(i+1) for the two edges next to the tangential direction,
 * plus the rest of f_z spread evenly over all edges (their mean is the normal).
 */
export function pyramidWeights(
  f: Vec3,
  mu: number,
  n = 4,
  phase = 0,
  tol = 1e-12
): number[] | null {
  checkSides(n)
  const ft = Math.hypot(f[0], f[1])
  if (f[2] < -tol) return null
  if (ft <= tol) return new Array<number>(n).fill(Math.max(0, f[2]) / n)
  if (mu <= 0) return null
  const step = (2 * Math.PI) / n
  // Position of the tangential direction among the edges, in [0, n).
  const turns = (Math.atan2(f[1], f[0]) - phase) / step
  const wrapped = ((turns % n) + n) % n
  const i = Math.min(n - 1, Math.floor(wrapped))
  const within = (wrapped - i) * step
  const a = (ft * Math.sin(step - within)) / (mu * Math.sin(step))
  const b = (ft * Math.sin(within)) / (mu * Math.sin(step))
  const rest = f[2] - a - b
  if (rest < -tol) return null
  const k = new Array<number>(n).fill(Math.max(0, rest) / n)
  k[i] = k[i]! + a
  k[(i + 1) % n] = k[(i + 1) % n]! + b
  return k
}

/* --------------------------------- Wrenches -------------------------------- */

/** Planar wrench (m_z, f_x, f_y) of the force f applied at p: m_z = p_x f_y - p_y f_x. */
export function planarWrench(p: Vec2, f: Vec2): Vec3 {
  return [p[0] * f[1] - p[1] * f[0], f[0], f[1]]
}

/** Spatial wrench F = ([p] f, f) = (m, f) with the moment m = p x f. */
export function spatialWrench(p: Vec3, f: Vec3): Vec6 {
  return [
    p[1] * f[2] - p[2] * f[1],
    p[2] * f[0] - p[0] * f[2],
    p[0] * f[1] - p[1] * f[0],
    f[0],
    f[1],
    f[2],
  ]
}

export interface PlanarContact {
  /** Contact point. */
  p: Vec2
  /** Direction of the contact normal, which points into the body. */
  normalAngle: number
}

/** Unit normal n and the tangent t, a quarter turn counterclockwise from n. */
export function contactAxes(normalAngle: number): { n: Vec2; t: Vec2 } {
  const c = Math.cos(normalAngle)
  const s = Math.sin(normalAngle)
  return { n: [c, s], t: [-s, c] }
}

/**
 * Edges f1 = n + mu t and f2 = n - mu t of a planar friction cone, with the normal
 * component 1. For a normal along +y these are (-mu, 1) and (mu, 1), the f1 and f2 of
 * Figure 12.19(a).
 */
export function planarConeEdges(normalAngle: number, mu: number): [Vec2, Vec2] {
  const { n, t } = contactAxes(normalAngle)
  return [
    [n[0] + mu * t[0], n[1] + mu * t[1]],
    [n[0] - mu * t[0], n[1] - mu * t[1]],
  ]
}

/** true when the planar force f lies in the friction cone or on its edge. */
export function inPlanarCone(
  f: Vec2,
  normalAngle: number,
  mu: number,
  tol = 1e-12
): boolean {
  const { n, t } = contactAxes(normalAngle)
  const fn = f[0] * n[0] + f[1] * n[1]
  const ft = f[0] * t[0] + f[1] * t[1]
  return fn >= -tol && Math.abs(ft) <= mu * fn + tol
}

/**
 * Weights (k1, k2) with f = k1 f1 + k2 f2 for the edges of planarConeEdges, mu > 0.
 * Both are nonnegative exactly when f lies in the cone.
 */
export function planarConeWeights(
  f: Vec2,
  normalAngle: number,
  mu: number
): [number, number] {
  const { n, t } = contactAxes(normalAngle)
  const fn = f[0] * n[0] + f[1] * n[1]
  const ft = f[0] * t[0] + f[1] * t[1]
  return [(fn + ft / mu) / 2, (fn - ft / mu) / 2]
}

/**
 * F1 and F2, the edges of the wrench cone WC = pos({F1, F2}) of a planar frictional
 * contact, with moments taken about the point `about`.
 */
export function planarWrenchCone(
  contact: PlanarContact,
  mu: number,
  about: Vec2 = [0, 0]
): [Vec3, Vec3] {
  const [f1, f2] = planarConeEdges(contact.normalAngle, mu)
  const arm: Vec2 = [contact.p[0] - about[0], contact.p[1] - about[1]]
  return [planarWrench(arm, f1), planarWrench(arm, f2)]
}

/**
 * The 2 j edge wrenches of j planar frictional contacts: F1 and F2 of contact 1,
 * then of contact 2, and so on. `length` is the characteristic length r that turns a
 * moment into a force, m_z / r (p. 483); the default 1 leaves the moments as they
 * are.
 */
export function graspWrenches(
  contacts: readonly PlanarContact[],
  mu: number,
  about: Vec2 = [0, 0],
  length = 1
): Vec3[] {
  return contacts.flatMap((contact) =>
    planarWrenchCone(contact, mu, about).map((w): Vec3 => [
      w[0] / length,
      w[1],
      w[2],
    ])
  )
}

/* ------------------------- Positive span in R^3 ----------------------------- */

const dot3 = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

const cross3 = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]

const sub3 = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]

const length3 = (a: Vec3) => Math.sqrt(dot3(a, a))

/** The nonzero vectors, scaled to unit length. */
function unitVectors(vectors: readonly Vec3[], tol: number): Vec3[] {
  const units: Vec3[] = []
  for (const v of vectors) {
    const len = length3(v)
    if (len > tol) units.push([v[0] / len, v[1] / len, v[2] / len])
  }
  return units
}

/** Rank (0 to 3) of the matrix whose columns are the given vectors. */
export function rank3(vectors: readonly Vec3[], tol = 1e-9): number {
  const units = unitVectors(vectors, tol)
  const first = units[0]
  if (!first) return 0
  let normal: Vec3 | null = null
  for (const v of units) {
    const c = cross3(first, v)
    const len = length3(c)
    if (len > tol) {
      normal = [c[0] / len, c[1] / len, c[2] / len]
      break
    }
  }
  if (!normal) return 1
  return units.some((v) => Math.abs(dot3(normal, v)) > tol) ? 3 : 2
}

/**
 * true when the vectors positively span R^3, so that every vector is a combination
 * of them with nonnegative weights. For the edge wrenches of planar contacts this is
 * force closure, and it agrees with the textbook's test: rank F = 3 and a solution
 * of the linear program (12.14).
 *
 * The vectors fail to span exactly when a plane through the origin has all of them
 * on one side or in it. When the rank is 3, such a plane can be turned until it
 * holds two of the vectors, so it is enough to try the plane of every pair.
 */
export function positivelySpans3(
  vectors: readonly Vec3[],
  tol = 1e-9
): boolean {
  const units = unitVectors(vectors, tol)
  if (rank3(units, tol) < 3) return false
  for (let i = 0; i < units.length; i++) {
    for (let k = i + 1; k < units.length; k++) {
      const c = cross3(units[i]!, units[k]!)
      const len = length3(c)
      if (len <= tol) continue
      let above = false
      let below = false
      for (const v of units) {
        const d = dot3(c, v) / len
        if (d > tol) above = true
        else if (d < -tol) below = true
      }
      if (!above || !below) return false
    }
  }
  return true
}

/**
 * Radius of the largest ball centred at the origin that fits in the convex hull of
 * the points; 0 when the origin is not strictly inside, or lies within tol of the
 * boundary, where rounding would otherwise leave a radius such as 3e-17. For edge
 * wrenches this is the
 * grasp quality of Figure 12.17 measured on the wrench hull (the convex hull of the
 * edge wrenches), and it is positive exactly when the wrenches positively span R^3.
 */
export function hullBallRadius3(points: readonly Vec3[], tol = 1e-9): number {
  let radius = Infinity
  const count = points.length
  for (let i = 0; i < count; i++) {
    for (let k = i + 1; k < count; k++) {
      for (let l = k + 1; l < count; l++) {
        const a = points[i]!
        const c = cross3(sub3(points[k]!, a), sub3(points[l]!, a))
        const len = length3(c)
        if (len <= tol) continue
        let above = false
        let below = false
        for (const q of points) {
          const d = dot3(c, sub3(q, a)) / len
          if (d > tol) above = true
          else if (d < -tol) below = true
        }
        // A coplanar hull cannot contain a three-dimensional ball, even when
        // its plane is offset from the origin.
        if (!above && !below) return 0
        if (above && below) continue
        // The plane of the three points carries a face of the hull. Its outward
        // side is the one without points.
        const offset = dot3(c, a) / len
        const depth = above ? -offset : offset
        if (depth < radius) radius = depth
      }
    }
  }
  return Number.isFinite(radius) && radius > tol ? radius : 0
}

/* ------------------------------ Force closure ------------------------------- */

/**
 * true when planar contacts with the friction coefficient mu give force closure:
 * their composite wrench cone is the whole wrench space (Section 12.2.3).
 */
export function planarForceClosure(
  contacts: readonly PlanarContact[],
  mu: number,
  tol = 1e-9
): boolean {
  return positivelySpans3(graspWrenches(contacts, mu), tol)
}

/**
 * The solution k of the linear program (12.14), minimise sum(k) subject to F k = 0
 * and k_i >= 1, for exactly four wrenches in R^3 (the columns of F), such as the edge
 * wrenches of two planar frictional contacts. null when the wrenches do not
 * positively span R^3, so that the force closure test of Section 12.2.3 fails.
 *
 * Four vectors of rank 3 have a one-dimensional null space, spanned by
 * v = (det(w2, w3, w4), -det(w1, w3, w4), det(w1, w2, w4), -det(w1, w2, w3))
 * (Cramer's rule). They positively span R^3 exactly when the entries of v are nonzero
 * and share one sign, and the program then scales v until its smallest entry is 1.
 * Example 12.7 gives k = (2, 1, 2, 1).
 */
export function closureWeights(
  wrenches: readonly Vec3[],
  tol = 1e-9
): [number, number, number, number] | null {
  if (wrenches.length !== 4)
    throw new RangeError("closureWeights needs exactly four wrenches")
  if (!positivelySpans3(wrenches, tol)) return null
  const [w1, w2, w3, w4] = wrenches as [Vec3, Vec3, Vec3, Vec3]
  const det = (a: Vec3, b: Vec3, c: Vec3) => dot3(a, cross3(b, c))
  const v = [det(w2, w3, w4), det(w1, w3, w4), det(w1, w2, w4), det(w1, w2, w3)]
  const least = Math.min(...v.map(Math.abs))
  if (!(least > 0)) return null
  return v.map((x) => Math.abs(x) / least) as [number, number, number, number]
}

/**
 * Grasp quality on the wrench hull: hullBallRadius3 of the edge wrenches
 * (m_z / length, f_x, f_y) with unit normal forces, moments about `about`.
 */
export function graspQuality(
  contacts: readonly PlanarContact[],
  mu: number,
  about: Vec2 = [0, 0],
  length = 1,
  tol = 1e-9
): number {
  return hullBallRadius3(graspWrenches(contacts, mu, about, length), tol)
}

/** Angle between two planar vectors, from 0 to pi. */
function angleBetween(a: Vec2, b: Vec2): number {
  return Math.atan2(
    Math.abs(a[0] * b[1] - a[1] * b[0]),
    a[0] * b[0] + a[1] * b[1]
  )
}

export interface LineOfSight {
  /** Angle between the line from contact 1 to contact 2 and the normal of contact 1. */
  beta1: number
  /** Angle between the line from contact 2 to contact 1 and the normal of contact 2. */
  beta2: number
  /**
   * The larger angle that the line of sight makes with the two normals when the
   * contact forces press toward each other, or when both push apart (two fingers
   * inside a hole), whichever is smaller. Force closure needs alpha > angle.
   */
  angle: number
  /** tan(angle), or Infinity when no friction coefficient gives force closure. */
  requiredMu: number
}

/**
 * Two planar frictional point contacts give force closure exactly when the line
 * through them lies strictly inside both friction cones, "the two contacts can see
 * each other" (Section 12.2.3.1 and Figure 12.22(b)). So force closure needs
 * mu > requiredMu; with mu = requiredMu the line lies on a cone edge and the grasp is
 * not in force closure.
 */
export function lineOfSight(c1: PlanarContact, c2: PlanarContact): LineOfSight {
  const d: Vec2 = [c2.p[0] - c1.p[0], c2.p[1] - c1.p[1]]
  if (Math.hypot(d[0], d[1]) === 0)
    return { beta1: NaN, beta2: NaN, angle: NaN, requiredMu: Infinity }
  const beta1 = angleBetween(d, contactAxes(c1.normalAngle).n)
  const beta2 = angleBetween([-d[0], -d[1]], contactAxes(c2.normalAngle).n)
  const squeeze = Math.max(beta1, beta2)
  const spread = Math.max(Math.PI - beta1, Math.PI - beta2)
  const angle = Math.min(squeeze, spread)
  const requiredMu = angle < Math.PI / 2 - 1e-12 ? Math.tan(angle) : Infinity
  return { beta1, beta2, angle, requiredMu }
}

/* ------------------------- Triangle of Figure 12.22 ------------------------- */

const SQRT3 = Math.sqrt(3)

/**
 * The equilateral triangle of Figure 12.22: side 1, base horizontal, centroid at the
 * origin. Vertices: bottom left, bottom right, top.
 */
export const TRIANGLE: readonly [Vec2, Vec2, Vec2] = [
  [-0.5, -SQRT3 / 6],
  [0.5, -SQRT3 / 6],
  [0, SQRT3 / 3],
]

export type TriangleEdge = "left" | "right" | "bottom"

/** Inward normal directions of the edges: -30, 210 and 90 degrees. */
export const TRIANGLE_NORMALS: Record<TriangleEdge, number> = {
  left: -Math.PI / 6,
  right: (7 * Math.PI) / 6,
  bottom: Math.PI / 2,
}

/**
 * A finger on an edge of TRIANGLE. s runs from 0 to 1: from the bottom vertex to the
 * top on the left and right edges, from left to right on the bottom edge.
 */
export function triangleContact(edge: TriangleEdge, s: number): PlanarContact {
  const [a, b, c] = TRIANGLE
  const [from, to] =
    edge === "left" ? [a, c] : edge === "right" ? [b, c] : [a, b]
  return {
    p: [from[0] + s * (to[0] - from[0]), from[1] + s * (to[1] - from[1])],
    normalAngle: TRIANGLE_NORMALS[edge],
  }
}

export interface TriangleGrasp {
  /** Position of the left finger along the left edge, 0 (bottom) to 1 (top). */
  left: number
  /** Position of the right finger along the right edge, 0 (bottom) to 1 (top). */
  right: number
  mu: number
}

/**
 * Grasps for Lesson 7. `a` and `b` resemble Figure 12.22(a) and (b): the same
 * friction coefficients, finger positions read off the figure. `level` puts both
 * fingers at the same height, the placement that needs the least friction:
 * mu > tan(30 degrees). Its mu is exactly that boundary value, where the grasp is
 * not yet in force closure.
 */
export const TRIANGLE_GRASPS: Record<"a" | "b" | "level", TriangleGrasp> = {
  a: { left: 0.7, right: 0.3, mu: 0.25 },
  b: { left: 0.45, right: 0.55, mu: 1 },
  level: { left: 0.5, right: 0.5, mu: Math.tan(Math.PI / 6) },
}

/** The two contacts of a grasp on the slanted edges of TRIANGLE. */
export function triangleGraspContacts(
  grasp: Pick<TriangleGrasp, "left" | "right">
): [PlanarContact, PlanarContact] {
  return [
    triangleContact("left", grasp.left),
    triangleContact("right", grasp.right),
  ]
}
