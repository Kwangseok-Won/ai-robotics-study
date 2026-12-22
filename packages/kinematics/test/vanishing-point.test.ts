import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import { cameraMatrix, degToRad, mulVec3, transInv, transToRp } from "../src"
import {
  DEPTH_EDGES,
  VANISHING_LIMITS,
  VANISHING_ROWS,
  VANISHING_SCENE,
  edgePixel,
  levelCamera,
  vanishingPoint,
} from "../src/vanishing-point"

const here = dirname(fileURLToPath(import.meta.url))
const fixture = JSON.parse(
  readFileSync(join(here, "..", "fixtures", "vanishing-point.json"), "utf8")
) as {
  far: number[]
  cases: {
    pan: number
    move: number
    meet: [number, number]
    upperLeft: [number, number][]
  }[]
}

const FORWARD: [number, number, number] = [1, 0, 0]
const UPPER_LEFT = DEPTH_EDGES[2]
const at = (panDeg: number, move = 0) => levelCamera(degToRad(panDeg), move)
const meet = (panDeg: number, move = 0) =>
  vanishingPoint(at(panDeg, move), FORWARD)!
/** A pixel as the widget and the lesson write it. */
const shown = (p: readonly number[]) =>
  `(${p.map((v) => v.toFixed(1)).join(", ")})`

describe("vanishing point of the cube's edges along x_s", () => {
  it("is where Octave finds the four projected edges to meet", () => {
    expect(fixture.cases).toHaveLength(15)
    for (const { pan, move, meet: expected } of fixture.cases) {
      const [u, v] = meet(pan, move)
      expect(u).toBeCloseTo(expected[0], 9)
      expect(v).toBeCloseTo(expected[1], 9)
    }
  })

  it("projects the points on the upper left edge like Octave", () => {
    expect(fixture.far).toEqual([...VANISHING_ROWS])
    for (const { pan, move, upperLeft } of fixture.cases) {
      VANISHING_ROWS.forEach((x, i) => {
        const [u, v] = edgePixel(at(pan, move), UPPER_LEFT, x)
        expect(u).toBeCloseTo(upperLeft[i]![0], 9)
        expect(v).toBeCloseTo(upperLeft[i]![1], 9)
      })
    }
  })

  it("follows u = 320 + 500 tan(pan), v = 240 and ignores the position", () => {
    const { pan, move } = VANISHING_LIMITS
    for (let deg = pan.min; deg <= pan.max; deg += pan.step) {
      for (const y of [move.min, 0, move.max]) {
        const [u, v] = meet(deg, y)
        expect(u).toBeCloseTo(320 + 500 * Math.tan(degToRad(deg)), 9)
        expect(v).toBeCloseTo(240, 9)
        expect(u).toBeGreaterThan(0)
        expect(u).toBeLessThan(VANISHING_SCENE.width)
      }
    }
  })

  it("comes from the direction (sin, 0, cos) that the lesson derives", () => {
    for (const deg of [-20, 0, 10]) {
      const { r } = transToRp(transInv(at(deg).tsc))
      const seen = mulVec3(r, FORWARD)
      const angle = degToRad(deg)
      const expected = [Math.sin(angle), 0, Math.cos(angle)]
      expected.forEach((v, i) => expect(seen[i]).toBeCloseTo(v, 12))
    }
  })

  it("is the first column of P, and the edges only come near it", () => {
    const { k, tsc } = at(0)
    const column = cameraMatrix(k, tsc).map((row) => row[0])
    ;[320, 240, 1].forEach((v, i) => expect(column[i]).toBeCloseTo(v, 12))
    for (const edge of DEPTH_EDGES) {
      const gaps = [2, 2.5, 5, 10, 50, 1e6].map((x) => {
        const [u, v] = edgePixel(at(10, 0.4), edge, x)
        return Math.hypot(u - meet(10)[0], v - meet(10)[1])
      })
      gaps.slice(1).forEach((gap, i) => expect(gap).toBeLessThan(gaps[i]!))
      expect(gaps.at(-1)).toBeGreaterThan(0)
      expect(gaps.at(-1)).toBeLessThan(0.001)
    }
  })

  it("has no pixel for edges parallel to the image plane", () => {
    expect(vanishingPoint(at(0), [0, 1, 0])).toBeNull()
    expect(vanishingPoint(at(0), [0, 0, 1])).toBeNull()
    expect(vanishingPoint(at(10), [0, 0, 1])).toBeNull()
    // The horizontal edges of the front face meet once the camera turns.
    expect(vanishingPoint(at(10), [0, 1, 0])).not.toBeNull()
  })

  it("shows the numbers that the lesson quotes", () => {
    expect(shown(meet(0))).toBe("(320.0, 240.0)")
    expect(
      VANISHING_ROWS.map((x) => shown(edgePixel(at(0), UPPER_LEFT, x)))
    ).toEqual([
      "(257.5, 315.0)",
      "(295.0, 270.0)",
      "(307.5, 255.0)",
      "(317.5, 243.0)",
    ])
    expect(shown(meet(10))).toBe("(408.2, 240.0)")
    expect(shown(meet(10, 0.4))).toBe("(408.2, 240.0)")
    expect(shown(meet(-10))).toBe("(231.8, 240.0)")
  })
})
