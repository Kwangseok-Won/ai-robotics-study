import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import {
  fieldSolution,
  departure,
  SlopeExamples,
  TangentExample,
  UniquenessExample,
} from "../src/ode-figures"
import {
  DifferentialEquationsLab,
  DifferentialEulerLab,
} from "../src/differential-equations"

function derivative(f: (t: number) => number, t: number) {
  const h = 1e-5
  return (f(t + h) - f(t - h)) / (2 * h)
}

it("draws two integral curves of y' = x - y rather than the isoclines", () => {
  for (const start of [0, 2]) {
    const y = (x: number) => fieldSolution(x, start)
    expect(y(start)).toBeCloseTo(0, 10)
    for (const x of [-1, 0, 1, 1.6, 2, 3, 4]) {
      expect(derivative(y, x)).toBeCloseTo(x - y(x), 7)
    }
  }
  const markup = renderToStaticMarkup(<SlopeExamples />)
  expect(markup).toContain("#page=2")
  expect(markup.match(/<polyline /g)).toHaveLength(2)
})

it("checks both delayed solutions against the real cube root on either side of the joining point", () => {
  for (const wait of [0, 1, 2]) {
    for (const sign of [-1, 1]) {
      const y = (t: number) => sign * departure(t, wait)
      expect(y(0)).toBeCloseTo(0, 12)
      expect(y(wait)).toBeCloseTo(0, 12)
      for (const delta of [-1, 0.1, 0.5, 1, 1.5, 2]) {
        expect(derivative(y, wait + delta)).toBeCloseTo(
          Math.cbrt(y(wait + delta)),
          8
        )
      }
      // At the join both one-sided difference quotients tend to zero.
      expect(Math.abs(y(wait + 1e-8) / 1e-8)).toBeLessThan(0.0001)
    }
  }
  expect(renderToStaticMarkup(<UniquenessExample />)).toContain("1.5396")
  expect(departure(2, 1)).toBeCloseTo(0.5443, 4)
})

it("reproduces the tangent example and MIT's two explicit Euler steps", () => {
  const html = renderToStaticMarkup(<TangentExample />)
  expect(html).toContain("2.7183")
  expect(html).toContain("0.7183")
  expect(Math.exp(0.5) - 1.5).toBeCloseTo(0.1487, 4)
  let y = 0
  for (const x of [1, 1.1]) y += 0.1 * (x * x - y * y)
  expect(y).toBeCloseTo(0.22, 10)
})

it("shows the two initial readouts before any interaction", () => {
  const field = renderToStaticMarkup(<DifferentialEquationsLab />)
  const steps = renderToStaticMarkup(<DifferentialEulerLab />)
  for (const value of ["1.2642", "0.7358"]) expect(field).toContain(value)
  for (const value of ["1.7293", "2.0000", "0.2707"])
    expect(steps).toContain(value)
})
