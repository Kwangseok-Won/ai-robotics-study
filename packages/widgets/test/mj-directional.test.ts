import loadMujoco from "@mujoco/mujoco"
import { afterAll, expect, it } from "vitest"
import reference from "../../kinematics/fixtures/directional-derivative.json"
import {
  FRAME,
  measure,
  sensorXml,
  type Heading,
  type Speed,
} from "../src/mj-directional-model"

const mj = await loadMujoco()
const model = mj.MjModel.from_xml_string(sensorXml)
const data = new mj.MjData(model)
const run = (heading: Heading, speed: Speed) =>
  measure(mj, { model, data }, heading, speed)

afterAll(() => {
  data.delete()
  model.delete()
})

it.each([
  ["example", 3, 4],
  ["tangent", -2, 1],
  ["up", 1, 2],
] as const)(
  "matches constant motion and Octave readings for %s",
  (heading, x, y) => {
    const row = reference.cases.find(({ d }) => d[0] === x && d[1] === y)!
    for (const speed of [1, 2, 5] as const) {
      const { frames, derivative, initialRate } = run(heading, speed)
      expect(derivative).toBeCloseTo(row.slope!, 12)
      expect(initialRate).toBeCloseTo(row.slope! * speed, 12)
      expect(frames).toHaveLength(1 + 1 / (speed * FRAME))
      for (const [i, frame] of frames.entries()) {
        const time = i * FRAME
        const h = speed * time
        expect(frame.seconds).toBeCloseTo(time, 12)
        expect(frame.distance).toBeCloseTo(h, 12)
        expect(frame.position[0]).toBeCloseTo(
          reference.point[0]! + row.unit[0]! * h,
          12
        )
        expect(frame.position[1]).toBeCloseTo(
          reference.point[1]! + row.unit[1]! * h,
          12
        )
        const prediction = reference.temperature + row.slope! * h
        const curvature = (x * x + 2 * y * y) / (x * x + y * y)
        expect(frame.estimate).toBeCloseTo(prediction, 11)
        expect(frame.reading).toBeCloseTo(prediction + curvature * h * h, 11)
      }
      for (const { h, temperature } of row.samples) {
        const index = h / (speed * FRAME)
        if (Number.isInteger(index))
          expect(frames[index]!.reading).toBeCloseTo(temperature, 11)
      }
    }
  }
)

it("separates a fixed observation time from a fixed distance", () => {
  const slow = run("example", 1)
  const fast = run("example", 5)
  expect(fast.initialRate).toBeCloseTo(22)
  const step = 0.1 / FRAME
  expect(slow.frames[step]!.reading.toFixed(3)).toBe("23.456")
  expect(slow.frames[step]!.estimate).toBeCloseTo(23.44)
  expect(fast.frames[step]!.reading).toBeCloseTo(25.61)
  expect(fast.frames[step]!.estimate).toBeCloseTo(25.2)
  expect(fast.frames.at(-1)!.seconds).toBeCloseTo(0.2)
  expect(slow.frames.at(-1)!.seconds).toBeCloseTo(1)
  for (const { frames } of [slow, fast]) {
    const last = frames.at(-1)!
    expect(last.position[0]).toBeCloseTo(1.6)
    expect(last.position[1]).toBeCloseTo(1.8)
    expect(last.reading).toBeCloseTo(29.04)
  }
  const tangent = run("tangent", 1).frames.at(-1)!
  expect(tangent.estimate).toBeCloseTo(23)
  expect(tangent.reading).toBeCloseTo(24.2)
})
