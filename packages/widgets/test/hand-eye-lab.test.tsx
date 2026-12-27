import { readFileSync } from "node:fs"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { compareMount, HandEyeLab } from "../src/hand-eye-lab"

it("matches Octave's full AX and XB endpoints for all 18 choices", () => {
  const rows = readFileSync(
    new URL("../../kinematics/fixtures/hand-eye.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(rows).toHaveLength(18)
  for (const row of rows) {
    const [axis, x, y, ...answers] = row.split(",").map(Number)
    const { left, right, gap } = compareMount(axis === 2 ? "y" : "z", x!, y!)
    expect([...left, ...right, gap]).toEqual(
      answers.map((value) => expect.closeTo(value, 12))
    )
  }
})

it("needs a second axis to detect translation along the first", () => {
  const html = renderToStaticMarkup(<HandEyeLab />)
  expect(html).toContain("AX = (0, 2, -1)")
  expect(html).toContain("XB = (0, 2, -1)")
  expect(compareMount("z", 1, 1).gap).toBeCloseTo(Math.SQRT2, 12)
  for (const axis of ["y", "z"] as const)
    expect(compareMount(axis, 1, 0).gap).toBe(0)
})
