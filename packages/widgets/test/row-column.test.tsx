import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import { RowColumnLab, rowColumn } from "../src/row-column"

it("identifies the same solution from every selectable pair of multipliers", () => {
  const solutions = []
  for (let x = 0; x <= 2; x += 0.25) {
    for (let y = 0; y <= 2; y += 0.25) {
      const { result, matches } = rowColumn([x, y])
      expect(result).toEqual([2 * x - y, 2 * y - x])
      expect(matches).toEqual([y === 2 * x, y === (x + 3) / 2])
      if (matches.every(Boolean)) solutions.push([x, y])
    }
  }
  expect(solutions).toEqual([[1, 2]])
})

it("moves along the first column and twice along the second", () => {
  expect(rowColumn([1, 0]).result).toEqual([2, -1])
  expect(rowColumn([1, 1]).result).toEqual([1, 1])
  expect(rowColumn([1, 2])).toEqual({
    first: [2, -1],
    second: [-2, 4],
    result: [0, 3],
    matches: [true, true],
  })
})

it("presents the row and column pictures with the same starting values", () => {
  const html = renderToStaticMarkup(<RowColumnLab />)
  expect(html).toContain("행으로 본 입력 (1, 1)")
  expect(html).toContain("열로 만든 출력 (1, 1)")
  expect(html).toContain("두 식 모두 맞지 않습니다.")
  expect(html).toContain("MIT18_06SCF11_Ses1.1sum.pdf#page=1")
  expect(html).not.toMatch(/NaN|Infinity/)
})
