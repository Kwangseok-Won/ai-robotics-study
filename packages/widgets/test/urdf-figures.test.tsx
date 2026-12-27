import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { homePath, UrdfTree } from "../src/urdf-figures"
import { arms } from "../src/spatial-arms"
import { urdfXml } from "../src/mj-urdf-model"
import { PoeAxes, PoeRail } from "../src/poe-axes"

it("projects all UR5 frames using the printed pitch and checks the missing-pitch counterexample", () => {
  const rows = readFileSync(
    new URL("../../kinematics/fixtures/ur5-home.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split(/\r?\n/)
  expect(rows).toHaveLength(16)
  for (const row of rows) {
    const [apply, i, ...position] = row.split(",").map(Number)
    expect(homePath(Boolean(apply))[i!]).toEqual(
      position.map((v) => expect.closeTo(v, 8))
    )
  }
})
it("shows the two branches, and loads the same robot as the one on the lesson page", () => {
  const tree = renderToStaticMarkup(<UrdfTree />)
  expect(tree).toContain("L5")
  const lesson = readFileSync(
    new URL("../../../content/lessons/urdf.mdx", import.meta.url),
    "utf8"
  )
  expect(lesson).toContain(urdfXml)
  for (const angle of [-90, 0, 45, 90]) {
    const diagram = arms.urdf.at(angle)
    const t = (angle * Math.PI) / 180
    expect(diagram.focus).toEqual([
      expect.closeTo(1 + 0.8 * Math.cos(t), 9),
      expect.closeTo(0.8 * Math.sin(t), 9),
      0,
    ])
    expect(diagram.dots.find((d) => d.kind === "camera")?.at).toEqual([
      0.5, 0.2, 0,
    ])
  }
})
it("shows the spatial 3R sign error and the RPR home distances alongside their sources", () => {
  expect(renderToStaticMarkup(<PoeAxes />)).toContain("1.2")
  expect(renderToStaticMarkup(<PoeRail />)).toContain("−3")
})
