// MathJax's SVG is one indivisible inline box. Use its typeset math atoms
// (never TeX substrings) to choose continuation lines at the reader's width.
// All measurements below are in MathJax font units, 1000 per em.
type Token = {
  left: number
  right: number
  operator: string
}
type Atom = Token & {
  glyph: SVGGElement
  offset: number
  top: number
  bottom: number
}

const svgNS = "http://www.w3.org/2000/svg"
const children = (node: Element) =>
  Array.from(node.children).filter(
    (el): el is SVGGElement => el.tagName === "g"
  )

function operatorOf(glyph: SVGGElement) {
  // A closing parenthesis can itself have a superscript, e.g. (x+u)^2.
  const base = glyph.matches(
    '[data-mml-node="msup"],[data-mml-node="msub"],[data-mml-node="msubsup"],[data-mml-node="TeXAtom"]'
  )
    ? glyph.firstElementChild
    : glyph
  const code =
    base?.getAttribute("data-mml-node") === "mo" &&
    base.firstElementChild?.getAttribute("data-c")
  return code ? String.fromCodePoint(parseInt(code, 16)) : ""
}

function atoms(row: SVGGElement): Atom[] {
  const cells =
    row.dataset.mmlNode === "mtr" || row.dataset.mmlNode === "mlabeledtr"
      ? children(row)
      : [row]
  const result: Atom[] = []
  for (const cell of cells) {
    for (const glyph of children(cell)) {
      const box = glyph.getBBox()
      if (!box.width || !box.height) continue
      const offset =
        (cell === row ? 0 : cell.transform.baseVal[0]?.matrix.e) ?? 0
      const translation = glyph.transform.baseVal[0]?.matrix
      const x = offset + (translation?.e ?? 0)
      const y = translation?.f ?? 0
      result.push({
        glyph,
        offset,
        left: x + box.x,
        right: x + box.x + box.width,
        top: y + box.y + box.height,
        bottom: y + box.y,
        operator: operatorOf(glyph),
      })
    }
  }
  return result
}

// An aligned derivation has one mtr per written line. Bracketed matrices,
// roots, scripts and fractions remain opaque atoms. Tagged equations have a
// separate MathJax viewport for the number, which gets its own right margin.
function rows(svg: SVGSVGElement) {
  const math = svg.querySelector<SVGGElement>('[data-mml-node="math"]')
  if (!math) return []
  const bodies = Array.from(
    math.querySelectorAll<SVGGElement>("svg[data-table] > g > g")
  )
  const labels = math.querySelectorAll<SVGGElement>("svg[data-labels] > g > g")
  if (bodies.length !== labels.length) return []
  return (bodies.length ? bodies : [math]).map((body, index) => {
    const label = labels[index]
    const table = body.querySelector<SVGGElement>(
      ':scope > [data-mml-node="mtable"]:only-child, :scope > [data-mml-node="mtd"]:only-child > [data-mml-node="mtable"]:only-child'
    )
    return {
      rows: table ? children(table).map(atoms) : [atoms(body)],
      label: label && atoms(label),
    }
  })
}

const relations = new Set(Array.from("=≈≃≡∼≠≔≤≥<>→⇒⇔↔⟹⟺"))
const binary = new Set(Array.from("−+±∓×⋅"))
const punctuation = new Set([",", ";"])

// Penalty for starting a new line BEFORE each atom. Avoid splitting a pair
// such as (x, y) or moving a unary sign away from the expression it belongs to.
function breakCosts(tokens: Token[]) {
  let depth = 0
  return tokens.map(({ operator, left }, i) => {
    const prev = tokens[i - 1]
    let cost = Infinity
    if (prev && depth === 0) {
      if (punctuation.has(prev.operator)) cost = 0
      else if (relations.has(operator)) cost = 1
      else if (
        binary.has(operator) &&
        !relations.has(prev.operator) &&
        !binary.has(prev.operator)
      )
        cost = 4
      else if (left - prev.right > 900 && !punctuation.has(operator)) cost = 2
    }
    if (operator && "([{⟨⌈⌊".includes(operator)) depth++
    if (operator && ")]}⟩⌉⌋".includes(operator)) depth--
    return cost
  })
}

// Pick the most natural cut that fits. When a single indivisible term
// exceeds the column, keep it intact and allow the viewer to fit that line.
export function lineRanges(tokens: Token[], limit: number) {
  const costs = breakCosts(tokens)
  const ranges: [number, number][] = []
  let start = 0
  while (start < tokens.length) {
    let best = Infinity
    let end = tokens.length
    const left = tokens[start]!.left
    for (let i = start + 1; i <= tokens.length; i++) {
      const used = (tokens[i - 1]!.right - left) / limit
      if (used > 1 && best < Infinity) break
      if (i === tokens.length) {
        end = i
        break
      }
      const cost = costs[i]! + 4 * (1 - used) ** 2
      if (cost < best) {
        end = i
        best = cost
      }
    }
    ranges.push([start, end])
    start = end
  }
  return ranges
}

function compose(source: SVGSVGElement, available: number, pxPerUnit: number) {
  const limit = (available - 4) / pxPerUnit
  const lines: Atom[][] = []
  const labels = new Set<Atom[]>()
  for (const block of rows(source)) {
    for (const row of block.rows) {
      if (!row.length) return
      for (const [start, end] of lineRanges(row, limit))
        lines.push(row.slice(start, end))
    }
    if (block.label) {
      labels.add(block.label)
      lines.push(block.label)
    }
  }
  if (!lines.length || lines.some((line) => !line.length)) return
  const svg = document.createElementNS(svgNS, "svg")
  svg.dataset.mathLines = String(lines.length)
  svg.setAttribute("aria-hidden", "true")
  svg.setAttribute("focusable", "false")
  svg.setAttribute("fill", "currentColor")
  svg.setAttribute("stroke", "currentColor")
  svg.setAttribute("stroke-width", "0")

  const widths = lines.map((line) => line.at(-1)!.right - line[0]!.left)
  const width = Math.max(...widths)
  let bottom = 0
  for (const [index, line] of lines.entries()) {
    const top = Math.max(...line.map((a) => a.top))
    const baseline = bottom + top
    const x = labels.has(line) ? width - widths[index]! : 0
    const group = document.createElementNS(svgNS, "g")
    group.setAttribute(
      "transform",
      `translate(${x - line[0]!.left},${baseline}) scale(1,-1)`
    )
    for (const atom of line) {
      const clone = atom.glyph.cloneNode(true) as SVGGElement
      if (atom.offset)
        clone.setAttribute(
          "transform",
          `translate(${atom.offset},0) ` +
            (clone.getAttribute("transform") ?? "")
        )
      group.append(clone)
    }
    svg.append(group)
    bottom = baseline - Math.min(...line.map((a) => a.bottom)) + 520
  }
  const height = bottom - 520
  svg.setAttribute("viewBox", [0, 0, width, height].join(" "))
  const scale = Math.min(
    pxPerUnit,
    Math.max(pxPerUnit * 0.76, (available - 4) / width)
  )
  svg.setAttribute("width", String(width * scale))
  svg.setAttribute("height", String(height * scale))
  return svg
}

const selector =
  'mjx-container[display="true"], mjx-container[data-long-math]:not(table *)'
const unitsPerEx = 442 // MathJax TeX font x-height, in thousandths of an em.

function fit(holder: Element, width: number) {
  // Without :has() the fallback SVG would remain visible alongside the copy.
  if (width <= 4 || !CSS.supports("selector(:has(*))")) return
  const original = holder.querySelector<SVGSVGElement>(":scope > svg")
  const source = holder.matches(selector)
    ? original
    : document
        .getElementById(
          original?.querySelector("use")?.getAttribute("href")?.slice(1) ?? ""
        )
        ?.closest("svg")
  if (!original || !source) return
  const ex =
    original.height.baseVal.value / parseFloat(original.getAttribute("height")!)
  const natural =
    parseFloat(source.style.minWidth || source.getAttribute("width")!) * ex
  if (!natural) return
  const previous = holder.querySelector(":scope > svg[data-math-lines]")
  const key = width + " " + ex + " " + source.querySelector("g")?.id
  if (previous?.getAttribute("data-measure") === key) return
  if (natural <= width + 0.5) {
    previous?.remove()
    return
  }
  const wrapped = compose(source, width, ex / unitsPerEx)
  if (
    !wrapped ||
    (holder.hasAttribute("data-long-math") && wrapped.dataset.mathLines === "1")
  ) {
    previous?.remove()
    return
  }
  wrapped.dataset.measure = key
  if (previous) previous.replaceWith(wrapped)
  else holder.append(wrapped)
}

export function watchEquations() {
  const resize = new ResizeObserver((entries) => {
    requestAnimationFrame(() => {
      for (const entry of entries)
        if (entry.target.isConnected) fit(entry.target, entry.contentRect.width)
    })
  })
  const watch = (root: Element, add: boolean) => {
    const observe = (node: Element) =>
      add ? resize.observe(node) : resize.unobserve(node)
    if (root.matches(selector)) observe(root)
    else if (!(root instanceof SVGElement))
      root.querySelectorAll(selector).forEach(observe)
  }
  watch(document.body, true)
  // Both hosts keep the preview provider mounted across client-side routes.
  const routes = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.removedNodes)
        if (node instanceof Element) watch(node, false)
      for (const node of record.addedNodes)
        if (node instanceof Element) watch(node, true)
    }
  })
  routes.observe(document.body, { subtree: true, childList: true })
  return () => {
    routes.disconnect()
    resize.disconnect()
  }
}

export function fitDialog(region: HTMLElement) {
  fit(region, region.clientWidth)
}
