import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { forceAt, MjpcSpline } from "../src/mjpc-spline"

it("selects the new held force exactly at each knot and clamps the tail", () => {
  for (let tick = 0; tick <= 100; ++tick) {
    const { held, linear } = forceAt(tick / 100)
    expect(held).toBe(tick < 40 ? 1 : tick < 60 ? 0 : -1)
    expect(linear).toBeCloseTo(Math.max(-1, Math.min(1, (40 - tick) / 20)), 12)
  }
})

it("renders the classroom example midway through the first change in force", () => {
  const html = renderToStaticMarkup(<MjpcSpline />)
  expect(html).toContain(
    'aria-valuetext="0.30초, 0차 유지 1.00 N, 선형 보간 0.50 N"'
  )
  expect(html).toContain("1.00 N</b>")
  expect(html).toContain("0.50 N</b>")
  expect(html).toContain("50%")
})
