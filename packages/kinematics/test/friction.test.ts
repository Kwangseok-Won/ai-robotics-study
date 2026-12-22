import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import {
  TRIANGLE,
  TRIANGLE_GRASPS,
  TRIANGLE_NORMALS,
  angleFromNormal,
  circumscribedAreaRatio,
  circumscribedWorstRatio,
  closureWeights,
  coneSlack,
  contactAxes,
  coulombState,
  frictionAngle,
  frictionCoefficient,
  graspQuality,
  graspWrenches,
  hullBallRadius3,
  inFrictionCone,
  inPlanarCone,
  inPyramid,
  inclineState,
  inscribedAreaRatio,
  inscribedWorstRatio,
  lineOfSight,
  planarConeEdges,
  planarConeWeights,
  planarForceClosure,
  planarWrench,
  planarWrenchCone,
  positivelySpans3,
  pyramidEdges,
  pyramidSlack,
  pyramidWeights,
  rank3,
  requiredFriction,
  spatialWrench,
  tangentialCapacity,
  triangleContact,
  triangleGraspContacts,
  type PlanarContact,
  type PyramidKind,
  type Vec2,
  type Vec3,
} from "../src/index"

/* -------------------------------- Fixture --------------------------------- */

interface ConeCase {
  mu: number
  f: Vec3
  slack: number
  inCone: boolean
  angle: number
  required: number | null
}

interface CoulombCase {
  normal: number
  demand: number
  muS: number
  muK: number
  limit: number
  sticks: boolean
  friction: number
  net: number
}

interface InclineCase extends CoulombCase {
  thetaDeg: number
  weight: number
  accelOverG: number
}

interface MemberCase {
  mu: number
  n: number
  phase: number
  radii: number[]
  gammasDeg: number[]
  /** Row-major: every angle of the first radius, then of the second, ... */
  inscribed: number[]
  circumscribed: number[]
}

interface RatioCase {
  n: number
  inscribedWorst: number
  inscribedBest: number
  inscribedArea: number
  circumscribedWorst: number
  circumscribedBest: number
  circumscribedArea: number
}

interface SpanCase {
  name: string
  vectors: Vec3[]
  rank: number
  lpFeasible: boolean
  spans: boolean
  radius: number
  /** Solution of (12.14) for a spanning set of four vectors, else empty. */
  lpK: number[]
}

interface PresetCase {
  name: "a" | "b" | "level"
  left: number
  right: number
  mu: number
  p1: Vec2
  p2: Vec2
  wrenches: Vec3[]
  rank: number
  closure: boolean
  /** Solution of (12.14); zeros without force closure. */
  lpK: number[]
  beta1: number
  beta2: number
  requiredMu: number
  requiredMuLp: number
  length: number
  quality: number
}

interface GridCase {
  left: number
  right: number
  mus: number[]
  closure: number[]
  /** One solution of (12.14) for each mu; zeros without force closure. */
  lpK: number[][]
  quality: number[]
  requiredMu: number
  requiredMuLp: number
}

interface PairCase {
  name: string
  p1: Vec2
  normal1Deg: number
  p2: Vec2
  normal2Deg: number
  beta1: number
  beta2: number
  requiredMu: number | null
  requiredMuLp: number | null
  muBelow: number
  closureBelow: boolean
  muAbove: number
  closureAbove: boolean
}

interface Fixture {
  octaveVersion: string
  angles: { mu: number; alpha: number; alphaDeg: number }[]
  cone: ConeCase[]
  coulomb: CoulombCase[]
  incline: InclineCase[]
  pyramidEdges: {
    mu: number
    n: number
    kind: PyramidKind
    phase: number
    edges: Vec3[]
  }[]
  pyramidMembers: MemberCase[]
  pyramidRatios: RatioCase[]
  pyramidCapacity: {
    gammaDeg: number
    mu: number
    n: number
    kind: PyramidKind
    phase: number
    capacity: number
  }[]
  weightsExample: { mu: number; f: Vec3; k: number[]; sum: Vec3 }
  planarWrenches: { p: Vec2; f: Vec2; w: Vec3 }[]
  spatialWrenches: {
    p: Vec3
    f: Vec3
    w: number[]
    about: Vec3
    wAbout: number[]
  }[]
  figure1219: {
    r: number
    mu: number
    single: Vec3[]
    two: Vec3[]
    aboutContact: Vec3[]
  }
  example127: {
    F: Vec3[]
    k: number[]
    feasible: boolean
    F2: Vec3[]
    feasible2: boolean
  }
  span: SpanCase[]
  graspPresets: PresetCase[]
  graspGrid: GridCase[]
  pairs: PairCase[]
  triangle: {
    vertices: Vec2[]
    minRequiredMu: number
    minAt: Vec2
    tan30: number
    boundary: {
      mu: number
      closureAt: boolean
      closureJustAbove: boolean
      closureJustBelow: boolean
      edgeForces: Vec2[]
      maxFy: number
    }
  }
}

const here = dirname(fileURLToPath(import.meta.url))
const fixture = JSON.parse(
  readFileSync(join(here, "../fixtures/friction.json"), "utf8")
) as Fixture

const DEG = Math.PI / 180

/** Infinity is written as null in the fixture. */
const orInfinity = (x: number | null) => (x === null ? Infinity : x)

function expectVector(
  actual: readonly number[],
  expected: readonly number[],
  digits = 12
) {
  expect(actual.length).toBe(expected.length)
  actual.forEach((v, i) => expect(v).toBeCloseTo(expected[i]!, digits))
}

/**
 * The threshold that bisection on the linear program (12.14) finds. Next to it the
 * weights k grow without bound, so glpk places it to about six digits.
 */
function expectNearLp(actual: number, lp: number) {
  expect(Math.abs(actual - lp)).toBeLessThanOrEqual(
    1e-5 * Math.max(1, Math.abs(lp))
  )
}

/**
 * Weights against the solution k of the linear program (12.14) that glpk found, to
 * 1e-6 of each entry, and the smallest weight is 1.
 */
function expectLpWeights(actual: number[] | null, lp: readonly number[]) {
  expect(actual).not.toBeNull()
  expect(actual!.length).toBe(lp.length)
  actual!.forEach((v, i) =>
    expect(Math.abs(v - lp[i]!)).toBeLessThanOrEqual(
      1e-6 * Math.max(1, Math.abs(lp[i]!))
    )
  )
  expect(Math.min(...actual!)).toBeCloseTo(1, 12)
}

/* ----------------------------- Coulomb friction ---------------------------- */

describe("friction angle", () => {
  it.each(fixture.angles)("atan($mu) matches Octave", ({ mu, alpha }) => {
    expect(frictionAngle(mu)).toBeCloseTo(alpha, 14)
    expect(frictionCoefficient(alpha)).toBeCloseTo(mu, 13)
  })
})

describe("friction cone (12.16)", () => {
  it("rejects a purely tensile force even without tangential load", () => {
    const pull: Vec3 = [0, 0, -1]
    expect(inFrictionCone(pull, 1)).toBe(false)
    expect(requiredFriction(pull)).toBe(Infinity)
    expect(requiredFriction([0, 0, 0])).toBe(0)
  })

  it.each(fixture.cone)("mu $mu, f $f", (c) => {
    expect(coneSlack(c.f, c.mu)).toBeCloseTo(c.slack, 13)
    expect(inFrictionCone(c.f, c.mu)).toBe(c.inCone)
    expect(angleFromNormal(c.f)).toBeCloseTo(c.angle, 12)
    const required = requiredFriction(c.f)
    if (c.required === null) expect(required).toBe(Infinity)
    else expect(required).toBeCloseTo(c.required, 13)
  })

  it("holds a force exactly when its angle from the normal is at most alpha", () => {
    for (const { mu, alpha } of fixture.angles) {
      for (const scale of [0.5, 0.999, 1.001, 1.5]) {
        const angle = Math.min(alpha * scale, Math.PI / 2 - 0.01)
        const f: Vec3 = [Math.sin(angle), 0, Math.cos(angle)]
        if (mu === 0) continue
        expect(inFrictionCone(f, mu)).toBe(angle <= alpha)
        expect(requiredFriction(f) <= mu).toBe(angle <= alpha)
      }
    }
  })
})

describe("Coulomb contact", () => {
  it.each(fixture.coulomb)(
    "normal $normal, load $demand, mu_s $muS, mu_k $muK",
    (c) => {
      const state = coulombState(c.normal, c.demand, c.muS, c.muK)
      expect(state.limit).toBeCloseTo(c.limit, 13)
      expect(state.sticks).toBe(c.sticks)
      expect(state.friction).toBeCloseTo(c.friction, 13)
      expect(state.net).toBeCloseTo(c.net, 13)
      expect(state.kinetic).toBeCloseTo(c.muK * Math.max(0, c.normal), 13)
    }
  )

  it("does not create friction at zero or very small contact forces", () => {
    expect(coulombState(0, 0, 1).sticks).toBe(true)
    expect(coulombState(0, 1e-14, 1)).toMatchObject({
      sticks: false,
      friction: 0,
      net: 1e-14,
    })
    expect(coulombState(1, 1e-14, 0).sticks).toBe(false)
    expect(coulombState(1e-14, 2e-14, 1).sticks).toBe(false)
    expect(coulombState(1e-14, 1e-14 * (1 + 1e-13), 1).sticks).toBe(true)
  })

  it("keeps a load equal to the limit on the sticking side", () => {
    // f_t <= mu f_n includes the boundary. sin and cos of 45 degrees may differ in
    // their last bit, so the comparison has a small relative tolerance.
    expect(inclineState(45 * DEG, 1).sticks).toBe(true)
    expect(coulombState(1, 1 + 1e-13, 1).sticks).toBe(true)
    expect(coulombState(10, 5 + 4e-12, 0.5).sticks).toBe(true)
    expect(coulombState(1, 1 + 1e-9, 1).sticks).toBe(false)
    expect(coulombState(10, 5 + 1e-9, 0.5).sticks).toBe(false)
  })

  it.each(fixture.incline)(
    "plane tilted $thetaDeg degrees, mu_s $muS, mu_k $muK",
    (c) => {
      const state = inclineState(c.thetaDeg * DEG, c.muS, c.muK, c.weight)
      expect(state.normal).toBeCloseTo(c.normal, 13)
      expect(state.demand).toBeCloseTo(c.demand, 13)
      expect(state.limit).toBeCloseTo(c.limit, 13)
      expect(state.sticks).toBe(c.sticks)
      expect(state.friction).toBeCloseTo(c.friction, 13)
      expect(state.net).toBeCloseTo(c.net, 13)
      expect(state.accelOverG).toBeCloseTo(c.accelOverG, 13)
    }
  )

  it("lets a body rest on a slope up to the friction angle", () => {
    for (const mu of [0.1, 0.25, 0.5, 1, 2]) {
      const alpha = frictionAngle(mu)
      expect(inclineState(alpha - 1e-9, mu).sticks).toBe(true)
      expect(inclineState(alpha + 1e-9, mu).sticks).toBe(false)
    }
  })
})

/* --------------------------------- Pyramids -------------------------------- */

describe("pyramid approximations", () => {
  it.each(fixture.pyramidEdges)(
    "$kind edges, mu $mu, n $n, phase $phase",
    ({ mu, n, kind, phase, edges }) => {
      const mine = pyramidEdges(mu, n, kind, phase)
      expect(mine.length).toBe(edges.length)
      mine.forEach((e, i) => expectVector(e, edges[i]!, 13))
    }
  )

  it("gives the four edges of Figure 12.18(c)", () => {
    const mu = 0.5
    const edges = pyramidEdges(mu)
    const textbook: Vec3[] = [
      [mu, 0, 1],
      [0, mu, 1],
      [-mu, 0, 1],
      [0, -mu, 1],
    ]
    edges.forEach((e, i) => expectVector(e, textbook[i]!, 15))
  })

  it.each(fixture.pyramidMembers)(
    "membership by the linear program, mu $mu, n $n, phase $phase",
    (c) => {
      let inside = 0
      c.radii.forEach((radius, a) => {
        c.gammasDeg.forEach((gammaDeg, b) => {
          const g = gammaDeg * DEG
          const f: Vec3 = [
            c.mu * radius * Math.cos(g),
            c.mu * radius * Math.sin(g),
            1,
          ]
          const at = a * c.gammasDeg.length + b
          const inInscribed = c.inscribed[at] === 1
          const inCircumscribed = c.circumscribed[at] === 1
          expect(inPyramid(f, c.mu, c.n, "inscribed", c.phase)).toBe(
            inInscribed
          )
          expect(inPyramid(f, c.mu, c.n, "circumscribed", c.phase)).toBe(
            inCircumscribed
          )
          // inscribed pyramid < cone < circumscribed pyramid
          if (inInscribed) expect(inFrictionCone(f, c.mu)).toBe(true)
          if (inFrictionCone(f, c.mu)) expect(inCircumscribed).toBe(true)

          const k = pyramidWeights(f, c.mu, c.n, c.phase)
          expect(k !== null).toBe(inInscribed)
          if (k) {
            inside++
            const edges = pyramidEdges(c.mu, c.n, "inscribed", c.phase)
            const sum: Vec3 = [0, 0, 0]
            k.forEach((weight, i) => {
              expect(weight).toBeGreaterThanOrEqual(0)
              for (let axis = 0; axis < 3; axis++)
                sum[axis as 0 | 1 | 2] += weight * edges[i]![axis as 0 | 1 | 2]
            })
            expectVector(sum, f, 13)
          }
        })
      })
      expect(inside).toBeGreaterThan(10)
    }
  )

  it.each(fixture.pyramidRatios)("ratios of the $n-sided pyramids", (c) => {
    expect(inscribedWorstRatio(c.n)).toBeCloseTo(c.inscribedWorst, 12)
    expect(inscribedAreaRatio(c.n)).toBeCloseTo(c.inscribedArea, 12)
    expect(circumscribedWorstRatio(c.n)).toBeCloseTo(c.circumscribedWorst, 12)
    expect(circumscribedAreaRatio(c.n)).toBeCloseTo(c.circumscribedArea, 12)
    expect(c.inscribedBest).toBeCloseTo(1, 12)
    expect(c.circumscribedBest).toBeCloseTo(1, 12)
  })

  it.each(fixture.pyramidCapacity)(
    "capacity of the $kind pyramid toward $gammaDeg degrees (mu $mu, n $n)",
    (c) => {
      expect(
        tangentialCapacity(c.gammaDeg * DEG, c.mu, c.n, c.kind, c.phase)
      ).toBeCloseTo(c.capacity, 12)
    }
  )

  it("has zero slack on its surface and the capacity as its reach", () => {
    for (const kind of ["inscribed", "circumscribed"] as const) {
      for (const gammaDeg of [0, 13, 45, 90, 222]) {
        const g = gammaDeg * DEG
        const reach = tangentialCapacity(g, 0.5, 4, kind)
        const f: Vec3 = [reach * Math.cos(g), reach * Math.sin(g), 1]
        expect(pyramidSlack(f, 0.5, 4, kind)).toBeCloseTo(0, 13)
      }
    }
  })

  it("gives the weights of a hand-checked example", () => {
    const { mu, f, k, sum } = fixture.weightsExample
    const mine = pyramidWeights(f, mu)
    expect(mine).not.toBeNull()
    expectVector(mine!, k, 14)
    expectVector(sum, f, 15)
  })

  it("rejects fewer than three sides", () => {
    expect(() => pyramidEdges(0.5, 2)).toThrow(RangeError)
    expect(() => inscribedWorstRatio(2.5)).toThrow(RangeError)
  })
})

/* --------------------------------- Wrenches -------------------------------- */

describe("wrenches", () => {
  it.each(fixture.planarWrenches)(
    "planar wrench of $f at $p",
    ({ p, f, w }) => {
      expectVector(planarWrench(p, f), w, 13)
    }
  )

  it.each(fixture.spatialWrenches)(
    "spatial wrench of $f at $p",
    ({ p, f, w, about, wAbout }) => {
      expectVector(spatialWrench(p, f), w, 13)
      // The same wrench about another point, against [Ad_T]' F of the MR library.
      const arm: Vec3 = [p[0] - about[0], p[1] - about[1], p[2] - about[2]]
      expectVector(spatialWrench(arm, f), wAbout, 12)
    }
  )

  it("gives the wrench cones of Figure 12.19", () => {
    const { r, mu, single, two, aboutContact } = fixture.figure1219
    const disk: PlanarContact = { p: [0, -r], normalAngle: Math.PI / 2 }
    const [F1, F2] = planarWrenchCone(disk, mu)
    expectVector(F1, single[0]!, 14)
    expectVector(F2, single[1]!, 14)
    // (m_z, f_x, f_y) = (-r mu, -mu, 1) and (r mu, mu, 1)
    expectVector(F1, [-r * mu, -mu, 1], 14)
    expectVector(F2, [r * mu, mu, 1], 14)

    const left: PlanarContact = { p: [-1, 0], normalAngle: Math.PI / 2 }
    const right: PlanarContact = { p: [1, 0], normalAngle: Math.PI / 2 }
    const four = graspWrenches([left, right], mu)
    four.forEach((w, i) => expectVector(w, two[i]!, 14))
    expect(positivelySpans3(four)).toBe(false)

    const moved = planarWrenchCone(disk, mu, [0, -r])
    moved.forEach((w, i) => expectVector(w, aboutContact[i]!, 14))
    expect(moved[0][0]).toBeCloseTo(0, 15)
    expect(moved[1][0]).toBeCloseTo(0, 15)
  })

  it("writes a force in a planar cone with nonnegative weights of its edges", () => {
    const normalAngle = 70 * DEG
    const mu = 0.4
    const [f1, f2] = planarConeEdges(normalAngle, mu)
    const { n, t } = contactAxes(normalAngle)
    for (const [fn, ft] of [
      [1, 0],
      [2, 0.7],
      [1, -0.4],
      [1, 0.5],
      [0.5, -0.3],
    ] as const) {
      const f: Vec2 = [fn * n[0] + ft * t[0], fn * n[1] + ft * t[1]]
      const [k1, k2] = planarConeWeights(f, normalAngle, mu)
      expect(k1 * f1[0] + k2 * f2[0]).toBeCloseTo(f[0], 14)
      expect(k1 * f1[1] + k2 * f2[1]).toBeCloseTo(f[1], 14)
      const inside = Math.abs(ft) <= mu * fn
      expect(inPlanarCone(f, normalAngle, mu)).toBe(inside)
      expect(k1 >= -1e-12 && k2 >= -1e-12).toBe(inside)
    }
  })
})

/* ------------------------------ Positive span ------------------------------ */

describe("positive span", () => {
  it("agrees with Example 12.7 of the textbook", () => {
    const { F, k, feasible, F2, feasible2 } = fixture.example127
    expect(feasible).toBe(true)
    expectVector(k, [2, 1, 2, 1], 9)
    expect(positivelySpans3(F)).toBe(true)
    expectVector(closureWeights(F)!, [2, 1, 2, 1], 12)
    expect(feasible2).toBe(false)
    expect(positivelySpans3(F2)).toBe(false)
    expect(closureWeights(F2)).toBeNull()
  })

  it("gives an offset planar hull zero radius in either winding order", () => {
    // The plane x + y + z = 1 through three unit points.
    const triangle: Vec3[] = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ]
    expect(positivelySpans3(triangle)).toBe(false)
    expect(hullBallRadius3(triangle)).toBe(0)
    const square: Vec3[] = [
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
    ]
    expect(positivelySpans3(square)).toBe(false)
    expect(hullBallRadius3(square)).toBe(0)
    expect(hullBallRadius3([...square].reverse())).toBe(0)
  })

  it.each(fixture.span)("$name", (c) => {
    expect(rank3(c.vectors)).toBe(c.rank)
    expect(positivelySpans3(c.vectors)).toBe(c.spans)
    expect(c.spans).toBe(c.rank === 3 && c.lpFeasible)
    expect(hullBallRadius3(c.vectors)).toBeCloseTo(c.radius, 10)
    expect(hullBallRadius3(c.vectors) > 0).toBe(c.spans)
    if (c.vectors.length !== 4) {
      expect(c.lpK).toEqual([])
      expect(() => closureWeights(c.vectors)).toThrow(RangeError)
    } else if (c.spans) {
      expectLpWeights(closureWeights(c.vectors), c.lpK)
    } else {
      expect(closureWeights(c.vectors)).toBeNull()
    }
  })

  it("has cases on both sides", () => {
    const spanning = fixture.span.filter((c) => c.spans).length
    expect(spanning).toBeGreaterThan(10)
    expect(fixture.span.length - spanning).toBeGreaterThan(10)
    // Sets of exactly four vectors, with and without a solution of (12.14).
    const four = fixture.span.filter((c) => c.vectors.length === 4)
    expect(four.filter((c) => c.spans).length).toBeGreaterThanOrEqual(4)
    expect(four.filter((c) => !c.spans).length).toBeGreaterThanOrEqual(4)
  })
})

/* ------------------------------ Force closure ------------------------------ */

const contactsOf = (left: number, right: number) =>
  triangleGraspContacts({ left, right })

describe("two fingers on the triangle of Figure 12.22", () => {
  it("uses the triangle of the fixture", () => {
    TRIANGLE.forEach((v, i) =>
      expectVector(v, fixture.triangle.vertices[i]!, 15)
    )
    expect(TRIANGLE_NORMALS.left).toBeCloseTo(-30 * DEG, 15)
    expect(TRIANGLE_NORMALS.right).toBeCloseTo(210 * DEG, 15)
    expect(TRIANGLE_NORMALS.bottom).toBeCloseTo(90 * DEG, 15)
    // A contact on the bottom edge, which the two-finger grasps do not use.
    expectVector(triangleContact("bottom", 0.25).p, [-0.25, TRIANGLE[0][1]], 15)
  })

  it.each(fixture.graspPresets)("grasp $name", (c) => {
    const preset = TRIANGLE_GRASPS[c.name]
    expect(preset.left).toBe(c.left)
    expect(preset.right).toBe(c.right)
    expect(preset.mu).toBeCloseTo(c.mu, 15)

    const contacts = triangleGraspContacts(preset)
    expectVector(contacts[0].p, c.p1, 14)
    expectVector(contacts[1].p, c.p2, 14)
    const wrenches = graspWrenches(contacts, preset.mu)
    wrenches.forEach((w, i) => expectVector(w, c.wrenches[i]!, 13))
    expect(rank3(wrenches)).toBe(c.rank)
    expect(planarForceClosure(contacts, preset.mu)).toBe(c.closure)
    if (c.closure) {
      const k = closureWeights(wrenches)
      expectLpWeights(k, c.lpK)
      // F k = 0: the contact forces with these weights balance each other.
      for (const row of [0, 1, 2] as const) {
        const sum = wrenches.reduce((s, w, i) => s + k![i]! * w[row], 0)
        expect(Math.abs(sum)).toBeLessThan(1e-9)
      }
    } else {
      expect(closureWeights(wrenches)).toBeNull()
      expectVector(c.lpK, [0, 0, 0, 0], 15)
    }

    const sight = lineOfSight(contacts[0], contacts[1])
    expect(sight.beta1).toBeCloseTo(c.beta1, 12)
    expect(sight.beta2).toBeCloseTo(c.beta2, 12)
    expect(sight.requiredMu).toBeCloseTo(c.requiredMu, 12)
    expectNearLp(sight.requiredMu, c.requiredMuLp)
    expect(graspQuality(contacts, preset.mu, [0, 0], c.length)).toBeCloseTo(
      c.quality,
      10
    )
  })

  it.each(fixture.graspGrid)("fingers at $left and $right", (c) => {
    const contacts = contactsOf(c.left, c.right)
    const sight = lineOfSight(contacts[0], contacts[1])
    expect(sight.requiredMu).toBeCloseTo(c.requiredMu, 11)
    expectNearLp(sight.requiredMu, c.requiredMuLp)
    c.mus.forEach((mu, i) => {
      expect(planarForceClosure(contacts, mu)).toBe(c.closure[i] === 1)
      expect(mu > sight.requiredMu).toBe(c.closure[i] === 1)
      const k = closureWeights(graspWrenches(contacts, mu))
      if (c.closure[i] === 1) expectLpWeights(k, c.lpK[i]!)
      else expect(k).toBeNull()
      expect(graspQuality(contacts, mu, [0, 0], TRIANGLE[2][1])).toBeCloseTo(
        c.quality[i]!,
        10
      )
    })
  })

  it("needs mu > tan(30 degrees): the boundary value is not enough", () => {
    const { tan30, minRequiredMu, minAt, boundary } = fixture.triangle
    expect(tan30).toBeCloseTo(Math.tan(30 * DEG), 15)
    expect(minRequiredMu).toBeCloseTo(tan30, 12)
    expect(minAt[0]).toBe(minAt[1])

    const level = triangleGraspContacts(TRIANGLE_GRASPS.level)
    expect(lineOfSight(level[0], level[1]).requiredMu).toBeCloseTo(tan30, 14)
    expect(boundary.closureAt).toBe(false)
    expect(planarForceClosure(level, tan30)).toBe(false)
    expect(boundary.closureJustAbove).toBe(true)
    expect(planarForceClosure(level, tan30 + 1e-6)).toBe(true)
    expect(boundary.closureJustBelow).toBe(false)
    expect(planarForceClosure(level, tan30 - 1e-6)).toBe(false)

    // At the boundary every cone edge points level or downward (f_y <= 0), so no
    // combination of them pushes the triangle up.
    const edges = level.flatMap((c) => planarConeEdges(c.normalAngle, tan30))
    edges.forEach((e, i) => {
      expectVector(e, boundary.edgeForces[i]!, 14)
      expect(e[1]).toBeLessThan(1e-12)
    })
    expect(boundary.maxFy).toBeLessThan(1e-12)
  })

  it("finds no placement that needs less friction than level fingers", () => {
    let best = Infinity
    for (let i = 1; i < 50; i++) {
      for (let k = 1; k < 50; k++) {
        const [c1, c2] = contactsOf(i / 50, k / 50)
        const { requiredMu } = lineOfSight(c1, c2)
        if (requiredMu < best) best = requiredMu
        if (i === k) expect(requiredMu).toBeCloseTo(Math.tan(30 * DEG), 12)
      }
    }
    expect(best).toBeCloseTo(Math.tan(30 * DEG), 12)
  })

  it("is in force closure exactly when mu exceeds the line-of-sight value", () => {
    let closed = 0
    let open = 0
    for (let i = 1; i < 20; i++) {
      for (let k = 1; k < 20; k++) {
        const contacts = contactsOf(i / 20, k / 20)
        const { requiredMu } = lineOfSight(contacts[0], contacts[1])
        for (const factor of [0.5, 0.98, 1.02, 2]) {
          const mu = requiredMu * factor
          const expected = factor > 1
          expect(planarForceClosure(contacts, mu)).toBe(expected)
          expect(graspQuality(contacts, mu) > 0).toBe(expected)
          if (expected) closed++
          else open++
        }
      }
    }
    expect(closed).toBe(722)
    expect(open).toBe(722)
  })
})

describe("other pairs of contacts", () => {
  it.each(fixture.pairs)("$name", (c) => {
    const c1: PlanarContact = { p: c.p1, normalAngle: c.normal1Deg * DEG }
    const c2: PlanarContact = { p: c.p2, normalAngle: c.normal2Deg * DEG }
    const sight = lineOfSight(c1, c2)
    expect(sight.beta1).toBeCloseTo(c.beta1, 12)
    expect(sight.beta2).toBeCloseTo(c.beta2, 12)
    const required = orInfinity(c.requiredMu)
    if (required === Infinity) {
      expect(sight.requiredMu).toBe(Infinity)
      expect(orInfinity(c.requiredMuLp)).toBe(Infinity)
    } else {
      expect(sight.requiredMu).toBeCloseTo(required, 12)
      expectNearLp(sight.requiredMu, orInfinity(c.requiredMuLp))
    }
    expect(planarForceClosure([c1, c2], c.muBelow)).toBe(c.closureBelow)
    expect(planarForceClosure([c1, c2], c.muAbove)).toBe(c.closureAbove)
    expect(c.closureBelow).toBe(false)
    expect(c.closureAbove).toBe(required !== Infinity)
  })

  it("cannot close a grasp whose two contacts coincide", () => {
    const c: PlanarContact = { p: [0, 0], normalAngle: 0 }
    const opposite: PlanarContact = { p: [0, 0], normalAngle: Math.PI }
    expect(lineOfSight(c, opposite).requiredMu).toBe(Infinity)
    expect(planarForceClosure([c, opposite], 5)).toBe(false)
  })
})

/* ------------------------ Values quoted in Lesson 7 ------------------------- */

describe("values quoted in the lesson", () => {
  const deg = (mu: number) => frictionAngle(mu) / DEG
  const fixed = (values: readonly number[], digits: number) =>
    values.map((x) => (x + 0).toFixed(digits))

  it("friction angles", () => {
    expect([0.04, 0.25, 0.5, 1, 2].map((mu) => deg(mu).toFixed(2))).toEqual([
      "2.29",
      "14.04",
      "26.57",
      "45.00",
      "63.43",
    ])
    expect(Math.tan(30 * DEG).toFixed(3)).toBe("0.577")
  })

  it("the pulled block: weight 10 N, mu_s 0.5, mu_k 0.4", () => {
    const pull = (p: number) => coulombState(10, p, 0.5, 0.4)
    expect(pull(3)).toMatchObject({
      limit: 5,
      sticks: true,
      friction: 3,
      net: 0,
    })
    expect(pull(5)).toMatchObject({ sticks: true, friction: 5, net: 0 })
    expect(pull(6)).toMatchObject({ sticks: false, friction: 4, net: 2 })
    // Question 2.
    expect(pull(4.5)).toMatchObject({ sticks: true, friction: 4.5, net: 0 })
    expect(pull(7)).toMatchObject({ sticks: false, friction: 4, net: 3 })
  })

  it("the coin on a tilted book", () => {
    expect(Math.tan(20 * DEG).toFixed(3)).toBe("0.364")
    expect(inclineState(20 * DEG, 0.5).sticks).toBe(true)
    const sliding = inclineState(30 * DEG, 0.5)
    expect(sliding.sticks).toBe(false)
    expect(sliding.accelOverG.toFixed(3)).toBe("0.067")
    // Question 1: mu = 0.25 at 14 and 15 degrees.
    expect(Math.tan(14 * DEG).toFixed(3)).toBe("0.249")
    expect(inclineState(14 * DEG, 0.25).sticks).toBe(true)
    const q1 = inclineState(15 * DEG, 0.25)
    expect(q1.sticks).toBe(false)
    expect(q1.accelOverG.toFixed(4)).toBe("0.0173")
  })

  it("the pyramid table and the 45 degree direction", () => {
    const row = (n: number) =>
      fixed(
        [
          inscribedWorstRatio(n),
          inscribedAreaRatio(n),
          circumscribedWorstRatio(n),
          circumscribedAreaRatio(n),
        ],
        3
      )
    expect(row(4)).toEqual(["0.707", "0.637", "1.414", "1.273"])
    expect(row(8)).toEqual(["0.924", "0.900", "1.082", "1.055"])
    expect(row(16)).toEqual(["0.981", "0.974", "1.020", "1.013"])
    expect((100 * inscribedWorstRatio(4)).toFixed(1)).toBe("70.7")
    // With 16 edges the worst direction differs by less than 2 percent.
    expect(1 - inscribedWorstRatio(16)).toBeLessThan(0.02)
    expect(circumscribedWorstRatio(16) - 1).toBeLessThan(0.02)
    // Question 3: mu = 0.5, normal force 1, the direction between two edges.
    const at45 = (kind: PyramidKind) =>
      tangentialCapacity(45 * DEG, 0.5, 4, kind)
    expect(fixed([at45("inscribed"), 0.5, at45("circumscribed")], 3)).toEqual([
      "0.354",
      "0.500",
      "0.707",
    ])
  })

  it("the wrenches of Figure 12.19", () => {
    const floor: PlanarContact = { p: [0, -1], normalAngle: Math.PI / 2 }
    expect(fixed(planarWrenchCone(floor, 0.5).flat(), 2)).toEqual(
      fixed([-0.5, -0.5, 1, 0.5, 0.5, 1], 2)
    )
    expect(fixed(planarWrenchCone(floor, 0.5, [0, -1]).flat(), 2)).toEqual(
      fixed([0, -0.5, 1, 0, 0.5, 1], 2)
    )
    // Question 4: mu = 1.
    expect(fixed(planarWrenchCone(floor, 1).flat(), 2)).toEqual(
      fixed([-1, -1, 1, 1, 1, 1], 2)
    )
    const pair: PlanarContact[] = [
      { p: [-1, 0], normalAngle: Math.PI / 2 },
      { p: [1, 0], normalAngle: Math.PI / 2 },
    ]
    const wrenches = graspWrenches(pair, 0.5)
    expect(fixed(wrenches.flat(), 2)).toEqual(
      fixed([-1, -0.5, 1, -1, 0.5, 1, 1, -0.5, 1, 1, 0.5, 1], 2)
    )
    expect(wrenches.every((w) => w[2] > 0)).toBe(true)
    expect(rank3(wrenches)).toBe(3)
    expect(positivelySpans3(wrenches)).toBe(false)
  })

  it("Example 12.7 with the determinant formula", () => {
    const det = (a: Vec3, b: Vec3, c: Vec3) =>
      a[0] * (b[1] * c[2] - b[2] * c[1]) -
      a[1] * (b[0] * c[2] - b[2] * c[0]) +
      a[2] * (b[0] * c[1] - b[1] * c[0])
    const minors = ([f1, f2, f3, f4]: Vec3[]) =>
      [
        det(f2!, f3!, f4!),
        -det(f1!, f3!, f4!),
        det(f1!, f2!, f4!),
        -det(f1!, f2!, f3!),
      ].map((x) => x + 0)
    const example: Vec3[] = [
      [0, -1, 0],
      [0, 0, -1],
      [-1, 1, 0],
      [2, 0, 1],
    ]
    expect(minors(example)).toEqual([2, 1, 2, 1])
    expect(rank3(example)).toBe(3)
    expect(closureWeights(example)).toEqual([2, 1, 2, 1])
    // The right finger moved to the bottom right corner of the hole.
    const moved: Vec3[] = [
      [0, -1, 0],
      [0, 0, -1],
      [0, 1, 0],
      [-2, 0, -1],
    ]
    expect(minors(moved)).toEqual([-2, 0, -2, 0])
    expect(rank3(moved)).toBe(3)
    expect(closureWeights(moved)).toBeNull()
  })

  it("the grasps like Figure 12.22", () => {
    const grasp = (name: "a" | "b" | "level") =>
      triangleGraspContacts(TRIANGLE_GRASPS[name])
    const sight = (name: "a" | "b" | "level") => {
      const s = lineOfSight(...grasp(name))
      return [s.beta1 / DEG, s.beta2 / DEG, s.angle / DEG]
    }
    expect(fixed(sight("a"), 1)).toEqual(["4.7", "64.7", "64.7"])
    expect(fixed(sight("b"), 1)).toEqual(["39.8", "20.2", "39.8"])
    expect(fixed(sight("level"), 1)).toEqual(["30.0", "30.0", "30.0"])
    const required = (name: "a" | "b" | "level") =>
      lineOfSight(...grasp(name)).requiredMu.toFixed(3)
    expect([required("a"), required("b"), required("level")]).toEqual([
      "2.117",
      "0.834",
      "0.577",
    ])
    expect(planarForceClosure(grasp("a"), 0.25)).toBe(false)
    expect(planarForceClosure(grasp("b"), 1)).toBe(true)
    const weights = (name: "a" | "b" | "level", mu: number) =>
      closureWeights(graspWrenches(grasp(name), mu))
    expect(fixed(weights("b", 1)!, 2)).toEqual([
      "11.04",
      "1.00",
      "4.66",
      "10.06",
    ])
    // Question 5 and the box on the boundary of the caption.
    expect(planarForceClosure(grasp("level"), 0.5)).toBe(false)
    expect(planarForceClosure(grasp("level"), Math.tan(30 * DEG))).toBe(false)
    expect(weights("level", Math.tan(30 * DEG))).toBeNull()
    expect(planarForceClosure(grasp("level"), 0.6)).toBe(true)
    expect(fixed(weights("level", 0.6)!, 2)).toEqual([
      "51.98",
      "1.00",
      "1.00",
      "51.98",
    ])
  })

  it("fingers at the same height need the least friction, tan 30 degrees", () => {
    const tan30 = Math.tan(30 * DEG)
    for (let i = 1; i <= 19; i++) {
      for (let j = 1; j <= 19; j++) {
        const [c1, c2] = triangleGraspContacts({ left: i / 20, right: j / 20 })
        const s = lineOfSight(c1, c2)
        // phi: the angle of the line from the left contact to the right one,
        // positive when the right contact is higher.
        const phi = Math.atan2(c2.p[1] - c1.p[1], c2.p[0] - c1.p[0])
        expect(s.beta1).toBeCloseTo(Math.abs(Math.PI / 6 + phi), 12)
        expect(s.beta2).toBeCloseTo(Math.abs(Math.PI / 6 - phi), 12)
        expect(s.angle).toBeCloseTo(Math.PI / 6 + Math.abs(phi), 12)
        if (i === j) expect(s.requiredMu).toBeCloseTo(tan30, 12)
        else expect(s.requiredMu).toBeGreaterThan(tan30 + 1e-3)
      }
    }
  })

  it("the grasp quality of the triangle grasps", () => {
    // Moments about the centre, divided by the circumradius 1 / sqrt(3).
    const radius = TRIANGLE[2][1]
    expect(radius).toBeCloseTo(1 / Math.sqrt(3), 15)
    const quality = (name: "a" | "b" | "level", mu: number) =>
      graspQuality(
        triangleGraspContacts(TRIANGLE_GRASPS[name]),
        mu,
        [0, 0],
        radius
      )
    expect(quality("b", 1).toFixed(3)).toBe("0.042")
    expect(
      fixed(
        [0.6, 1, 1.5].map((mu) => quality("level", mu)),
        3
      )
    ).toEqual(["0.008", "0.119", "0.216"])
    // On the boundary the hull touches the origin. Rounding alone would leave a
    // radius of about 3e-17, and hullBallRadius3 returns 0 within its tolerance.
    expect(quality("level", Math.tan(30 * DEG))).toBe(0)
    expect(quality("a", 0.25)).toBe(0)
  })
})

/* ------------------- Values in the widget steps of Lesson 7 ------------------ */

describe("values in the widget steps", () => {
  // The widgets print numbers with fmt of friction-shared.tsx: values that round
  // to zero print without a minus sign.
  const show = (x: number, digits: number) =>
    (Math.abs(x) < 0.5 * 10 ** -digits ? 0 : x).toFixed(digits)
  const shows = (values: readonly number[], digits: number) =>
    values.map((x) => show(x, digits))
  const deg = (radians: number) => show(radians / DEG, 1)

  describe("TwoFingerGrasp", () => {
    const radius = TRIANGLE[2][1]
    const state = (left: number, right: number, mu: number) => {
      const contacts = triangleGraspContacts({ left, right })
      const wrenches = graspWrenches(contacts, mu)
      const sight = lineOfSight(contacts[0], contacts[1])
      return {
        alpha: deg(frictionAngle(mu)),
        beta: [deg(sight.beta1), deg(sight.beta2)],
        required: show(sight.requiredMu, 3),
        requiredAngle: deg(frictionAngle(sight.requiredMu)),
        rank: rank3(wrenches),
        closure: planarForceClosure(contacts, mu),
        k: closureWeights(wrenches),
        quality: show(graspQuality(contacts, mu, [0, 0], radius), 3),
      }
    }
    // The map: 19 x 19 cells at (i + 1) / 20, a dot where the grasp closes.
    const dots = (mu: number) => {
      let count = 0
      for (let i = 1; i <= 19; i++)
        for (let j = 1; j <= 19; j++)
          if (
            planarForceClosure(
              triangleGraspContacts({ left: i / 20, right: j / 20 }),
              mu
            )
          )
            count++
      return count
    }

    it("steps 1 and 2: Figure 12.22(a)", () => {
      expect(state(0.7, 0.3, 0.25)).toMatchObject({
        alpha: "14.0",
        beta: ["4.7", "64.7"],
        required: "2.117",
        requiredAngle: "64.7",
        rank: 3,
        closure: false,
        k: null,
        quality: "0.000",
      })
    })

    it("step 3: no friction", () => {
      expect(state(0.7, 0.3, 0)).toMatchObject({
        alpha: "0.0",
        rank: 2,
        closure: false,
      })
      expect(dots(0)).toBe(0)
    })

    it("step 4: Figure 12.22(b)", () => {
      const b = state(0.45, 0.55, 1)
      expect(b).toMatchObject({
        alpha: "45.0",
        beta: ["39.8", "20.2"],
        required: "0.834",
        requiredAngle: "39.8",
        closure: true,
        quality: "0.042",
      })
      expect(shows(b.k!, 2)).toEqual(["11.04", "1.00", "4.66", "10.06"])
    })

    it("step 5: lowering mu at Figure 12.22(b)", () => {
      expect(state(0.45, 0.55, 0.84)).toMatchObject({
        alpha: "40.0",
        closure: true,
      })
      expect(state(0.45, 0.55, 0.83)).toMatchObject({
        alpha: "39.7",
        closure: false,
      })
    })

    it("step 6: the same height at mu = tan 30 degrees", () => {
      expect(state(0.5, 0.5, Math.tan(30 * DEG))).toMatchObject({
        alpha: "30.0",
        beta: ["30.0", "30.0"],
        required: "0.577",
        rank: 3,
        closure: false,
        k: null,
        quality: "0.000",
      })
    })

    it("steps 7 and 8: mu 0.57, 0.58 and 1 at the same height", () => {
      expect(state(0.5, 0.5, 0.57)).toMatchObject({
        alpha: "29.7",
        closure: false,
      })
      const s = state(0.5, 0.5, 0.58)
      expect(s).toMatchObject({
        alpha: "30.1",
        closure: true,
        quality: "0.001",
      })
      expect(shows(s.k!, 2)).toEqual(["436.78", "1.00", "1.00", "436.78"])
      const one = state(0.5, 0.5, 1)
      expect(one).toMatchObject({ closure: true, quality: "0.119" })
      expect(shows(one.k!, 2)).toEqual(["3.73", "1.00", "1.00", "3.73"])
    })

    it("step 9: the map", () => {
      // The diagonal cells need tan 30 degrees, the lowest bin "0.7 미만".
      for (let i = 1; i <= 19; i++) {
        const [c1, c2] = triangleGraspContacts({ left: i / 20, right: i / 20 })
        const required = lineOfSight(c1, c2).requiredMu
        expect(show(required, 3)).toBe("0.577")
        expect(required).toBeLessThan(0.7)
      }
      expect([0.58, 0.7, 1, 1.5].map(dots)).toEqual([19, 37, 103, 167])
      expect(dots(Math.tan(30 * DEG))).toBe(0)
    })

    it("step 10: the cell (0.35, 0.40) at mu 1", () => {
      const s = state(0.35, 0.4, 1)
      expect(s).toMatchObject({
        beta: ["34.0", "26.0"],
        required: "0.674",
        closure: true,
        quality: "0.111",
      })
      expect(shows(s.k!, 2)).toEqual(["5.13", "1.00", "1.70", "4.94"])
    })

    it("step 11: both fingers at 0.95, then at 0.05, with mu 1.5", () => {
      const top = state(0.95, 0.95, 1.5)
      expect(top).toMatchObject({
        required: "0.577",
        closure: true,
        quality: "0.018",
      })
      expect(shows(top.k!, 2)).toEqual(["2.25", "1.00", "1.00", "2.25"])
      const bottom = state(0.05, 0.05, 1.5)
      expect(bottom).toMatchObject({
        required: "0.577",
        closure: true,
        quality: "0.405",
      })
      expect(shows(bottom.k!, 2)).toEqual(["2.25", "1.00", "1.00", "2.25"])
    })

    it("step 12: one finger near the bottom corner", () => {
      expect(state(0.05, 0.95, 1.5)).toMatchObject({
        beta: ["87.3", "27.3"],
        required: "21.362",
        requiredAngle: "87.3",
        closure: false,
      })
    })

    it("question 5: the same height at mu 0.5 and 0.6", () => {
      expect(state(0.5, 0.5, 0.5)).toMatchObject({
        closure: false,
        k: null,
        quality: "0.000",
      })
      const s = state(0.5, 0.5, 0.6)
      expect(s).toMatchObject({ closure: true, quality: "0.008" })
      expect(shows(s.k!, 2)).toEqual(["51.98", "1.00", "1.00", "51.98"])
    })
  })

  describe("FrictionPyramid", () => {
    const force = (gammaDeg: number, ft: number): Vec3 => [
      ft * Math.cos(gammaDeg * DEG),
      ft * Math.sin(gammaDeg * DEG),
      1,
    ]
    const capacities = (gammaDeg: number, mu: number, n: number) =>
      shows(
        [
          mu,
          tangentialCapacity(gammaDeg * DEG, mu, n, "inscribed"),
          tangentialCapacity(gammaDeg * DEG, mu, n, "circumscribed"),
        ],
        3
      )
    const where = (gammaDeg: number, ft: number, mu: number, n: number) => {
      const f = force(gammaDeg, ft)
      return [
        inFrictionCone(f, mu),
        inPyramid(f, mu, n, "inscribed"),
        inPyramid(f, mu, n, "circumscribed"),
      ]
    }

    it("steps 1 and 2: the textbook pyramid", () => {
      expect(pyramidEdges(0.5, 4, "inscribed").map((e) => shows(e, 1))).toEqual(
        [
          ["0.5", "0.0", "1.0"],
          ["0.0", "0.5", "1.0"],
          ["-0.5", "0.0", "1.0"],
          ["0.0", "-0.5", "1.0"],
        ]
      )
      expect(capacities(45, 0.5, 4)).toEqual(["0.500", "0.354", "0.707"])
      expect(where(45, 0.4, 0.5, 4)).toEqual([true, false, true])
    })

    it("steps 3 and 4: smaller and larger tangential forces", () => {
      expect(where(45, 0.2, 0.5, 4)).toEqual([true, true, true])
      const k = pyramidWeights(force(45, 0.2), 0.5, 4)!
      expect(shows(k, 3)).toEqual(["0.391", "0.391", "0.109", "0.109"])
      expect(
        show(
          k.reduce((a, b) => a + b, 0),
          3
        )
      ).toBe("1.000")
      expect(where(45, 0.6, 0.5, 4)).toEqual([false, false, true])
      expect(pyramidWeights(force(45, 0.6), 0.5, 4)).toBeNull()
    })

    it("step 5: along the first edge", () => {
      expect(capacities(0, 0.5, 4)).toEqual(["0.500", "0.500", "0.500"])
      expect(shows(pyramidWeights(force(0, 0.5), 0.5, 4)!, 3)).toEqual([
        "1.000",
        "0.000",
        "0.000",
        "0.000",
      ])
    })

    it("steps 6 and 8: the table", () => {
      const table = (n: number) =>
        shows(
          [
            inscribedWorstRatio(n),
            inscribedAreaRatio(n),
            circumscribedWorstRatio(n),
            circumscribedAreaRatio(n),
          ],
          3
        )
      expect(table(4)).toEqual(["0.707", "0.637", "1.414", "1.273"])
      expect(table(8)).toEqual(["0.924", "0.900", "1.082", "1.055"])
      expect(table(16)).toEqual(["0.981", "0.974", "1.020", "1.013"])
      expect(table(3)).toEqual(["0.500", "0.413", "2.000", "1.654"])
      expect(capacities(45, 0.5, 3).slice(1)).toEqual(["0.259", "0.707"])
    })

    it("step 7: n = 8 near the middle of two edges", () => {
      expect(capacities(22, 0.5, 8)).toEqual(["0.500", "0.462", "0.539"])
      expect(where(22, 0.48, 0.5, 8)).toEqual([true, false, true])
    })

    it("step 10: mu 1.2", () => {
      expect(capacities(45, 1.2, 4)).toEqual(["1.200", "0.849", "1.697"])
      expect(where(45, 1.5, 1.2, 4)).toEqual([false, false, true])
    })

    it("question 3: the 45 degree direction", () => {
      expect(capacities(45, 0.5, 4)).toEqual(["0.500", "0.354", "0.707"])
    })
  })

  describe("CoulombFriction", () => {
    // The block of the widget: weight 10 N on a level table, pulled with P.
    const block = (p: number, muS: number, muK: number) => {
      const s = coulombState(10, p, muS, muK)
      return {
        sticks: s.sticks,
        limit: show(s.limit, 2),
        kinetic: show(s.kinetic, 2),
        friction: show(s.friction, 2),
        net: show(s.net, 2),
      }
    }

    it("steps 1 to 4: mu_s 0.5 and mu_k 0.4", () => {
      expect(block(3, 0.5, 0.4)).toEqual({
        sticks: true,
        limit: "5.00",
        kinetic: "4.00",
        friction: "3.00",
        net: "0.00",
      })
      expect(block(5, 0.5, 0.4)).toMatchObject({
        sticks: true,
        friction: "5.00",
      })
      expect(block(6, 0.5, 0.4)).toMatchObject({
        sticks: false,
        friction: "4.00",
        net: "2.00",
      })
      expect(block(4.5, 0.5, 0.4)).toMatchObject({
        sticks: true,
        friction: "4.50",
        net: "0.00",
      })
    })

    it("step 5: mu_k = mu_s", () => {
      expect(block(6, 0.5, 0.5)).toMatchObject({
        sticks: false,
        friction: "5.00",
        net: "1.00",
      })
    })

    it("step 6: mu_s 0.3 takes mu_k down with it", () => {
      expect(block(6, 0.3, 0.3)).toMatchObject({
        sticks: false,
        limit: "3.00",
        friction: "3.00",
        net: "3.00",
      })
      expect(block(3, 0.3, 0.3)).toMatchObject({
        sticks: true,
        friction: "3.00",
      })
    })

    it("steps 7 to 9: mu_s 1 and mu_k 0.4", () => {
      expect(block(10, 1, 0.4)).toMatchObject({
        sticks: true,
        limit: "10.00",
        kinetic: "4.00",
        friction: "10.00",
      })
      expect(block(10.1, 1, 0.4)).toMatchObject({
        sticks: false,
        friction: "4.00",
        net: "6.10",
      })
      expect(block(12, 1, 0.4).net).toBe("8.00")
      expect(block(0, 1, 0.4)).toMatchObject({
        sticks: true,
        friction: "0.00",
      })
    })

    it("question 2: 4.5 N and 7 N", () => {
      expect(block(4.5, 0.5, 0.4)).toMatchObject({
        friction: "4.50",
        net: "0.00",
      })
      expect(block(7, 0.5, 0.4)).toMatchObject({
        sticks: false,
        friction: "4.00",
        net: "3.00",
      })
    })
  })

  describe("FrictionConeSide", () => {
    // Scene A: the finger presses with f = |f| (sin phi, cos phi).
    const finger = (phiDeg: number, mu: number, size = 1) => {
      const phi = phiDeg * DEG
      const fn = size * Math.cos(phi)
      const ft = size * Math.abs(Math.sin(phi))
      const f: Vec3 = [ft, 0, fn]
      return {
        alpha: deg(frictionAngle(mu)),
        fn: show(fn, 3),
        ft: show(ft, 3),
        limit: show(mu * fn, 3),
        required: show(requiredFriction(f), 3),
        slack: show(Math.abs(coneSlack(f, mu)), 3),
        sticks: inFrictionCone(f, mu),
      }
    }
    // Scene B: the coin of weight W = 1 on a plate tilted by theta.
    const coin = (thetaDeg: number, mu: number) => {
      const s = inclineState(thetaDeg * DEG, mu, mu, 1)
      return {
        sticks: s.sticks,
        normal: show(s.normal, 3),
        demand: show(s.demand, 3),
        limit: show(s.limit, 3),
        friction: show(s.friction, 3),
        accel: show(s.accelOverG, 3),
      }
    }

    it("steps 1 to 3: the finger at mu 0.5", () => {
      expect(finger(20, 0.5)).toEqual({
        alpha: "26.6",
        fn: "0.940",
        ft: "0.342",
        limit: "0.470",
        required: "0.364",
        slack: "0.128",
        sticks: true,
      })
      expect(finger(27, 0.5)).toMatchObject({
        required: "0.510",
        fn: "0.891",
        limit: "0.446",
        slack: "0.008",
        sticks: false,
      })
      expect(finger(-40, 0.5)).toMatchObject({
        required: "0.839",
        slack: "0.260",
        sticks: false,
      })
    })

    it("step 4: the size of f", () => {
      expect(finger(20, 0.5, 0.2)).toMatchObject({
        fn: "0.188",
        ft: "0.068",
        required: "0.364",
        slack: "0.026",
        sticks: true,
      })
      expect(finger(20, 0.5, 1.5)).toMatchObject({
        fn: "1.410",
        ft: "0.513",
        required: "0.364",
        slack: "0.192",
        sticks: true,
      })
    })

    it("steps 5 and 6: mu 0 and 1.5", () => {
      expect(finger(0, 0)).toMatchObject({ alpha: "0.0", sticks: true })
      expect(finger(1, 0)).toMatchObject({ required: "0.017", sticks: false })
      expect(finger(20, 1.5)).toMatchObject({ alpha: "56.3", limit: "1.410" })
      expect(finger(56, 1.5)).toMatchObject({
        required: "1.483",
        sticks: true,
      })
      expect(finger(57, 1.5)).toMatchObject({
        required: "1.540",
        sticks: false,
      })
    })

    it("steps 7 to 10: the coin at mu 0.5", () => {
      expect(coin(20, 0.5)).toEqual({
        sticks: true,
        normal: "0.940",
        demand: "0.342",
        limit: "0.470",
        friction: "0.342",
        accel: "0.000",
      })
      expect(coin(30, 0.5)).toMatchObject({
        sticks: false,
        normal: "0.866",
        demand: "0.500",
        limit: "0.433",
        accel: "0.067",
      })
      expect(coin(26.5, 0.5)).toMatchObject({
        sticks: true,
        demand: "0.446",
        limit: "0.447",
      })
      expect(coin(27, 0.5)).toMatchObject({
        sticks: false,
        demand: "0.454",
        limit: "0.446",
        accel: "0.008",
      })
      expect(coin(0, 0.5)).toMatchObject({
        sticks: true,
        normal: "1.000",
        demand: "0.000",
        friction: "0.000",
      })
    })

    it("step 11: the coin at mu 1.5", () => {
      expect(coin(70, 1.5)).toMatchObject({
        sticks: false,
        normal: "0.342",
        demand: "0.940",
        limit: "0.513",
        accel: "0.427",
      })
      expect(coin(56, 1.5)).toMatchObject({
        sticks: true,
        demand: "0.829",
        limit: "0.839",
      })
      expect(coin(56.5, 1.5)).toMatchObject({ sticks: false, accel: "0.006" })
    })

    it("question 1: mu 0.25 at 14 and 15 degrees", () => {
      expect(deg(frictionAngle(0.25))).toBe("14.0")
      expect(coin(14, 0.25)).toMatchObject({
        sticks: true,
        demand: "0.242",
        limit: "0.243",
      })
      expect(coin(15, 0.25)).toMatchObject({
        sticks: false,
        demand: "0.259",
        limit: "0.241",
        accel: "0.017",
      })
    })
  })

  describe("WrenchCone", () => {
    const disk: PlanarContact = { p: [0, -1], normalAngle: Math.PI / 2 }
    const bar: PlanarContact[] = [
      { p: [-1, 0], normalAngle: Math.PI / 2 },
      { p: [1, 0], normalAngle: Math.PI / 2 },
    ]
    const wrenches = (
      contacts: readonly PlanarContact[],
      mu: number,
      about: Vec2 = [0, 0]
    ) => graspWrenches(contacts, mu, about).map((w) => shows(w, 3))
    // The chosen force of contact 1: f = c (k1 f1 + k2 f2), k1 = (1 + s) / 2.
    const chosen = (s: number, c: number, mu: number, about: Vec2 = [0, 0]) => {
      const [f1, f2] = planarConeEdges(disk.normalAngle, mu)
      const k1 = (1 + s) / 2
      const k2 = (1 - s) / 2
      const f: Vec2 = [
        c * (k1 * f1[0] + k2 * f2[0]),
        c * (k1 * f1[1] + k2 * f2[1]),
      ]
      const arm: Vec2 = [disk.p[0] - about[0], disk.p[1] - about[1]]
      return {
        weights: shows(planarConeWeights(f, disk.normalAngle, mu), 3),
        f: shows(f, 3),
        wrench: shows(planarWrench(arm, f), 3),
      }
    }

    it("steps 1 to 3: one contact at mu 0.5", () => {
      expect(deg(frictionAngle(0.5))).toBe("26.6")
      expect(wrenches([disk], 0.5)).toEqual([
        ["-0.500", "-0.500", "1.000"],
        ["0.500", "0.500", "1.000"],
      ])
      expect(chosen(0.3, 1, 0.5)).toEqual({
        weights: ["0.650", "0.350"],
        f: ["-0.150", "1.000"],
        wrench: ["-0.150", "-0.150", "1.000"],
      })
    })

    it("step 4: the buttons s = 1, 0 and -1", () => {
      expect(chosen(1, 1, 0.5)).toEqual({
        weights: ["1.000", "0.000"],
        f: ["-0.500", "1.000"],
        wrench: ["-0.500", "-0.500", "1.000"],
      })
      expect(chosen(0, 1, 0.5)).toEqual({
        weights: ["0.500", "0.500"],
        f: ["0.000", "1.000"],
        wrench: ["0.000", "0.000", "1.000"],
      })
      expect(chosen(-1, 1, 0.5)).toEqual({
        weights: ["0.000", "1.000"],
        f: ["0.500", "1.000"],
        wrench: ["0.500", "0.500", "1.000"],
      })
    })

    it("step 5: the normal force c", () => {
      expect(chosen(0.3, 0.2, 0.5)).toMatchObject({
        f: ["-0.030", "0.200"],
        wrench: ["-0.030", "-0.030", "0.200"],
      })
      expect(chosen(0.3, 2, 0.5)).toMatchObject({
        f: ["-0.300", "2.000"],
        wrench: ["-0.300", "-0.300", "2.000"],
      })
    })

    it("steps 6 and 7: the contact point and mu 0 and 1.5", () => {
      expect(wrenches([disk], 0.5, disk.p)).toEqual([
        ["0.000", "-0.500", "1.000"],
        ["0.000", "0.500", "1.000"],
      ])
      expect(deg(frictionAngle(0))).toBe("0.0")
      expect(wrenches([disk], 0)).toEqual([
        ["0.000", "0.000", "1.000"],
        ["0.000", "0.000", "1.000"],
      ])
      expect(deg(frictionAngle(1.5))).toBe("56.3")
      expect(wrenches([disk], 1.5)).toEqual([
        ["-1.500", "-1.500", "1.000"],
        ["1.500", "1.500", "1.000"],
      ])
    })

    it("steps 8 to 10: two contacts at mu 0.5", () => {
      expect(wrenches(bar, 0.5)).toEqual([
        ["-1.000", "-0.500", "1.000"],
        ["-1.000", "0.500", "1.000"],
        ["1.000", "-0.500", "1.000"],
        ["1.000", "0.500", "1.000"],
      ])
      const all = graspWrenches(bar, 0.5)
      expect(rank3(all)).toBe(3)
      expect(all.every((w) => w[2] > 0)).toBe(true)
      // Every f_y is positive, so no combination with nonnegative weights pulls
      // the body down, such as (0, 0, -1).
      expect(positivelySpans3(all)).toBe(false)
      const left = graspWrenches(bar, 0.5, bar[0]!.p)
      expect(
        shows(
          left.map((w) => w[0]),
          3
        )
      ).toEqual(["0.000", "0.000", "2.000", "2.000"])
      expect(rank3(left)).toBe(3)
      expect(positivelySpans3(left)).toBe(false)
    })

    it("step 11: two contacts without friction", () => {
      expect(wrenches(bar, 0)).toEqual([
        ["-1.000", "0.000", "1.000"],
        ["-1.000", "0.000", "1.000"],
        ["1.000", "0.000", "1.000"],
        ["1.000", "0.000", "1.000"],
      ])
      expect(rank3(graspWrenches(bar, 0))).toBe(2)
    })

    it("question 4: one contact at mu 1", () => {
      expect(wrenches([disk], 1)).toEqual([
        ["-1.000", "-1.000", "1.000"],
        ["1.000", "1.000", "1.000"],
      ])
    })
  })
})
