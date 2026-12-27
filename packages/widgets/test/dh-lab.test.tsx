import { readFileSync } from "node:fs"
import { renderToStaticMarkup } from "react-dom/server"
import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import { DhLab } from "../src/dh-lab"
import { dhRow } from "../src/dh-row"
import { dhSweep, dhXml } from "../src/mj-dh-model"
import { dhExperiment } from "../src/spatial-dh"

function samples(file: string) {
  return readFileSync(
    new URL("../../kinematics/fixtures/" + file + ".csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
    .map((line) => line.split(",").map(Number))
}
const close = (n: number) => expect.closeTo(n, 10)
it("checks all DH figure presets against four Modern Robotics factors", () => {
  const presets = samples("dh")
  expect(presets).toHaveLength(12)
  for (const sample of presets) {
    const { origin, marker } = dhRow(sample[0]!, sample[1]!, sample[2]!)
    expect([...origin, ...marker]).toEqual(sample.slice(3).map(close))
  }
  const html = renderToStaticMarkup(<DhLab />)
  expect(html).toContain("O = (2, -1, 0) cm · M = (2, -1, 1) cm")
  expect(html).not.toMatch(/NaN|Infinity/)
})

it("compares MuJoCo sensors and spatial positions with the tilted DH row in Octave", async () => {
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(dhXml)
  const data = new mj.MjData(model)
  try {
    const frames = dhSweep(mj, { model, data })
    const sweep = samples("dh-sweep")
    expect(frames).toHaveLength(19)
    expect(sweep).toHaveLength(frames.length)
    frames.forEach(({ phi, ox, oy, oz, x, y, z }, index) => {
      const row = sweep[index]!
      expect([phi, ox, oy, oz, x, y, z]).toEqual(row.map(close))
      expect(dhExperiment.at(phi).focus).toEqual(
        row.slice(4).map((n) => close(n / 100))
      )
    })
    const start = dhExperiment.at(0).focus
    const end = dhExperiment.at(180).focus
    expect(Math.hypot(...end.map((n, i) => n - start[i]!))).toBeCloseTo(
      0.02,
      10
    )
  } finally {
    data.delete()
    model.delete()
  }
})
