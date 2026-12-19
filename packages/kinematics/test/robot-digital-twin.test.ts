import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { radToDeg } from "../src/planar3r"
import { twinFrame } from "../src/robot-digital-twin"

const reference: ReturnType<typeof twinFrame>[] = JSON.parse(
  readFileSync(
    new URL("../fixtures/robot-digital-twin.json", import.meta.url),
    "utf8"
  )
)
const printed = (n: number) => Number(n.toFixed(4))

describe("robot digital twin", () => {
  it.each(reference)(
    "matches Octave MatrixExp6 and RpToTrans at $time s",
    (ref) => {
      const frame = twinFrame(ref.time)
      expect(frame.time).toBe(ref.time)
      expect(frame.yaw).toBeCloseTo(ref.yaw, 12)
      expect(frame.east).toBeCloseTo(ref.east, 10)
      expect(frame.north).toBeCloseTo(ref.north, 10)
      expect(frame.x).toBeCloseTo(ref.x, 7)
      expect(frame.y).toBeCloseTo(ref.y, 7)
      expect(frame.z).toBeCloseTo(ref.z, 7)
    }
  )

  it.each([
    // Seconds, degrees, east, north, ECEF x, y, z.
    [0, 0, 0, 0, -3069252.476, 4073035.6046, 3817393.1603],
    [5, 45, 14.1421, 5.8579, -3069261.6488, 4073024.2781, 3817397.8386],
    [10, 90, 20, 20, -3069261.2051, 4073013.9556, 3817409.1331],
    [20, 180, 0, 40, -3069237.9888, 4073016.3793, 3817425.1058],
    [30, 270, -20, 20, -3069229.2597, 4073038.0282, 3817409.1331],
    [40, 360, 0, 0, -3069252.476, 4073035.6046, 3817393.1603],
  ])("reproduces the lesson values at %i s", (time, degrees, ...position) => {
    const { yaw, east, north, x, y, z } = twinFrame(time)
    expect(radToDeg(yaw)).toBeCloseTo(degrees, 10)
    expect([east, north, x, y, z].map(printed)).toEqual(position)
  })

  it("moves at pi m/s in the direction of yaw around a 20 m circle", () => {
    const dt = 0.0001
    for (const time of [4, 10, 17, 30, 36]) {
      const { east, north, yaw } = twinFrame(time)
      const before = twinFrame(time - dt)
      const after = twinFrame(time + dt)
      expect(Math.hypot(east, north - 20)).toBeCloseTo(20, 12)
      expect((after.east - before.east) / (2 * dt)).toBeCloseTo(
        Math.PI * Math.cos(yaw),
        8
      )
      expect((after.north - before.north) / (2 * dt)).toBeCloseTo(
        Math.PI * Math.sin(yaw),
        8
      )
    }
  })

  it("closes the lap exactly and retains the full turn", () => {
    expect(twinFrame(40)).toEqual({
      ...twinFrame(0),
      time: 40,
      yaw: 2 * Math.PI,
    })
  })

  it.each([-1, 40.1, NaN, Infinity, -Infinity])("rejects time %s", (time) => {
    expect(() => twinFrame(time)).toThrow(RangeError)
  })
})
