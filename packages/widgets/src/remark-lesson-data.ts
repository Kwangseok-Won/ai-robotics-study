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

// Use the same Markdown tables for the page, the equation dialog and the
// three reference charts. Other lesson tables are left untouched.
function prepareTable(table: Table): ReferenceSeries | undefined {
  const cells = table.children.map((row) =>
    row.children.map((cell) => toString(cell).trim())
  )
  const header = cells.shift()?.join("|")
  switch (header) {
    case "기호|이 수업에서의 뜻과 단위":
    case "기호|이 수업에서의 뜻과 예":
    case "기호|이 수업에서의 뜻": {
      // The equation dialog reuses the rendered legend, including its MathJax glyphs.
      const data = (table.data ??= {})
      const properties = (data.hProperties ??= {})
      properties.dataMathGuide = ""
      return
    }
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
      // The guide is Markdown. Only opt this explicit element into JSX.
      if (node.type === "html" && node.value.trim() === "<GeoLiteLookup />") {
        tree.children[index] = {
          type: "mdxJsxFlowElement",
          name: "GeoLiteLookup",
          attributes: [],
          children: [],
        }
        continue
      }
      if (node.type !== "table") continue
      const data = prepareTable(node)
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
