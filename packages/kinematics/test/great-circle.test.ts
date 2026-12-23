import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import {
  DEG,
  EARTH_RADIUS_KM,
  PLACES,
  STEP_BELOW_ONE,
  angleBetween,
  arcPoints,
  arccosGap,
  arccosIndex,
  arccosValue,
  axisQuaternion,
  centralAngleCosine,
  centralAngleHaversine,
  constantCourse,
  degreesAsPlane,
  distanceKm,
  flatMapKm,
  flyGreatCircle,
  followCourse,
  initialCourse,
  mercator,
  oneMinusCosine,
  orthographic,
  placeOf,
  poleTriangle,
  poseAngle,
  quaternionProduct,
  rightTriangleSide,
  routePoint,
  stepsBelowOne,
  threeDistances,
  twoTurns,
  unitVector,
  vectorSumQuaternion,
  viewTurn,
  wrapLongitude,
  type Place,
} from "../src/great-circle"

type Name = keyof typeof PLACES
const fixture = JSON.parse(
  readFileSync(
    new URL("../fixtures/great-circle.json", import.meta.url),
    "utf8"
  )
) as {
  routes: {
    from: Name
    to: Name
    km: number
    centralDegrees: number
    fractions: number[]
    latitudes: number[]
    longitudes: number[]
    courses: number[]
    corners: number[]
    constantCourse: number
    constantKm: number
  }[]
  flights: {
    from: Name
    to: Name
    course: number
    end: [number, number]
    missKm: number
  }[]
  flatMap: { metres: number; error: number }[]
  arccosValues: number[]
  turns: {
    alpha: number
    beta: number
    xFirst: boolean
    gamma: number
    axis: number[]
    sides: number[]
    corners: number[]
    vectorSumApart: number
  }[]
  viewTurns: { pan: number; tilts: number[]; degrees: number[] }
}

const { seoul, busan, incheon, jeju, losAngeles, atka } = PLACES

describe("Octave reference", () => {
  it.each(fixture.routes)(
    "measures the route $from to $to",
    ({ from, to, km, centralDegrees, fractions, ...along }) => {
      const a = PLACES[from]
      const b = PLACES[to]
      expect(centralAngleCosine(a, b).c / DEG).toBeCloseTo(centralDegrees, 10)
      expect(centralAngleHaversine(a, b).c / DEG).toBeCloseTo(
        centralDegrees,
        11
      )
      expect(distanceKm(a, b)).toBeCloseTo(km, 9)
      expect(angleBetween(unitVector(a), unitVector(b)) / DEG).toBeCloseTo(
        centralDegrees,
        11
      )
      fractions.forEach((f, i) => {
        const { place, course, km: flown } = routePoint(a, b, f)
        expect(place.lat).toBeCloseTo(along.latitudes[i]!, 10)
        expect(place.lon).toBeCloseTo(along.longitudes[i]!, 10)
        expect(course).toBeCloseTo(along.courses[i]!, 9)
        expect(flown).toBeCloseTo(f * km, 9)
      })
      expect(initialCourse(a, b).course).toBeCloseTo(along.courses[0]!, 9)
      const triangle = poleTriangle(a, b)
      triangle.corners.forEach((corner, i) =>
        expect(corner).toBeCloseTo(along.corners[i]!, 9)
      )
      expect(triangle.sides[2]).toBeCloseTo(centralDegrees, 11)
    }
  )

  it.each(fixture.routes)(
    "finds the constant course from $from to $to",
    ({ from, to, constantCourse: course, constantKm }) => {
      const a = PLACES[from]
      const b = PLACES[to]
      const line = constantCourse(a, b)
      // The reference integrates 1 / cos numerically: 9 decimals of a degree.
      expect(line.course).toBeCloseTo(course, 9)
      expect(line.km).toBeCloseTo(constantKm, 6)
      const end = followCourse(a, line.course, line.km)
      expect(end.lat).toBeCloseTo(b.lat, 10)
      expect(end.lon).toBeCloseTo(b.lon, 9)
      const half = followCourse(a, line.course, line.km / 2)
      expect(initialCourse(a, half).course).not.toBeCloseTo(line.course, 9)
    }
  )

  it.each(fixture.flights)(
    "flies from $from on course $course",
    ({ from, to, course, end, missKm }) => {
      const a = PLACES[from]
      const b = PLACES[to]
      const reached = flyGreatCircle(a, course, centralAngleHaversine(a, b).c)
      expect(reached.lat).toBeCloseTo(end[0], 10)
      expect(wrapLongitude(reached.lon - end[1])).toBeCloseTo(0, 9)
      expect(distanceKm(reached, b)).toBeCloseTo(missKm, 7)
    }
  )

  it.each(fixture.flatMap)(
    "puts the flat map off by $error m at $metres m",
    ({ metres, error }) => {
      // Both sides lose digits in a difference of two large numbers.
      expect(threeDistances(metres).flat - metres).toBeCloseTo(error, 6)
    }
  )

  it("lists the values that the arccos form can return", () => {
    fixture.arccosValues.forEach((value, i) =>
      expect(arccosValue(i + 1)).toBeCloseTo(value, 12)
    )
  })

  it.each(fixture.turns)(
    "joins $alpha deg about x and $beta deg about y (x first: $xFirst)",
    ({ alpha, beta, xFirst, gamma, axis, sides, corners, vectorSumApart }) => {
      const turn = twoTurns(alpha, beta, xFirst)
      expect(turn.gamma).toBeCloseTo(gamma, 10)
      turn.axis!.forEach((value, i) => expect(value).toBeCloseTo(axis[i]!, 12))
      turn.sides!.forEach((value, i) =>
        expect(value).toBeCloseTo(sides[i]!, 10)
      )
      turn.corners.forEach((value, i) =>
        expect(value).toBeCloseTo(corners[i]!, 10)
      )
      expect(turn.triangle).toBe(true)
      expect(
        poseAngle(turn.quaternion, vectorSumQuaternion(alpha, beta))
      ).toBeCloseTo(vectorSumApart, 9)
    }
  )

  it("turns the view of a camera less when it looks up", () => {
    const { pan, tilts, degrees } = fixture.viewTurns
    tilts.forEach((tilt, i) =>
      expect(viewTurn(pan, tilt)).toBeCloseTo(degrees[i]!, 11)
    )
  })
})

describe("the parts of the module", () => {
  it("goes from a place to its vector and back", () => {
    for (const place of Object.values(PLACES)) {
      const back = placeOf(unitVector(place))
      expect(back.lat).toBeCloseTo(place.lat, 12)
      expect(back.lon).toBeCloseTo(place.lon, 12)
    }
    expect(wrapLongitude(190)).toBe(-170)
    expect(wrapLongitude(-180)).toBe(180)
    expect(wrapLongitude(244.838 - 360)).toBeCloseTo(-115.162, 12)
  })

  it("keeps sin(course) cos(latitude) along a great circle", () => {
    const start = initialCourse(incheon, losAngeles).course
    const constant = Math.sin(start * DEG) * Math.cos(incheon.lat * DEG)
    for (const f of [0.1, 0.3, 0.47, 0.8, 1]) {
      const { place, course } = routePoint(incheon, losAngeles, f)
      expect(Math.sin(course * DEG) * Math.cos(place.lat * DEG)).toBeCloseTo(
        constant,
        12
      )
    }
  })

  it("draws a great circle through the centre of the view as a straight line", () => {
    const middle = routePoint(incheon, losAngeles, 0.5)
    const view = orthographic(middle.place)
    const centre = view(middle.place)
    expect(centre.x).toBeCloseTo(0, 12)
    expect(centre.y).toBeCloseTo(0, 12)
    const slope = Math.tan((90 - middle.course) * DEG)
    for (const f of [0, 0.2, 0.7, 1]) {
      const { x, y, front } = view(routePoint(incheon, losAngeles, f).place)
      expect(front).toBe(true)
      expect(y).toBeCloseTo(slope * x, 12)
    }
    expect(view({ lat: -53, lon: 6 }).front).toBe(false)
  })

  it("draws the constant course as a straight line on the Mercator map", () => {
    const line = constantCourse(incheon, losAngeles)
    const slope = 1 / Math.tan(line.course * DEG)
    for (const f of [0.25, 0.5, 1]) {
      const place = followCourse(incheon, line.course, f * line.km)
      const dx = wrapLongitude(place.lon - incheon.lon) * DEG
      expect(mercator(place.lat) - mercator(incheon.lat)).toBeCloseTo(
        slope * dx,
        10
      )
    }
  })

  it("samples an arc with both ends", () => {
    const u = unitVector(seoul)
    const v = unitVector(busan)
    const arc = arcPoints(u, v, 8)
    expect(arc).toHaveLength(9)
    expect(angleBetween(arc[0]!, u)).toBeCloseTo(0, 12)
    expect(angleBetween(arc[8]!, v)).toBeCloseTo(0, 7)
    expect(angleBetween(arc[4]!, u)).toBeCloseTo(angleBetween(u, v) / 2, 12)
  })

  it("has no triangle when one of the turns is zero", () => {
    const one = twoTurns(90, 0, true)
    expect(one.triangle).toBe(false)
    expect(one.gamma).toBeCloseTo(90, 12)
    expect(one.axis![0]).toBeCloseTo(1, 12)
    expect(twoTurns(0, 0, true).axis).toBeNull()
    expect(twoTurns(0, 0, true).triangle).toBe(false)
  })

  it("keeps every arccos result on the lattice R arccos(1 - k 2^-53)", () => {
    for (const metres of [0.01, 0.05, 0.1, 0.2, 0.5, 1, 3, 10]) {
      const { cosC, arccos, haversine } = threeDistances(metres)
      const k = Math.round((1 - cosC) / STEP_BELOW_ONE)
      expect(1 - k * STEP_BELOW_ONE).toBe(cosC)
      expect(arccos).toBe(arccosValue(k))
      // The result is at most a few gaps from the truth, and the haversine form is right.
      expect(Math.abs(arccos - metres)).toBeLessThan(
        Math.max(0.1, 3 * arccosGap(metres))
      )
      expect(Math.abs(haversine - metres)).toBeLessThan(2e-9)
    }
  })
})

describe("the lattice of the arccos form", () => {
  it("finds the true distance between two neighbouring values", () => {
    for (const metres of [0.05, 0.1, 0.3, 1, 7, 40]) {
      const k = arccosIndex(metres)
      expect(arccosValue(Math.floor(k))).toBeLessThanOrEqual(metres)
      expect(arccosValue(Math.floor(k) + 1)).toBeGreaterThan(metres)
    }
    // The whole numbers are the values themselves.
    for (const k of [1, 2, 3, 50, 110]) {
      expect(arccosIndex(arccosValue(k))).toBeCloseTo(k, 6)
    }
    expect(arccosIndex(-1)).toBe(0)
  })

  it("counts the doubles between a cosine and 1", () => {
    expect(stepsBelowOne(1)).toBe(0)
    expect(stepsBelowOne(1 - STEP_BELOW_ONE)).toBe(1)
    expect(stepsBelowOne(1 - 110 * STEP_BELOW_ONE)).toBe(110)
  })

  it("exercise 2: at 1 m cos c is stored 110 or 111 steps below 1, 4.52 mm apart", () => {
    expect(arccosIndex(1).toFixed(2)).toBe("110.95")
    expect([110, 111]).toContain(stepsBelowOne(threeDistances(1).cosC))
    expect(arccosValue(110).toFixed(6)).toBe("0.995690")
    expect(arccosValue(111).toFixed(6)).toBe("1.000205")
    expect((1000 * (arccosValue(111) - arccosValue(110))).toFixed(2)).toBe(
      "4.52"
    )
    expect(stepsBelowOne(threeDistances(0.1).cosC)).toBe(2)
  })
})

/** The text of the lesson, with its rounding. */
describe("numbers quoted in the great-circle lesson", () => {
  const route = (from: Place, to: Place) => ({
    km: distanceKm(from, to).toFixed(2),
    start: initialCourse(from, to).course.toFixed(2),
    at: (percent: number) => routePoint(from, to, percent / 100),
  })

  it("opens with the beginner's course of 140.06 deg that misses Busan by 30.69 km", () => {
    const guess = degreesAsPlane(seoul, busan)
    expect(guess.course.toFixed(2)).toBe("140.06")
    expect(guess.km.toFixed(2)).toBe("357.81")
    expect((busan.lat - seoul.lat).toFixed(3)).toBe("-2.467")
    expect((busan.lon - seoul.lon).toFixed(3)).toBe("2.066")
    const end = flyGreatCircle(
      seoul,
      140.06,
      centralAngleHaversine(seoul, busan).c
    )
    expect(distanceKm(end, busan).toFixed(2)).toBe("30.69")
    expect((EARTH_RADIUS_KM * DEG).toFixed(2)).toBe("111.19")
    // One degree of longitude at the latitude of Seoul.
    expect((EARTH_RADIUS_KM * DEG * Math.cos(seoul.lat * DEG)).toFixed(2)).toBe(
      "88.14"
    )
  })

  it("exercise 1: Seoul to Busan is 330.88 km, course 145.38 deg, 146.60 deg on arrival", () => {
    const r = route(seoul, busan)
    expect(r.km).toBe("330.88")
    expect(r.start).toBe("145.38")
    expect([25, 50, 75, 100].map((p) => r.at(p).course.toFixed(2))).toEqual([
      "145.70",
      "146.01",
      "146.31",
      "146.60",
    ])
    const line = constantCourse(seoul, busan)
    expect(line.course.toFixed(2)).toBe("146.00")
    expect(line.km.toFixed(2)).toBe("330.89")
  })

  it("exercise 1: Incheon to Los Angeles starts at 48.79 deg and arrives at 133.97 deg", () => {
    const r = route(incheon, losAngeles)
    expect(r.km).toBe("9627.22")
    expect(r.start).toBe("48.79")
    expect([25, 47, 50, 75, 100].map((p) => r.at(p).course.toFixed(2))).toEqual(
      ["66.33", "90.01", "93.50", "118.89", "133.97"]
    )
    const middle = r.at(50).place
    expect(middle.lat.toFixed(2)).toBe("53.26")
    expect((-middle.lon).toFixed(2)).toBe("173.97")
    const top = r.at(47).place
    expect(top.lat.toFixed(2)).toBe("53.34")
    expect((-top.lon).toFixed(2)).toBe("178.32")
    expect((incheon.lat - losAngeles.lat).toFixed(2)).toBe("3.53")
    const line = constantCourse(incheon, losAngeles)
    expect(line.course.toFixed(2)).toBe("92.16")
    expect(line.km.toFixed(2)).toBe("10402.69")
    const longer = line.km - distanceKm(incheon, losAngeles)
    expect(longer.toFixed(2)).toBe("775.47")
    expect(((100 * longer) / distanceKm(incheon, losAngeles)).toFixed(1)).toBe(
      "8.1"
    )
    // The route passes north of Atka in the Aleutian Islands.
    const u = unitVector(incheon)
    const v = unitVector(losAngeles)
    const n = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ]
    const length = Math.hypot(...n)
    const w = unitVector(atka)
    const side = (n[0]! * w[0] + n[1]! * w[1] + n[2]! * w[2]) / length
    expect((EARTH_RADIUS_KM * Math.asin(Math.abs(side))).toFixed(0)).toBe("117")
  })

  it("exercise 1: Incheon to Jeju keeps 179.49 deg to 179.52 deg", () => {
    const r = route(incheon, jeju)
    expect(r.km).toBe("440.13")
    expect(r.start).toBe("179.49")
    expect(r.at(100).course.toFixed(2)).toBe("179.52")
  })

  it("puts the Seoul numbers into the law of cosines", () => {
    const { a, b, C, first, second, cosC, c } = centralAngleCosine(seoul, busan)
    expect((b / DEG).toFixed(3)).toBe("52.433")
    expect((a / DEG).toFixed(3)).toBe("54.900")
    expect((C / DEG).toFixed(3)).toBe("2.066")
    expect(first.toFixed(6)).toBe("0.350574")
    expect(second.toFixed(6)).toBe("0.648077")
    expect(cosC.toFixed(6)).toBe("0.998652")
    expect((c / DEG).toFixed(4)).toBe("2.9757")
    expect(c.toFixed(6)).toBe("0.051936")
    expect((c * EARTH_RADIUS_KM).toFixed(2)).toBe("330.88")
    // With the rounded radians of the text.
    expect((0.051936 * 6371).toFixed(2)).toBe("330.88")
    const { east, north, course, plainArctan } = initialCourse(seoul, busan)
    expect(east.toFixed(6)).toBe("0.029495")
    expect(north.toFixed(6)).toBe("-0.042720")
    expect(course.toFixed(2)).toBe("145.38")
    expect(plainArctan.toFixed(2)).toBe("-34.62")
  })

  it("adds the corners of the two triangles with the pole", () => {
    const short = poleTriangle(seoul, busan)
    expect(short.corners.map((v) => v.toFixed(3))).toEqual([
      "145.378",
      "33.398",
      "2.066",
    ])
    expect(short.sum.toFixed(3)).toBe("180.842")
    const long = poleTriangle(incheon, losAngeles)
    expect(long.corners.map((v) => v.toFixed(3))).toEqual([
      "48.786",
      "46.026",
      "115.162",
    ])
    expect(long.sum.toFixed(3)).toBe("209.974")
    expect(long.sides.map((v) => v.toFixed(2))).toEqual([
      "56.06",
      "52.53",
      "86.58",
    ])
  })

  it("exercise 2: the flat map is 0.88 m long at 100 km and 1.046 km at 1000 km", () => {
    const error = (metres: number) => threeDistances(metres).flat - metres
    expect(error(1e5).toFixed(2)).toBe("0.88")
    expect((error(1e6) / 1000).toFixed(3)).toBe("1.046")
    expect(((100 * error(1e6)) / 1e6).toFixed(2)).toBe("0.10")
    expect((1000 * error(1e4)).toFixed(1)).toBe("0.9")
    expect(Math.abs(error(100))).toBeLessThan(5e-9)
    expect(flatMapKm(seoul, busan).toFixed(2)).toBe("330.91")
    expect(
      (1000 * (flatMapKm(seoul, busan) - distanceKm(seoul, busan))).toFixed(0)
    ).toBe("23")
    for (const metres of [1e5, 1e6]) {
      const { arccos, haversine } = threeDistances(metres)
      expect(Math.abs(arccos - metres)).toBeLessThan(5e-8)
      expect(Math.abs(haversine - metres)).toBeLessThan(2e-9)
    }
  })

  it("exercise 2: the arccos form returns 0.134259 m at 10 cm and 0 at 1 cm", () => {
    expect(threeDistances(0.1).arccos.toFixed(6)).toBe("0.134259")
    expect(threeDistances(0.1).cosC).toBe(1 - 2 * STEP_BELOW_ONE)
    expect(threeDistances(0.01).cosC).toBe(1)
    expect(threeDistances(0.01).arccos).toBe(0)
    expect(threeDistances(0.01).haversine.toFixed(6)).toBe("0.010000")
    // At 1 m the result is one of the two values next to the truth, 4.5 mm apart.
    const one = threeDistances(1)
    expect(["0.995690", "1.000205"]).toContain(one.arccos.toFixed(6))
    expect(String(one.cosC).slice(0, 16)).toBe("0.99999999999998")
    expect((1000 * arccosGap(1)).toFixed(1)).toBe("4.5")
    expect((1000 * arccosGap(10)).toFixed(2)).toBe("0.45")
    expect([1, 2, 3, 4].map((k) => (100 * arccosValue(k)).toFixed(1))).toEqual([
      "9.5",
      "13.4",
      "16.4",
      "19.0",
    ])
    // 1 - cos c for one metre, and how many steps of a double that is.
    expect(oneMinusCosine(1).toExponential(2)).toBe("1.23e-14")
    expect((oneMinusCosine(1) / STEP_BELOW_ONE).toFixed(0)).toBe("111")
    expect(STEP_BELOW_ONE.toExponential(2)).toBe("1.11e-16")
    // Below this distance 1 - cos c is less than half a step and cos c rounds to 1.
    expect((100 * 6371000 * Math.sqrt(STEP_BELOW_ONE)).toFixed(1)).toBe("6.7")
  })

  it("splits the haversine of Seoul to Busan into two small numbers", () => {
    const { first, second, h } = centralAngleHaversine(seoul, busan)
    expect(first.toFixed(9)).toBe("0.000463411")
    expect(second.toFixed(9)).toBe("0.000210774")
    expect(h.toFixed(9)).toBe("0.000674185")
    expect(
      (2 * Math.asin(Math.sqrt(0.000674185)) * EARTH_RADIUS_KM).toFixed(2)
    ).toBe("330.88")
  })

  it("exercise 3: 90 deg and 90 deg make 120 deg about (0.5774, 0.5774, -0.5774)", () => {
    const first = twoTurns(90, 90, true)
    expect(first.gamma.toFixed(3)).toBe("120.000")
    expect(first.axis!.map((v) => v.toFixed(4))).toEqual([
      "0.5774",
      "0.5774",
      "-0.5774",
    ])
    expect(first.sides!.map((v) => v.toFixed(3))).toEqual(["54.736", "54.736"])
    expect(first.corners.map((v) => v.toFixed(0))).toEqual(["45", "45", "120"])
    expect(first.vectorSum.toFixed(4)).toBe("127.2792")
    expect(first.quaternion.map((v) => v.toFixed(1))).toEqual([
      "0.5",
      "0.5",
      "0.5",
      "-0.5",
    ])
    const swapped = twoTurns(90, 90, false)
    expect(swapped.gamma.toFixed(3)).toBe("120.000")
    expect(swapped.axis!.map((v) => v.toFixed(4))).toEqual([
      "0.5774",
      "0.5774",
      "0.5774",
    ])
  })

  it("exercise 3: the other buttons", () => {
    const flat = twoTurns(180, 180, true)
    expect(flat.gamma.toFixed(3)).toBe("180.000")
    expect(flat.axis![2]).toBeCloseTo(-1, 12)
    expect(flat.corners).toEqual([90, 90, 90])
    const middle = twoTurns(30, 40, true)
    expect(middle.gamma.toFixed(4)).toBe("49.6284")
    expect(middle.corners[2].toFixed(4)).toBe("155.1858")
    expect(middle.vectorSum.toFixed(4)).toBe("50.0000")
    const small = twoTurns(3, 4, true)
    expect(small.gamma.toFixed(4)).toBe("4.9996")
    expect(small.axis!.map((v) => v.toFixed(4))).toEqual([
      "0.5998",
      "0.7999",
      "-0.0209",
    ])
    expect(small.vectorSum.toFixed(4)).toBe("5.0000")
    const sixty = twoTurns(60, 60, true)
    expect(sixty.gamma.toFixed(4)).toBe("82.8192")
    expect(sixty.corners[2].toFixed(4)).toBe("138.5904")
  })

  it("checks 90 deg and 90 deg with the law of cosines for angles and the half-side formula", () => {
    const cosC =
      -Math.cos(45 * DEG) * Math.cos(45 * DEG) +
      Math.sin(45 * DEG) * Math.sin(45 * DEG) * Math.cos(90 * DEG)
    expect(cosC.toFixed(4)).toBe("-0.5000")
    expect((Math.acos(cosC) / DEG).toFixed(3)).toBe("120.000")
    // cos(gamma/2) = cos(alpha/2) cos(beta/2) for perpendicular axes.
    for (const [alpha, beta] of [
      [90, 90],
      [30, 40],
      [3, 4],
    ] as const)
      expect(
        Math.cos((twoTurns(alpha, beta, true).gamma * DEG) / 2)
      ).toBeCloseTo(
        Math.cos((alpha * DEG) / 2) * Math.cos((beta * DEG) / 2),
        14
      )
    // Half-side formula: three corners 45, 45 and 120 deg give the side between the axes.
    const [A, B, C] = [45 * DEG, 45 * DEG, 120 * DEG]
    const S = (A + B + C) / 2
    expect((S / DEG).toFixed(0)).toBe("105")
    const side = (first: number, second: number, third: number) =>
      2 *
      Math.atan(
        Math.sqrt(
          (-Math.cos(S) * Math.cos(S - first)) /
            (Math.cos(S - second) * Math.cos(S - third))
        )
      )
    expect(Math.tan(side(C, A, B) / 2).toFixed(4)).toBe("1.0000")
    expect((side(C, A, B) / DEG).toFixed(3)).toBe("90.000")
    expect((side(A, B, C) / DEG).toFixed(3)).toBe("54.736")
  })

  it("multiplies two quaternions as the rotation matrices multiply", () => {
    // Rotation matrix of a unit quaternion, Modern Robotics (B.12).
    const matrix = ([w, x, y, z]: readonly [
      number,
      number,
      number,
      number,
    ]) => [
      [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (w * y + x * z)],
      [2 * (w * z + x * y), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
      [2 * (x * z - w * y), 2 * (w * x + y * z), 1 - 2 * (x * x + y * y)],
    ]
    // Axes that are neither x nor y, so that every term of (B.15) takes part.
    const q = axisQuaternion([1, -2, 3], 0.7)
    const p = axisQuaternion([-2, 1, 0.5], 1.9)
    const [Q, P, N] = [q, p, quaternionProduct(q, p)].map(matrix)
    for (const i of [0, 1, 2])
      for (const j of [0, 1, 2])
        expect(N![i]![j]).toBeCloseTo(
          Q![i]![0]! * P![0]![j]! +
            Q![i]![1]! * P![1]![j]! +
            Q![i]![2]! * P![2]![j]!,
          14
        )
  })

  it("multiplies the two quaternions of 90 deg by hand", () => {
    const h = Math.SQRT1_2
    const product = quaternionProduct([h, 0, h, 0], [h, h, 0, 0])
    expect(product.map((v) => v.toFixed(1))).toEqual([
      "0.5",
      "0.5",
      "0.5",
      "-0.5",
    ])
    expect(axisQuaternion([0, 2, 0], 90 * DEG)[2]).toBeCloseTo(h, 14)
  })

  it("compares the three geometries for two legs of 1", () => {
    expect(rightTriangleSide(1, "plane").toFixed(4)).toBe("1.4142")
    expect(rightTriangleSide(1, "sphere").toFixed(4)).toBe("1.2746")
    expect(rightTriangleSide(1, "hyperbolic").toFixed(4)).toBe("1.5134")
  })

  it("turns the view of a camera by 40.000, 34.459, 19.693 and 6.810 deg", () => {
    expect(
      [0, 30, 60, 80].map((tilt) => viewTurn(40, tilt).toFixed(3))
    ).toEqual(["40.000", "34.459", "19.693", "6.810"])
  })
})

describe("numbers that the finished great-circle text adds", () => {
  const { seoul, busan } = PLACES

  it("compares the two courses and splits the corner at the pole", () => {
    const course = Number(initialCourse(seoul, busan).course.toFixed(2))
    const plane = Number(degreesAsPlane(seoul, busan).course.toFixed(2))
    expect((course - plane).toFixed(2)).toBe("5.32")
    const arrival = routePoint(seoul, busan, 1).course
    expect((Number(arrival.toFixed(2)) - course).toFixed(2)).toBe("1.22")
    const { corners, sum } = poleTriangle(seoul, busan)
    expect((180 - corners[1]).toFixed(2)).toBe("146.60")
    // Corner at the pole = growth of the course + excess over 180 degrees.
    expect(
      arrival - initialCourse(seoul, busan).course + (sum - 180)
    ).toBeCloseTo(corners[2], 9)
    expect((sum - 180).toFixed(3)).toBe("0.842")
  })

  it("returns zero up to 6.31 cm and no longer at 7.94 cm", () => {
    expect(threeDistances(0.0631).arccos).toBe(0)
    // One of the first steps of the lattice; which one depends on the last bit of cos c.
    expect(threeDistances(0.0794).arccos).toBeGreaterThan(0.09)
    expect(arccosGap(1) * 1000).toBeCloseTo(4.52, 1)
    expect(Math.abs(threeDistances(1e4).flat - 1e4) * 1000).toBeCloseTo(0.9, 1)
    expect(Math.abs(threeDistances(100).flat - 100)).toBeLessThan(1e-4)
  })

  it("has the single-precision steps of the Python section", () => {
    const metres = EARTH_RADIUS_KM * 1000
    // The next value below 1 in float32 is 1 - 2^-24.
    expect(((metres * Math.acos(1 - 2 ** -24)) / 1000).toFixed(1)).toBe("2.2")
    // Longitude 2.216 rad lies in [2, 4): steps of 2^-22 rad. Latitude 0.656 rad: 2^-24.
    expect(seoul.lon * DEG).toBeGreaterThan(2)
    expect(seoul.lon * DEG).toBeLessThan(4)
    expect((metres * 2 ** -22 * Math.cos(seoul.lat * DEG)).toFixed(1)).toBe(
      "1.2"
    )
    expect(seoul.lat * DEG).toBeGreaterThan(0.5)
    expect(seoul.lat * DEG).toBeLessThan(1)
    expect((metres * 2 ** -24).toFixed(2)).toBe("0.38")
  })

  it("solves the triangles of exercise 3 and of the check question", () => {
    expect((-Math.cos(15 * DEG) * Math.cos(20 * DEG)).toFixed(6)).toBe(
      "-0.907673"
    )
    expect(Math.cos(75 * DEG).toFixed(6)).toBe("0.258819")
    expect(Math.cos(15 * DEG).toFixed(6)).toBe("0.965926")
    const sixty = twoTurns(60, 60, true)
    expect(sixty.gamma.toFixed(4)).toBe("82.8192")
    expect((sixty.gamma / 2).toFixed(4)).toBe("41.4096")
    expect(sixty.corners[2].toFixed(4)).toBe("138.5904")
    expect(sixty.vectorSum.toFixed(4)).toBe("84.8528")
    const small = twoTurns(3, 4, true)
    expect(
      (small.corners[0] + small.corners[1] + small.corners[2]).toFixed(4)
    ).toBe("181.0002")
  })
})
