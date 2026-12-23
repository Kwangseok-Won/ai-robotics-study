import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import {
  degToRad,
  det3,
  expSeries3,
  expSeries4,
  matrixExp3,
  matrixExp6,
  maxAbsDiff,
  mul3,
  mul4,
  planar3rPoE,
  rotAxisAngle,
  screwMotionGeometric,
  screwToAxis,
  transpose3,
  translationAlong,
  vecToSe3,
  vecToSo3,
  identity3,
  type Mat3,
  type Mat4,
  type Vec3,
  type Vec6,
} from "../src/index"

interface Fixture {
  octaveVersion: string
  rotations: { omegaHat: Vec3; thetaDeg: number; R: Mat3 }[]
  series: { omegaHat: Vec3; thetaDeg: number; order: number; Rn: Mat3 }[]
  screws: {
    q: Vec3
    s: Vec3
    h: number
    thetaDeg: number
    S: Vec6
    T: Mat4
  }[]
  translations: { v: Vec3; theta: number; T: Mat4 }[]
  example312: { omegaHat: Vec3; thetaDeg: number; R: Mat3 }
  example326: {
    q: Vec3
    S: Vec6
    thetaDeg: number
    Tsb: Mat4
    Tsc: Mat4
  }
}

const here = dirname(fileURLToPath(import.meta.url))
const fixture = JSON.parse(
  readFileSync(join(here, "..", "fixtures", "matrix_exp.json"), "utf8")
) as Fixture

const scale = <T extends number[]>(v: T, k: number): T =>
  v.map((x) => x * k) as T

/** Matrix entries rounded the way the lesson prints them. */
const rounded = (m: readonly number[][], digits: number): string[][] =>
  m.map((row) =>
    row.map((x) => (Math.abs(x) < 0.5 * 10 ** -digits ? 0 : x).toFixed(digits))
  )

describe("rotation matrix exponential (Rodrigues' formula 3.51)", () => {
  it("has reference cases from Octave", () => {
    expect(fixture.rotations.length).toBe(96)
    expect(fixture.series.length).toBe(64)
    expect(fixture.screws.length).toBe(180)
    expect(fixture.translations.length).toBe(6)
  })

  it("matrixExp3 matches MatrixExp3 run in Octave", () => {
    for (const c of fixture.rotations) {
      const r = matrixExp3(vecToSo3(scale(c.omegaHat, degToRad(c.thetaDeg))))
      expect(maxAbsDiff(r, c.R)).toBeLessThan(1e-12)
      expect(
        maxAbsDiff(rotAxisAngle(c.omegaHat, degToRad(c.thetaDeg)), c.R)
      ).toBeLessThan(1e-12)
    }
  })

  it("every result is a rotation matrix: R^T R = I and det R = 1", () => {
    for (const c of fixture.rotations) {
      const r = rotAxisAngle(c.omegaHat, degToRad(c.thetaDeg))
      expect(maxAbsDiff(mul3(transpose3(r), r), identity3())).toBeLessThan(
        1e-12
      )
      expect(Math.abs(det3(r) - 1)).toBeLessThan(1e-12)
    }
  })

  it("partial sums of the series (3.42) match Octave", () => {
    for (const c of fixture.series) {
      const a = vecToSo3(scale(c.omegaHat, degToRad(c.thetaDeg)))
      expect(maxAbsDiff(expSeries3(a, c.order), c.Rn)).toBeLessThan(1e-12)
    }
  })

  it("the series converges to Rodrigues' formula", () => {
    for (const thetaDeg of [30, 90, 180, 360]) {
      const omegaHat: Vec3 = [0, Math.cos(Math.PI / 6), Math.sin(Math.PI / 6)]
      const theta = degToRad(thetaDeg)
      const r = rotAxisAngle(omegaHat, theta)
      const a = vecToSo3(scale(omegaHat, theta))
      expect(maxAbsDiff(expSeries3(a, 40), r)).toBeLessThan(1e-12)
    }
  })

  it("[w]^3 = -[w] for a unit vector w", () => {
    const w = vecToSo3([-0.48, 0.6, 0.64])
    const w3 = mul3(mul3(w, w), w)
    expect(maxAbsDiff(w3, scale3(w, -1))).toBeLessThan(1e-15)
  })

  it("Rot(z, theta) is the planar rotation used in lesson 1", () => {
    const theta = degToRad(40)
    const r = rotAxisAngle([0, 0, 1], theta)
    const c = Math.cos(theta)
    const s = Math.sin(theta)
    expect(
      maxAbsDiff(r, [
        [c, -s, 0],
        [s, c, 0],
        [0, 0, 1],
      ])
    ).toBeLessThan(1e-15)
  })
})

function scale3(m: Mat3, k: number): Mat3 {
  return m.map((row) => row.map((x) => x * k)) as Mat3
}

describe("rigid-body matrix exponential (Proposition 3.25)", () => {
  it("screwToAxis matches ScrewToAxis run in Octave", () => {
    for (const c of fixture.screws) {
      expect(maxAbsDiff([screwToAxis(c.q, c.s, c.h)], [c.S])).toBeLessThan(
        1e-15
      )
    }
  })

  it("matrixExp6 matches MatrixExp6 run in Octave", () => {
    for (const c of fixture.screws) {
      const t = matrixExp6(vecToSe3(scale(c.S, degToRad(c.thetaDeg))))
      expect(maxAbsDiff(t, c.T)).toBeLessThan(1e-12)
    }
  })

  it("Equation (3.88) equals the screw motion built from geometry", () => {
    for (const c of fixture.screws) {
      const theta = degToRad(c.thetaDeg)
      const t = matrixExp6(vecToSe3(scale(c.S, theta)))
      expect(
        maxAbsDiff(t, screwMotionGeometric(c.q, c.s, c.h, theta))
      ).toBeLessThan(1e-12)
    }
  })

  it("the series for exp([S] theta) converges to Equation (3.88)", () => {
    const c = fixture.screws[100]!
    const se3 = vecToSe3(scale(c.S, degToRad(c.thetaDeg)))
    expect(maxAbsDiff(expSeries4(se3, 60), c.T)).toBeLessThan(1e-10)
  })

  it("a pure translation follows Equation (3.89)", () => {
    for (const c of fixture.translations) {
      const twist: Vec6 = [
        0,
        0,
        0,
        c.v[0] * c.theta,
        c.v[1] * c.theta,
        c.v[2] * c.theta,
      ]
      expect(maxAbsDiff(matrixExp6(vecToSe3(twist)), c.T)).toBeLessThan(1e-15)
      expect(maxAbsDiff(translationAlong(c.v, c.theta), c.T)).toBeLessThan(
        1e-15
      )
    }
  })

  it("exp([S2] theta2) of lesson 1 rotates about the point (L1, 0, 0)", () => {
    const l1 = 1
    const theta = degToRad(65)
    const s2: Vec6 = [0, 0, 1, 0, -l1, 0]
    const t = matrixExp6(vecToSe3(scale(s2, theta)))
    expect(t[0][3]).toBeCloseTo(l1 * (1 - Math.cos(theta)), 14)
    expect(t[1][3]).toBeCloseTo(-l1 * Math.sin(theta), 14)
    expect(t[2][3]).toBe(0)
    // Moving only joint 2 of the planar 3R arm is exp([S2] theta2) M.
    const m: Mat4 = [
      [1, 0, 0, 2.2],
      [0, 1, 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1],
    ]
    expect(
      maxAbsDiff(mul4(t, m), planar3rPoE([1, 0.8, 0.4], [0, theta, 0]))
    ).toBeLessThan(1e-14)
  })
})

describe("numbers quoted in content/lessons/matrix-exponential.mdx", () => {
  it("Example 3.12: R for the axis (0, 0.866, 0.5) and 30 degrees", () => {
    const { omegaHat, thetaDeg, R } = fixture.example312
    const r = rotAxisAngle(omegaHat, degToRad(thetaDeg))
    expect(maxAbsDiff(r, R)).toBeLessThan(1e-12)
    expect(rounded(r, 4)).toEqual([
      ["0.8660", "-0.2500", "0.4330"],
      ["0.2500", "0.9665", "0.0580"],
      ["-0.4330", "0.0580", "0.8995"],
    ])
    // Exponential coordinates omegaHat * theta.
    expect(rounded([scale(omegaHat, degToRad(thetaDeg))], 3)).toEqual([
      ["0.000", "0.453", "0.262"],
    ])
    // Three decimals as in the book; only the lower-right entry differs (book: 0.899).
    expect(rounded(r, 3)).toEqual([
      ["0.866", "-0.250", "0.433"],
      ["0.250", "0.967", "0.058"],
      ["-0.433", "0.058", "0.900"],
    ])
    // The book's displayed equation uses 1 - cos 30 deg = 0.134 and sin 30 deg = 0.5.
    expect((1 - Math.cos(Math.PI / 6)).toFixed(3)).toBe("0.134")
  })

  it("partial-sum errors for Example 3.12 printed by the Octave script", () => {
    const { omegaHat, thetaDeg } = fixture.example312
    const theta = degToRad(thetaDeg)
    const r = rotAxisAngle(omegaHat, theta)
    const a = vecToSo3(scale(omegaHat, theta))
    const errors = [1, 2, 3, 4, 5, 6].map((n) =>
      maxAbsDiff(expSeries3(a, n), r).toExponential(2)
    )
    expect(errors).toEqual([
      "1.34e-1",
      "2.04e-2",
      "3.10e-3",
      "2.82e-4",
      "2.85e-5",
      "1.85e-6",
    ])
  })

  it("a larger angle needs more terms: N for an error below 1e-4", () => {
    const { omegaHat } = fixture.example312
    const firstOrderBelow = (thetaDeg: number, tol: number): number => {
      const theta = degToRad(thetaDeg)
      const r = rotAxisAngle(omegaHat, theta)
      const a = vecToSo3(scale(omegaHat, theta))
      let n = 0
      while (maxAbsDiff(expSeries3(a, n), r) >= tol) n++
      return n
    }
    expect(firstOrderBelow(30, 1e-4)).toBe(5)
    expect(firstOrderBelow(90, 1e-4)).toBe(9)
    expect(firstOrderBelow(180, 1e-4)).toBe(14)
  })

  it("at 360 degrees R = I, yet the partial sums need N = 22 for 1e-4", () => {
    const { omegaHat } = fixture.example312
    const theta = 2 * Math.PI
    const r = rotAxisAngle(omegaHat, theta)
    expect(maxAbsDiff(r, identity3())).toBeLessThan(1e-15)
    const a = vecToSo3(scale(omegaHat, theta))
    const errors = Array.from({ length: 23 }, (_, n) =>
      maxAbsDiff(expSeries3(a, n), r)
    )
    expect(errors.slice(1, 22).every((e) => e >= 1e-4)).toBe(true)
    expect(errors[22]!).toBeLessThan(1e-4)
    // The largest series coefficient (2 pi)^k / k! is about 85, at k = 6.
    let factorial = 1
    const coefficients = Array.from({ length: 12 }, (_, k) => {
      if (k > 0) factorial *= k
      return theta ** k / factorial
    })
    const largest = Math.max(...coefficients)
    expect(coefficients.indexOf(largest)).toBe(6)
    expect(largest.toFixed(0)).toBe("85")
  })

  it("a pitch of 0.1 m/rad climbs 2 pi h = 0.628 m in one turn", () => {
    const s = screwToAxis([0.6, 0, 0], [0, 0, 1], 0.1)
    const t = matrixExp6(vecToSe3(scale(s, 2 * Math.PI)))
    expect(Math.abs(t[0][3])).toBeLessThan(1e-12)
    expect(Math.abs(t[1][3])).toBeLessThan(1e-12)
    expect(t[2][3].toFixed(3)).toBe("0.628")
  })

  it("Example 3.26: exp([S] 30 deg) takes {b} to {c}", () => {
    const { q, S, thetaDeg, Tsb, Tsc } = fixture.example326
    expect(maxAbsDiff([screwToAxis(q, [0, 0, 1], 0)], [S])).toBeLessThan(1e-15)
    expect(S.map((x) => (Math.abs(x) < 5e-5 ? 0 : x).toFixed(4))).toEqual([
      "0.0000",
      "0.0000",
      "1.0000",
      "3.3660",
      "-3.3660",
      "0.0000",
    ])
    // q = ((5 + sqrt 3) / 2, (5 + sqrt 3) / 2, 0), which the book rounds to 3.37.
    expect(q[0]).toBeCloseTo((5 + Math.sqrt(3)) / 2, 15)
    expect(q[0].toFixed(2)).toBe("3.37")
    const t = mul4(matrixExp6(vecToSe3(scale(S, degToRad(thetaDeg)))), Tsb)
    expect(maxAbsDiff(t, Tsc)).toBeLessThan(1e-12)
  })
})

describe("the cosine and sine of a matrix", () => {
  it("cos X of the swap matrix is cos 1 on the diagonal, not the cosine of each entry", () => {
    const X = [
      [0, 1],
      [1, 0],
    ]
    const times = (a: number[][], b: number[][]) =>
      a.map((row) =>
        b[0]!.map((_, j) => row.reduce((sum, x, k) => sum + x * b[k]![j]!, 0))
      )
    let term = [
      [1, 0],
      [0, 1],
    ]
    let sum = term
    for (let k = 2; k <= 30; k += 2) {
      term = times(term, times(X, X)).map((row) =>
        row.map((x) => -x / (k * (k - 1)))
      )
      sum = sum.map((row, i) => row.map((x, j) => x + term[i]![j]!))
    }
    expect(sum.map((row) => row.map((x) => x.toFixed(4)))).toEqual([
      ["0.5403", "0.0000"],
      ["0.0000", "0.5403"],
    ])
    expect(Math.cos(0).toFixed(4)).toBe("1.0000")
    expect(Math.cos(1).toFixed(4)).toBe("0.5403")
  })

  it("splits Example 3.12 into the even and the odd powers of the series", () => {
    const axis: Vec3 = [0, Math.cos(degToRad(30)), Math.sin(degToRad(30))]
    const theta = degToRad(30)
    const R = rotAxisAngle(axis, theta)
    const W = vecToSo3(axis.map((v) => v * theta) as Vec3)
    const minus = W.map((row) => row.map((v) => -v)) as Mat3
    const [forward, backward] = [expSeries3(W, 20), expSeries3(minus, 20)]
    const combine = (a: Mat3, b: Mat3, sign: number) =>
      a.map((row, i) => row.map((v, j) => (v + sign * b[i]![j]!) / 2))
    // Even powers: cos X = I + (1 - cos theta)[w]^2. Odd powers: i sin X = sin theta [w].
    const even = combine(forward, backward, 1)
    const odd = combine(forward, backward, -1)
    expect(maxAbsDiff(even, combine(R, transpose3(R), 1))).toBeLessThan(1e-15)
    expect(maxAbsDiff(odd, combine(R, transpose3(R), -1))).toBeLessThan(1e-15)
    // Reading the angle and the axis back, equations (3.53) and (3.54).
    const trace = R[0][0] + R[1][1] + R[2][2]
    expect(trace.toFixed(4)).toBe("2.7321")
    expect(((trace - 1) / 2).toFixed(4)).toBe("0.8660")
    expect((Math.acos((trace - 1) / 2) * 180) / Math.PI).toBeCloseTo(30, 10)
    expect(odd[1]![0]!.toFixed(4)).toBe("0.2500")
    expect(odd[1]![0]! / Math.sin(theta)).toBeCloseTo(0.5, 12)
  })
})
