import { readFileSync } from "node:fs"
import { expect, it } from "vitest"

import { frameActions } from "../src/frame-actions"
import { rotateSquare } from "../src/pivot-square"
import { mul4, transInv } from "../src/se3"

function samples(name: string) {
  return readFileSync(
    new URL("../fixtures/" + name + ".csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
    .map((line) => line.split(",").map(Number))
}
const near = (value: number) => expect.closeTo(value, 10)

it("reproduces the two displacement sequences in Fig. 3.15 using Modern Robotics", () => {
  const rows = samples("frame-actions")
  expect(rows).toHaveLength(21)
  rows.forEach((row, i) => {
    const { space, body } = frameActions(i * 5)
    expect([i * 5, ...space.flat(), ...body.flat()]).toEqual(row.map(near))
  })
})

it("turns the four corners about the second vertex as in Jia's Example 2", () => {
  const rows = samples("pivot-square")
  expect(rows).toHaveLength(19)
  rows.forEach((row, i) =>
    expect([i * 5, ...rotateSquare(i * 5).flat()]).toEqual(row.map(near))
  )
})

it("reads T_bc as the c frame expressed in b in Fig. 3.14", () => {
  const sb = frameActions(0).space
  const bc = mul4(transInv(sb), [
    [-1, 0, 0, -1],
    [0, 0, 1, 1],
    [0, 1, 0, 0],
    [0, 0, 0, 1],
  ])
  expect(bc).toEqual([
    [0, 1, 0, 0],
    [0, 0, -1, -3],
    [-1, 0, 0, -1],
    [0, 0, 0, 1],
  ])
  const point = sb.map((row) => row[2] * 1.5 + row[3])
  expect(point).toEqual([1.5, -2, 0, 1])
})
