import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import {
  PATCHES,
  edgeCrossings,
  movedPoint,
  patchTrack,
  type PatchMove,
  type PatchName,
} from "../src/glued-patches"

interface Fixtures {
  start: Record<PatchName, [number, number]>
  tracks: {
    patch: PatchName
    move: PatchMove
    /** [s, first coordinate or null at a pole, second coordinate] */
    points: [number, number | null, number][]
  }[]
}

const fixtures = JSON.parse(
  readFileSync(
    new URL("../fixtures/glued-patches.json", import.meta.url),
    "utf8"
  )
) as Fixtures

const DEG = Math.PI / 180
const NAMES: PatchName[] = ["torus", "cylinder", "sphere"]
const MOVES: PatchMove[] = ["across", "up"]

/** The point of the surface itself, in space, for the coordinates on its patch. */
const onSurface: Record<PatchName, (u: number, v: number) => number[]> = {
  torus: (u, v) => {
    const r = 2 + Math.cos(v * DEG)
    return [r * Math.cos(u * DEG), r * Math.sin(u * DEG), Math.sin(v * DEG)]
  },
  cylinder: (x, theta) => [x, Math.cos(theta * DEG), Math.sin(theta * DEG)],
  sphere: (lon, lat) => [
    Math.cos(lat * DEG) * Math.cos(lon * DEG),
    Math.cos(lat * DEG) * Math.sin(lon * DEG),
    Math.sin(lat * DEG),
  ],
}

const gap = (p: number[], q: number[]) =>
  Math.hypot(...p.map((x, i) => x - q[i]!))

/** Difference of two angles in degrees, in [-180, 180). */
const angleGap = (a: number, b: number) => {
  const d = a - b
  return d - 360 * Math.floor((d + 180) / 360)
}

describe("glued patches against Octave (moving the arm, the knob and the pendulum)", () => {
  it("reads the same coordinates along two turns", () => {
    expect(fixtures.start).toEqual({
      torus: PATCHES.torus.start,
      cylinder: PATCHES.cylinder.start,
      sphere: PATCHES.sphere.start,
    })
    expect(fixtures.tracks).toHaveLength(6)
    for (const track of fixtures.tracks)
      for (const [s, first, second] of track.points) {
        const where = `${track.patch} ${track.move} ${s}`
        const [u, v] = movedPoint(track.patch, track.move, s)
        if (first === null) expect(u, where).toBeNull()
        else if (track.patch === "cylinder")
          expect(u!, where).toBeCloseTo(first, 12)
        else expect(Math.abs(angleGap(u!, first)), where).toBeLessThan(1e-9)
        expect(Math.abs(angleGap(v, second)), where).toBeLessThan(1e-9)
      }
  })
})

describe("the gluing rules of table 2.2", () => {
  const steps = Array.from({ length: 13 }, (_, i) => i / 12)

  it("puts edges with the same arrowheads on the same points of the surface", () => {
    for (const t of steps) {
      const { torus, cylinder, sphere } = onSurface
      expect(gap(torus(0, 360 * t), torus(360, 360 * t))).toBeLessThan(1e-12)
      expect(gap(torus(360 * t, 0), torus(360 * t, 360))).toBeLessThan(1e-12)
      const x = -1.4 + 9.1 * t
      expect(gap(cylinder(x, 0), cylinder(x, 360))).toBeLessThan(1e-12)
      const lat = -90 + 180 * t
      expect(gap(sphere(-180, lat), sphere(180, lat))).toBeLessThan(1e-12)
    }
  })

  it("makes each of the sphere's other two edges a single point", () => {
    for (const t of steps) {
      const lon = -180 + 360 * t
      expect(gap(onSurface.sphere(lon, 90), [0, 0, 1])).toBeLessThan(1e-12)
      expect(gap(onSurface.sphere(lon, -90), [0, 0, -1])).toBeLessThan(1e-12)
    }
    // Not so on the torus, whose top edge is a whole circle.
    expect(
      gap(onSurface.torus(0, 360), onSurface.torus(180, 360))
    ).toBeGreaterThan(1)
  })
})

describe("the track on the patch", () => {
  it("stays on the patch and ends at the moved point", () => {
    for (const name of NAMES)
      for (const move of MOVES)
        for (let s = 0; s <= 720; s += 5) {
          const pieces = patchTrack(name, move, s)
          const { across, up } = PATCHES[name]
          for (const { from, to } of pieces)
            for (const [u, v] of [from, to]) {
              if (across) {
                expect(u).toBeGreaterThanOrEqual(across[0])
                expect(u).toBeLessThanOrEqual(across[1])
              }
              expect(v).toBeGreaterThanOrEqual(up[0])
              expect(v).toBeLessThanOrEqual(up[1])
            }
          const [u, v] = movedPoint(name, move, s)
          const end = pieces.at(-1)!.to
          const surface = onSurface[name]
          expect(gap(surface(...end), surface(u ?? 0, v))).toBeLessThan(1e-9)
        }
  })

  it("leaves and comes back in at the same point of the surface", () => {
    for (const name of NAMES)
      for (const move of MOVES) {
        const pieces = patchTrack(name, move, 720)
        for (let i = 1; i < pieces.length; i++) {
          const surface = onSurface[name]
          expect(
            gap(surface(...pieces[i - 1]!.to), surface(...pieces[i]!.from))
          ).toBeLessThan(1e-9)
        }
      }
  })

  it("moves on the surface without a jump and at a steady speed", () => {
    for (const name of NAMES)
      for (const move of MOVES) {
        const at = (s: number) => {
          const [u, v] = movedPoint(name, move, s)
          return onSurface[name](u ?? 0, v)
        }
        const first = gap(at(0), at(1))
        for (let s = 1; s < 720; s++)
          expect(gap(at(s), at(s + 1))).toBeCloseTo(first, 9)
      }
  })
})

describe("numbers that lesson 5 and the widget quote", () => {
  it("meets the edges at 120 degrees, and the poles at 60 and 240", () => {
    expect(edgeCrossings("torus", "across", 360)).toEqual([120])
    expect(edgeCrossings("torus", "up", 360)).toEqual([120])
    expect(edgeCrossings("cylinder", "across", 100000)).toEqual([])
    expect(edgeCrossings("cylinder", "up", 360)).toEqual([120])
    expect(edgeCrossings("sphere", "across", 360)).toEqual([120])
    expect(edgeCrossings("sphere", "up", 360)).toEqual([60, 240])
  })

  it("comes back to the start after one turn, except along the cylinder", () => {
    for (const name of NAMES)
      for (const move of MOVES) {
        const end = movedPoint(name, move, 360)
        if (name === "cylinder" && move === "across") {
          expect(end[0]!.toFixed(2)).toBe("6.28")
          expect(end[1]).toBe(240)
        } else expect(end).toEqual(PATCHES[name].start)
      }
  })

  it("changes the longitude from 60 to -120 degrees over the north pole", () => {
    expect(movedPoint("sphere", "up", 55)).toEqual([60, 85])
    expect(movedPoint("sphere", "up", 60)).toEqual([null, 90])
    expect(movedPoint("sphere", "up", 65)).toEqual([-120, 85])
    expect(movedPoint("sphere", "up", 240)).toEqual([null, -90])
    expect(movedPoint("sphere", "up", 245)).toEqual([60, -85])
  })

  it("shows these coordinates at 150 degrees", () => {
    expect(movedPoint("torus", "across", 150)).toEqual([30, 240])
    expect(movedPoint("cylinder", "across", 150)[0]!.toFixed(2)).toBe("2.62")
    expect(movedPoint("sphere", "across", 150)).toEqual([-150, 30])
  })
})
