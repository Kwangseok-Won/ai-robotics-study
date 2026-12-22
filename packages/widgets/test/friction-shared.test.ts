import { describe, expect, it } from "vitest"

import { decimalsApart, fmt } from "../src/friction-shared"

describe("fmt", () => {
  it("writes no minus sign for a value that rounds to zero", () => {
    expect(fmt(-0.0001, 3)).toBe("0.000")
    expect(fmt(-0)).toBe("0.00")
    expect(fmt(-0.006, 2)).toBe("-0.01")
  })

  it("writes infinities and NaN as symbols", () => {
    expect(fmt(Infinity)).toBe("∞")
    expect(fmt(-Infinity)).toBe("-∞")
    expect(fmt(NaN)).toBe("NaN")
  })
})

describe("decimalsApart", () => {
  it("adds decimals until a capacity just under |f_t| reads lower", () => {
    // FrictionPyramid at mu 0.50, n 4, gamma 28° and |f_t| 0.37: the inscribed
    // pyramid holds mu cos(45°) / cos(17°) = 0.369708, which three decimals write
    // as 0.370, the same as |f_t|.
    const capacity =
      (0.5 * Math.cos(Math.PI / 4)) / Math.cos((17 * Math.PI) / 180)
    expect(fmt(capacity, 6)).toBe("0.369708")
    expect(fmt(capacity, 3)).toBe(fmt(0.37, 3))
    const digits = decimalsApart(capacity, 0.37, 3, 8)
    expect(digits).toBe(4)
    expect(fmt(capacity, digits)).toBe("0.3697")
    expect(fmt(0.37, digits)).toBe("0.3700")
  })

  it("keeps the fewest decimals when they already differ", () => {
    expect(decimalsApart(0.5, 0.4, 3, 8)).toBe(3)
    expect(decimalsApart(0.3705, 0.37, 3, 8)).toBe(4)
    expect(decimalsApart(1.2, 1.2000004, 2, 8)).toBe(7)
  })

  it("stops at the most decimals for equal numbers", () => {
    expect(decimalsApart(0.37, 0.37, 3, 8)).toBe(8)
    expect(decimalsApart(0.37, 0.37, 3, 3)).toBe(3)
  })
})
