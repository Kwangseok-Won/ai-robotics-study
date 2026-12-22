import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import type { Vec2 } from "../src/camera"
import {
  graspQuality,
  hullBallRadius3,
  lineOfSight,
  planarForceClosure,
  type PlanarContact,
} from "../src/friction"
import type { Vec3 } from "../src/se3"
import {
  SQUARE_POSITIONS,
  analyseGrasp,
  convexPolygon,
  forceToResist,
  hullEdges,
  hullFaces,
  hullVolume,
  leastTotalWeight,
  minkowskiPoints,
  polygonArea,
  squareContact,
  wrenchSpacePoints,
  type GraspAnalysis,
  type SquareContact,
} from "../src/wrench-hull"

interface GraspCase {
  mu: number
  about: Vec2
  len: number
  /** x, y and the direction of the inward normal. */
  contacts: Vec3[]
  edges: Vec3[]
  quality: number
  volume: number
  spaceVolume: number
  outlineArea: number
  spaceOutlineArea: number
  /** Least normal force against DISTURBANCES; null when nothing cancels it. */
  force: (number | null)[]
  selection?: SquareContact[]
}

const fixture = JSON.parse(
  readFileSync(new URL("../fixtures/wrench-hull.json", import.meta.url), "utf8")
) as { square: GraspCase[]; random: GraspCase[] }

/** Unit disturbances (m, f_x, f_y) in the order of the fixture. */
const DISTURBANCES: Vec3[] = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
]

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const size = (a: Vec3) => Math.sqrt(dot(a, a))

const contactsOf = (c: GraspCase): PlanarContact[] =>
  c.contacts.map(([x, y, normalAngle]) => ({ p: [x, y], normalAngle }))

const square = (
  selection: SquareContact[],
  mu: number,
  at: Partial<Record<SquareContact, number>> = {}
): { contacts: PlanarContact[]; analysis: GraspAnalysis } => {
  const contacts = selection.map((id) =>
    squareContact(id, at[id] ?? SQUARE_POSITIONS[id])
  )
  return { contacts, analysis: analyseGrasp(contacts, mu) }
}

describe("convexPolygon", () => {
  it("drops interior, repeated and collinear points", () => {
    const corners = convexPolygon([
      [0, 0],
      [2, 0],
      [1, 0],
      [2, 2],
      [0, 2],
      [1, 1],
      [0, 0],
      [0, 1],
    ])
    expect(corners).toEqual([
      [0, 0],
      [2, 0],
      [2, 2],
      [0, 2],
    ])
    expect(polygonArea(corners)).toBe(4)
  })

  it("keeps every corner when a column of points differs in the last bit", () => {
    const e = 2 ** -52
    const corners = convexPolygon([
      [-1, -0.5],
      [-1 - e, 1.5],
      [1 + e, -1.5],
      [1 - e, 1.5],
      [1, 0.5],
      [1, -0.5],
    ])
    expect(corners).toHaveLength(4)
    expect(polygonArea(corners)).toBeCloseTo(5, 12)
  })

  it("gives the ends of a segment and a single point", () => {
    expect(
      convexPolygon([
        [1, 1],
        [0, 0],
        [2, 2],
      ])
    ).toEqual([
      [0, 0],
      [2, 2],
    ])
    expect(
      convexPolygon([
        [3, 4],
        [3, 4],
      ])
    ).toEqual([[3, 4]])
    expect(convexPolygon([])).toEqual([])
  })
})

describe("hullFaces", () => {
  // Every corner of a cube, its centre, and points on a face and on an edge.
  const cube = [
    ...minkowskiPoints([
      [
        [-1, 0, 0],
        [1, 0, 0],
      ],
      [
        [0, -1, 0],
        [0, 1, 0],
      ],
      [
        [0, 0, -1],
        [0, 0, 1],
      ],
    ]),
    [0, 0, 0],
    [1, 0.5, 0],
    [1, 1, 0],
  ] as Vec3[]

  it("joins the triangles of a cube into six squares", () => {
    const faces = hullFaces(cube)
    expect(faces).toHaveLength(6)
    for (const face of faces) {
      expect(face.offset).toBeCloseTo(1, 12)
      expect(face.corners).toHaveLength(4)
      // Counterclockwise from outside: the normal of the first corner turn is outward.
      const [a, b, c] = face.corners as [Vec3, Vec3, Vec3]
      const u: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
      const v: Vec3 = [c[0] - b[0], c[1] - b[1], c[2] - b[2]]
      const n: Vec3 = [
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
      ]
      expect(dot(n, face.normal)).toBeGreaterThan(0)
    }
    expect(hullVolume(faces)).toBeCloseTo(8, 12)
    expect(hullEdges(faces)).toHaveLength(12)
  })

  it("gives a flat set of points one polygon per side and no volume", () => {
    const faces = hullFaces([
      [0, 0, 1],
      [1, 0, 1],
      [0, 1, 1],
      [0.2, 0.2, 1],
    ])
    expect(faces.map((face) => face.offset).sort()).toEqual([-1, 1])
    expect(faces[0]!.corners).toHaveLength(3)
    expect(hullVolume(faces)).toBeCloseTo(0, 15)
    expect(hullEdges(faces)).toHaveLength(3)
  })

  it("gives collinear points no face", () => {
    const faces = hullFaces([
      [0, 0, 0],
      [1, 1, 1],
      [2, 2, 2],
    ])
    expect(faces).toEqual([])
    expect(hullVolume(faces)).toBe(0)
  })
})

describe("grasps against Octave (convhulln, convhull and glpk)", () => {
  const cases = [...fixture.square, ...fixture.random]

  it("has grasps with and without force closure", () => {
    expect(fixture.square).toHaveLength(120)
    expect(fixture.random).toHaveLength(40)
    const closed = cases.filter((c) => c.quality > 0).length
    expect(closed).toBe(101)
  })

  it.each(cases.map((c, i) => [i, c] as const))("grasp %i", (_, c) => {
    const contacts = contactsOf(c)
    const { edges, space, hull, quality, touches } = analyseGrasp(
      contacts,
      c.mu,
      c.about,
      c.len
    )
    edges.forEach((w, i) =>
      w.forEach((x, k) => expect(x).toBeCloseTo(c.edges[i]![k]!, 12))
    )
    expect(quality).toBeCloseTo(c.quality, 9)
    expect(hull.volume).toBeCloseTo(c.volume, 9)
    expect(space.volume).toBeCloseTo(c.spaceVolume, 9)
    expect(polygonArea(hull.outline)).toBeCloseTo(c.outlineArea, 9)
    expect(polygonArea(space.outline)).toBeCloseTo(c.spaceOutlineArea, 9)
    DISTURBANCES.forEach((d, i) => {
      const force = forceToResist(contacts, c.mu, d, c.about, c.len)
      const expected = c.force[i]
      if (expected === null) expect(force).toBe(Infinity)
      else expect(force / expected!).toBeCloseTo(1, 7)
    })

    // The same quality and verdict as the functions of friction.ts.
    expect(hullBallRadius3(edges)).toBeCloseTo(quality, 12)
    expect(graspQuality(contacts, c.mu, c.about, c.len)).toBeCloseTo(
      quality,
      12
    )
    expect(planarForceClosure(contacts, c.mu)).toBe(quality > 0)

    // The hull lies inside the space (the notes: W~ is a subset of W).
    for (const face of space.faces)
      for (const w of edges)
        expect(dot(face.normal, w)).toBeLessThanOrEqual(face.offset + 1e-9)
    expect(space.volume).toBeGreaterThanOrEqual(hull.volume - 1e-9)

    // The ball touches the hull at every listed point and nowhere leaves it.
    expect(touches.length > 0).toBe(quality > 0)
    for (const touch of touches) {
      expect(size(touch)).toBeCloseTo(quality, 12)
      const away = touch.map((x) => -x / quality) as Vec3
      expect(
        forceToResist(contacts, c.mu, away, c.about, c.len) * quality
      ).toBeCloseTo(1, 7)
    }
  })

  it("needs the most force in the direction of the quality", () => {
    for (const c of cases.filter((g) => g.quality > 0)) {
      const { edges, hull, quality } = analyseGrasp(
        contactsOf(c),
        c.mu,
        c.about,
        c.len
      )
      for (let i = 0; i < 40; i++) {
        // Points of a Fibonacci sphere.
        const z = 1 - (2 * i + 1) / 40
        const r = Math.sqrt(1 - z * z)
        const angle = i * Math.PI * (3 - Math.sqrt(5))
        const target: Vec3 = [r * Math.cos(angle), r * Math.sin(angle), z]
        const force = leastTotalWeight(edges, target)
        expect(force * quality).toBeLessThanOrEqual(1 + 1e-7)
        // The hull reaches 1 / force in that direction.
        const reach = Math.max(
          ...hull.faces.map((face) => dot(face.normal, target) / face.offset)
        )
        expect(force / reach).toBeCloseTo(1, 7)
      }
    }
  })
})

describe("wrenchSpacePoints", () => {
  it("adds one of 0, w_i1 and w_i2 per contact", () => {
    const { contacts, analysis } = square([1, 2, 3], 0.3)
    const points = wrenchSpacePoints(contacts, 0.3)
    expect(points).toHaveLength(27)
    expect(points[0]).toEqual([0, 0, 0])
    const all = analysis.edges.reduce(
      (sum, w) => sum.map((x, i) => x + w[i]! / 2) as Vec3,
      [0, 0, 0] as Vec3
    )
    // Every finger at its limit, pressing along its normal: f_y = -1 + 1 + 1.
    all.forEach((x, i) => expect(x).toBeCloseTo([0.5, 0, 1][i]!, 12))
  })
})

describe("the square of the lesson", () => {
  it("cannot turn clockwise with contacts 1 and 2", () => {
    const { contacts, analysis } = square([1, 2], 0.3)
    expect(analysis.quality).toBe(0)
    const moments = analysis.edges.map((w) => w[0])
    expect(moments.map((m) => m.toFixed(1))).toEqual([
      "0.2",
      "0.8",
      "0.2",
      "0.8",
    ])
    const reach = analysis.space.outline.map((p) => p[1])
    expect(Math.min(...reach)).toBeCloseTo(0, 12)
    expect(Math.max(...reach)).toBeCloseTo(1.6, 12)
    // Only a clockwise disturbance can be cancelled.
    const force = DISTURBANCES.map((d) => forceToResist(contacts, 0.3, d))
    expect(force[1]).toBeCloseTo(1.25, 12)
    expect(force.filter((f) => f === Infinity)).toHaveLength(5)
  })

  it("shares the quality with and without contact 2, not the volume", () => {
    for (const mu of [0.05, 0.3, 0.6, 1]) {
      const pair = square([1, 3], mu).analysis
      const triple = square([1, 2, 3], mu).analysis
      expect(triple.quality).toBeCloseTo(pair.quality, 12)
      expect(triple.hull.volume).toBeGreaterThan(1.7 * pair.hull.volume)
      // A tetrahedron with the origin as its centroid: 8 mu^2 / 3.
      expect(pair.hull.volume).toBeCloseTo((8 * mu * mu) / 3, 12)
    }
  })

  it("closes with contacts 1 and 2 only above mu = 0.5", () => {
    // The line between them leaves the normals by atan(1 / 2).
    expect(square([1, 2], 0.5).analysis.quality).toBe(0)
    expect(square([1, 2], 0.55).analysis.quality).toBeGreaterThan(0)
  })

  it("hides a missing f_x when it is seen along f_x", () => {
    // Without friction the three wrenches lie in the plane f_x = 0. Seen along f_x
    // the origin is inside their triangle, but nothing resists a push to the side.
    const { contacts, analysis } = square([1, 2, 3], 0, { 1: -0.3 })
    const corners = analysis.hull.outline
    expect(corners).toHaveLength(3)
    corners.forEach((a, i) => {
      const b = corners[(i + 1) % 3]!
      expect(a[0] * b[1] - a[1] * b[0]).toBeGreaterThan(0.1)
    })
    expect(analysis.quality).toBe(0)
    expect(analysis.hull.volume).toBeCloseTo(0, 12)
    expect(forceToResist(contacts, 0, [0, 1, 0])).toBe(Infinity)
    expect(forceToResist(contacts, 0, [0, 0, -1])).toBeCloseTo(1, 12)
  })
})

/* ------------ Values quoted in exercise 6, its script and question 8 ------------ */

describe("values quoted in the lesson", () => {
  /** Digits as the widget and the text show them, without "-0.00". */
  const show = (x: number, digits = 2) =>
    (Math.abs(x) < 1e-12 ? 0 : x).toFixed(digits)
  const moments = ({ space }: GraspAnalysis) => {
    const reach = space.outline.map((p) => p[1])
    return [show(Math.min(...reach)), show(Math.max(...reach))]
  }
  /** Forces against ccw, cw, right, left, up and down in this order. */
  const needed = (contacts: PlanarContact[], mu: number) =>
    DISTURBANCES.map((d) => show(forceToResist(contacts, mu, d)))
  const weakest = ({ touches, quality }: GraspAnalysis) =>
    touches.map((w) => w.map((x) => show(-x / quality)))

  it("steps 1 and 2: contacts 1 and 2", () => {
    const { contacts, analysis } = square([1, 2], 0.3)
    expect(contacts[0]!.p).toEqual([-0.5, 1])
    expect(analysis.edges[0]!.map((x) => show(x))).toEqual([
      "0.20",
      "0.30",
      "-1.00",
    ])
    expect(moments(analysis)).toEqual(["0.00", "1.60"])
    expect(analysis.quality).toBe(0)
    expect(needed(contacts, 0.3)).toEqual([
      "Infinity",
      "1.25",
      "Infinity",
      "Infinity",
      "Infinity",
      "Infinity",
    ])
  })

  it("steps 3 to 5: contacts 1, 2 and 3", () => {
    const { contacts, analysis } = square([1, 2, 3], 0.3)
    expect(analysis.edges).toHaveLength(6)
    expect(analysis.edges[4]![0]).toBeLessThan(0)
    expect(analysis.edges[5]![0]).toBeLessThan(0)
    expect(moments(analysis)).toEqual(["-0.80", "1.60"])
    expect(show(analysis.quality, 3)).toBe("0.185")
    expect(show(analysis.hull.volume, 3)).toBe("0.840")
    expect(show(analysis.space.volume, 3)).toBe("3.840")
    expect(needed(contacts, 0.3)).toEqual([
      "3.33",
      "1.25",
      "3.33",
      "3.33",
      "2.67",
      "1.00",
    ])
    expect(show(1 / analysis.quality)).toBe("5.42")
    expect(weakest(analysis)).toEqual([["0.62", "0.62", "0.49"]])
  })

  it("steps 6 and 7: contacts 1 and 3", () => {
    const { contacts, analysis } = square([1, 3], 0.3)
    expect(show(analysis.quality, 3)).toBe("0.185")
    expect(show(1 / analysis.quality)).toBe("5.42")
    expect(show(analysis.hull.volume, 3)).toBe("0.240")
    expect(needed(contacts, 0.3)).toEqual([
      "3.33",
      "3.33",
      "3.33",
      "3.33",
      "2.67",
      "2.67",
    ])
    // Seen along f_x, the outline stays further from the origin than the ball.
    const { outline } = analysis.hull
    const gap = outline.map((a, i) => {
      const b = outline[(i + 1) % outline.length]!
      return (a[0] * b[1] - a[1] * b[0]) / Math.hypot(b[0] - a[0], b[1] - a[1])
    })
    expect(show(Math.min(...gap), 3)).toBe("0.268")
    // The faces that touch the ball lean in f_x.
    analysis.touches.forEach((w) => expect(Math.abs(w[1])).toBeGreaterThan(0.1))
  })

  it("step 8: contact 1 in the middle, and no quality above mu", () => {
    const { analysis } = square([1, 2, 3], 0.3, { 1: 0 })
    expect(show(analysis.quality, 3)).toBe("0.300")
    expect(weakest(analysis).sort()).toEqual([
      ["0.00", "-1.00", "0.00"],
      ["0.00", "1.00", "0.00"],
    ])
    const places = [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9]
    for (const mu of [0.1, 0.3, 0.7])
      for (const a of places)
        for (const b of places)
          for (const c of places)
            expect(
              graspQuality(
                [squareContact(1, a), squareContact(2, b), squareContact(3, c)],
                mu
              )
            ).toBeLessThanOrEqual(mu + 1e-12)
  })

  it("step 9: three contacts without friction", () => {
    const { contacts, analysis } = square([1, 2, 3], 0, { 1: -0.3 })
    expect(analysis.quality).toBe(0)
    analysis.edges.forEach((w) => expect(Math.abs(w[1])).toBeLessThan(1e-12))
    expect(needed(contacts, 0).slice(2, 4)).toEqual(["Infinity", "Infinity"])
  })

  it("step 10: contacts 1 and 2 at mu 0.50 and 0.55", () => {
    expect(square([1, 2], 0.5).analysis.quality).toBe(0)
    expect(show(square([1, 2], 0.55).analysis.quality, 3)).toBe("0.033")
    const { contacts } = square([1, 2], 0.5)
    const sight = lineOfSight(contacts[0]!, contacts[1]!)
    for (const beta of [sight.beta1, sight.beta2])
      expect(((beta * 180) / Math.PI).toFixed(1)).toBe("26.6")
    expect(sight.requiredMu).toBeCloseTo(0.5, 12)
  })

  it("question 8: contacts 1 and 3 in the middle of their edges", () => {
    const { analysis } = square([1, 3], 0.3, { 1: 0, 3: 0 })
    expect(show(analysis.hull.volume, 3)).toBe("0.240")
    expect(show(analysis.quality, 3)).toBe("0.208")
    expect(show(1 / analysis.quality)).toBe("4.82")
    // Moving both contacts by 0.5 adds 0.5 f_y to every moment.
    square([1, 3], 0.3).analysis.edges.forEach(([m, fx, fy], i) =>
      [m + 0.5 * fy, fx, fy].forEach((x, k) =>
        expect(analysis.edges[i]![k]).toBeCloseTo(x, 12)
      )
    )
  })

  // The output of content/lessons/code/grasp_wrench_hull.m: volume, epsilon, 1 / epsilon.
  it.each([
    [0.3, [1, 2], "0.2400", null, null],
    [0.3, [1, 2, 3], "0.8400", "0.1846", "5.42"],
    [0.3, [1, 3], "0.2400", "0.1846", "5.42"],
    [0.5, [1, 2], "0.6667", null, null],
    [0.5, [1, 2, 3], "1.6667", "0.2887", "3.46"],
    [0.5, [1, 3], "0.6667", "0.2887", "3.46"],
    [0.55, [1, 2], "0.8067", "0.0330", "30.35"],
    [0.55, [1, 2, 3], "1.9067", "0.3123", "3.20"],
    [0.55, [1, 3], "0.8067", "0.3123", "3.20"],
  ] as const)(
    "script, mu %f, contacts %j",
    (mu, ids, volume, quality, force) => {
      const { analysis } = square([...ids], mu)
      expect(show(analysis.hull.volume, 4)).toBe(volume)
      if (quality === null) expect(analysis.quality).toBe(0)
      else {
        expect(show(analysis.quality, 4)).toBe(quality)
        expect(show(1 / analysis.quality)).toBe(force)
      }
    }
  )
})
