import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { TriangleLawLab } from "../src/triangle-law"

it("shows the common altitude twice under the stage light", () => {
  const html = renderToStaticMarkup(<TriangleLawLab />)
  expect(html).toContain("Cosumnes River College")
  expect(html.match(/15.12 ft/g)).toHaveLength(2)
  expect(html).toContain("B가 둔각")
})

it("starts with Corral's impossible radius and offers the tangent and two-root cases", () => {
  const html = renderToStaticMarkup(<TriangleLawLab mode="ssa" />)
  expect(html).toContain("Corral")
  expect(html).toContain("1.200")
  expect(html).toContain("0개")
  expect(html.match(/<button /g)).toHaveLength(5)
})

it("shows the projected coordinate and inverse cosine in the SSS example", () => {
  const html = renderToStaticMarkup(<TriangleLawLab mode="cosines" />)
  expect(html).toContain("OpenStax")
  expect(html).toContain("15.25")
  expect(html).toContain("52.4°")
  expect(html).toContain("14, 3, 12")
})
