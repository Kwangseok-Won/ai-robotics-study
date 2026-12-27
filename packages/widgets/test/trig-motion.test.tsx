import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { TrigMotionLab, verticalMotion } from "../src/trig-motion"

it("has equal heights and opposite vertical velocities on either side of the peak", () => {
  for (const [angle, height, velocity] of [
    [0, 0, 2],
    [30, 1, Math.sqrt(3)],
    [90, 2, 0],
    [150, 1, -Math.sqrt(3)],
    [180, 0, -2],
  ] as const) {
    const state = verticalMotion(angle)
    expect(state.height).toBeCloseTo(height, 12)
    expect(state.velocity).toBeCloseTo(velocity, 12)
    expect(state.time).toBeCloseTo((angle * Math.PI) / 180, 12)
  }
  expect(verticalMotion(180)).toMatchObject({ ascent: 2, descent: -2 })
})

it("agrees with the tangent slope and signed area over a half turn", () => {
  const dt = Math.PI / 180
  let area = 0
  let sumSquares = 0
  for (let angle = 0; angle < 180; angle++) {
    const state = verticalMotion(angle)
    const speed = verticalMotion(angle + 0.5).velocity
    sumSquares += speed * speed
    area += speed * dt
    const next = verticalMotion(angle + 1)
    expect((next.height - state.height) / dt).toBeCloseTo(speed, 4)
    expect(next.ascent + next.descent).toBeCloseTo(area, 4)
    expect(speed * speed).toBeCloseTo(
      2 + 2 * Math.cos(2 * (angle + 0.5) * dt),
      10
    )
  }
  expect(area).toBeCloseTo(0, 10)
  expect(sumSquares / 180).toBeCloseTo(2, 10)
})

it("draws the arm, tangent and accumulated positive area on the first render", () => {
  const html = renderToStaticMarkup(<TrigMotionLab />)
  expect(html).toContain("높이 1.000 m")
  expect(html).toContain("세로 속도 1.732 m/s")
  expect(html).toContain("시각 0.524 s")
  expect(html).toContain("#Derivative_of_the_sine_function")
  expect(html.match(/type="range"/g)).toHaveLength(1)
  expect(html.match(/<polygon/g)).toHaveLength(1)
})

it("keeps the limit and power-reduction diagrams next to their sources", () => {
  const limit = renderToStaticMarkup(<TrigMotionLab mode="limit" />)
  expect(limit).toContain("#Proofs_of_derivatives_of_trigonometric_functions")
  expect(limit).toContain("sin h / h")
  expect(limit.match(/<polygon/g)).toHaveLength(2)
  const power = renderToStaticMarkup(<TrigMotionLab mode="power" />)
  expect(power).toContain("#Power-reduction_formula")
  const projected = 2 * Math.cos(Math.PI / 6) ** 2
  expect(power).toContain("AE = " + projected.toFixed(1))
  expect(power).toContain("219,143")
})
