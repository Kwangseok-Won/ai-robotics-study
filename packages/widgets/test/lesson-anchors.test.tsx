import { evaluate } from "@mdx-js/mdx"
import * as runtime from "react/jsx-runtime"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import { createLessonAnchors } from "../src/lesson-anchors.mjs"
import {
  remarkLessonHeadings,
  rehypeLessonAliases,
  type TocItem,
} from "../src/remark-lesson-headings"

it("keeps old bookmarks out of the new TOC and heading text", async () => {
  const toc: TocItem[] = []
  const { default: Content } = await evaluate(
    [
      "# 한글 제목",
      "## RRRP **로봇** 팔",
      "### A\\* 알고리즘",
      "## Velocity kinematics",
      "~~~",
      "## ignore me",
      "~~~",
    ].join("\n\n"),
    {
      ...runtime,
      remarkPlugins: [[remarkLessonHeadings, { toc }]],
      rehypePlugins: [rehypeLessonAliases],
    }
  )
  const html = renderToStaticMarkup(<Content />)
  expect(toc).toEqual([
    { depth: 2, text: "RRRP 로봇 팔", id: "rrrp-arm" },
    { depth: 3, text: "A* 알고리즘", id: "a-star" },
    { depth: 2, text: "Velocity kinematics", id: "velocity-kinematics" },
  ])
  expect(html).toContain('<h1 id="lesson-title"><span id="한글-제목"')
  expect(html).toContain('<h2 id="rrrp-arm"><span id="rrrp-로봇-팔"')
  expect(html).toContain(
    '<h2 id="velocity-kinematics">Velocity kinematics</h2>'
  )
  expect(html).not.toContain("data-legacy-id")
})

it("leads a bookmark from before the rewording to the same heading", async () => {
  const { default: Content } = await evaluate("## 두 카메라와 에피폴라 기하", {
    ...runtime,
    remarkPlugins: [remarkLessonHeadings],
    rehypePlugins: [rehypeLessonAliases],
  })
  const span = (id: string) =>
    `<span id="${id}" class="legacy-anchor" aria-hidden="true"></span>`
  expect(renderToStaticMarkup(<Content />)).toBe(
    '<h2 id="stereo-geometry">' +
      span("두-카메라와-에피폴라-기하") +
      span("두-카메라와-epipolar-geometry") +
      "두 카메라와 에피폴라 기하</h2>"
  )
})

it("keeps both examples in the vision lesson addressable", () => {
  const anchorFor = createLessonAnchors()
  expect(anchorFor("계산해 보기", 3)).toEqual({
    id: "projection-example",
    legacy: "계산해-보기",
  })
  expect(anchorFor("계산해 보기", 3)).toEqual({
    id: "stereo-example",
    legacy: "계산해-보기-1",
  })
})

it("handles new headings, collisions and reordering without a shared counter", () => {
  const anchorFor = createLessonAnchors()
  const { id } = anchorFor("새로운 제목", 2)
  expect(id).toMatch(/^section-[a-z0-9]+$/)
  expect(anchorFor("새로운 제목", 2).id).not.toBe(id)
  const nextPage = createLessonAnchors()
  nextPage("추가한 제목", 2)
  expect(nextPage("새로운 제목", 2).id).toBe(id)
})

it("reserves mapped names even when an English heading comes first", async () => {
  const fallback = createLessonAnchors()("RRRP arm", 2).id
  expect(fallback).toMatch(/^section-[a-f0-9]{10}$/)
  const headings = ["RRRP arm", "RRRP 로봇 팔", fallback]
  for (const titles of [headings, [...headings].reverse()]) {
    const toc: TocItem[] = []
    const { default: Content } = await evaluate(
      titles.map((title) => "## " + title).join("\n\n"),
      {
        ...runtime,
        remarkPlugins: [[remarkLessonHeadings, { toc }]],
        rehypePlugins: [rehypeLessonAliases],
      }
    )
    const html = renderToStaticMarkup(<Content />)
    expect(toc.find((item) => item.text === "RRRP arm")?.id).toBe(fallback)
    expect(toc.find((item) => item.text === "RRRP 로봇 팔")?.id).toBe(
      "rrrp-arm"
    )
    expect(html).toContain('<h2 id="rrrp-arm"><span id="rrrp-로봇-팔"')
    const ids = Array.from(html.matchAll(/ id="([^"]+)"/g), (m) => m[1])
    expect(new Set(ids).size).toBe(ids.length)
  }
})

it.each(["MujocoLab", "MujocoExperiment"])(
  "jumps to the current instructions for %s",
  async (name) => {
    const { default: Content } = await evaluate(
      [
        "# 수업",
        "## 읽어 보기",
        "### RRRP 로봇 팔",
        `<${name} />`,
        "## 다음 단원",
      ].join("\n\n"),
      { ...runtime, remarkPlugins: [remarkLessonHeadings] }
    )
    const html = renderToStaticMarkup(
      <Content components={{ [name]: () => null }} />
    )
    expect(html).toContain(
      '<p class="mj-shortcut"><a href="#rrrp-arm">MuJoCo 실습으로 이동</a></p>'
    )
  }
)
