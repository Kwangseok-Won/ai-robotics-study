import type { Root, Table } from "mdast"
import type { MdxJsxFlowElement } from "mdast-util-mdx-jsx"
import { toString } from "mdast-util-to-string"

export type ReferenceSeries = {
  kind: "arm" | "survey" | "pages"
  rows: number[][]
  labels?: string[]
  details?: string[]
}

function integer(text: string) {
  const value = text.replace(/^−/, "-")
  if (!/^-?\d+$/.test(value)) throw new Error("Expected an integer: " + text)
  return Number(value)
}

// Match only these three tables. The Markdown remains the single source for
// both the printed rows and the linked chart on each site.
function readSeries(table: Table): ReferenceSeries | undefined {
  const cells = table.children.map((row) =>
    row.children.map((cell) => toString(cell).trim())
  )
  const header = cells.shift()?.join("|")
  switch (header) {
    case "joint 1 (°)|joint 2 (°)|joint 3 (°)|방향 (°)":
      return {
        kind: "arm",
        rows: cells.map((row) =>
          [row[0]!, row[3]!, row[1]!, row[2]!].map(integer)
        ),
      }
    case "약칭|자료|조사한 글 수":
      return {
        kind: "survey",
        rows: cells.map((row, i) => [i, integer(row[2]!)]),
        labels: cells.map((row) => row[0]!),
        details: cells.map((row) => row[1]!),
      }
    case "인용한 곳|웹판|2017년 PDF": {
      // A chapter range does not have a unique page offset.
      const single = cells.filter(
        (row) => !row[1]!.includes("~") && !row[2]!.includes("~")
      )
      return {
        kind: "pages",
        rows: single.map((row) => {
          const web = integer(row[1]!)
          const print = integer(row[2]!)
          return [web, print - web, print]
        }),
        details: single.map((row) => row[0]!),
      }
    }
  }
}

export function remarkLessonData() {
  return (tree: Root) => {
    for (const [index, node] of tree.children.entries()) {
      if (node.type !== "table") continue
      const data = readSeries(node)
      if (!data || !data.rows.length) continue
      const widget: MdxJsxFlowElement = {
        type: "mdxJsxFlowElement",
        name: "ReferenceData",
        attributes: [
          {
            type: "mdxJsxAttribute",
            name: "series",
            value: JSON.stringify(data),
          },
        ],
        children: [],
      }
      tree.children.splice(index + 1, 0, widget)
    }
  }
}
