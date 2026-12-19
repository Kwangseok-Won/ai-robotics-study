import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { manipulability, tipVelocity } from "../src/manipulability"
import { descent, atDisplacement, learningRates } from "../src/gradient-lab"
import {
  sigmoid,
  temperatureRow,
  exampleLogits,
  planarNorms,
} from "../src/norm-probability"

const samples: {
  theta2: number
  tip: number[]
  jacobian: number[][]
  determinant: number
  major: number
  minor: number
  velocity: number[]
}[] = JSON.parse(
  readFileSync(
    new URL("../fixtures/math_foundations.json", import.meta.url),
    "utf8"
  )
)

it.each(samples)(
  "matches Modern Robotics space twists at $theta2 degrees",
  (ref) => {
    const actual = manipulability(ref.theta2)
    for (const key of ["determinant", "major", "minor"] as const)
      expect(actual[key]).toBeCloseTo(ref[key], 11)
    const actualVector = [
      ...actual.tip,
      ...actual.jacobian.flat(),
      ...tipVelocity(actual.jacobian, [0.6, 0.8]),
    ]
    const expectedVector = [...ref.tip, ...ref.jacobian.flat(), ...ref.velocity]
    expect(actualVector).toHaveLength(expectedVector.length)
    actualVector.forEach((v, i) =>
      expect(v).toBeCloseTo(expectedVector[i]!, 11)
    )
  }
)

it("balances external force with opposite holding torques", () => {
  const shoulder = 0.7
  const wrist = shoulder - 1.1
  const second = 0.8 * Math.cos(wrist)
  const torque = [Math.cos(shoulder) + second, second].map((x) => x * -10)
  expect(torque.map((t) => t.toFixed(2))).toEqual(["-15.02", "-7.37"])
  expect(torque.map((t) => (-t).toFixed(2))).toEqual(["15.02", "7.37"])
})

const read = (name: string) =>
  readFileSync(
    new URL("../../../content/lessons/" + name, import.meta.url),
    "utf8"
  ).trim()
const lessons = [
  ["determinant-gradient", "det_gradient"],
  ["norm-softmax", "norm_softmax"],
] as const

it.each(lessons)(
  "includes both runnable sources and checked output in %s",
  (slug, name) => {
    const lesson = read(slug + ".mdx")
    for (const ext of ["m", "sce"]) {
      const path = "code/" + name + "." + ext
      expect(lesson).toContain(
        'title="content/lessons/' + path + '"\n' + read(path) + "\n"
      )
    }
    const result = lesson.split('output="both"\n')[1]!.split("\n```")[0]!
    const numbers = result.match(/-?\d+(?:\.\d+)?/g)!.map(Number)
    const fmt = (n: number) => Number(n.toFixed(4))
    if (name === "det_gradient") {
      const { prediction, actual } = atDisplacement(0.1, -0.1)
      const firstSteps = learningRates.flatMap((eta) => {
        const [, f, x, y] = descent(eta)[1]!
        return [eta, x, y, f].map(fmt)
      })
      const svd = [0, 1, 10, 90, 135].flatMap((a) => {
        const { determinant, major, minor } = manipulability(a)
        return [a, determinant, major, minor].map(fmt)
      })
      expect(numbers).toEqual([
        8,
        2,
        fmt(prediction),
        fmt(actual),
        ...firstSteps,
        ...svd,
      ])
    } else {
      const [one, two, inf] = planarNorms(3, -4)
      const temperature = [0.5, 1, 2, 10].flatMap((t) =>
        temperatureRow(t).slice(0, 4).map(fmt)
      )
      const individual = exampleLogits.map(sigmoid)
      const occupancy = [1, 2, 3].flatMap((n) => [
        n,
        Number((7 ** n / (7 ** n + 3 ** n)).toFixed(6)),
      ])
      expect(numbers).toEqual([
        1,
        one,
        2,
        two,
        inf,
        ...temperature,
        ...individual.map(fmt),
        fmt(individual.reduce((s, p) => s + p)),
        ...occupancy,
      ])
    }
  }
)
