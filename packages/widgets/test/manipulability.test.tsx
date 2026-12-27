import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { Manipulability } from "../src/manipulability"

it("maps the positive u unit vector to the first tip Jacobian column", () => {
  const html = renderToStaticMarkup(<Manipulability />)
  expect(html).toContain('aria-pressed="true">90°')
  expect(html).toContain("(1.000, 0.000)")
  expect(html).toContain("(-0.800, 1.000)")
  expect(html).toContain('cx="214" cy="120"')
  expect(html).toContain('cx="89.6" cy="82"')
  expect(html).toContain("넓이 배율 0.800")
  expect(html.match(/<ellipse /g)).toHaveLength(2)
  expect(html.match(/<input [^>]*type="range"/g)).toHaveLength(2)
  expect(html).not.toMatch(/NaN|Infinity/)
})
