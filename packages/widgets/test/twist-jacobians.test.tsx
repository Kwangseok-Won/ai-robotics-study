import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { TwistJacobians } from "../src/twist-jacobians"

it("distinguishes a zero spatial linear part from a moving 2R tip", () => {
  const html = renderToStaticMarkup(<TwistJacobians />)
  expect(html).toContain("끝점 위치 (1.00, 0.80) m")
  expect(html).toContain("(-0.80, 1.00) m/s")
  expect(html).toContain("(1.00, 0.80) m/s")
  expect(html).toContain("(0.00, 0.00) m/s")
  expect(html).toContain("각속도 ωz = 1.00 rad/s")
  expect(html).toContain('cx="144" cy="144" r="4"')
  expect(html).toContain('x1="202" y1="97.6"')
  expect(html).toContain('points="183.44,74.4 ')
  expect(html).toContain('aria-pressed="true">J1만')
  expect(html.match(/<input [^>]*type="range"/g)).toHaveLength(4)
  expect(html).toContain('aria-pressed="true">공간')
  expect(html).not.toMatch(/NaN|Infinity/)
})
