/**
 * Lens mappings against drawings made in GNU Octave (fixtures/make_fisheye_fixtures.m), the
 * published numbers of two rover cameras, and the horizon of a photo from Mars.
 */
import { describe, expect, it } from "vitest"

import fixture from "../fixtures/fisheye.json"
import {
  MAPPINGS,
  REACH,
  angle,
  bestPointing,
  clipAhead,
  fieldOfView,
  gaps,
  horizon,
  meanGap,
  middleShare,
  offAxis,
  place,
  placeLine,
  radius,
  ray,
  stretch,
} from "../src/fisheye"
import photo from "../src/mars-horizon.json"
import type { Vec3 } from "../src/se3"

const DEG = Math.PI / 180

describe("the five mappings", () => {
  it.each(MAPPINGS)("%s matches the drawing around a unit circle", (name) => {
    const drawn = fixture[name]
    fixture.degrees.forEach((degrees, i) => {
      const theta = degrees * DEG
      expect(radius(name, theta)).toBeCloseTo(drawn.radius[i]!, 5)
      const { along, around, area } = stretch(name, theta)
      expect(along / drawn.along[i]!).toBeCloseTo(1, 5)
      expect(around).toBeCloseTo(drawn.around[i]!, 5)
      expect(area).toBeCloseTo(along * around, 9)
      expect(angle(name, radius(name, theta)!)).toBeCloseTo(theta, 9)
    })
    expect(angle(name, 0.8)).toBeCloseTo(drawn.half, 5)
    expect(fieldOfView(name, 0.8)).toBeCloseTo(2 * drawn.half, 5)
    expect(middleShare(name, 69 * DEG, 155 * DEG)).toBeCloseTo(drawn.share, 5)
  })

  it("ends where a mapping has no picture", () => {
    expect(radius("pinhole", 90 * DEG)).toBeNull()
    expect(radius("orthographic", 91 * DEG)).toBeNull()
    expect(radius("equidistant", 110 * DEG)).toBeCloseTo(1.92, 2)
    expect(angle("orthographic", 1.01)).toBeNull()
    expect(angle("equisolid", 2.01)).toBeNull()
    expect(radius("pinhole", -0.1)).toBeNull()
    expect(fieldOfView("orthographic", 2)).toBe(2 * REACH.orthographic)
  })

  it("keeps what each name promises", () => {
    for (let degrees = 1; degrees < 90; degrees++) {
      const theta = degrees * DEG
      const shape = stretch("stereographic", theta)
      expect(shape.along).toBeCloseTo(shape.around, 9)
      expect(stretch("equidistant", theta).along).toBe(1)
      expect(stretch("equisolid", theta).area).toBeCloseTo(1, 9)
      expect(stretch("orthographic", theta).around).toBeCloseTo(1, 9)
    }
  })
})

describe("points and rays", () => {
  it("places a point like the drawing and finds its direction again", () => {
    const p: Vec3 = [0.4, -0.3, 0.2]
    const length = Math.hypot(...p)
    MAPPINGS.forEach((name, i) => {
      const [u, v] = place(name, 200, p)!
      expect(u).toBeCloseTo(fixture.point[i]![0]!, 3)
      expect(v).toBeCloseTo(fixture.point[i]![1]!, 3)
      ray(name, 200, [u, v])!.forEach((value, k) =>
        expect(value).toBeCloseTo(p[k]! / length, 9)
      )
    })
    expect(place("equidistant", 200, [0, 0, 3])).toEqual([0, 0])
    expect(place("pinhole", 200, [1, 0, -1])).toBeNull()
    expect(ray("equidistant", 200, [0, 0])).toEqual([0, 0, 1])
    expect(ray("orthographic", 200, [201, 0])).toBeNull()
  })

  it("bends straight lines, except those through the middle", () => {
    const bend = (name: "pinhole" | "equidistant", a: Vec3, b: Vec3) => {
      const line = placeLine(name, 1, a, b, 20)
      const [p, q] = [line[0]!, line.at(-1)!]
      const length = Math.hypot(q[0] - p[0], q[1] - p[1])
      return Math.max(
        ...line.map(
          ([u, v]) =>
            Math.abs((q[0] - p[0]) * (v - p[1]) - (q[1] - p[1]) * (u - p[0])) /
            length
        )
      )
    }
    const edge: [Vec3, Vec3] = [
      [1.5, -1.2, 2],
      [1.5, 1.2, 2],
    ]
    expect(bend("pinhole", ...edge)).toBeLessThan(1e-12)
    expect(bend("equidistant", ...edge)).toBeGreaterThan(0.03)
    expect(bend("equidistant", [-2, -1, 2], [2, 1, 2])).toBeLessThan(1e-12)
  })

  it("cuts a floor that reaches behind the camera", () => {
    const floor: Vec3[] = [
      [-1, 1, -2],
      [1, 1, -2],
      [1, 1, 6],
      [-1, 1, 6],
    ]
    const ahead = clipAhead(floor, 0.1)
    expect(ahead).toHaveLength(4)
    expect(Math.min(...ahead.map((p) => p[2]))).toBeCloseTo(0.1, 12)
    expect(clipAhead(floor, 7)).toEqual([])
    expect(offAxis([1, 0, 0])).toBeCloseTo(90 * DEG, 12)
  })
})

describe("cameras on Mars", () => {
  it("explains the published fields of view with r = f theta, not with tan", () => {
    // Perseverance: 5120 x 3840 pixels, 0.46 mrad per pixel, 136 x 102 degrees, 172 diagonal.
    const [across, up, diagonal] = [5120, 3840, Math.hypot(5120, 3840)].map(
      (pixels) => fieldOfView("equidistant", (pixels / 2) * 0.46e-3) / DEG
    )
    fixture.fieldOfView.perseverance.forEach((value, i) =>
      expect([across, up, diagonal][i]).toBeCloseTo(value, 6)
    )
    expect(across).toBeCloseTo(134.9, 1)
    expect(Math.abs(across! - 136)).toBeLessThan(2)
    const pinhole = fieldOfView("pinhole", 2560 * 0.46e-3) / DEG
    expect(pinhole).toBeCloseTo(fixture.fieldOfView.perseveranceTan[0]!, 6)
    expect(pinhole).toBeCloseTo(99.3, 1)
    // The focal length and the pixels of the same table give the same scale.
    expect(6.4e-6 / 14.0e-3).toBeCloseTo(0.46e-3, 5)
  })

  const f = 1 / (0.46e-3 * (5120 / photo.width))
  const measured = photo.points.map(
    ([u, v]) => [u! - photo.width / 2, v! - photo.height / 2] as const
  )
  const gap = (name: (typeof MAPPINGS)[number], pitch: number, roll: number) =>
    meanGap(gaps(horizon(name, f, pitch * DEG, roll * DEG), measured))

  it("finds the lens of the photo", () => {
    expect(f).toBeCloseTo(fixture.photo.f, 9)
    const best = MAPPINGS.map((name, i) => {
      const [pitch, roll, least, start] = fixture.photo.fits[i]!
      expect(gap(name, 28, 0)).toBeCloseTo(start!, 1)
      const found = bestPointing(name, f, measured)
      expect(found).toMatchObject({ pitch, roll })
      expect(found.gap).toBeCloseTo(least!, 1)
      return found.gap
    })
    expect(MAPPINGS[best.indexOf(Math.min(...best))]).toBe("equidistant")
    expect(gap("equidistant", 26.5, -3.5)).toBeCloseTo(1.04, 2)
  })

  it("draws a level horizon straight when the camera looks level", () => {
    for (const name of MAPPINGS)
      for (const [, v] of horizon(name, f, 0, 0)) expect(v).toBeCloseTo(0, 9)
    const pinhole = horizon("pinhole", f, 26.5 * DEG, 0)
    for (const [, v] of pinhole) expect(v).toBeCloseTo(pinhole[0]![1], 6)
  })

  it("sees nothing of the roundness of Mars", () => {
    const dip = Math.acos(3390e3 / (3390e3 + 0.73))
    expect(dip / fixture.dip).toBeCloseTo(1, 6)
    expect(dip * f).toBeLessThan(0.4)
  })
})

describe("numbers in the lesson text", () => {
  it("stretches a small thing at 60 and 75 degrees", () => {
    const rounded = MAPPINGS.map((name) => {
      const { along, around } = stretch(name, 60 * DEG)
      return [along.toFixed(2), around.toFixed(2)]
    })
    expect(rounded).toEqual([
      ["4.00", "2.00"],
      ["1.33", "1.33"],
      ["1.00", "1.21"],
      ["0.87", "1.15"],
      ["0.50", "1.00"],
    ])
    const { along, around } = stretch("pinhole", 75 * DEG)
    expect([along.toFixed(1), around.toFixed(1)]).toEqual(["14.9", "3.9"])
  })

  it("gives the middle 69 degrees 15% of a pinhole picture and 45% of a fisheye one", () => {
    const share = (name: (typeof MAPPINGS)[number]) =>
      Math.round(100 * middleShare(name, 69 * DEG, 155 * DEG))
    expect([share("pinhole"), share("equidistant")]).toEqual([15, 45])
  })

  it("places a point 2 m to the right and 1 m ahead", () => {
    expect(offAxis([2, 0, 1]) / DEG).toBeCloseTo(63.4, 1)
    expect(place("pinhole", 1, [2, 0, 1])![0]).toBeCloseTo(2, 12)
    expect(place("equidistant", 1, [2, 0, 1])![0]).toBeCloseTo(1.107, 3)
  })

  it("answers the check questions", () => {
    expect(angle("equidistant", 436 / 500)! / DEG).toBeCloseTo(50.0, 1)
    expect(angle("pinhole", 436 / 500)! / DEG).toBeCloseTo(41.1, 1)
    expect(45 / Math.tan(34.5 * DEG)).toBeCloseTo(65.5, 1)
  })
})

it("opens the window of a fish to 97 degrees", () => {
  expect(Math.asin(1 / 1.333)).toBeCloseTo(fixture.window, 9)
  expect((2 * fixture.window) / DEG).toBeCloseTo(97.2, 1)
})
