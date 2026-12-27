import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { LaserSpacesLab } from "../src/laser-spaces"

it.each([
  ["factor", "(3, 7, 3)", "a₁ + a₂"],
  ["spaces", "왼쪽 영공간", "입력 · 명령 3개"],
  ["projection", "0.811 cm", "1.000 cm"],
  ["command", "(2, 1, 0)", "5.0000"],
] as const)(
  "shows the %s construction and its source",
  (mode, first, second) => {
    const html = renderToStaticMarkup(<LaserSpacesLab mode={mode} />)
    expect(html).toContain(first)
    expect(html).toContain(second)
    expect(html).toContain('role="img"')
    expect(html).toContain(".pdf#page=")
    expect(html).not.toMatch(/NaN|Infinity|undefined/)
  }
)
