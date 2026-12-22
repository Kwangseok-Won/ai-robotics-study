import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import {
  diskRadius,
  distanceAtRadius,
  edgeAngle,
  fromDisk,
  geodesicThrough,
  hyperbolicDistance,
  onDisk,
  type DiskModel,
  type HyperbolicPoint,
} from "../src/hyperbolic-disks"

interface Fixtures {
  pairs: {
    /** Distance from the centre and direction in degrees. */
    a: [number, number]
    b: [number, number]
    distance: number
    poincare_length: number
    klein_length: number
    /** x and y of the end beyond a, then of the end beyond b. */
    ends: [number, number, number, number]
    chord_meets_at_deg: number
    fractions: number[]
    /** x and y of the point at each fraction of the way from a to b. */
    klein: number[]
    poincare: number[]
    /** null when the geodesic is a diameter. */
    circle: {
      center: [number, number]
      radius: number
      meets_at_deg: number
    } | null
  }[]
}

const { pairs } = JSON.parse(
  readFileSync(
    new URL("../fixtures/hyperbolic-disks.json", import.meta.url),
    "utf8"
  )
) as Fixtures

const DEG = Math.PI / 180
const MODELS: DiskModel[] = ["poincare", "klein"]

const at = (distance: number, degrees: number): HyperbolicPoint => ({
  distance,
  angle: degrees * DEG,
})
const cases = pairs.map((pair) => {
  const [a, b] = [at(...pair.a), at(...pair.b)]
  return { pair, a, b, line: geodesicThrough(a, b)! }
})

describe("two disks of the hyperbolic plane", () => {
  it("gives the distance of the hyperboloid, which both pictures measure too", () => {
    for (const { pair, a, b, line } of cases) {
      const d = hyperbolicDistance(a, b)
      expect(d).toBeCloseTo(pair.distance, 10)
      expect(d).toBeCloseTo(pair.poincare_length, 9)
      expect(d).toBeCloseTo(pair.klein_length, 9)
      expect(line.to - line.from).toBeCloseTo(pair.distance, 9)
      expect(hyperbolicDistance(b, a)).toBe(d)
    }
  })

  it("draws the geodesic where the hyperboloid projects it", () => {
    for (const { pair, line } of cases) {
      for (const model of MODELS) {
        pair.fractions.forEach((f, i) => {
          const [x, y] = line.at(model, line.from + (line.to - line.from) * f)
          expect(x).toBeCloseTo(pair[model][2 * i]!, 10)
          expect(y).toBeCloseTo(pair[model][2 * i + 1]!, 10)
        })
      }
    }
  })

  it("starts and ends the drawn line at the two points", () => {
    for (const { a, b, line } of cases) {
      for (const model of MODELS) {
        const drawn = [line.at(model, line.from), line.at(model, line.to)]
        for (const [i, p] of [a, b].entries()) {
          expect(drawn[i]![0]).toBeCloseTo(onDisk(model, p)[0], 10)
          expect(drawn[i]![1]).toBeCloseTo(onDisk(model, p)[1], 10)
        }
      }
    }
  })

  it("reaches the same two ends on the edge in both pictures", () => {
    for (const { pair, line } of cases) {
      line.ends.flat().forEach((v, i) => {
        expect(v).toBeCloseTo(pair.ends[i]!, 10)
      })
      for (const model of MODELS) {
        for (const [i, s] of [-18, 18].entries()) {
          const [x, y] = line.at(model, s)
          expect(x).toBeCloseTo(line.ends[i]![0], 6)
          expect(y).toBeCloseTo(line.ends[i]![1], 6)
        }
      }
    }
  })

  it("puts the Poincare arc on a circle that meets the edge at right angles", () => {
    for (const { pair, line } of cases) {
      if (!pair.circle) {
        expect(line.offset).toBe(0)
        continue
      }
      const { center, radius, meets_at_deg } = pair.circle
      expect(edgeAngle("poincare", line.offset) / DEG).toBeCloseTo(
        meets_at_deg,
        8
      )
      for (const s of [-6, -2, -0.5, 0, 0.5, 2, 6]) {
        const [x, y] = line.at("poincare", s)
        expect(Math.hypot(x - center[0], y - center[1])).toBeCloseTo(radius, 7)
      }
      // The centre is the pole of the Klein chord.
      expect(line.normal[0] / line.offset).toBeCloseTo(center[0], 7)
      expect(line.normal[1] / line.offset).toBeCloseTo(center[1], 7)
    }
  })

  it("gives the angle between the Klein chord and the edge", () => {
    for (const { pair, line } of cases) {
      expect(edgeAngle("klein", line.offset) / DEG).toBeCloseTo(
        pair.chord_meets_at_deg,
        9
      )
    }
  })

  it("agrees with the distance formula on slide 20 of MIT 8.286 lecture 10", () => {
    for (const { pair, a, b } of cases) {
      const [[x1, y1], [x2, y2]] = [onDisk("klein", a), onDisk("klein", b)]
      const cosh =
        (1 - x1 * x2 - y1 * y2) /
        (Math.sqrt(1 - x1 * x1 - y1 * y1) * Math.sqrt(1 - x2 * x2 - y2 * y2))
      expect(Math.acosh(cosh)).toBeCloseTo(pair.distance, 8)
    }
  })

  it("agrees with the formulas of the article on the Poincare disk model", () => {
    for (const { pair, a, b } of cases) {
      const [u, v] = [onDisk("poincare", a), onDisk("poincare", b)]
      const [uu, vv] = [u[0] ** 2 + u[1] ** 2, v[0] ** 2 + v[1] ** 2]
      const delta =
        (2 * ((u[0] - v[0]) ** 2 + (u[1] - v[1]) ** 2)) / ((1 - uu) * (1 - vv))
      expect(Math.acosh(1 + delta)).toBeCloseTo(pair.distance, 8)
      const s = onDisk("klein", a)
      expect((2 * u[0]) / (1 + uu)).toBeCloseTo(s[0], 12)
      expect((2 * u[1]) / (1 + uu)).toBeCloseTo(s[1], 12)
    }
  })

  it("reads a point back from either picture", () => {
    for (const { a, b } of cases) {
      for (const model of MODELS) {
        for (const p of [a, b]) {
          const back = fromDisk(model, onDisk(model, p))
          expect(back.distance).toBeCloseTo(p.distance, 9)
          expect(Math.cos(back.angle)).toBeCloseTo(Math.cos(p.angle), 12)
          expect(Math.sin(back.angle)).toBeCloseTo(Math.sin(p.angle), 12)
        }
      }
    }
  })

  it("has no single geodesic when the two points coincide", () => {
    expect(geodesicThrough(at(0.5, 60), at(0.5, 60))).toBeNull()
    expect(hyperbolicDistance(at(0.5, 60), at(0.5, 60))).toBe(0)
  })

  it("shows the numbers that the lesson quotes", () => {
    const b = at(1, 40)
    const radii = (model: DiskModel) =>
      [1, 3, 5].map((d) => diskRadius(model, d).toFixed(4))
    // Step 1: A moves out from 1 to 3 and to 5 in the direction 150 degrees.
    expect(
      [1, 3, 5].map((d) => hyperbolicDistance(at(d, 150), b).toFixed(2))
    ).toEqual(["1.71", "3.67", "5.67"])
    expect(radii("klein")).toEqual(["0.7616", "0.9951", "0.9999"])
    expect(radii("poincare")).toEqual(["0.4621", "0.9051", "0.9866"])
    // Step 2: at 220 degrees the geodesic passes through O.
    const through = geodesicThrough(at(1, 220), b)!
    expect(through.offset).toBe(0)
    for (const s of [through.from, 0, 1.3, through.to]) {
      const [x, y] = through.at("poincare", s)
      expect(x * Math.sin(40 * DEG) - y * Math.cos(40 * DEG)).toBeCloseTo(0, 12)
    }
    expect(hyperbolicDistance(at(1, 220), b)).toBeCloseTo(1 + 1, 12)
    // Step 3: the angles at the edge for the first setting.
    const { offset } = geodesicThrough(at(1, 150), b)!
    expect((edgeAngle("klein", offset) / DEG).toFixed(1)).toBe("64.1")
    expect((edgeAngle("poincare", offset) / DEG).toFixed(1)).toBe("90.0")
    // The two distances on the screen at the start both stand for a distance of about 1.
    expect(distanceAtRadius("klein", 0.7616).toFixed(3)).toBe("1.000")
    expect(distanceAtRadius("poincare", 0.4621).toFixed(3)).toBe("1.000")
    expect(0.5 * Math.log((1 + 0.7616) / (1 - 0.7616))).toBeCloseTo(
      distanceAtRadius("klein", 0.7616),
      12
    )
  })
})
