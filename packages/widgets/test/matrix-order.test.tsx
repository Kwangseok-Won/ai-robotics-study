import { renderToStaticMarkup } from "react-dom/server"
import { it, expect } from "vitest"

import { MatrixOrderLab, matrixPath } from "../src/matrix-order"

type Vector = readonly [number, number]
function evaluate(matrix: readonly [Vector, Vector], [x, y]: Vector): Vector {
  const [[a, b], [c, d]] = matrix
  return [a * x + b * y, c * x + d * y]
}

it("matches both shear diagrams and the additional laser point", () => {
  const tu = matrixPath("shear", false)
  const ut = matrixPath("shear", true)
  expect(tu.first).toEqual([
    [1, 0],
    [1, 1],
  ])
  expect(ut.first).toEqual([
    [1, 1],
    [0, 1],
  ])
  expect(tu.product).toEqual([
    [2, 1],
    [1, 1],
  ])
  expect(ut.product).toEqual([
    [1, 1],
    [1, 2],
  ])
  expect(evaluate(tu.product, [1, 1])).toEqual([3, 2])
  expect(evaluate(ut.product, [1, 1])).toEqual([2, 3])
})

it("finds the same 135 degree turn for either order", () => {
  const a = matrixPath("turn", false)
  const b = matrixPath("turn", true)
  expect(a.product).toEqual(b.product)
  const angle = (135 * Math.PI) / 180
  expect(evaluate(a.product, [1, 0])).toEqual([
    expect.closeTo(Math.cos(angle), 12),
    expect.closeTo(Math.sin(angle), 12),
  ])
  expect(evaluate(b.product, [0, 1])).toEqual([
    expect.closeTo(-Math.sin(angle), 12),
    expect.closeTo(Math.cos(angle), 12),
  ])
  expect(evaluate(b.product, [1, 1])).toEqual([
    expect.closeTo(-Math.sqrt(2), 12),
    0,
  ])
})

it("applies the right-hand matrix first for each input and order", () => {
  for (const pair of ["turn", "shear"] as const) {
    for (const reverse of [false, true]) {
      const { first, second, product } = matrixPath(pair, reverse)
      for (const q of [
        [1, 0],
        [0, 1],
        [1, 1],
      ] as const) {
        expect(evaluate(product, q)).toEqual(
          evaluate(second, evaluate(first, q))
        )
      }
    }
  }
})

it("presents both paths and a highlighted row-column calculation", () => {
  const paths = renderToStaticMarkup(<MatrixOrderLab />)
  expect(paths).toContain("U 적용 후 (1, 1), 이어서 T 적용 후 (2, 1)")
  expect(paths).toContain("T 적용 후 (1, 0), 이어서 U 적용 후 (1, 1)")
  const entry = renderToStaticMarkup(<MatrixOrderLab mode="product" />)
  expect(entry).toContain("TU의 1행 1열. 1 × 1 + 1 × 1 = 2")
  expect(entry).toContain("#The_row-column_rule_for_matrix_multiplication")
})
