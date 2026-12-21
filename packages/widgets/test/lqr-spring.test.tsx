import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import data from "../../kinematics/fixtures/lqr_cost_bridge.json"
import { LqrSpring, springResponses } from "../src/lqr-spring"

// Octave evaluates the matrix exponential from t = 0 and uses cumtrapz.
it("matches Octave's position, squared error and area at the presets and end", () => {
  for (const { name, samples } of springResponses) {
    const references = data.spring.filter((s) => s.name === name)
    expect(references.map((s) => s.tick)).toEqual([50, 90, 110, 200])
    for (const { tick, position, squared, area } of references) {
      const sample = samples[tick]!
      expect(sample.position).toBeCloseTo(position, 12)
      expect(sample.squared).toBeCloseTo(squared, 12)
      expect(sample.area).toBeCloseTo(area, 12)
    }
  }
})

it("at 0.90 s A has less instantaneous error but more accumulated error", () => {
  const [a, b] = springResponses
  expect(a.samples[90]!.squared).toBeLessThan(b.samples[90]!.squared)
  expect(a.samples[90]!.area).toBeCloseTo(0.2757, 4)
  expect(b.samples[90]!.area).toBeCloseTo(0.2382, 4)
})

it("accumulates squared error on both sides of the target", () => {
  for (const { samples } of springResponses) {
    expect(samples[0]).toEqual({ position: 0, squared: 1, area: 0 })
    for (const [tick, { position, squared, area }] of samples.entries()) {
      expect(squared).toBeCloseTo((1 - position) ** 2, 14)
      if (tick > 0) expect(area).toBeGreaterThan(samples[tick - 1]!.area)
    }
  }
})

it("opens at 1.10 seconds with both curves and both shaded areas", () => {
  const html = renderToStaticMarkup(<LqrSpring />)
  expect(html).toContain(
    'aria-valuetext="1.10초, A 위치 1.0531, 제곱 오차 0.002823, 누적 넓이 0.2761, B 위치 0.9786, 제곱 오차 0.000457, 누적 넓이 0.2385"'
  )
  expect(html.match(/<polyline/g)).toHaveLength(4)
  expect(html.match(/<polygon/g)).toHaveLength(2)
})
