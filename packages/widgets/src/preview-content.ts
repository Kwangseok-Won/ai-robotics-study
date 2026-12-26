import type { PreviewIndex } from "./preview-index"

export type Trigger = HTMLElement

export interface Formula {
  id: string
  source: string
  width: string
  height: string
  viewBox?: string
  verticalAlign: string
}

export function readFormula(container: Element): Formula | undefined {
  const svg = container.querySelector<SVGSVGElement>(":scope > svg")
  const id = svg?.querySelector(":scope > g")?.id
  const source = svg?.getAttribute("aria-label")
  // Tagged equations use a percentage width and their own nested viewports.
  const width = svg?.style.minWidth || svg?.getAttribute("width")
  const height = svg?.getAttribute("height")
  if (!svg || !source || !id || !width || !height) return
  return {
    id,
    source,
    width,
    height,
    viewBox: svg.getAttribute("viewBox") ?? undefined,
    verticalAlign: svg.style.verticalAlign,
  }
}

type Description = string | (string | Formula)[]

export interface Preview {
  label: string
  title: string
  description?: Description
  detail?: string
  images?: string[]
  symbol?: Description
}

export function previewTarget(node: EventTarget | null): Trigger | null {
  if (
    !(node instanceof Element) ||
    node.closest(
      '[data-lesson-preview], [data-lesson-search], [aria-hidden="true"], [inert], .hash-link, .cm-editor'
    )
  )
    return null
  const image = node.closest("img")
  if (image?.alt.trim() && image.closest("main, article")) return image

  const link = node.closest("a[href]")
  if (!link && !node.closest("button,summary,[role=button]"))
    return node.closest<HTMLElement>("mjx-container[data-symbol-row]")
  if (!(link instanceof HTMLAnchorElement) || !/^https?:$/.test(link.protocol))
    return null
  const raw = link.getAttribute("href")?.trim()
  if (!raw || raw === "#" || raw.startsWith("#__docusaurus_skip")) return null
  return link
}

function decode(text: string) {
  try {
    return decodeURIComponent(text)
  } catch {
    return text
  }
}

function concise(value: string) {
  const text = value.replace(/\s+/g, " ").trim()
  return text.length > 175 ? text.slice(0, 174).trimEnd() + "…" : text
}

// Each object replacement character represents exactly one local MathJax SVG.
// Keep formulas atomic while selecting a sentence and shortening the preview.
const mathSlot = "\uFFFC"
function prose(node: Node, formulas?: Formula[]): string {
  if (node.nodeType === Node.TEXT_NODE)
    return (node.textContent ?? "").replaceAll(mathSlot, "")
  if (!(node instanceof Element)) return ""
  if (node.matches("mjx-container")) {
    const formula = readFormula(node)
    if (!formula) return "\uFFFD"
    if (!formulas) return formula.source
    formulas.push(formula)
    return mathSlot
  }
  if (
    node.matches("script,style,svg,.hash-link,[aria-hidden=true],pre,details")
  )
    return ""
  return Array.from(node.childNodes, (child) => prose(child, formulas)).join("")
}

function withFormulas(
  text: string,
  formulas: Formula[],
  index = 0
): Description {
  if (!text.includes(mathSlot)) return text
  const [first, ...rest] = text.split(mathSlot)
  const parts: (string | Formula)[] = [first!]
  for (const part of rest) {
    const formula = formulas[index++]
    if (!formula) return ""
    parts.push(formula, part)
  }
  return parts
}

// Unlike link previews, readings and definitions include every sentence and symbol.
function definition(node: Element) {
  const formulas: Formula[] = []
  return withFormulas(prose(node, formulas), formulas)
}

export function readEquationNote(target: Element) {
  const next = target.nextElementSibling
  if (next?.hasAttribute("data-equation-reading")) return definition(next)
}

function symbolRows(target: Element) {
  return target
    .closest("article")
    ?.querySelectorAll<HTMLTableRowElement>("table[data-math-guide] tbody tr")
}

export function readLessonSymbols(target: Element) {
  const rows = []
  for (const row of Array.from(symbolRows(target) ?? [])) {
    const [symbol, meaning] = Array.from(row.cells)
    if (symbol && meaning)
      rows.push({ symbol: definition(symbol), meaning: definition(meaning) })
  }
  return rows
}

export function previewExcerpt(
  text: string,
  formulas: Formula[],
  citation?: string
): Description {
  const sentences = text
    .trim()
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?]) /)
  const start = citation
    ? sentences.findIndex((sentence) => sentence.includes(citation))
    : 0
  if (start < 0) return ""
  let result = ""
  for (const sentence of sentences.slice(start)) {
    if (
      sentence.includes("\uFFFD") ||
      sentence === "입니다." ||
      sentence === "합니다."
    )
      break
    if (result && result.length + sentence.length > 150) break
    result += (result ? " " : "") + sentence
    if (result.length >= 70) break
  }
  const index = sentences.slice(0, start).join("").split(mathSlot).length - 1
  return withFormulas(concise(result), formulas, index)
}

function textOf(node: Element | null, citation?: string) {
  if (!node) return ""
  const formulas: Formula[] = []
  return previewExcerpt(prose(node, formulas), formulas, citation)
}

function sectionPreview(id: string): Preview | undefined {
  const heading = document.getElementById(id)
  if (!heading?.matches("h1,h2,h3,h4,h5,h6")) return
  for (
    let next = heading.nextElementSibling;
    next;
    next = next.nextElementSibling
  ) {
    if (next.matches("h1,h2,h3,h4,h5,h6")) break
    if (!next.matches("p,ol,ul,blockquote")) continue
    const description = textOf(next)
    if (description)
      return {
        label: "이 페이지의 목차",
        title: concise(prose(heading)),
        description,
      }
  }
}

export function linkPreview(
  url: URL,
  current: URL,
  index: PreviewIndex,
  linkText: string,
  context: Description
): Preview {
  const hash = decode(url.hash.slice(1))
  const slug = /\/lessons(?:\/([^/]+))?\/?$/.exec(url.pathname)
  if (url.origin === current.origin && slug) {
    const key = slug[1] ?? ""
    const lesson = Object.hasOwn(index.lessons, key) && index.lessons[key]
    if (lesson) {
      const section = hash && index.lessons[key + "#" + hash]
      if (section)
        return { label: "수업의 한 절", detail: lesson.title, ...section }
      return {
        label: "학습 노트",
        ...lesson,
        detail: hash ? hash.replaceAll("-", " ") : undefined,
      }
    }
  }

  const name = decode(url.pathname.split("/").filter(Boolean).pop() ?? "")
  const page = /^page=(\d+)\b/i.exec(hash)?.[1]
  const pdf = /\.pdf$/i.test(name)
  const wiki = url.hostname === "en.wikipedia.org"
  const video = ["youtu.be", "youtube.com", "www.youtube.com"].includes(
    url.hostname
  )
  const documentUrl = new URL(url)
  documentUrl.hash = ""
  // A page may reuse the title of the document, never that of a different page.
  const source = index.sources[url.href] ?? index.sources[documentUrl.href]
  const article =
    wiki && (url.searchParams.get("title") || name).replaceAll("_", " ")
  const title =
    article ||
    (pdf && source?.title) ||
    (source && source.title.length > linkText.length
      ? source.title
      : linkText) ||
    name ||
    url.hostname
  const description =
    source?.description ||
    (context && context !== linkText
      ? context
      : (title !== linkText && linkText) || undefined)
  const label = pdf
    ? page
      ? "PDF " + page + "쪽"
      : "PDF"
    : video
      ? "동영상"
      : wiki
        ? "영문 위키백과"
        : "외부 자료"
  const part = pdf ? name : hash.replaceAll("_", " ")
  const detail = [url.hostname, part && part !== title ? part : ""]
    .filter(Boolean)
    .join(" · ")

  return { label, title, detail, description }
}

// Only the first caption link cites the figure. Later links may name a license.
const figureSource = "figure[data-figure] > figcaption > a[href]:first-of-type"

function citedFigure(link: HTMLAnchorElement, pdf: boolean) {
  if (link.matches(figureSource)) return link.closest("figure")
  if (!pdf || link.closest("figcaption")) return

  // A citation in the text identifies a figure only if the PDF page is unique.
  const sources = Array.from(
    document.querySelectorAll<HTMLAnchorElement>(figureSource)
  ).filter((source) => source.href === link.href)
  if (sources.length === 1) return sources[0]?.closest("figure")
}

export function readPreview(trigger: Trigger, index: PreviewIndex): Preview {
  if (trigger instanceof HTMLImageElement) {
    const caption = trigger
      .closest("figure")
      ?.querySelector("figcaption a, caption")
    return {
      label: "그림 미리보기",
      title: (caption && concise(prose(caption))) || trigger.alt,
      description: caption ? trigger.alt : undefined,
      images: [trigger.currentSrc || trigger.src],
    }
  }
  if (!(trigger instanceof HTMLAnchorElement)) {
    const cells =
      symbolRows(trigger)?.[Number(trigger.dataset.symbolRow)]?.cells
    return {
      label: "수식과 기호 읽기",
      title: "이 수업에서의 뜻",
      symbol: definition(cells?.[0] ?? trigger),
      description: cells?.[1] && definition(cells[1]),
    }
  }
  const url = new URL(trigger.href)
  const current = new URL(location.href)
  if (
    url.hash &&
    url.pathname === current.pathname &&
    url.origin === current.origin
  ) {
    const local = sectionPreview(decode(url.hash.slice(1)))
    if (local) return local
  }
  const label = concise(
    trigger.innerText ||
      trigger.getAttribute("aria-label") ||
      trigger.title ||
      ""
  )
  const context = trigger.closest("nav,aside,header,footer")
    ? ""
    : textOf(trigger.closest("p, li, blockquote"), label)
  const preview = linkPreview(url, current, index, label, context)
  const figure = citedFigure(trigger, preview.label.startsWith("PDF"))
  if (figure) {
    preview.images = Array.from(
      figure.querySelectorAll("img"),
      (img) => img.currentSrc || img.src
    )
    preview.description = undefined
  }
  return preview
}
