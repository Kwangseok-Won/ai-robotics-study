import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { rotateSquare } from "@workspace/kinematics/pivot-square"
import { PivotSquare } from "../src/pivot-square"

it("rotates a unit square about p2 at each preset", () => {
  const a = Math.SQRT1_2
  const presets = [
    [
      0,
      [
        [1, 1],
        [2, 1],
        [2, 2],
        [1, 2],
      ],
    ],
    [
      45,
      [
        [2 - a, 1 - a],
        [2, 1],
        [2 - a, 1 + a],
        [2 - 2 * a, 1],
      ],
    ],
    [
      90,
      [
        [2, 0],
        [2, 1],
        [1, 1],
        [1, 0],
      ],
    ],
  ] as const
  for (const [angle, positions] of presets) {
    expect(rotateSquare(angle)).toEqual(
      positions.map((point) => point.map((value) => expect.closeTo(value, 11)))
    )
  }
})

it("starts at the 45 degree example in Jia Figure 1", () => {
  const html = renderToStaticMarkup(<PivotSquare />)
  expect(html).toContain("homogeneous-transform.pdf#page=3")
  expect(html).toContain("정사각형 회전각")
  expect(html).toContain('value="45"')
  expect(html).toContain("(1.2929, 0.2929)")
  expect(html).toContain("(2.0000, 1.0000)")
  expect(html).toContain("(1.2929, 1.7071)")
  expect(html).toContain("(0.5858, 1.0000)")
  expect(html).toContain('cx="214" cy="122" r="10"')
  expect(html).not.toMatch(/Infinity|NaN/)
})
