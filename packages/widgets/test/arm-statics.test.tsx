import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { ArmStatics } from "../src/arm-statics"

it("projects the two joint centres onto the force line and displays signed torques", () => {
  const html = renderToStaticMarkup(<ArmStatics />)
  expect(html).toContain("어깨 τ₁ = 1.40 N·m")
  expect(html).toContain("팔꿈치 τ₂ = -1.60 N·m")
  expect(html.match(/\(1\.40, -1\.60\) N·m/g)).toHaveLength(2)
  expect(html).toContain("작용선까지 0.388 m")
  expect(html).toContain("작용선까지 0.444 m")
  expect(html).toContain('x1="75" y1="126" x2="104.0769" y2="145.3846"')
  expect(html).toContain('x1="165" y1="126" x2="131.7692" y2="103.8462"')
  expect(html).toContain('points="181,30 ')
  expect(html).toContain('aria-pressed="true">두 성분')
  expect(html.match(/<input [^>]*type="range"/g)).toHaveLength(4)
  expect(html).not.toMatch(/NaN|Infinity/)
})
