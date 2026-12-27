import { readdirSync, readFileSync } from "node:fs"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import {
  experiments,
  motionTrials,
  MujocoExperiment,
  type ExperimentLesson,
} from "../src/mujoco-experiment"

it("connects each MuJoCo exercise to the model for its own lesson", () => {
  const lessons = new URL("../../../content/lessons/", import.meta.url)
  const found: string[] = []
  for (const file of readdirSync(lessons).filter((name) =>
    name.endsWith(".mdx")
  )) {
    const source = readFileSync(new URL(file, lessons), "utf8")
    const slug = file.slice(0, -4)
    const isArm = ["forward-kinematics-3r", "body-poe", "mujoco-wasm"].includes(
      slug
    )
    const tags = source.match(/<Mujoco(?:Lab|Experiment)\b[^>]*\/>/g)
    expect(source.includes("시간에 따른 운동 보기"), file).toBe(
      Object.hasOwn(motionTrials, slug)
    )
    expect(tags, file).toEqual([
      isArm ? "<MujocoLab />" : `<MujocoExperiment lesson="${slug}" />`,
    ])
    if (!isArm) found.push(slug)
  }
  expect(found.sort()).toEqual(Object.keys(experiments).sort())
})

it.each(Object.keys(experiments) as ExperimentLesson[])(
  "serves %s with the correct base path before loading WASM",
  async (lesson) => {
    const html = renderToStaticMarkup(
      <MujocoExperiment lesson={lesson} baseUrl="/study/docusaurus/" />
    )
    expect(html).toContain("MuJoCo 불러오기")
    expect(html).toContain('href="/study/docusaurus/mujoco/mujoco-notices.txt"')
    expect(html).not.toMatch(/mujoco\.(js|wasm)/)
    expect((await experiments[lesson]()).default).toBeTypeOf("function")
  }
)
