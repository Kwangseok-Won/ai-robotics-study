import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { BodyPoe } from "../src/body-poe"
import { PoeAxes } from "../src/poe-axes"

it("marks the physical tip and the misplaced space-axis product on one metric grid", () => {
  const html = renderToStaticMarkup(<BodyPoe />)
  expect(html).toContain("0.0, 1.0, 1.8, 2.2 m")
  expect(html).toContain("S₂의 v<sub>y</sub>는 <b>-1.0</b>")
  expect(html.match(/<input [^>]*type="range"/g)).toHaveLength(3)
  expect(html).toContain('aria-pressed="true">joint 2만 90°')
  expect(html).toContain('aria-pressed="false">홈 끝점 {b}')
  expect(html.match(/<span>\(1\.000, 1\.200\) m<\/span>/g)).toHaveLength(2)
  expect(html).toContain("× (3.200, -1.000) m")
  expect(html).toContain('cx="160" cy="72"')
  expect(html).toContain("translate(248 160)")
  expect(html).not.toMatch(/NaN|Infinity/)
})

it("draws the axis through the point 0.6 m below the origin", () => {
  const html = renderToStaticMarkup(<PoeAxes />)
  expect(html).toContain("높이 −0.6 m")
  expect(html).toContain("M48 42H202V108")
  expect(html).toContain("M20 108H287")
})
