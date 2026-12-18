import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { jointLqrHorizon, riccatiFlow, riccatiJoint } from "../src"

const reference: {
  a: 0 | 1 | 2
  flow: (ReturnType<typeof riccatiFlow> & { s: number })[]
  joint: (ReturnType<typeof riccatiJoint> & { elapsed: number })[]
}[] = JSON.parse(
  readFileSync(new URL("../fixtures/riccati.json", import.meta.url), "utf8")
)

describe.each(reference)("initial value $a", ({ a, flow, joint }) => {
  it("matches expm on the full slider range, including both endpoints", () => {
    expect(flow.map((v) => v.s)).toEqual(
      Array.from({ length: 31 }, (_, i) => i / 10)
    )
    for (const ref of flow) {
      const model = riccatiFlow(a, ref.s)
      for (const key of ["u", "du", "y", "slope"] as const)
        expect(model[key]).toBeCloseTo(ref[key], 10)
      expect(model.u).toBeGreaterThan(0)
      expect(Math.sign(model.slope)).toBe(Math.sign(1 - a))
    }
  })
  it("matches a two-point boundary solve with the weight at the end and 4 degrees at the start", () => {
    expect(joint.map((v) => v.elapsed)).toEqual(
      Array.from({ length: 21 }, (_, i) => i / 10)
    )
    for (const ref of joint) {
      const model = riccatiJoint(a, ref.elapsed)
      for (const key of ["remaining", "P", "gain", "angle", "command"] as const)
        expect(model[key]).toBeCloseTo(ref[key], 10)
    }
    expect(riccatiJoint(a, 0).angle).toEqual(4)
    expect(riccatiJoint(a, 2).P).toBeCloseTo(a * Math.SQRT2, 13)
  })
  it("satisfies the differential Riccati equation and the optimal velocity law in forward time", () => {
    const h = 1e-5
    for (const { elapsed: t } of joint.slice(1, -1)) {
      const before = riccatiJoint(a, t - h),
        after = riccatiJoint(a, t + h)
      const { P, command } = riccatiJoint(a, t)
      expect((before.P - after.P) / (2 * h)).toBeCloseTo(1 - (P * P) / 2, 8)
      expect((after.angle - before.angle) / (2 * h)).toBeCloseTo(command, 8)
    }
  })
})

it("reproduces both worked substitutions and the pole of the negative initial value", () => {
  for (const x of [0.1, 0.5, 1, 1.4]) {
    for (const Y of [x * x, -x * x])
      expect((2 * Y) / x + Y * Y - x ** 4).toBeCloseTo((2 * Y) / x, 12)
    const { y, slope } = riccatiFlow(0, x ** 3 / 3)
    const Y = -x * x * y
    expect((2 * Y) / x + Y * Y - x ** 4).toBeCloseTo(
      -2 * x * y - x ** 4 * slope,
      12
    )
    const exp = Math.exp((x * x) / 2)
    const solution = -exp * Math.tanh(x)
    expect(-exp + x * solution + solution ** 2 / exp).toBeCloseTo(
      x * solution - exp / Math.cosh(x) ** 2,
      12
    )
  }
  const s = Math.log(3) / 2
  expect(Math.cosh(s) - 2 * Math.sinh(s)).toBeCloseTo(0, 12)
  expect(Math.abs(Math.sinh(s) - 2 * Math.cosh(s))).toBeGreaterThan(1)
})

it("distinguishes terminal weights from the discrete steady state", () => {
  expect(reference.map((item) => item.a)).toEqual([0, 1, 2])
  expect(riccatiJoint(0, 0).P * 16).toBeCloseTo(20.1, 1)
  expect(jointLqrHorizon(2, 2, false).gains[0]).toBeCloseTo(1 / 3, 12)
  expect(jointLqrHorizon(2, 2, true).gains[0]).toBe(0.5)
  expect(jointLqrHorizon(2, 2, true).inputs[0]).toBe(-2)
  for (const bad of [NaN, Infinity, -1, 4]) {
    expect(() => riccatiFlow(0, bad)).toThrow(RangeError)
    expect(() => riccatiJoint(1, bad)).toThrow(RangeError)
  }
  expect(() => riccatiJoint(1, 2.01)).toThrow(RangeError)
})

it("embeds the executable examples and their independently checked output", () => {
  const read = (file: string) =>
    readFileSync(
      new URL("../../../content/lessons/" + file, import.meta.url),
      "utf8"
    )
      .replaceAll("\r\n", "\n")
      .trimEnd()
  const lesson = read("riccati.mdx")
  for (const ext of ["m", "sce"]) {
    const file = "code/riccati." + ext
    expect(
      lesson
        .split('title="content/lessons/' + file + '"\n')[1]
        ?.split("\n```")[0]
    ).toEqual(read(file))
  }
  const rows = lesson
    .split('```text output="both"\n')[1]
    ?.split("\n```")[0]
    ?.split("\n")
    .filter((row) => /^[0-9]|^CARE/.test(row))
    .map((row) => row.trim().split(/\s+/))
  const values = reference.map(({ a }) => {
    const { u, du, y } = riccatiFlow(a, 1)
    return [String(a), ...[u, du, y].map((v) => v.toFixed(6))]
  })
  for (const { a } of reference) {
    for (const t of [0, 1, 2]) {
      const { P, gain, angle, command } = riccatiJoint(a, t)
      values.push([
        String(a),
        String(t),
        ...[P, gain, angle, command].map((v) => v.toFixed(3)),
      ])
    }
  }
  for (const n of [1, 2, 3])
    values.push([String(n), jointLqrHorizon(2, n, false).values[0]!.toFixed(6)])
  values.push([
    "CARE",
    riccatiJoint(1, 0).P.toFixed(6),
    "DARE",
    jointLqrHorizon(2, 1, true).terminal.toFixed(6),
  ])
  expect(rows).toEqual(values)
})
