import { readFileSync } from "node:fs"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import loadMujoco from "@mujoco/mujoco"
import {
  projectBoard,
  carTwist,
} from "@workspace/kinematics/transform-examples"
import { AdjointLab } from "../src/adjoint-lab"
import { ProjectiveLab } from "../src/projective-lab"
import { adjointExperiment } from "../src/spatial-adjoint"
import { projectiveExperiment } from "../src/spatial-projective"
import { velocityXml, boardXml, measureFrames } from "../src/mj-frame-sensors"

const fixture = (name: string) =>
  readFileSync(
    new URL("../../kinematics/fixtures/" + name + ".csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
    .map((line) => line.split(",").map(Number))
const velocity = fixture("car-twist")
const board = fixture("board-projection")
const near = (row: number[]) => row.map((n) => expect.closeTo(n, 9))

it("agrees with the Modern Robotics adjoint and dual wrench at all angular velocities", () => {
  expect(velocity).toHaveLength(17)
  for (const row of velocity) {
    const rate = row[0]!
    const { vx, vy, sx, sy, spacePower, bodyPower } = carTwist(rate)
    expect([rate, -vx, vy, sx, sy, spacePower]).toEqual(near(row))
    expect(spacePower).toBeCloseTo(bodyPower, 10)
    expect(adjointExperiment.at(rate).focus).toEqual(
      near([4 + vx * 0.4, 0.4 + vy * 0.4, 0])
    )
  }
  expect(renderToStaticMarkup(<AdjointLab />)).toContain(
    "S (-2, -4) m/s · B (-2.8, 4) m/s"
  )
})
it("projects the world corners under a pose and a rescaled scene", () => {
  expect(board).toHaveLength(26)
  for (const row of board) {
    const s = row[0]!,
      k = row[1]!
    const { depth, width, farY, farWidth, v } = projectBoard(s, k)
    expect([s, k, depth, width, farY, farWidth, v]).toEqual(near(row))
    expect(projectiveExperiment.at(s).focus).toEqual(
      near([width / 2 / k, depth / k, -farY / k])
    )
    expect(farWidth).toBeCloseTo(projectBoard(s, 1).farWidth, 10)
  }
  expect(renderToStaticMarkup(<ProjectiveLab />)).toContain(
    "P = (210.0, 240.0) px"
  )
})
it("checks the MuJoCo site sensors against Octave transforms and twists", async () => {
  const mj = await loadMujoco()
  for (const isBoard of [true, false]) {
    const model = mj.MjModel.from_xml_string(isBoard ? boardXml : velocityXml)
    const data = new mj.MjData(model)
    try {
      const readings = measureFrames(mj, { model, data }, isBoard)
      const ref = isBoard ? board.filter((r) => r[1] === 1) : velocity
      expect(readings.length).toEqual(ref.length)
      readings.forEach((actual, i) => {
        const r = ref[i]!
        expect(actual).toEqual(
          near(isBoard ? [r[0]!, r[2]!, r[5]!] : [r[0]!, r[4]!, r[2]!])
        )
      })
    } finally {
      data.delete()
      model.delete()
    }
  }
})
