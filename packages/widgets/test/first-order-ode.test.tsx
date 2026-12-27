import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { FirstOrderOdeLab } from "../src/first-order-ode"

it("shows Whitman's initial condition, reading, tangent estimate and exact comparison", () => {
  const html = renderToStaticMarkup(<FirstOrderOdeLab />)
  expect(html).toContain("17.1.6")
  expect(html).toContain("#page=2")
  expect(html).toContain('aria-pressed="true">40 °C')
  for (const value of ["27.030", "-4.060", "25.000", "25.747"])
    expect(html).toContain(value)
  expect(html).toContain("<polyline")
})
