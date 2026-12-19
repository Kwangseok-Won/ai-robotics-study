import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import { beforeAll, expect, it } from "vitest"
import { lessonCorner } from "../../kinematics/fixtures/camera.json"
import { wall } from "../../kinematics/fixtures/polar.json"
import {
  cameraXml,
  cameraReading,
  cameraSweep,
  scannerXml,
  scan,
  scanSweep,
} from "../src/mj-sensors-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

it("projects the Octave corner and separates axial motion from travel on the same ray", () => {
  const model = mj.MjModel.from_xml_string(cameraXml)
  const data = new mj.MjData(model)
  try {
    const read = (d: number, ray: boolean) =>
      cameraReading(mj, { model, data }, d, ray)
    expect(read(2, false).point).toEqual(lessonCorner.xs)
    expect(read(2, false).measured).toEqual(
      lessonCorner.pixel.map((x) => expect.closeTo(x, 9))
    )
    expect(read(4, false).measured).toEqual([
      expect.closeTo(288.75, 9),
      expect.closeTo(277.5, 9),
    ])
    for (let i = 10; i <= 50; i++) {
      for (const ray of [true, false]) {
        const { measured, expected } = read(i / 10, ray)
        expect(measured).toEqual(expected.map((x) => expect.closeTo(x, 9)))
        if (ray)
          expect(measured).toEqual(
            lessonCorner.pixel.map((x) => expect.closeTo(x, 9))
          )
      }
    }
  } finally {
    data.delete()
    model.delete()
  }
})

it("matches the Octave wall, distinguishes a distant hit from a miss and reports the nearer box first", () => {
  const model = mj.MjModel.from_xml_string(scannerXml)
  const data = new mj.MjData(model)
  try {
    const read = (angle: number, box = false) =>
      scan(mj, { model, data }, angle, box)
    for (const { theta, hit } of wall) {
      const reading = read(theta)
      expect(reading.hit).toBe(Boolean(hit))
      if (hit) {
        expect(reading.distance).toBeCloseTo(hit.range, 10)
        expect(reading.x).toBeCloseTo(3, 10)
        expect(reading.y).toBeCloseTo(hit.y, 10)
      }
    }
    expect(read(65).distance).toBeCloseTo(7.0986, 4)
    expect(read(90).distance).toBe(-1)
    expect(read(0, true).object).toBe("box")
    expect(read(30, true).object).toBe("wall")
    expect(read(65, true).object).toBeNull()
    expect(read(0, true).distance).toBeCloseTo(1.5, 10)
    for (let a = -180; a <= 180; a++) {
      const { distance, hit, expected } = read(a, true)
      expect(hit).toBe(Boolean(expected))
      // The box subtends atan(0.5/1.5) = 18.4349... degrees either side.
      if (expected)
        expect(distance).toBeCloseTo(
          Math.abs(a) <= 18 ? expected.range / 2 : expected.range,
          10
        )
    }
  } finally {
    data.delete()
    model.delete()
  }
})

it("uses the camera's full depth scale and keeps the pixel stationary along one ray", () => {
  const model = mj.MjModel.from_xml_string(cameraXml)
  const data = new mj.MjData(model)
  try {
    for (const ray of [false, true]) {
      const { readings, rows } = cameraSweep(mj, { model, data }, ray)
      expect(rows).toHaveLength(41)
      for (const [i, row] of rows.entries()) {
        const depth = 1 + i / 10
        const scale = ray ? depth / 2 : 1
        expect(row).toEqual(
          [
            depth,
            320 - (125 * scale) / depth,
            240 + (150 * scale) / depth,
            0.25 * scale,
            0.8 - 0.3 * scale,
          ].map((x) => expect.closeTo(x, 9))
        )
        expect(row.slice(1, 3)).toEqual(readings[i]!.measured)
      }
      if (ray) expect(new Set(rows.map((row) => row[1])).size).toBe(1)
    }
  } finally {
    data.delete()
    model.delete()
  }
})

it("includes both 6 m limits and the switch between box and wall without counting misses", () => {
  const model = mj.MjModel.from_xml_string(scannerXml)
  const data = new mj.MjData(model)
  try {
    for (const box of [false, true]) {
      const { readings, rows } = scanSweep(mj, { model, data }, box)
      expect(rows).toHaveLength(121)
      for (const [i, row] of rows.entries()) {
        const angle = i - 60
        const theta = (angle * Math.PI) / 180
        const near = box && Math.abs(angle) <= 18
        const x = near ? 1.5 : 3
        expect(readings[i]!.object).toBe(near ? "box" : "wall")
        expect(row).toEqual(
          [
            angle,
            x / Math.cos(theta),
            3 / Math.cos(theta),
            x,
            x * Math.tan(theta),
          ].map((v) => expect.closeTo(v, 9))
        )
      }
    }
  } finally {
    data.delete()
    model.delete()
  }
})
