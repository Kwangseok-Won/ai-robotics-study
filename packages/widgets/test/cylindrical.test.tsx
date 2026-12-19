import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { CylindricalLab } from "../src/cylindrical"

function controls(inverse: boolean) {
  const html = renderToStaticMarkup(<CylindricalLab inverse={inverse} />)
  return Array.from(html.matchAll(/<input\b[^>]*>/g), ([input]) => [
    input.match(/aria-valuetext="([^"]+)"/)?.[1],
    input.match(/step="([^"]+)"/)?.[1],
  ])
}

it("uses degrees only for the azimuth in cylindrical coordinates", () => {
  expect(controls(false)).toEqual([
    ["2 m", "0.1"],
    ["60°", "1"],
    ["1.5 m", "0.1"],
  ])
})

it("allows tenths of a metre on all three Cartesian axes", () => {
  expect(controls(true)).toEqual([
    ["-1 m", "0.1"],
    ["1 m", "0.1"],
    ["-2 m", "0.1"],
  ])
})
