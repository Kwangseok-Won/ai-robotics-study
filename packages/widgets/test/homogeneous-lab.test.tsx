import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { HomogeneousLab } from "../src/homogeneous-lab"

it("shows a quarter turn then an offset on a one-centimetre grid", () => {
  const html = renderToStaticMarkup(<HomogeneousLab />)
  expect(html).toContain("Rq = (0, 2) cm")
  expect(html).toContain("(3, 3) cm")
  expect(html).toContain('d="M192,150A42 42 0 0 0 150,108"')
  expect(html).toContain('x1="150" y1="108" x2="213" y2="87"')
  expect(html).toContain('cx="213" cy="87"')
  expect(html).toContain("변위 (w=0)")
  expect(html).toContain("순서 바꾸기")
  expect(html).not.toMatch(/NaN|Infinity/)
})
