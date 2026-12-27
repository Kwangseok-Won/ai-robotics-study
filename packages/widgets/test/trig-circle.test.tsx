import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { TrigCircleLab } from "../src/trig-circle"

it("shows the mirrored 30 degree example and both readings before hydration", () => {
  const page = renderToStaticMarkup(<TrigCircleLab />)
  expect(page).toContain("#Figure_05_02_002")
  expect(page).toContain("정삼각형")
  expect(page).toContain("(1.732, 1.000) m")
  expect(page).toContain("(0.866, 0.500)")
  expect(page).toContain("0.524 rad · 1.047 m")
  expect(page).toContain("atan2(y, x)")
  expect(page.match(/type="range"/g)).toHaveLength(2)
  expect(page.match(/<polygon/g)).toHaveLength(2)
})
