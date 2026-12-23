import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { expect, it } from "vitest"
import { buildPreviewIndex } from "../src/preview-index"

it("uses lesson metadata and indexes a linked section by decoded slug", () => {
  const directory = fileURLToPath(
    new URL("../../../content/lessons/", import.meta.url)
  )
  const { lessons, sources } = buildPreviewIndex(directory)
  expect(lessons[""]?.title).toBe("학습 안내")
  expect(lessons["grid-search-heuristics"]?.description).toContain("A*")
  const section = lessons["grid-search-heuristics#wavefront-distance-transform"]
  expect(section?.title).toBe("wavefront와 거리 변환")
  expect(section?.description).toContain("목표까지의 남은 비용")
  for (const [key, entry] of Object.entries(sources)) {
    expect(new URL(key).href).toBe(key)
    expect(entry.description ?? "").not.toMatch(/[|$<>\n]|\]\(/)
  }
  // Reads every lesson: 2 s alone, but more than the usual 5 s on a busy computer.
}, 30_000)

function sourceIndex(markdown: string) {
  const directory = mkdtempSync(join(tmpdir(), "preview-index-"))
  try {
    writeFileSync(join(directory, "sources.md"), markdown)
    return buildPreviewIndex(directory).sources
  } finally {
    rmSync(directory, { recursive: true })
  }
}

it("keeps PDF pages and Wikipedia revisions distinct", () => {
  const book = "https://example.edu/MR.pdf"
  const wiki =
    "https://en.wikipedia.org/w/index.php?title=Motion_planning&oldid=1389936419#Artificial_potential_fields"
  const sources = sourceIndex(
    `[교재 386쪽](${book}#page=404)\n\n| [Motion planning](${wiki}) | 보충 수업 |`
  )
  expect(sources[book + "#page=404"]?.title).toBe("교재 386쪽")
  expect(sources[book + "#page=406"]).toBeUndefined()
  expect(sources[wiki]).toEqual({ title: "Motion planning" })
  expect(sources[wiki.replace("1389936419", "1")]).toBeUndefined()
})

it("extracts plain text without quoting a neighbouring citation, formula or unsafe target", () => {
  const url = "https://example.edu/"
  const sources = sourceIndex(`
[강의 자료](${url})에는 **실습**이 있습니다. $x=2$입니다.

[글](${url}a)과 [영상](${url}b)을 비교합니다.

[계정](https://user@example.edu/)

[항목](javascript:void(0))
`)
  expect(sources).toEqual({
    [url]: {
      title: "강의 자료",
      description: "강의 자료에는 실습이 있습니다.",
    },
    [url + "a"]: { title: "글" },
    [url + "b"]: { title: "영상" },
  })
})
