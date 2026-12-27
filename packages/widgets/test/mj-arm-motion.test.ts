import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import { beforeAll, expect, it } from "vitest"
import { armFrames, armXml, type ArmLesson } from "../src/mj-arm-motion-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

// The model compensates inertia and bias, leaving the same second order
// response on every axis. Check it independently of inverse dynamics.
function response(strong: boolean) {
  const positions = [0],
    velocities = [0]
  let x = 0,
    v = 0
  for (let i = 1; i <= 1000; i++) {
    v += 0.002 * (100 * (1 - x) - (strong ? 20 : 5) * v)
    x += 0.002 * v
    if (i % 20 === 0) {
      positions.push(x)
      velocities.push(v)
    }
  }
  return { positions, velocities }
}

const lessons: ArmLesson[] = [
  "modern-robotics-course",
  "determinant-gradient",
  "adjoint",
  "projective-transforms",
  "great-circle",
]
it.each(lessons)("steps the %s model under feedback torque", (lesson) => {
  const model = mj.MjModel.from_xml_string(armXml(lesson))
  const data = new mj.MjData(model)
  try {
    for (const strong of [false, true]) {
      const frames = armFrames(mj, { model, data }, lesson, strong)
      expect(frames).toHaveLength(51)
      expect(data.ncon).toBe(0)
      const { positions, velocities } = response(strong)
      for (const [index, frame] of frames.entries()) {
        const response = positions[index]!
        const velocity = velocities[index]!
        const yaw = (response * Math.PI) / 2
        const [first, second, third, fourth] = frame.values
        expect(frame.time).toBeCloseTo(index * 0.04, 10)
        expect(frame.values.every(Number.isFinite)).toBe(true)
        if (lesson === "modern-robotics-course") {
          expect(first).toBeCloseTo(response * 90, 8)
          expect(second).toBeCloseTo(148.575 * Math.cos(yaw), 8)
          expect(third).toBeCloseTo(148.575 * Math.sin(yaw), 8)
          expect(fourth).toBeCloseTo(
            (148.575 * Math.abs(velocity) * Math.PI) / 2,
            8
          )
        } else if (lesson === "determinant-gradient") {
          const arm = Math.PI / 6,
            elbow = Math.PI / 2 - yaw
          expect(second).toBeCloseTo((1 - response) * 90, 8)
          expect(first).toBeCloseTo(0.8 * Math.sin(elbow), 8)
          expect(frame.sites[0]).toBeCloseTo(
            Math.cos(arm) + 0.8 * Math.cos(arm + elbow),
            9
          )
          expect(frame.sites[1]).toBeCloseTo(
            Math.sin(arm) + 0.8 * Math.sin(arm + elbow),
            9
          )
        } else if (lesson === "adjoint") {
          const q = yaw / 3,
            rate = (velocity * Math.PI) / 6
          expect(third).toBeCloseTo(response * 30, 8)
          expect(first).toBeCloseTo((-2 * Math.cos(q) - Math.sin(q)) * rate, 8)
          expect(second).toBeCloseTo(
            (2 * Math.cos(q) - 1.4 * Math.sin(q)) * rate,
            8
          )
        } else if (lesson === "projective-transforms") {
          const angle = response * Math.asin(0.6)
          const depth = 4 + 4 * Math.sin(angle)
          expect(first).toBeCloseTo(640 / depth, 8)
          expect(second).toBeCloseTo(depth, 8)
          expect(frame.sites[1]).toBeCloseTo(4 * Math.cos(angle), 8)
        } else {
          expect(second).toBeCloseTo(90 * response, 8)
          expect(third).toBeCloseTo(90 * (positions[index - 25] ?? 0), 8)
          expect(fourth).toBeCloseTo(120 * response, 8)
          // tr(R1^T R2) = 1 + 2 cos(angle). Check the quaternion sensor
          // result against the same matrices used by the drawing.
          const r = frame.rotations
          const trace = r.slice(0, 9).reduce((n, a, j) => n + a * r[j + 9]!, 0)
          expect(Math.cos((first! * Math.PI) / 180)).toBeCloseTo(
            (trace - 1) / 2,
            9
          )
        }
      }
      if (lesson === "great-circle") {
        const error = frames.at(-1)!.values[0]!
        expect(strong ? error < 0.1 : error > 7).toBe(true)
      }
    }
  } finally {
    data.delete()
    model.delete()
  }
})
