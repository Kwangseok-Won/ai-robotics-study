import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import { ProjectionLab } from "../src/projection-lab"

it("renders both measurement and parameter planes with their sources", () => {
  const html = renderToStaticMarkup(<ProjectionLab />)
  expect(html).toContain("#page=236")
  expect(html).toContain("#page=238")
  expect(html).toContain("0.10 m²")
  expect(html.match(/<polygon /g)).toHaveLength(5)
})
