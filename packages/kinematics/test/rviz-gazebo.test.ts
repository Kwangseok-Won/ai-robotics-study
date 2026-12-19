import { expect, it } from "vitest"
import reference from "../fixtures/rviz-gazebo.json"
import {
  laserOrigin,
  lidarScan,
  scanDisplay,
  scanAngles,
} from "../src/rviz-gazebo"

it.each(reference)(
  "agrees with Octave transforms at base $baseX m, $angleDeg degrees",
  (row) => {
    const rays = lidarScan(row.baseX)
    const i = rays.findIndex((ray) => ray.angleDeg === row.angleDeg)
    const match = (v: number) => expect.closeTo(v, 11)
    expect(rays[i]!.range).toBeCloseTo(row.range, 11)
    expect(scanDisplay(rays, "world", "healthy").points[i]).toEqual(
      row.correct.map(match)
    )
    expect(scanDisplay(rays, "world", "offset").points[i]).toEqual(
      row.wrong.map(match)
    )
  }
)

it("keeps the ROS ordering and all intersections within the measured wall", () => {
  for (let k = 5; k <= 30; k++) {
    const rays = lidarScan(k / 10)
    expect(rays.map((r) => r.angleDeg)).toEqual(scanAngles)
    for (const ray of rays) {
      expect(ray.world[0]).toBeCloseTo(4, 12)
      expect(ray.world[1]).toBeGreaterThan(-3)
      expect(ray.world[1]).toBeLessThan(5)
      expect(ray.range).toBeGreaterThan(0.1)
      expect(ray.range).toBeLessThan(6)
      expect(Math.hypot(...ray.laser)).toBeCloseTo(ray.range, 12)
    }
  }
})
it("reproduces the printed values and the left-positive orientation", () => {
  const rays = lidarScan(1)
  expect(laserOrigin(1)).toEqual([1.25, 1, 0.4])
  expect(rays.map((r) => r.range.toFixed(4))).toEqual([
    "3.1754",
    "2.8470",
    "2.7500",
    "2.8470",
    "3.1754",
  ])
  expect(rays.map((r) => r.world[1].toFixed(4))).toEqual([
    "-0.5877",
    "0.2631",
    "1.0000",
    "1.7369",
    "2.5877",
  ])
  expect(lidarScan(3)[2]!.range).toBe(0.75)
})
it("separates a missing scan, missing transform and incorrect offset", () => {
  const rays = lidarScan(1)
  for (const frame of ["laser", "world"] as const) {
    expect(scanDisplay(rays, frame, "bridge")).toEqual({
      status: "no-scan",
      points: [],
    })
  }
  expect(scanDisplay(rays, "world", "tf")).toEqual({
    status: "no-transform",
    points: [],
  })
  for (const fault of ["healthy", "tf", "offset"] as const) {
    expect(scanDisplay(rays, "laser", fault).points[2]).toEqual([2.75, 0, 0])
  }
  expect(scanDisplay(rays, "world", "offset").points[2]).toEqual([3.75, 1, 0.4])
  expect(scanDisplay(rays, "world", "healthy").points[2]).toEqual([4, 1, 0.4])
})
it.each([0.49, 3.01, NaN, Infinity])("rejects out-of-scene base x %s", (x) =>
  expect(() => lidarScan(x)).toThrow(RangeError)
)
