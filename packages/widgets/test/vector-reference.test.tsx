import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import {
  advance,
  START,
  bearings,
} from "@workspace/kinematics/directional-derivative"

import reference from "../../kinematics/fixtures/directional-derivative.json"
import { VectorReference } from "../src/vector-reference"

const example = reference.cases[0]!

it("places the same displacement on the floor relative to either origin", () => {
  const q = advance(START, bearings.example, example.length)
  expect(q).toEqual([4, 5])
  for (const [ox, oy] of [[0, 0] as const, START]) {
    const p1 = [START[0] - ox, START[1] - oy] as const
    const p2 = [q[0] - ox, q[1] - oy] as const
    expect([p2[0] - p1[0], p2[1] - p1[1]]).toEqual(example.d)
  }
  const html = renderToStaticMarkup(<VectorReference example="displacement" />)
  expect(html).toContain("(4, 5) − (1, 1) = (3, 4) m")
  expect(html).toContain("출발점 P")
  expect(html).toContain("#Position_and_Displacement")
})

it("starts the Oregon State example with velocity components before normalization", () => {
  const html = renderToStaticMarkup(<VectorReference example="components" />)
  expect(html).toContain("동쪽 3 mph, 북쪽 4 mph, 빗변 5 mph")
  expect(html).toContain("속력으로 나눈 방향")
  expect(html).toContain("unit.html#VectorC")
  expect(bearings.example).toEqual(example.unit)
})
