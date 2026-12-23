/**
 * Triangles of a planar two-link arm (Modern Robotics, introduction of Chapter 6, pages
 * 219 to 221, and Section 6.1.1, pages 223 and 224). Lengths in metres, angles in radians.
 *
 * The shoulder, the elbow and the target are the corners of a triangle with the sides L1
 * (upper arm), L2 (forearm) and d (shoulder to target). alpha is the angle at the shoulder,
 * beta the angle at the elbow, and gamma the direction of the target, atan2(y, x).
 */

export type Point = readonly [number, number]

/** The arm of the lesson: upper arm 0.30 m, forearm 0.25 m. */
export const ARM = { l1: 0.3, l2: 0.25 } as const
/** The arm whose shoulder angle is obtuse for a near target: 0.10 m and 0.30 m. */
export const SHORT_ARM = { l1: 0.1, l2: 0.3 } as const

/**
 * Law of cosines solved for the cosine of the angle opposite the side c:
 * c^2 = a^2 + b^2 - 2 a b cos C. A value outside [-1, 1] means that no triangle exists.
 */
export function cosineOpposite(a: number, b: number, c: number): number {
  return (a * a + b * b - c * c) / (2 * a * b)
}

/** Whether three positive lengths close a triangle. A stretched or folded one counts. */
export function closes(a: number, b: number, c: number): boolean {
  const slack = 1e-12
  return (
    Math.min(a, b, c) > 0 &&
    a + b >= c - slack &&
    a + c >= b - slack &&
    b + c >= a - slack
  )
}

const clamp = (value: number) => Math.max(-1, Math.min(1, value))

/**
 * The three angles of a triangle from its three sides (SSS), each by the law of cosines:
 * [opposite a, opposite b, opposite c]. null when the sides do not close.
 */
export function triangleAngles(
  a: number,
  b: number,
  c: number
): [number, number, number] | null {
  if (!closes(a, b, c)) return null
  return [
    Math.acos(clamp(cosineOpposite(b, c, a))),
    Math.acos(clamp(cosineOpposite(a, c, b))),
    Math.acos(clamp(cosineOpposite(a, b, c))),
  ]
}

export interface Reach {
  /** "far": d > L1 + L2. "near": d < |L1 - L2|. */
  state: "inside" | "far" | "near"
  /** cos(beta) of the law of cosines, also when it is outside [-1, 1]. */
  cosBeta: number
  /** Angle at the shoulder between the upper arm and the line to the target. */
  alpha: number
  /** Inner angle at the elbow. */
  beta: number
  /** Angle at the target. */
  atTarget: number
  /** Elbow joint angle of the righty posture, pi - beta. */
  theta2: number
}

/**
 * The triangle of the arm for a target at the distance d (page 220). Outside the ring the
 * angles are those of the arm stretched out (far) or folded (near), as near as it gets.
 */
export function reach(l1: number, l2: number, d: number): Reach {
  const cosBeta = cosineOpposite(l1, l2, d)
  const angles = triangleAngles(l2, d, l1)
  if (!angles) {
    const far = d > l1 + l2
    // Folded: the forearm lies back on the upper arm, or the upper arm on the forearm.
    const alpha = far || l1 > l2 ? 0 : Math.PI
    const beta = far ? Math.PI : 0
    return {
      state: far ? "far" : "near",
      cosBeta,
      alpha,
      beta,
      atTarget: Math.PI - alpha - beta,
      theta2: Math.PI - beta,
    }
  }
  const [alpha, beta, atTarget] = angles
  return {
    state: "inside",
    cosBeta,
    alpha,
    beta,
    atTarget,
    theta2: Math.PI - beta,
  }
}

export interface Posture {
  theta1: number
  theta2: number
}

/** Forward kinematics, equation (6.1): the elbow and the hand. */
export function forward(
  l1: number,
  l2: number,
  { theta1, theta2 }: Posture
): { elbow: Point; hand: Point } {
  const elbow: Point = [l1 * Math.cos(theta1), l1 * Math.sin(theta1)]
  return {
    elbow,
    hand: [
      elbow[0] + l2 * Math.cos(theta1 + theta2),
      elbow[1] + l2 * Math.sin(theta1 + theta2),
    ],
  }
}

export interface TwoPostures {
  d: number
  gamma: number
  alpha: number
  beta: number
  /** theta1 = gamma - alpha, theta2 = pi - beta (page 220). */
  righty: Posture
  /** theta1 = gamma + alpha, theta2 = beta - pi (page 221). */
  lefty: Posture
}

/** Both postures that put the hand on (x, y), or null outside the ring. */
export function twoPostures(
  l1: number,
  l2: number,
  [x, y]: Point
): TwoPostures | null {
  const d = Math.hypot(x, y)
  const triangle = reach(l1, l2, d)
  if (triangle.state !== "inside" || !(d > 0)) return null
  const gamma = Math.atan2(y, x)
  const { alpha, beta } = triangle
  return {
    d,
    gamma,
    alpha,
    beta,
    righty: { theta1: gamma - alpha, theta2: Math.PI - beta },
    lefty: { theta1: gamma + alpha, theta2: beta - Math.PI },
  }
}

/**
 * The posture for a target at the distance d in the direction gamma. Outside the ring the
 * arm points at the target, stretched or folded.
 */
export function postureToward(
  l1: number,
  l2: number,
  d: number,
  gamma: number,
  side: "righty" | "lefty" = "righty"
): Posture {
  const { alpha, theta2 } = reach(l1, l2, d)
  return side === "righty"
    ? { theta1: gamma - alpha, theta2 }
    : { theta1: gamma + alpha, theta2: -theta2 }
}

export type AlphaRule = "arccos" | "arcsin" | "atan2"

/** Turns an angle into the range (-pi, pi]. */
export function wrapAngle(q: number): number {
  const turned = Math.atan2(Math.sin(q), Math.cos(q))
  return turned <= -Math.PI + 1e-12 ? Math.PI : turned
}

/**
 * The shoulder angle alpha three ways, with the numbers that go into the inverse function.
 * - arccos: law of cosines, cos(alpha) = (d^2 + L1^2 - L2^2) / (2 L1 d) (page 220).
 * - arcsin: law of sines, sin(alpha) = L2 sin(beta) / d. arcsin returns at most 90 degrees,
 *   so an obtuse alpha comes back as its supplement.
 * - atan2: atan2(L2 sin(theta2), L1 + L2 cos(theta2)) with theta2 = pi - beta (page 224).
 */
export function shoulderRule(
  rule: AlphaRule,
  l1: number,
  l2: number,
  d: number
): { angle: number; inputs: number[] } {
  const { alpha, beta } = reach(l1, l2, d)
  if (rule === "arccos")
    return { angle: alpha, inputs: [cosineOpposite(d, l1, l2)] }
  if (rule === "arcsin") {
    const sine = (l2 * Math.sin(beta)) / d
    return { angle: Math.asin(clamp(sine)), inputs: [sine] }
  }
  const theta2 = Math.PI - beta
  const inputs = [l2 * Math.sin(theta2), l1 + l2 * Math.cos(theta2)]
  return { angle: Math.atan2(inputs[0]!, inputs[1]!), inputs }
}

/** The angle of shoulderRule alone. */
export function shoulderAngle(
  rule: AlphaRule,
  l1: number,
  l2: number,
  d: number
): number {
  return shoulderRule(rule, l1, l2, d).angle
}

/**
 * The posture that a program reaches when it takes alpha from the given rule: the elbow
 * angle is right, the shoulder angle is gamma -+ alpha.
 */
export function postureByRule(
  rule: AlphaRule,
  l1: number,
  l2: number,
  d: number,
  gamma: number,
  side: "righty" | "lefty"
): Posture {
  const alpha = shoulderAngle(rule, l1, l2, d)
  const { theta2 } = reach(l1, l2, d)
  return side === "righty"
    ? { theta1: gamma - alpha, theta2 }
    : { theta1: gamma + alpha, theta2: -theta2 }
}

/** Distance between two points. */
export function gap(a: Point, b: Point): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}

/**
 * Slope of the elbow angle against the distance, from the derivative of the law of cosines
 * d^2 = L1^2 + L2^2 + 2 L1 L2 cos(theta2): d(theta2)/dd = -d / (L1 L2 sin(theta2)).
 * In radians per metre; -Infinity where the arm is straight.
 */
export function elbowSlope(l1: number, l2: number, d: number): number {
  const { theta2 } = reach(l1, l2, d)
  const sine = Math.sin(theta2)
  return sine > 0 ? -d / (l1 * l2 * sine) : -Infinity
}

/**
 * How far the elbow opens when the target moves `step` farther out, or null when the
 * farther target is out of reach.
 */
export function elbowTurn(
  l1: number,
  l2: number,
  d: number,
  step = 0.001
): number | null {
  const now = reach(l1, l2, d)
  const next = reach(l1, l2, d + step)
  // A step that ends on the edge itself may miss it by rounding.
  if (now.state !== "inside" || d + step > l1 + l2 + 1e-9) return null
  return now.theta2 - next.theta2
}

/**
 * The elbow angle from the half-angle form of the law of cosines,
 * tan^2(theta2 / 2) = ((L1 + L2)^2 - d^2) / (d^2 - (L1 - L2)^2).
 * With s = (L1 + L2 + d) / 2 this is the law of cotangents for the angle beta:
 * cot(beta / 2) = (s - d) / r, r^2 = (s - L1)(s - L2)(s - d) / s.
 */
export function elbowByHalfAngle(l1: number, l2: number, d: number): number {
  const top = (l1 + l2) ** 2 - d * d
  const bottom = d * d - (l1 - l2) ** 2
  return 2 * Math.atan2(Math.sqrt(Math.max(0, top)), Math.sqrt(bottom))
}

/**
 * The same angle from the inscribed circle (law of cotangents): tan(beta / 2) = r / (s - d)
 * with r^2 = (s - L1)(s - L2)(s - d) / s, written as one atan2 so that the stretched arm
 * (s = d) gives beta = pi. theta2 = pi - beta.
 */
export function elbowByIncircle(l1: number, l2: number, d: number): number {
  const s = (l1 + l2 + d) / 2
  const beta =
    2 *
    Math.atan2(
      Math.sqrt(Math.max(0, (s - l1) * (s - l2))),
      Math.sqrt(Math.max(0, s * (s - d)))
    )
  return Math.PI - beta
}

/** Elbow angle a short way delta inside the edge: about sqrt(2 delta (L1 + L2) / (L1 L2)). */
export function elbowNearEdge(l1: number, l2: number, delta: number): number {
  return Math.sqrt((2 * delta * (l1 + l2)) / (l1 * l2))
}

/**
 * Elbow speed (rad/s) while the hand moves with the speed v along a straight line that
 * passes the shoulder at the distance `line`; `along` is the place on the line, measured
 * from its nearest point. d^2 = line^2 + along^2, so dd/dt = v along / d.
 */
export function elbowSpeedOnLine(
  l1: number,
  l2: number,
  line: number,
  along: number,
  v: number
): number {
  const d = Math.hypot(line, along)
  return (elbowSlope(l1, l2, d) * v * along) / d
}

/* ------------------------- a cos q + b sin q = h ------------------------- */

/** The link of the last exercise: gripper 0.1 m to the left of the tip of a 0.4 m link. */
export const OFFSET_LINK = { a: 0.1, b: 0.4 } as const

/** Height of the gripper: h = a cos q + b sin q. */
export function gripperHeight(a: number, b: number, q: number): number {
  return a * Math.cos(q) + b * Math.sin(q)
}

/** a cos q + b sin q = R cos(q - phi): R = hypot(a, b), phi = atan2(b, a). */
export function oneCosine(a: number, b: number) {
  return { amplitude: Math.hypot(a, b), peak: Math.atan2(b, a) }
}

/**
 * All q in (-pi, pi] with a cos q + b sin q = h: phi -+ atan2(sqrt(a^2 + b^2 - h^2), h).
 * Two answers below the peak, one on it, none above. The smaller angle comes first.
 */
export function heightAngles(a: number, b: number, h: number): number[] {
  const under = a * a + b * b - h * h
  const { peak } = oneCosine(a, b)
  if (under < -1e-15) return []
  const wrap = (q: number) => {
    const turned = Math.atan2(Math.sin(q), Math.cos(q))
    // atan2 names the direction opposite to +x either pi or -pi, depending on rounding.
    return Math.abs(Math.abs(turned) - Math.PI) < 1e-12 ? Math.PI : turned
  }
  if (under <= 1e-15) return [wrap(peak)]
  const half = Math.atan2(Math.sqrt(under), h)
  return [wrap(peak - half), wrap(peak + half)].sort((p, q) => p - q)
}

export interface HalfAngleRoots {
  /** (a + h) t^2 - 2 b t + (h - a) = 0 for t = tan(q / 2). */
  coefficients: [number, number, number]
  /** The real roots t, smaller first. One root when the t^2 term is missing. */
  roots: number[]
  /** q = 2 atan(t) for each root. */
  angles: number[]
  /** True when a + h = 0: q = 180 degrees solves the equation but has no t. */
  losesHalfTurn: boolean
}

/** The tangent half-angle substitution: sin q = 2t / (1 + t^2), cos q = (1 - t^2) / (1 + t^2). */
export function halfAngleRoots(
  a: number,
  b: number,
  h: number
): HalfAngleRoots {
  const coefficients: [number, number, number] = [a + h, -2 * b, h - a]
  const losesHalfTurn = Math.abs(a + h) < 1e-12
  const under = a * a + b * b - h * h
  let roots: number[] = []
  if (losesHalfTurn) roots = b !== 0 ? [(h - a) / (2 * b)] : []
  else if (under >= -1e-15) {
    const root = Math.sqrt(Math.max(0, under))
    roots =
      root < 1e-9
        ? [b / (a + h)]
        : [(b - root) / (a + h), (b + root) / (a + h)].sort((p, q) => p - q)
  }
  return {
    coefficients,
    roots,
    angles: roots.map((t) => 2 * Math.atan(t)),
    losesHalfTurn,
  }
}

/**
 * Shoulder angles of an arm whose plane passes the axis at the offset d1 (page 223):
 * py cos(theta1) - px sin(theta1) = d1. Righty phi - alpha and lefty pi + phi + alpha with
 * phi = atan2(py, px), alpha = atan2(d1, sqrt(px^2 + py^2 - d1^2)). null inside the circle
 * of radius d1.
 */
export function offsetShoulder(
  [px, py]: Point,
  d1: number
): { righty: number; lefty: number; printedLefty: number } | null {
  const under = px * px + py * py - d1 * d1
  if (under < 0) return null
  const phi = Math.atan2(py, px)
  const alpha = Math.atan2(d1, Math.sqrt(under))
  const wrap = (q: number) => Math.atan2(Math.sin(q), Math.cos(q))
  return {
    righty: phi - alpha,
    lefty: wrap(Math.PI + phi + alpha),
    // As printed in the May 2017 preprint: pi + atan2(py, px) + atan2(-sqrt(...), d1).
    printedLefty: wrap(Math.PI + phi + Math.atan2(-Math.sqrt(under), d1)),
  }
}
