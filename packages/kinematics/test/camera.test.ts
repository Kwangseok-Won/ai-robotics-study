import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import {
  applyCameraMatrix,
  backProject,
  cameraMatrix,
  clipLineToRect,
  degToRad,
  dehomogenize,
  epipolarLine,
  epipolarLineInFirst,
  epipolarResidual,
  epipoles,
  essentialMatrix,
  floorCameraPose,
  fundamentalMatrix,
  identity3,
  intrinsicInverse,
  intrinsicMatrix,
  maxAbsDiff,
  mul3,
  mul4,
  pointLineDistance,
  projectPoint,
  singularValues3,
  transformPoint,
  transInv,
  type Mat3,
  type Mat34,
  type Mat4,
  type Vec2,
  type Vec3,
} from "../src/index"

interface Projection {
  name: string
  K: Mat3
  Tsc: Mat4
  xs: Vec3
  xc: Vec3
  inFront: boolean
  normalized: Vec2
  pixel: Vec2
  P: Mat34
  Px: Vec3
}

interface Pair {
  x1: Vec2
  depth: number
  X1: Vec3
  X2: Vec3
  inFront2: boolean
  x2: Vec2
  residual: number
  l2: Vec3
  l1: Vec3
}

interface TwoView {
  name: string
  K1: Mat3
  K2: Mat3
  Tsc1: Mat4
  Tsc2: Mat4
  T12: Mat4
  T21: Mat4
  E: Mat3
  F: Mat3
  singularValuesE: Vec3
  e1: Vec3
  e2: Vec3
  pairs: Pair[]
}

interface Fixture {
  octaveVersion: string
  example319: Record<
    "Tdb" | "Tde" | "Tad" | "Tbc" | "Tce" | "TceWithoutTad",
    Mat4
  >
  lessonCorner: Projection
  floorPoses: { p: Vec3; panDeg: number; tiltDeg: number; Tsc: Mat4 }[]
  projections: Projection[]
  twoView: TwoView[]
}

const here = dirname(fileURLToPath(import.meta.url))
const fixture = JSON.parse(
  readFileSync(join(here, "..", "fixtures", "camera.json"), "utf8")
) as Fixture

const row = (v: readonly number[]) => [v as number[]]
const maxAbs = (m: readonly (readonly number[])[]) =>
  Math.max(...m.flat().map(Math.abs))
/** Direction of a homogeneous vector, so that scaled copies compare equal. */
const unit = (v: Vec3): Vec3 => {
  const n = Math.hypot(...v)
  const k = v[2] < 0 || (v[2] === 0 && v[0] < 0) ? -n : n
  return v.map((x) => x / k) as Vec3
}

describe("Example 3.19: the camera {d} measures T_db and T_de", () => {
  const { Tdb, Tde, Tad, Tbc, Tce } = fixture.example319

  it("T_ce = (T_ad T_db T_bc)^{-1} T_ad T_de matches Octave", () => {
    const tce = mul4(transInv(mul4(mul4(Tad, Tdb), Tbc)), mul4(Tad, Tde))
    expect(maxAbsDiff(tce, Tce)).toBeLessThan(1e-12)
  })

  it("T_ad is not needed: T_ce = (T_db T_bc)^{-1} T_de", () => {
    const tce = mul4(transInv(mul4(Tdb, Tbc)), Tde)
    expect(maxAbsDiff(tce, Tce)).toBeLessThan(1e-12)
  })

  it("the position of {e} in {c} is (-75, -260/sqrt(2), 160/sqrt(2)), as the errata says", () => {
    const p = [Tce[0][3], Tce[1][3], Tce[2][3]]
    expect(p[0]).toBeCloseTo(-75, 12)
    expect(p[1]! * Math.SQRT2).toBeCloseTo(-260, 10)
    expect(p[2]! * Math.SQRT2).toBeCloseTo(160, 10)
    // The May 2017 preprint prints 130/sqrt(2) for the last entry.
    expect(Math.abs(p[2]! - 130 / Math.SQRT2)).toBeGreaterThan(20)
  })
})

describe("pinhole projection", () => {
  it("has reference cases from Octave", () => {
    expect(fixture.floorPoses.length).toBe(36)
    expect(fixture.projections.length).toBe(20)
    expect(fixture.twoView.length).toBe(4)
  })

  it("floorCameraPose matches R_sc = Rot(z, pan) R0 Rot(x, -tilt) built with MatrixExp3", () => {
    for (const c of fixture.floorPoses) {
      const t = floorCameraPose(c.p, degToRad(c.panDeg), degToRad(c.tiltDeg))
      expect(maxAbsDiff(t, c.Tsc)).toBeLessThan(1e-12)
    }
  })

  it("projectPoint, cameraMatrix and applyCameraMatrix match Octave", () => {
    for (const c of fixture.projections) {
      const r = projectPoint(c.K, c.Tsc, c.xs)
      expect(r.inFront).toBe(c.inFront)
      expect(maxAbsDiff(row(r.xc), row(c.xc))).toBeLessThan(1e-12)
      expect(maxAbsDiff(row(r.normalized), row(c.normalized))).toBeLessThan(
        1e-12
      )
      expect(maxAbsDiff(row(r.pixel), row(c.pixel))).toBeLessThan(1e-9)
      const p = cameraMatrix(c.K, c.Tsc)
      expect(maxAbsDiff(p, c.P)).toBeLessThan(1e-9)
      expect(
        maxAbsDiff(row(applyCameraMatrix(p, c.xs)), row(c.Px))
      ).toBeLessThan(1e-9)
    }
  })

  it("intrinsicInverse inverts K, also with skew", () => {
    for (const k of [
      intrinsicMatrix({ fx: 500, fy: 500, cx: 320, cy: 240 }),
      intrinsicMatrix({ fx: 800, fy: 780, cx: 330, cy: 250, skew: 0.5 }),
    ]) {
      expect(
        maxAbsDiff(mul3(intrinsicInverse(k), k), identity3())
      ).toBeLessThan(1e-15)
    }
  })

  it("prints the numbers the lesson quotes for the cube corner (2, 0.25, 0.5)", () => {
    const c = fixture.lessonCorner
    const k = intrinsicMatrix({ fx: 500, fy: 500, cx: 320, cy: 240 })
    const tsc = floorCameraPose([0, 0, 0.8], 0, 0)
    const r = projectPoint(k, tsc, [2, 0.25, 0.5])
    expect(r.xc.map((x) => x.toFixed(2))).toEqual(["-0.25", "0.30", "2.00"])
    expect(r.normalized.map((x) => x.toFixed(3))).toEqual(["-0.125", "0.150"])
    expect(r.pixel.map((x) => x.toFixed(1))).toEqual(["257.5", "315.0"])
    expect(cameraMatrix(k, tsc)).toEqual([
      [320, -500, 0, 0],
      [240, 0, -500, 400],
      [1, 0, 0, 0],
    ])
    expect(maxAbsDiff(row(r.pixel), row(c.pixel))).toBeLessThan(1e-12)
    const image = applyCameraMatrix(c.P, c.xs)
    expect(image).toEqual([515, 630, 2])
    const scaled: Vec3 = [2 * image[0], 2 * image[1], 2 * image[2]]
    expect(scaled).toEqual([1030, 1260, 4])
    expect(dehomogenize(scaled)).toEqual([257.5, 315])
    const ray = backProject(intrinsicInverse(k), c.pixel, 1)
    expect(maxAbsDiff(row(ray), row([-0.125, 0.15, 1]))).toBeLessThan(1e-12)
    expect((0.8 - 0.5) / ray[1]).toBeCloseTo(2, 12)
    // The first column is the vanishing point of lines parallel to world x.
    const vanishingPoint = (p: Mat34) =>
      dehomogenize([p[0][0], p[1][0], p[2][0]])
    expect(vanishingPoint(c.P)).toEqual([320, 240])
    const translated = floorCameraPose([1, 2, 1.2], 0, 0)
    expect(vanishingPoint(cameraMatrix(k, translated))).toEqual([320, 240])
    const panned = floorCameraPose([0, 0, 0.8], degToRad(10), 0)
    expect(vanishingPoint(cameraMatrix(k, panned))![0]).toBeGreaterThan(320)
    // Twice as far along the same ray: the same pixel.
    const far = projectPoint(k, tsc, [4, 0.5, 0.2])
    expect(maxAbsDiff(row(far.pixel), row(r.pixel))).toBeLessThan(1e-12)
  })
})

describe("two cameras: essential and fundamental matrices", () => {
  it("T_{c2c1}, E, F, singular values and epipoles match Octave", () => {
    for (const c of fixture.twoView) {
      const t21 = transInv(mul4(transInv(c.Tsc1), c.Tsc2))
      expect(maxAbsDiff(t21, c.T21)).toBeLessThan(1e-12)
      const e = essentialMatrix(t21)
      expect(maxAbsDiff(e, c.E)).toBeLessThan(1e-12)
      const f = fundamentalMatrix(c.K1, c.K2, e)
      expect(maxAbsDiff(f, c.F)).toBeLessThan(1e-12 * maxAbs(c.F))
      expect(
        maxAbsDiff(row(singularValues3(e)), row(c.singularValuesE))
      ).toBeLessThan(1e-7)
      const ep = epipoles(c.K1, c.K2, t21)
      expect(maxAbsDiff(row(ep.e1), row(c.e1))).toBeLessThan(1e-9)
      expect(maxAbsDiff(row(ep.e2), row(c.e2))).toBeLessThan(1e-9)
      // F e1 = 0 and F^T e2 = 0: every epipolar line passes through the epipole.
      const scale = maxAbs(c.F) * Math.hypot(...ep.e1)
      expect(
        Math.hypot(
          ...f.map((r) => r[0] * ep.e1[0] + r[1] * ep.e1[1] + r[2] * ep.e1[2])
        )
      ).toBeLessThan(1e-12 * scale)
    }
  })

  it("every corresponding pair lies on its epipolar lines", () => {
    for (const c of fixture.twoView) {
      const t21 = transInv(mul4(transInv(c.Tsc1), c.Tsc2))
      const f = fundamentalMatrix(c.K1, c.K2, essentialMatrix(t21))
      const kInv1 = intrinsicInverse(c.K1)
      for (const p of c.pairs) {
        const x1c = backProject(kInv1, p.x1, p.depth)
        expect(maxAbsDiff(row(x1c), row(p.X1))).toBeLessThan(1e-12)
        const x2c = transformPoint(t21, x1c)
        expect(maxAbsDiff(row(x2c), row(p.X2))).toBeLessThan(1e-12)
        const x2 = dehomogenize(
          [
            c.K2[0][0] * x2c[0] + c.K2[0][1] * x2c[1] + c.K2[0][2] * x2c[2],
            c.K2[1][1] * x2c[1] + c.K2[1][2] * x2c[2],
            x2c[2],
          ],
          0
        )!
        expect(maxAbsDiff(row(x2), row(p.x2))).toBeLessThan(1e-9)
        const l2 = epipolarLine(f, p.x1)
        expect(maxAbsDiff(row(l2), row(p.l2))).toBeLessThan(1e-12)
        expect(
          maxAbsDiff(row(epipolarLineInFirst(f, p.x2)), row(p.l1))
        ).toBeLessThan(1e-12)
        const size =
          maxAbs(c.F) *
          Math.hypot(p.x1[0], p.x1[1], 1) *
          Math.hypot(p.x2[0], p.x2[1], 1)
        expect(Math.abs(epipolarResidual(f, p.x1, p.x2))).toBeLessThan(
          1e-9 * size
        )
        if (Math.hypot(l2[0], l2[1]) > 1e-12) {
          expect(pointLineDistance(l2, p.x2)).toBeLessThan(1e-6)
        }
      }
    }
  })

  it("prints the numbers the lesson quotes for the stereo pair", () => {
    const c = fixture.twoView[0]!
    expect(c.name).toBe("lesson stereo")
    const t21 = transInv(mul4(transInv(c.Tsc1), c.Tsc2))
    expect(
      maxAbsDiff(t21, [
        [1, 0, 0, -0.5],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
      ])
    ).toBeLessThan(1e-15)
    const f = fundamentalMatrix(c.K1, c.K2, essentialMatrix(t21))
    expect(
      maxAbsDiff(f, [
        [0, 0, 0],
        [0, 0, 0.001],
        [0, -0.001, 0],
      ])
    ).toBeLessThan(1e-18)
    // l2 = F (257.5, 315, 1) = (0, 0.001, -0.315): the row v = 315.
    const l2 = epipolarLine(f, [257.5, 315])
    expect(maxAbsDiff(row(l2), row([0, 0.001, -0.315]))).toBeLessThan(1e-15)
    expect(clipLineToRect(l2, 640, 480)).toEqual([
      [0, 315],
      [640, 315],
    ])
    // Disparity u1 - u2 = f b / Z: 250, 125, 62.5 and 31.25 pixels at depths 1, 2, 4, 8.
    const disparities = c.pairs.slice(0, 4).map((p) => p.x1[0] - p.x2[0])
    expect(disparities).toEqual([250, 125, 62.5, 31.25])
    expect(c.pairs[1]!.x2).toEqual([132.5, 315])
    // The epipoles of a sideways baseline are at infinity.
    expect(dehomogenize(c.e1)).toBeNull()
    expect(dehomogenize(c.e2)).toBeNull()
  })

  it("a camera moving forward has its epipole at the principal point", () => {
    const c = fixture.twoView[3]!
    expect(c.name).toBe("forward")
    expect(dehomogenize(c.e1)).toEqual([320, 240])
    expect(dehomogenize(c.e2)).toEqual([320, 240])
    expect(unit(c.e1)).toEqual(unit([320, 240, 1]))
  })
})

describe("numbers in the lesson's check questions", () => {
  const k = intrinsicMatrix({ fx: 500, fy: 500, cx: 320, cy: 240 })
  const tsc1 = floorCameraPose([0, 0, 0.8], 0, 0)

  it("question 2: the corner (4, 0.25, 0.5) lands at (288.75, 277.5)", () => {
    const r = projectPoint(k, tsc1, [4, 0.25, 0.5])
    expect(maxAbsDiff(row(r.pixel), row([288.75, 277.5]))).toBeLessThan(1e-12)
    expect(maxAbsDiff(row(r.normalized), row([-0.0625, 0.075]))).toBeLessThan(
      1e-15
    )
    // The lesson's step 3: f = 1000 moves the corner (2, 0.25, 0.5) to (195, 390).
    const k1000 = intrinsicMatrix({ fx: 1000, fy: 1000, cx: 320, cy: 240 })
    const r1000 = projectPoint(k1000, tsc1, [2, 0.25, 0.5])
    expect(maxAbsDiff(row(r1000.pixel), row([195, 390]))).toBeLessThan(1e-12)
  })

  it("question 4: P maps the camera position to zero, and its last column is K p_cs", () => {
    const pm = cameraMatrix(k, tsc1)
    const h = pm.map((r) => r[0] * 0 + r[1] * 0 + r[2] * 0.8 + r[3])
    expect(maxAbsDiff(row(h), row([0, 0, 0]))).toBeLessThan(1e-15)
    expect(pm.map((r) => r[3])).toEqual([0, 400, 0])
    const tcs = transInv(tsc1)
    expect(
      maxAbsDiff(row(tcs.slice(0, 3).map((r) => r[3]!)), row([0, 0.8, 0]))
    ).toBeLessThan(1e-15)
    // p_sc = -R_cs^T p_cs gives back the camera position.
    const back = transInv(tcs)
    expect(
      maxAbsDiff(row(back.slice(0, 3).map((r) => r[3]!)), row([0, 0, 0.8]))
    ).toBeLessThan(1e-15)
  })

  it("question 5: a disparity of 50 pixels means a depth of 5 m", () => {
    const tsc2 = floorCameraPose([0, -0.5, 0.8], 0, 0)
    const t21 = transInv(mul4(transInv(tsc1), tsc2))
    const x1c = backProject(intrinsicInverse(k), [257.5, 315], 5)
    const x2 = projectPoint(k, transInv(t21), x1c).pixel
    expect(maxAbsDiff(row(x2), row([207.5, 315]))).toBeLessThan(1e-12)
    const disparity = 257.5 - x2[0]
    expect(Math.abs(disparity - 50)).toBeLessThan(1e-12)
    expect(Math.abs((500 * 0.5) / disparity - 5)).toBeLessThan(1e-12)
  })

  it("question 6: forward 1 m and b = 0.1 m put both epipoles at (370, 240)", () => {
    const tsc2 = floorCameraPose([1, -0.1, 0.8], 0, 0)
    const t21 = transInv(mul4(transInv(tsc1), tsc2))
    const ep = epipoles(k, k, t21)
    expect(maxAbsDiff(row(dehomogenize(ep.e1)!), row([370, 240]))).toBeLessThan(
      1e-12
    )
    expect(maxAbsDiff(row(dehomogenize(ep.e2)!), row([370, 240]))).toBeLessThan(
      1e-12
    )
    // Camera 2's origin seen from camera 1: 0.1 m to the right, 1 m ahead.
    const c2 = transformPoint(transInv(tsc1), [1, -0.1, 0.8])
    expect(maxAbsDiff(row(c2), row([0.1, 0, 1]))).toBeLessThan(1e-15)
  })

  it("step 4 of exercise 2: panning camera 2 by 20 degrees tilts the line and keeps the residual near zero", () => {
    const tsc2 = floorCameraPose([0, -0.5, 0.8], degToRad(20), 0)
    const t21 = transInv(mul4(transInv(tsc1), tsc2))
    const f = fundamentalMatrix(k, k, essentialMatrix(t21))
    const x1c = backProject(intrinsicInverse(k), [257.5, 315], 2)
    const x2 = projectPoint(k, transInv(t21), x1c).pixel
    const l2 = epipolarLine(f, [257.5, 315])
    expect(Math.abs(l2[0])).toBeGreaterThan(1e-5)
    expect(Math.abs(epipolarResidual(f, [257.5, 315], x2))).toBeLessThan(1e-15)
    expect(pointLineDistance(l2, x2)).toBeLessThan(1e-12)
  })
})

describe("drawing helpers", () => {
  it("clipLineToRect keeps the part of a line inside the image", () => {
    expect(clipLineToRect([1, 0, -100], 640, 480)).toEqual([
      [100, 0],
      [100, 480],
    ])
    // The diagonal through two corners.
    expect(clipLineToRect([480, -640, 0], 640, 480)).toEqual([
      [0, 0],
      [640, 480],
    ])
    expect(clipLineToRect([0, 1, 10], 640, 480)).toBeNull()
  })

  it("dehomogenize returns null at infinity", () => {
    expect(dehomogenize([2, 4, 2])).toEqual([1, 2])
    expect(dehomogenize([1, 0, 0])).toBeNull()
  })
})
