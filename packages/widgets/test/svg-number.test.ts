import { describe, expect, it } from "vitest"

import {
  SVG_DECIMALS,
  svgCircle,
  svgLine,
  svgNum,
  svgPoints,
  svgViewBox,
} from "../src/svg-number"

describe("svgNum", () => {
  it("keeps SVG_DECIMALS decimals", () => {
    expect(SVG_DECIMALS).toBe(4)
    expect(svgNum(0.12344)).toBe(0.1234)
    expect(svgNum(0.12346)).toBe(0.1235)
    expect(svgNum(-1.23456789)).toBe(-1.2346)
    expect(svgNum(640)).toBe(640)
  })

  it("turns the two strings of the mismatch React reported into one", () => {
    // ScrewMotion, lesson 2: Node wrote the first value, Chromium computed the second.
    const server = svgNum(-0.38366349782896614)
    const browser = svgNum(-0.3836634978289662)
    expect(String(server)).toBe("-0.3837")
    expect(String(browser)).toBe(String(server))
  })

  it("writes 0 for -0 and for rounding noise of either sign", () => {
    for (const x of [-0, 0, -1e-17, 1e-17, -0.00004, 0.00004]) {
      expect(Object.is(svgNum(x), 0), String(x)).toBe(true)
      expect(String(svgNum(x))).toBe("0")
    }
  })

  it("never prints more decimals or an exponent", () => {
    for (let i = -2000; i <= 2000; i++) {
      const x = i * 0.0123456789 + 1 / 3
      expect(String(svgNum(x))).toMatch(/^-?\d+(\.\d{1,4})?$/)
    }
  })
})

describe("attribute helpers", () => {
  it("round every number they write", () => {
    expect(
      svgPoints([
        [0.123456, -0.00001],
        [1 / 3, 2 / 3],
      ])
    ).toBe("0.1235,0 0.3333,0.6667")
    expect(
      svgViewBox(-2.5500000000000003, -0.95, 1.1, 1.2999999999999998)
    ).toBe("-2.55 -0.95 1.1 1.3")
    expect(svgLine([1 / 3, -1e-17], [2 / 3, 1])).toEqual({
      x1: 0.3333,
      y1: 0,
      x2: 0.6667,
      y2: 1,
    })
    expect(
      svgCircle([-1e-17, 0.10400000000000001], 0.026000000000000002)
    ).toEqual({ cx: 0, cy: 0.104, r: 0.026 })
  })
})
