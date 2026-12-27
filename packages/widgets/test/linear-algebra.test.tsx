import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { LinearAlgebraLab, RankLab } from "../src/linear-algebra"

it("renders the source example, path and full instructions without client JavaScript", () => {
  const page = renderToStaticMarkup(<LinearAlgebraLab />)
  expect(page).toContain("(2, 1, 0)")
  expect(page).toContain("(5, 10, 4)")
  expect(page).toContain("2x − 3y + 5z")
  expect(page).toContain("_02.pdf#page=2")
  expect(page.match(/type="range"/g)).toHaveLength(3)
  expect(page.match(/<polygon/g)).toHaveLength(3)
})

it("starts the rank lab with just the two independent columns", () => {
  const page = renderToStaticMarkup(<RankLab />)
  expect(page).toContain("(2, 3, 1)")
  expect(page).toContain("(1, 4, 2)")
  expect(page).toContain("평면 · 랭크 2")
  expect(page.match(/type="range"/g)).toHaveLength(1)
  expect(page).not.toContain("a₃")
})
