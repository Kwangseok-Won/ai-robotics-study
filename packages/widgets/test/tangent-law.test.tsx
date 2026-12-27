import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import { TangentLawLab } from "../src/tangent-law"

it("renders Corral's triangle and the signed displacement from the midpoint", () => {
  const markup = renderToStaticMarkup(<TangentLawLab />)
  expect(markup).toContain("2.03:_The_Law_of_Tangents")
  for (const value of [
    "A = 54.69°",
    "B = 29.31°",
    "C = 96°",
    "a = 5",
    "b = 3",
    "c ≈ 6.09",
    "M = 42.00°",
    "D = 12.69°",
    "0.250",
    "0.2251",
    "84°",
  ]) {
    expect(markup).toContain(value)
  }
  expect(markup.match(/type="range"/g)).toHaveLength(2)
  expect(markup.match(/<polygon /g)).toHaveLength(5)
  expect(markup).toContain("두 변 바꾸기")
  expect(markup).toContain("같은 길이")
  expect(markup).toContain("예제 복원")
})
