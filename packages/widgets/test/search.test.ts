import { expect, it } from "vitest"
import {
  SEARCH_LIMIT,
  highlighted,
  lessonUrl,
  localSearch,
  terms,
} from "../src/search"
import { parseSections } from "../src/search-client"
const page = {
  slug: "yolo-robot-arm",
  title: "YOLO 로봇 팔",
  heading: "",
  anchor: "",
  text: "팔의 각도를 계산합니다.",
}
const rrrp = {
  ...page,
  heading: "RRRP 로봇 팔",
  anchor: "rrrp-arm",
  text: "여러 joint와 칼만 필터를 다룹니다.",
}
const more = {
  ...page,
  heading: "A* 탐색",
  anchor: "a-star",
  text: "RRRP와 A* 비교",
}
const search = localSearch([page, more, rrrp])
it("finds literal terms across fields and ranks section names ahead of mentions", () => {
  expect(search("  RrRp  ")).toEqual([rrrp, more])
  expect(search("YOLO joint")).toEqual([rrrp])
  expect(search("칼만필터")).toEqual([rrrp])
  expect(search("A*")).toEqual([more])
  expect(search("YOLO")).toEqual([page])
  expect(search("  ")).toEqual([])
  expect(search("RRRP 없음")).toEqual([])
  expect(search(".*")).toEqual([])
})
it("preserves spacing, spelling and context in an excerpt far into the text", () => {
  const parts = highlighted(
    "abc ".repeat(200) + "칼만 필터와 A*를 비교합니다.",
    terms("칼만필터 a*"),
    true
  )
  expect(parts.filter((p) => p.match).map((p) => p.text)).toEqual([
    "칼만 필터",
    "A*",
  ])
  expect(parts.map((p) => p.text).join("")).toMatch(
    /^….{0,35}칼만 필터와 A\*를 비교합니다\.$/
  )
})
it("builds site-local links including the intro page and rejects malformed records", () => {
  expect(lessonUrl("/path/", { ...page, slug: "" })).toBe("/path/lessons/")
  expect(lessonUrl("/path/docusaurus/", rrrp)).toBe(
    "/path/docusaurus/lessons/yolo-robot-arm/#rrrp-arm"
  )
  expect(parseSections([page])).toEqual([page])
  for (const bad of [
    null,
    [null],
    {},
    [{ ...page, slug: "../" }],
    [{ ...rrrp, title: 42 }],
  ])
    expect(() => parseSections(bad)).toThrow()
})

it("caps broad queries after ranking, including strong matches late in the index", () => {
  const rows = Array.from({ length: SEARCH_LIMIT + 3 }, (_, i) => ({
    ...page,
    slug: "page-" + i,
    text: "RRRP",
  }))
  const hits = localSearch([...rows, rrrp])("RRRP")
  expect(hits).toHaveLength(SEARCH_LIMIT)
  expect(hits[0]).toBe(rrrp)
})
