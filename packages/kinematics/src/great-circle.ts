/**
 * Triangles on a sphere: distance and course between two places on the Earth (the triangle
 * start, goal, North Pole), three formulas for a short distance and their rounding, the line
 * of constant course, and two rotations of a gripper as a triangle on the sphere of axis
 * directions. Places are latitude and longitude in degrees, courses are degrees clockwise from
 * north, central angles are radians unless a name says otherwise.
 */

export type Vec3 = readonly [number, number, number]
export type Quat = readonly [number, number, number, number]
export interface Place {
  /** Latitude in degrees, north positive. */
  lat: number
  /** Longitude in degrees, east positive. */
  lon: number
}

export const DEG = Math.PI / 180
/** Volumetric mean radius of the Earth (NASA Earth Fact Sheet), km. */
export const EARTH_RADIUS_KM = 6371
const EARTH_RADIUS_M = 6371000
/** Spacing of the doubles just below 1. */
export const STEP_BELOW_ONE = 2 ** -53

/** Stations of the NOAA Integrated Surface Database (isd-history.csv). */
export const PLACES = {
  seoul: { lat: 37.567, lon: 126.967 },
  busan: { lat: 35.1, lon: 129.033 },
  incheon: { lat: 37.469, lon: 126.451 },
  jeju: { lat: 33.511, lon: 126.493 },
  losAngeles: { lat: 33.938, lon: -118.387 },
  /** ATKA AIRPORT on the Aleutian Islands. */
  atka: { lat: 52.22, lon: -174.206 },
} as const satisfies Record<string, Place>

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const norm = (a: Vec3) => Math.sqrt(dot(a, a))
const scale = (a: Vec3, k: number): Vec3 => [k * a[0], k * a[1], k * a[2]]
const mix = (a: Vec3, ka: number, b: Vec3, kb: number): Vec3 => [
  ka * a[0] + kb * b[0],
  ka * a[1] + kb * b[1],
  ka * a[2] + kb * b[2],
]
const normalize = (a: Vec3) => scale(a, 1 / norm(a))

/** A longitude in degrees brought into (-180, 180]. */
export function wrapLongitude(lon: number): number {
  const wrapped = ((((lon + 180) % 360) + 360) % 360) - 180
  return wrapped === -180 ? 180 : wrapped
}

/** Unit vector from the centre of the Earth to a place; z points to the North Pole. */
export function unitVector({ lat, lon }: Place): Vec3 {
  const p = lat * DEG
  const l = lon * DEG
  return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)]
}

export function placeOf(u: Vec3): Place {
  return {
    lat: Math.atan2(u[2], Math.hypot(u[0], u[1])) / DEG,
    lon: Math.atan2(u[1], u[0]) / DEG,
  }
}

/** Unit vectors to the east and to the north at the point u. */
function compass(u: Vec3): { east: Vec3; north: Vec3 } {
  const east = normalize(cross([0, 0, 1], u))
  return { east, north: cross(u, east) }
}

/** Angle between two unit vectors, atan2(|u x v|, u . v): exact for small and large angles. */
export function angleBetween(u: Vec3, v: Vec3): number {
  return Math.atan2(norm(cross(u, v)), dot(u, v))
}

/**
 * Central angle by the law of cosines for sides in the triangle start, goal, North Pole:
 * cos c = cos a cos b + sin a sin b cos C with a = 90 deg - latitude of the goal,
 * b = 90 deg - latitude of the start and C = difference of the longitudes.
 */
export function centralAngleCosine(from: Place, to: Place) {
  const a = (90 - to.lat) * DEG
  const b = (90 - from.lat) * DEG
  const C = (to.lon - from.lon) * DEG
  const first = Math.cos(a) * Math.cos(b)
  const second = Math.sin(a) * Math.sin(b) * Math.cos(C)
  const cosC = first + second
  return { a, b, C, first, second, cosC, c: Math.acos(Math.min(1, cosC)) }
}

/**
 * Central angle by the haversine form of the same law:
 * sin^2(c/2) = sin^2((a - b)/2) + sin a sin b sin^2(C/2).
 */
export function centralAngleHaversine(from: Place, to: Place) {
  const a = (90 - to.lat) * DEG
  const b = (90 - from.lat) * DEG
  const C = (to.lon - from.lon) * DEG
  const first = Math.sin((a - b) / 2) ** 2
  const second = Math.sin(a) * Math.sin(b) * Math.sin(C / 2) ** 2
  const h = first + second
  return { first, second, h, c: 2 * Math.asin(Math.min(1, Math.sqrt(h))) }
}

/** Great-circle distance in km (haversine form). */
export function distanceKm(from: Place, to: Place): number {
  return EARTH_RADIUS_KM * centralAngleHaversine(from, to).c
}

/**
 * Course at `from` towards `to`, 0 to 360 degrees clockwise from north:
 * atan2(sin C cos lat2, cos lat1 sin lat2 - sin lat1 cos lat2 cos C).
 */
export function initialCourse(from: Place, to: Place) {
  const p1 = from.lat * DEG
  const p2 = to.lat * DEG
  const C = (to.lon - from.lon) * DEG
  const east = Math.sin(C) * Math.cos(p2)
  const north =
    Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(C)
  return {
    east,
    north,
    course: (Math.atan2(east, north) / DEG + 360) % 360,
    /** What a plain arctan of the quotient returns. */
    plainArctan: Math.atan(east / north) / DEG,
  }
}

/** Course of the unit tangent t at the point u. */
function courseOf(u: Vec3, t: Vec3): number {
  const { east, north } = compass(u)
  return (Math.atan2(dot(t, east), dot(t, north)) / DEG + 360) % 360
}

/**
 * The point at the fraction f of the great-circle route and the course there. The point is
 * [sin((1 - f) c) u + sin(f c) v] / sin c, and the course is read off its derivative.
 */
export function routePoint(from: Place, to: Place, f: number) {
  const u = unitVector(from)
  const v = unitVector(to)
  const c = angleBetween(u, v)
  const w = normalize(mix(u, Math.sin((1 - f) * c), v, Math.sin(f * c)))
  const t = normalize(mix(u, -Math.cos((1 - f) * c), v, Math.cos(f * c)))
  return {
    place: placeOf(w),
    course: courseOf(w, t),
    km: f * c * EARTH_RADIUS_KM,
  }
}

/** Fly a great circle from `start` with the first course for the central angle c. */
export function flyGreatCircle(start: Place, course: number, c: number): Place {
  const u = unitVector(start)
  const { east, north } = compass(u)
  const t = mix(north, Math.cos(course * DEG), east, Math.sin(course * DEG))
  return placeOf(mix(u, Math.cos(c), t, Math.sin(c)))
}

/**
 * The triangle start, goal, North Pole. Sides in degrees: pole to goal (a), pole to start (b),
 * start to goal (c). Corners in degrees: at the start, at the goal, at the pole.
 */
export function poleTriangle(from: Place, to: Place) {
  const start = initialCourse(from, to).course
  const arrival = routePoint(from, to, 1).course
  const atStart = start <= 180 ? start : 360 - start
  const atGoal = arrival <= 180 ? 180 - arrival : arrival - 180
  const atPole = Math.abs(wrapLongitude(to.lon - from.lon))
  return {
    sides: [
      90 - to.lat,
      90 - from.lat,
      centralAngleHaversine(from, to).c / DEG,
    ] as const,
    corners: [atStart, atGoal, atPole] as const,
    sum: atStart + atGoal + atPole,
  }
}

/** Height of a latitude on a Mercator map: ln tan(45 deg + latitude / 2). */
export function mercator(lat: number): number {
  return Math.log(Math.tan(Math.PI / 4 + (lat * DEG) / 2))
}

/**
 * The line of constant course (rhumb line) between two places: a straight line on a Mercator
 * map, so tan(course) = difference of longitude / difference of Mercator height. Its length is
 * R |difference of latitude| / |cos(course)|, or R cos(latitude) |difference of longitude| along
 * a parallel.
 */
export function constantCourse(from: Place, to: Place) {
  const dLat = (to.lat - from.lat) * DEG
  const dLon = wrapLongitude(to.lon - from.lon) * DEG
  const dPsi = mercator(to.lat) - mercator(from.lat)
  const course = Math.atan2(dLon, dPsi)
  const stretch =
    Math.abs(dPsi) > 1e-12 ? dLat / dPsi : Math.cos(from.lat * DEG)
  return {
    course: (course / DEG + 360) % 360,
    km: EARTH_RADIUS_KM * Math.hypot(dLat, stretch * dLon),
  }
}

/** The place reached after `km` on the constant course from `start`. */
export function followCourse(start: Place, course: number, km: number): Place {
  const theta = course * DEG
  const lat = start.lat + ((km / EARTH_RADIUS_KM) * Math.cos(theta)) / DEG
  const dPsi = mercator(lat) - mercator(start.lat)
  const dLon =
    Math.abs(Math.cos(theta)) > 1e-9
      ? Math.tan(theta) * dPsi
      : ((km / EARTH_RADIUS_KM) * Math.sin(theta)) / Math.cos(start.lat * DEG)
  return { lat, lon: wrapLongitude(start.lon + dLon / DEG) }
}

/**
 * What a beginner computes from the two positions: the differences in degrees taken as
 * y and x of a flat map, one degree being R * 1 deg on both axes.
 */
export function degreesAsPlane(from: Place, to: Place) {
  const dLat = to.lat - from.lat
  const dLon = wrapLongitude(to.lon - from.lon)
  return {
    course: (Math.atan2(dLon, dLat) / DEG + 360) % 360,
    km: EARTH_RADIUS_KM * DEG * Math.hypot(dLat, dLon),
  }
}

/**
 * Flat map that shrinks the east-west axis by the cosine of the mean latitude:
 * x = R (difference of longitude) cos(mean latitude), y = R (difference of latitude).
 */
export function flatMapKm(from: Place, to: Place): number {
  const x =
    wrapLongitude(to.lon - from.lon) *
    DEG *
    Math.cos(((from.lat + to.lat) / 2) * DEG)
  return EARTH_RADIUS_KM * Math.hypot(x, (to.lat - from.lat) * DEG)
}

/**
 * A drone `metres` away from the pad at Seoul City on course 45 degrees, and its distance by
 * three formulas in double precision. All values in metres.
 */
export function threeDistances(metres: number) {
  const pad = PLACES.seoul
  const drone = flyGreatCircle(pad, 45, metres / EARTH_RADIUS_M)
  const p1 = pad.lat * DEG
  const p2 = drone.lat * DEG
  const dl = (drone.lon - pad.lon) * DEG
  const cosC =
    Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(dl)
  const h =
    Math.sin((p2 - p1) / 2) ** 2 +
    Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2
  const x = dl * Math.cos((p1 + p2) / 2)
  return {
    drone,
    /** The number that goes into arccos. */
    cosC,
    flat: EARTH_RADIUS_M * Math.hypot(x, p2 - p1),
    arccos: EARTH_RADIUS_M * Math.acos(Math.min(1, cosC)),
    haversine: 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h)),
  }
}

/** The k-th distance in metres that the arccos form can return: R arccos(1 - k 2^-53). */
export function arccosValue(k: number): number {
  return EARTH_RADIUS_M * Math.acos(1 - k * STEP_BELOW_ONE)
}

/**
 * Where the true distance s lies between those values: s = R arccos(1 - k 2^-53) solved for k
 * with 1 - cos x = x^2 / 2, so k = (s / R)^2 / 2^-52. Its whole part is the value just below.
 */
export function arccosIndex(metres: number): number {
  return (Math.max(0, metres) / EARTH_RADIUS_M) ** 2 / (2 * STEP_BELOW_ONE)
}

/** How many doubles a stored cosine lies below 1. */
export function stepsBelowOne(cosine: number): number {
  return Math.round((1 - cosine) / STEP_BELOW_ONE)
}

/** Gap in metres between neighbouring values of the arccos form near the distance s. */
export function arccosGap(metres: number): number {
  return (EARTH_RADIUS_M * EARTH_RADIUS_M * STEP_BELOW_ONE) / metres
}

/** 1 - cos(s / R), computed without the subtraction: 2 sin^2(s / 2R). */
export function oneMinusCosine(metres: number): number {
  return 2 * Math.sin(metres / EARTH_RADIUS_M / 2) ** 2
}

/** Unit quaternion (cos(angle/2), axis sin(angle/2)), Modern Robotics (B.9). */
export function axisQuaternion(axis: Vec3, angle: number): Quat {
  const s = Math.sin(angle / 2) / norm(axis)
  return [Math.cos(angle / 2), s * axis[0], s * axis[1], s * axis[2]]
}

/** Product n = q p, the rotation of p followed by that of q: Modern Robotics (B.15). */
export function quaternionProduct(q: Quat, p: Quat): Quat {
  return [
    q[0] * p[0] - q[1] * p[1] - q[2] * p[2] - q[3] * p[3],
    q[0] * p[1] + p[0] * q[1] + q[2] * p[3] - q[3] * p[2],
    q[0] * p[2] + p[0] * q[2] + q[3] * p[1] - q[1] * p[3],
    q[0] * p[3] + p[0] * q[3] + q[1] * p[2] - q[2] * p[1],
  ]
}

/** Angle in degrees of the rotation that takes the pose q to the pose p: 2 arccos|q . p|. */
export function poseAngle(q: Quat, p: Quat): number {
  const d = Math.abs(q[0] * p[0] + q[1] * p[1] + q[2] * p[2] + q[3] * p[3])
  return (2 * Math.acos(Math.min(1, d))) / DEG
}

const X_AXIS: Vec3 = [1, 0, 0]
const Y_AXIS: Vec3 = [0, 1, 0]

/**
 * A turn by alpha about the world x axis and a turn by beta about the world y axis, one after
 * the other (degrees). With x first the result is R = Rot(y, beta) Rot(x, alpha). On the sphere
 * of axis directions the two axes and the axis of the single equal turn are the corners of a
 * triangle with the corner angles alpha/2, beta/2 and 180 deg - gamma/2.
 */
export function twoTurns(alpha: number, beta: number, xFirst: boolean) {
  const qx = axisQuaternion(X_AXIS, alpha * DEG)
  const qy = axisQuaternion(Y_AXIS, beta * DEG)
  const quaternion = xFirst
    ? quaternionProduct(qy, qx)
    : quaternionProduct(qx, qy)
  const half = Math.acos(Math.max(-1, Math.min(1, quaternion[0])))
  const sine = Math.hypot(quaternion[1], quaternion[2], quaternion[3])
  const axis: Vec3 | null =
    sine < 1e-12
      ? null
      : [quaternion[1] / sine, quaternion[2] / sine, quaternion[3] / sine]
  const gamma = (2 * half) / DEG
  const triangle = axis !== null && alpha > 0 && beta > 0
  return {
    quaternion,
    /** Angle of the single turn in degrees. */
    gamma,
    /** Its axis, or null when nothing has turned. */
    axis,
    /** True when the three axes are three different points. */
    triangle,
    /** Sides from the x axis and from the y axis to the new axis, degrees. */
    sides: axis
      ? ([
          angleBetween(X_AXIS, axis) / DEG,
          angleBetween(Y_AXIS, axis) / DEG,
        ] as const)
      : null,
    /** Corner angles at x, at y and at the new axis, degrees. */
    corners: [alpha / 2, beta / 2, 180 - gamma / 2] as const,
    /** Length of the vector (alpha, beta), what adding the turns as vectors gives. */
    vectorSum: Math.hypot(alpha, beta),
  }
}

/** The pose that adding the two turns as vectors predicts: axis (alpha, beta, 0). */
export function vectorSumQuaternion(alpha: number, beta: number): Quat {
  const angle = Math.hypot(alpha, beta)
  return angle === 0
    ? [1, 0, 0, 0]
    : axisQuaternion([alpha, beta, 0], angle * DEG)
}

/** Points on the great-circle arc from u to v, both ends included. */
export function arcPoints(u: Vec3, v: Vec3, pieces: number): Vec3[] {
  const c = angleBetween(u, v)
  if (c < 1e-12) return [u, v]
  return Array.from({ length: pieces + 1 }, (_, i) => {
    const f = i / pieces
    return normalize(mix(u, Math.sin((1 - f) * c), v, Math.sin(f * c)))
  })
}

/**
 * Orthographic view of the sphere from far above `centre`, north up: x to the east, y to the
 * north, both in units of the radius; `front` is false on the far side.
 */
export function orthographic(centre: Place) {
  const up = unitVector(centre)
  const { east, north } = compass(up)
  return (place: Place) => {
    const u = unitVector(place)
    return { x: dot(u, east), y: dot(u, north), front: dot(u, up) > 0 }
  }
}

/**
 * Angle in degrees by which the line of sight of a camera turns when its pan changes by `pan`
 * at the fixed tilt: the globe formula with the tilt as latitude and the pan as longitude.
 */
export function viewTurn(pan: number, tilt: number): number {
  return (
    centralAngleHaversine({ lat: tilt, lon: 0 }, { lat: tilt, lon: pan }).c /
    DEG
  )
}

/** Third side of a right triangle with two legs of the same length, curvature +1, 0 or -1. */
export function rightTriangleSide(
  leg: number,
  geometry: "sphere" | "plane" | "hyperbolic"
): number {
  if (geometry === "plane") return Math.SQRT2 * leg
  return geometry === "sphere"
    ? Math.acos(Math.cos(leg) ** 2)
    : Math.acosh(Math.cosh(leg) ** 2)
}
