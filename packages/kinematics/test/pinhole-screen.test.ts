import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

import { pinholeScreen } from "../src/index"

const reference: {
  distanceCm: number
  diameterMm: number
  overlap: boolean
}[] = JSON.parse(
  readFileSync(
    new URL("../fixtures/pinhole-screen.json", import.meta.url),
    "utf8"
  )
)

describe("indirect projection of a disk through pinholes", () => {
  it.each(reference)(
    "agrees with the Octave ray intersections at $distanceCm cm",
    (row) => {
      const single = pinholeScreen(row.distanceCm, false)
      const triple = pinholeScreen(row.distanceCm, true)
      expect(single.centersMm).toEqual([0])
      expect(single.overlap).toBe(false)
      expect(single.diameterMm).toBeCloseTo(row.diameterMm, 11)
      expect(triple.centersMm).toEqual([-10, 0, 10])
      expect(triple.diameterMm).toBe(single.diameterMm)
      expect(triple.overlap).toBe(row.overlap)
    }
  )

  it("matches the six readings and compares diameters before rounding", () => {
    expect(reference.map((row) => row.distanceCm)).toEqual([
      25, 50, 75, 100, 125, 150,
    ])
    expect(
      reference.map((row) =>
        pinholeScreen(row.distanceCm, true).diameterMm.toFixed(2)
      )
    ).toEqual(["2.18", "4.36", "6.55", "8.73", "10.91", "13.09"])
    expect(pinholeScreen(100, false).diameterMm).toBe(
      2 * pinholeScreen(50, false).diameterMm
    )
    expect(pinholeScreen(114.58, true).overlap).toBe(false)
    expect(pinholeScreen(114.6, true).overlap).toBe(true)
  })

  it.each([0, -25, NaN, Infinity])(
    "rejects a screen distance of %s",
    (distance) => {
      expect(() => pinholeScreen(distance, false)).toThrow(RangeError)
    }
  )
})
