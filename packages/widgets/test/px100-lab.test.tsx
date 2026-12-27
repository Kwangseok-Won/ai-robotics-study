import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import { Px100Lab } from "../src/px100-lab"

it("opens at the PX100 zero pose with both projections and the waist velocity", () => {
  const html = renderToStaticMarkup(<Px100Lab />)
  expect(html).toContain("옆에서 본 팔. r, z(248.575, 193.100) mm")
  expect(html).toContain("위에서 본 팔. x, y(248.575, 0.000) mm")
  expect(html).toContain("(248.575, 0.000, 193.100)")
  expect(html).toContain("(1.000, 0.000, 0.000)")
  expect(html).toContain("(0.000, 248.575, 0.000)")
  expect(html).not.toMatch(/NaN|Infinity|-0\.000/)
})

it("offers the four independent joint controls and the attributed lab example", () => {
  const html = renderToStaticMarkup(<Px100Lab />)
  expect(html.match(/type="range"/g)).toHaveLength(4)
  for (const label of ["허리", "어깨", "팔꿈치", "손목"]) {
    expect(html).toContain('aria-label="' + label + '"')
  }
  expect(html.match(/<button[^>]*aria-pressed="true"/g)).toHaveLength(1)
  expect(html).toContain("Lab 9 + 90°")
  expect(html).toContain("madibabaiasl/modern-robotics-course/wiki/Lab-9")
})
