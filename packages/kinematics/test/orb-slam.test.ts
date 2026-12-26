import { expect, it } from "vitest"
import cases from "../fixtures/orb-slam.json"
import patches from "../src/orb-patches.json"
import {
  trackingTrial,
  ORB_CAMERA,
  ODOM_POSE,
  bestPatch,
  candidates,
  depthSweep,
  initialization,
  landmarkInMap,
  orbDifference,
  stereoPoint,
  transformPoint,
} from "../src/orb-slam"

it("matches the 256-bit OpenCV distances, then checks the image row", () => {
  expect(candidates.map((p) => p.distance)).toEqual([0, 23, 124])
  for (const c of candidates) {
    expect(c.distance).toBe(patches[c.id].distance)
    expect(c.bits).toHaveLength(256)
    expect(c.bits.filter(Boolean)).toHaveLength(c.distance)
  }
  expect(candidates[0]?.eligible).toBe(false)
  expect(bestPatch).toMatchObject({ id: "B", u: 336, v: 240, distance: 23 })
  expect(orbDifference("00".repeat(32), "ff".repeat(32)).distance).toBe(256)
  expect(() => orbDifference("00", "0")).toThrow()
})
it("compares model acceptance at, not just across, the three thresholds", () => {
  expect(initialization(0, 0)).toBeNull()
  expect(initialization(40, 60)?.original).toBe("F")
  expect(initialization(43, 57)).toEqual({
    ratio: 0.43,
    paper: "F",
    original: "H",
    third: "F",
  })
  expect(initialization(45, 55)?.paper).toBe("F")
  expect(initialization(50, 50)).toMatchObject({ paper: "H", third: "F" })
  expect(initialization(51, 49)).toMatchObject({
    original: "H",
    paper: "H",
    third: "H",
  })
})
it("agrees with Octave ray intersection and Modern Robotics 3D transforms", () => {
  expect(cases).toMatchObject(ORB_CAMERA)
  for (const ref of cases.cases) {
    const p = stereoPoint(ref.uRight)!
    expect(p.disparity).toBe(ref.disparity)
    expect(p.depth).toBeCloseTo(ref.depth, 11)
    expect(p.x).toBeCloseTo(ref.x, 11)
    expect(stereoPoint(ref.uRight - 1)?.depth).toBeCloseTo(ref.depthPlusOne, 11)
    expect(stereoPoint(ref.uRight + 1)?.depth).toBeCloseTo(
      ref.depthMinusOne,
      11
    )
    const { base, map, correction } = landmarkInMap(ref.uRight)!
    expect(correction.yaw).toBe(0)
    for (const i of [0, 1] as const) {
      expect(base[i]).toBeCloseTo(ref.base[i]!, 11)
      expect(map[i]).toBeCloseTo(ref.map[i]!, 11)
      expect(correction.origin[i]).toBe(cases.mapFromOdom[i]![2])
    }
  }
})
it("uses a positive disparity and the same row order as the slider", () => {
  for (const u of [360, 361, NaN, Infinity]) expect(stereoPoint(u)).toBeNull()
  expect(depthSweep).toHaveLength(25)
  for (const [i, row] of depthSweep.entries()) {
    expect(row[0]).toBe(i + 6)
    expect(row[1]).toBeCloseTo(48 / (6 + i))
    expect(row[2]).toBe(354 - i)
    expect(row[4]).toBeCloseTo(48 / (5 + i) - 48 / (6 + i))
  }
})
it("rotates the local origin when the global heading changes", () => {
  const pose = landmarkInMap(336, 0)!
  expect(pose.odom[0]).toBeCloseTo(2.2)
  expect(pose.odom[1]).toBeCloseTo(3)
  expect(pose.correction.yaw).toBe(-Math.PI / 2)
  expect(pose.correction.origin[0]).toBeCloseTo(2)
  expect(pose.correction.origin[1]).toBeCloseTo(4)
  expect(pose.map[0]).toBeCloseTo(5)
  expect(pose.map[1]).toBeCloseTo(1.8)
  for (const heading of [-180, -55, 0, 90, 172]) {
    const { mapPose, correction, base, map } = landmarkInMap(336, heading)!
    for (const i of [0, 1] as const) {
      expect(transformPoint(correction, ODOM_POSE.origin)[i]).toBeCloseTo(
        mapPose.origin[i]
      )
      expect(map[i]).toBeCloseTo(transformPoint(mapPose, base)[i])
    }
  }
})

it("reprojects both fixed points as the estimated camera translates right", () => {
  for (let cm = -5; cm <= 5; cm++) {
    const { points, cost } = trackingTrial(cm)
    expect(points[0]?.predicted).toBeCloseTo(360 - 2 * cm)
    expect(points[1]?.predicted).toBeCloseTo(280 - cm)
    expect(cost).toBeCloseTo(5 * cm * cm)
  }
})
