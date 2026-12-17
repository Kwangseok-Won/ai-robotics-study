import { expect, it } from "vitest"
import {
  linkPreview,
  previewExcerpt,
  type Formula,
} from "../src/preview-content"
import type { PreviewIndex } from "../src/preview-index"

const book = "https://example.edu/lecture.pdf"
const index: PreviewIndex = {
  lessons: {
    "": { title: "학습 안내", description: "수업 목록" },
    grid: { title: "격자", description: "격자를 탐색합니다." },
    "grid#거리": { title: "거리", description: "한 걸음의 비용을 셉니다." },
  },
  sources: {
    [book]: { title: "Lecture notes" },
    [book + "#page=1"]: { title: "Introduction" },
    "https://example.edu/video": {
      title: "Course",
      description: "강의 영상을 봅니다.",
    },
  },
}
const current = new URL("https://example.org/project/lessons/a/")
const position: Formula = {
  id: "lesson-math-1",
  source: "q=(x,y)",
  width: "9ex",
  height: "2ex",
  verticalAlign: "-0.5ex",
}
const potential = { ...position, id: "lesson-math-2", source: "P(q)" }
const preview = (href: string, label = "예제", text = "") =>
  linkPreview(new URL(href, current), current, index, label, text)

it("keeps math in the first sentence of a section preview", () => {
  expect(
    previewExcerpt("위치 \uFFFC에서 높이를 \uFFFC라고 합시다.", [
      position,
      potential,
    ])
  ).toEqual(["위치 ", position, "에서 높이를 ", potential, "라고 합시다."])
})

it("matches a citation to the right formula after skipping earlier sentences", () => {
  const context = previewExcerpt(
    "위치는 \uFFFC입니다.\n교재에서 높이는 \uFFFC입니다.",
    [position, potential],
    "교재"
  )
  expect(
    linkPreview(new URL(book), current, index, "교재", context).description
  ).toEqual(["교재에서 높이는 ", potential, "입니다."])
})

it("never drops an unknown symbol from a sentence or cuts through a formula", () => {
  expect(previewExcerpt("위치는 \uFFFC입니다.", [])).toBe("")
  expect(previewExcerpt("미완성 \uFFFD입니다.", [])).toBe("")
  const long = { ...position, source: "a+".repeat(120) + "b" }
  expect(previewExcerpt("\uFFFC " + "x".repeat(180), [long])).toEqual([
    "",
    long,
    " " + "x".repeat(172) + "…",
  ])
})

it("recognizes both base paths with encoded headings and either trailing slash convention", () => {
  for (const path of [
    "/lessons/",
    "/project/lessons/",
    "/project/docusaurus/lessons/",
  ]) {
    expect(preview(path).title).toBe("학습 안내")
    expect(preview(path + "grid").title).toBe("격자")
    expect(preview(path + "grid/#" + encodeURIComponent("거리"))).toMatchObject(
      {
        title: "거리",
        detail: "격자",
        description: "한 걸음의 비용을 셉니다.",
      }
    )
    expect(preview(path + "grid#%zz").title).toBe("격자")
  }
  expect(preview("https://another.example/lessons/grid").label).toBe(
    "외부 자료"
  )
})

it("distinguishes a PDF page from the book's printed page number", () => {
  expect(preview(book + "#page=1")).toMatchObject({
    title: "Introduction",
    label: "PDF 1쪽",
  })
  expect(preview(book + "#page=406", "교재 388쪽")).toMatchObject({
    title: "Lecture notes",
    description: "교재 388쪽",
    label: "PDF 406쪽",
  })
})

it("prefers the source note, preserves section names and does not expose URL parameters", () => {
  expect(
    preview("https://example.edu/video", "강의", "다른 문장")
  ).toMatchObject({
    description: "강의 영상을 봅니다.",
  })
  const wiki = preview(
    "https://en.wikipedia.org/w/index.php?title=Motion_planning&oldid=123#Artificial_potential_fields"
  )
  expect(wiki.title).toBe("Motion planning")
  expect(wiki.detail).toContain("Artificial potential fields")
  expect(wiki.detail).not.toContain("123")
  expect(preview("https://youtu.be/sample").label).toBe("동영상")
  expect(preview("https://example.edu/notes?key=private").detail).toBe(
    "example.edu"
  )
})
