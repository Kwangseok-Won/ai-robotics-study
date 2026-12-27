import { readdirSync, readFileSync } from "node:fs"
import { evaluate } from "@mdx-js/mdx"
import { fromMarkdown } from "mdast-util-from-markdown"
import { visit } from "unist-util-visit"
import * as runtime from "react/jsx-runtime"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import { ControlBasicsLab } from "../src/control-basics"
import { remarkLessonFigures } from "../src/remark-lesson-figures"
import {
  ControlSourceFigure,
  type ControlFigureId,
} from "../src/control-source-figure"
import { MathSourceFigure, type MathFigureId } from "../src/math-source-figure"
import { NavSourceFigure, navFigureIds } from "../src/nav-source-figure"
import { RobotSourceFigure, robotFigureIds } from "../src/robot-source-figure"
import { TextbookFigure } from "../src/textbook-figure"
import {
  figures,
  type FigureEntry,
  type FigureNumber,
} from "../src/textbook-figures"

const lessons = new URL("../../../content/lessons/", import.meta.url)
const assets = new URL("../src/", import.meta.url)
const numbers = Object.keys(figures) as FigureNumber[]

const licensed = {
  "pinhole-jpl-0": ["jpg", "JPL 이미지 이용 조건"],
  "pinhole-jpl-1": ["jpg", "JPL 이미지 이용 조건"],
  "pinhole-jpl-2": ["jpg", "JPL 이미지 이용 조건"],
  "pinhole-jpl-3": ["jpg", "JPL 이미지 이용 조건"],
  "pinhole-jpl-4": ["jpg", "JPL 이미지 이용 조건"],
  "pinhole-jpl-5": ["jpg", "JPL 이미지 이용 조건"],
  "pinhole-jpl-6": ["jpg", "JPL 이미지 이용 조건"],
  "pinhole-jpl-7": ["jpg", "JPL 이미지 이용 조건"],

  "libre-direction-1": ["jpg", "CC BY-NC-SA 4.0"],
  "libre-direction-2": ["png", "CC BY-NC-SA 4.0"],
  "libre-direction-3": ["jpg", "CC BY-NC-SA 4.0"],
  "mjpc-4": ["png", "CC BY 4.0"],
  "mjpc-3": ["png", "CC BY 4.0"],
  "mjpc-2": ["png", "CC BY 4.0"],
  "mit-lqr-18-1": ["png", "CC BY-NC-SA 4.0"],
  "wiki-pinhole": ["webp", "CC0 1.0"],
  pia24430: ["webp", "NASA 이미지 사용 안내"],
  "wiki-epipolar": ["webp", "CC BY-SA 3.0"],
  "wiki-mahalanobis": ["png", "CC BY-SA 4.0"],
  "wiki-polar": ["svg", "CC BY-SA 3.0"],
  "wiki-cylindrical": ["png", "CC BY 3.0"],
  "ellingson-cylindrical": ["png", "CC BY-SA 4.0"],
  "ellingson-circle": ["png", "CC BY-SA 4.0"],
  "wiki-spherical-math": ["png", "CC BY-SA 3.0"],
  "wiki-spherical-physics": ["png", "Public domain"],
  "ellingson-sphere": ["png", "CC BY-SA 4.0"],
  "libre-polar-negative": ["png", "CC BY-NC-SA 3.0"],
  "libre-polar-conversion": ["png", "CC BY-NC 3.0"],
} as const

/**
 * Figures of another source that one widget of the lesson rebuilds. Their numbers belong
 * to that source: the OSQP paper and the CS237B notes on grasping.
 */
const rebuilt: Record<string, { widgets: string[]; figures: string[] }> = {
  "engineering-dynamics.mdx": {
    widgets: ["TruckLab", "ForcePairs", "SpringBalance"],
    figures: ["1", "2", "3", "4.1", "6", "7", "8"],
  },
  "twist-jacobians.mdx": {
    widgets: ["TwistJacobians", "AxisDependency"],
    figures: ["5.1", "5.9"],
  },
  "urdf.mdx": {
    widgets: ["UrdfLab", "UrdfTree", "Ur5Home"],
    figures: ["4.10", "4.11"],
  },
  "body-poe.mdx": {
    widgets: ["BodyPoe", "PoeAxes", "PoeRail"],
    figures: ["4.3"],
  },
  "newton-euler.mdx": { widgets: ["ElbowLab"], figures: [] },
  "adjoint.mdx": { widgets: ["AdjointLab"], figures: ["3.18"] },
  "projective-transforms.mdx": {
    widgets: ["ProjectiveLab"],
    figures: ["41.6"],
  },
  "homogeneous-transforms.mdx": {
    widgets: ["PivotSquare", "FrameChain"],
    figures: ["1", "7"],
  },
  "linear-algebra.mdx": {
    widgets: [
      "RowColumnLab",
      'MathSourceFigure id="three-planes"',
      "PlaneIntersectionLab",
      "MatrixOrderLab",
      'MatrixOrderLab mode="product"',
      'LaserSpacesLab mode="factor"',
      "LaserSpacesLab",
      'LaserSpacesLab mode="command"',
      'LaserSpacesLab mode="projection"',
    ],
    figures: ["1", "2", "6", "7", "9"],
  },
  "trigonometry.mdx": {
    widgets: [
      "TrigCircleLab",
      "TriangleLawLab",
      "TangentLawLab",
      "ParallaxLab",
    ],
    figures: ["1", "2", "3", "5", "9", "11", "12", "19.4", "19.6"],
  },
  "differential-equations.mdx": {
    widgets: ["SolutionFamilyLab", "StabilityLab"],
    figures: ["4.2", "4.3", "2", "6"],
  },
  "ode-systems.mdx": { widgets: ["OdeSystemsLab"], figures: ["2.4"] },
  "boundary-values.mdx": { widgets: ["HeatBoundaryLab"], figures: ["46"] },
  "linear-basics.mdx": { widgets: ["ProjectionLab"], figures: ["12.1"] },
  "control-basics.mdx": {
    widgets: ['ControlBasicsLab mode="force"'],
    figures: ["11.15"],
  },
  "jacobian-lab.mdx": { widgets: ["JacobianPatch"], figures: ["4"] },
  "directional-derivative.mdx": {
    widgets: ["UnitVector", "DirectionSections", "DirectionLimit"],
    figures: ["1.5.1"],
  },
  "policy-gradient.mdx": { widgets: ["PpoClip"], figures: ["1"] },
  "orb-slam.mdx": { widgets: ["OrbMap", "OrbDepth"], figures: ["1", "2", "3"] },
  "osqp.mdx": {
    widgets: ["OsqpBenchmarks"],
    figures: ["1", "2", "3", "4", "5"],
  },
  "friction-cone.mdx": {
    widgets: ["GraspWrenchHull"],
    figures: ["5.6", "5.10", "5.11", "5.12", "5.13"],
  },
}

function panelPath(key: string, image: FigureEntry["panels"][number]["image"]) {
  const src = typeof image === "string" ? image : image.src
  // Vite inlines small SVGs during tests. Compare their bytes to the local file.
  if (src.startsWith("data:")) {
    const path = Object.hasOwn(licensed, key)
      ? "reference-figures/" + key + ".svg"
      : "diagrams/" + key.replaceAll(".", "-") + ".svg"
    const data = readFileSync(new URL(path, assets), "base64")
    expect(src, key).toBe(`data:image/svg+xml;base64,${data}`)
    return path
  }
  expect(src, key).toMatch(/^\/src\//)
  return src.slice("/src/".length)
}

it("renders local panels with the edition, printed page and source link before hydration", () => {
  const html = renderToStaticMarkup(<TextbookFigure number="2.13" />)
  expect(html).toContain("2017년 5월 공개본 35쪽, 그림 2.13")
  expect(html).toContain("MR.pdf#page=53")
  expect(html).toContain("<cite>Modern Robotics</cite>")
})

it("keeps the original LibreTexts figures beside the passages they explain", () => {
  const text = readFileSync(
    new URL("directional-derivative.mdx", lessons),
    "utf8"
  )
  for (const [index, heading] of [
    "### 두 축의 기울기를 먼저 잽니다",
    "<summary>LibreTexts 예제 1과 2",
    "### 가장 가파른 방향과 변화율이 0인 방향",
  ].entries()) {
    const section = text.split(heading)[1]?.split(/\n(?:##|<\/details>)/)[0]
    expect(section).toContain(
      `<TextbookFigure number="libre-direction-${index + 1}" />`
    )
  }
})

it("keeps the catalog in sync with local drawings and licensed images", () => {
  const files = ["diagrams", "modern-robotics", "reference-figures"].flatMap(
    (folder) =>
      readdirSync(new URL(folder, assets)).map((name) => folder + "/" + name)
  )
  const imported: string[] = []
  for (const key of numbers) {
    const entry: FigureEntry = figures[key]
    expect(new URL(entry.href).protocol, key).toBe("https:")
    expect(entry.panels.length, key).toBeGreaterThan(0)
    for (const { image, width, height, alt } of entry.panels) {
      const path = panelPath(key, image)
      imported.push(path)
      expect(Math.min(width, height), key).toBeGreaterThan(0)
      expect(alt, key).toMatch(/[가-힣]/)
      expect(!!entry.illustration, key).toBe(path.startsWith("diagrams/"))
      if (path.endsWith(".svg")) {
        // Allow fragment references for local symbols, markers and gradients.
        const svg = readFileSync(new URL(path, assets), "utf8")
        expect(svg, key).not.toMatch(
          /<(?:image|feImage|script|foreignObject)\b|\son\w+\s*=|\bhref\s*=\s*["'](?!#)|@import|url\((?!#)/i
        )
      }
      if (Object.hasOwn(licensed, key)) {
        const [ext, license] = licensed[key as keyof typeof licensed]
        expect(path).toBe("reference-figures/" + key + "." + ext)
        expect(entry.license?.name).toBe(license)
      } else if (/^\d+\.\d+(?:\([a-z]\))?$/.test(key)) {
        expect(path, key).toMatch(
          /^modern-robotics\/figure-\d+-\d+[a-z]?\.webp$/
        )
        expect(entry.title, key).toBe("Modern Robotics")
        expect(entry.href, key).toMatch(/\/MR\.pdf#page=\d+$/)
      } else {
        expect(path, key).toBe(`diagrams/${key.replaceAll(".", "-")}.svg`)
        const svg = readFileSync(new URL(path, assets), "utf8")
        const root = /<svg\b[^>]*>/.exec(svg)?.[0]
        expect(root, key).toContain(` width="${width}"`)
        expect(root, key).toContain(` height="${height}"`)
        expect(root, key).toContain(`viewBox="0 0 ${width} ${height}"`)
        expect(svg, key).toMatch(/<title\b[^>]*>[^<]*[가-힣][^<]*<\/title>/)
        expect(svg, key).toMatch(/<desc\b[^>]*>[^<]*[가-힣][^<]*<\/desc>/)
      }
    }
  }
  expect(imported.sort()).toEqual(files.sort())
})

it("credits every redrawn figure and only offers 3D views on supported pages", () => {
  const interactive = new Set<string>()
  for (const key of numbers) {
    const entry: FigureEntry = figures[key]
    const html = renderToStaticMarkup(<TextbookFigure number={key} />)
    const caption = /<figcaption\b[^>]*>(.*?)<\/figcaption>/s.exec(html)?.[1]
    expect(caption, key).toContain(entry.label)
    expect(caption?.includes("수업용으로 다시 그린 그림"), key).toBe(
      !!entry.illustration
    )
    expect(html, key).not.toContain("<canvas")
    if (html.includes("3D로 살펴보기")) {
      interactive.add(key)
      expect(html, key).toMatch(
        /<button\b[^>]*aria-expanded="false"[^>]*>\s*3D로 살펴보기\s*<\/button>/
      )
    }
  }
  expect(interactive).toEqual(
    new Set(["table-2.2", "mit-39.5", "columbia-4.2"])
  )
})

it("groups marked Markdown images while preserving ordinary images and surrounding prose", async () => {
  const panel = (key: string, file: string) =>
    `![panel](../../packages/widgets/src/modern-robotics/figure-${file}.webp "figure:${key}")`
  const source = [
    panel("6.1", "6-1a"),
    panel("6.1", "6-1b"),
    panel("6.7", "6-7"),
    "",
    "![unmarked](example.webp)",
    "",
    "See " + panel("2.13", "2-13"),
  ].join("\n")
  const { default: Content } = await evaluate(source, {
    ...runtime,
    format: "md",
    remarkPlugins: [remarkLessonFigures],
  })
  const html = renderToStaticMarkup(<Content components={{ TextbookFigure }} />)
  expect(html.match(/<figure\b/g)).toHaveLength(2)
  expect(html.match(/<img\b/g)).toHaveLength(5)
  expect(html).toContain("220쪽, 그림 6.1")
  expect(html).toContain("228쪽, 그림 6.7")
  expect(html).toContain('alt="unmarked"')
  expect(html).toContain("See <img")
})

it("compares PID update orders next to the force exercise in Figure 11.15", () => {
  const html = renderToStaticMarkup(<ControlBasicsLab mode="force" />)
  expect(html).toContain("427쪽 그림 11.15")
  expect(html).toContain("MR.pdf#page=445")
  expect(html).toContain("교재 순서는 누적 0.25 m·s 뒤 요청 4.5 N")
  expect(html).toContain("실습 순서는 요청 4 N 뒤 누적 0.25 m·s")
})

it("pairs numbered figure citations on each lesson page with local illustrations", () => {
  const used = new Set<string>()
  for (const file of readdirSync(lessons).filter((name) =>
    /\.mdx?$/.test(name)
  )) {
    const text = readFileSync(new URL(file, lessons), "utf8")
    const keys = new Set<string>()
    for (const match of text.matchAll(
      /<TextbookFigure\s+(?:number|collection)="([^"]+)"/g
    ))
      for (const key of match[1]!.split(" ")) keys.add(key)
    if (file.endsWith(".md")) {
      const tree = fromMarkdown(text)
      visit(tree, "image", (node) => {
        if (!node.title?.startsWith("figure:")) return
        const key = node.title.slice("figure:".length)
        const entry = figures[key as FigureNumber]
        expect(entry, file + " " + key).toBeDefined()
        const path = node.url.replace("../../packages/widgets/src/", "")
        const panel = entry.panels.find(
          ({ image }) => panelPath(key, image) === path
        )
        expect(panel?.alt, file + " " + key).toEqual(node.alt)
      })
      remarkLessonFigures()(tree)
      visit(tree, "image", (node) =>
        expect(node.title?.startsWith("figure:"), file).not.toBe(true)
      )
      visit(tree, "mdxJsxFlowElement", (node) => {
        if (node.name !== "TextbookFigure") return
        const prop = node.attributes[0]
        if (prop?.type === "mdxJsxAttribute" && typeof prop.value === "string")
          for (const key of prop.value.split(" ")) keys.add(key)
      })
    }
    if (file === "sources.md") {
      for (const key of numbers) {
        const entry: FigureEntry = figures[key]
        if (entry.illustration) expect(keys.has(key), key).toBe(true)
      }
    }
    const cited = new Set<string>()
    function collectCitations(html: string) {
      const caption = html.match(/<figcaption[^>]*>(.*?)<\/figcaption>/s)?.[1]
      for (const [citation] of caption?.matchAll(/그림 \d+(?:\.\d+)*/g) ?? [])
        cited.add(citation)
    }
    for (const id of robotFigureIds) {
      if (!text.includes(`<RobotSourceFigure id="${id}"`)) continue
      collectCitations(renderToStaticMarkup(<RobotSourceFigure id={id} />))
    }
    for (const id of navFigureIds) {
      if (!text.includes(`<NavSourceFigure id="${id}"`)) continue
      collectCitations(renderToStaticMarkup(<NavSourceFigure id={id} />))
    }
    for (const [, id] of text.matchAll(
      /<ControlSourceFigure\s+id="([^"]+)"/g
    )) {
      collectCitations(
        renderToStaticMarkup(<ControlSourceFigure id={id as ControlFigureId} />)
      )
    }
    for (const [, id] of text.matchAll(/<MathSourceFigure\s+id="([^"]+)"/g)) {
      collectCitations(
        renderToStaticMarkup(<MathSourceFigure id={id as MathFigureId} />)
      )
    }
    const own = rebuilt[file]
    if (own) {
      for (const widget of own.widgets)
        expect(text, file).toContain(`<${widget} />`)
      for (const number of own.figures) cited.add(`그림 ${number}`)
    }
    for (const key of keys) {
      expect(Object.hasOwn(figures, key), `${file}: ${key}`).toBe(true)
      used.add(key)
      const label = figures[key as FigureNumber].label
      for (const [citation] of label.matchAll(/(?:그림|표) \d+(?:\.\d+)*/g))
        cited.add(citation)
    }
    // Exclude counts such as "그림 11개". Panels can be presented separately.
    for (const [, list] of text.matchAll(
      /(?:그림|\bFig(?:ure)?\.?)\s+(\d+(?:\.\d+)*(?:,\s*\d+(?:\.\d+)*)*)\b(?!개)/gi
    )) {
      for (const number of list!.split(/,\s*/))
        expect(cited.has(`그림 ${number}`), `${file}: 그림 ${number}`).toBe(
          true
        )
    }
    for (const [table] of text.matchAll(/(?<![가-힣])표 \d+\.\d+/g))
      expect(cited.has(table), `${file}: ${table}`).toBe(true)
  }
  expect(used).toEqual(new Set(Object.keys(figures)))
})
