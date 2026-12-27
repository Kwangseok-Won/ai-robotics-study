/**
 * A small reader for the custom properties of the repository's stylesheets, enough to
 * evaluate the brightness formulas the way a browser computes them: var()
 * substitution with inheritance from parent elements, calc(), min(), max(), clamp(),
 * and the colour syntax the stylesheets use (hex, rgb(), oklch(), color-mix() in
 * srgb, transparent, currentColor).
 */

import {
  isInGamut,
  oklchToLinearSrgb,
  oklchToRgba,
  parseHex,
  type Rgba,
} from "../src/color"

export interface Rule {
  /** Selectors of the rule, whitespace collapsed and quotes made double. */
  selectors: string[]
  /** Preludes of the enclosing at-rules, such as "@layer base". */
  context: string[]
  /** Declarations of the rule in source order, custom properties included. */
  declarations: Map<string, string>
}

/** Skip a comment or a string starting at i; returns the index after it, or i. */
function skipOpaque(css: string, i: number): number {
  if (css.startsWith("/*", i)) {
    const end = css.indexOf("*/", i + 2)
    return end < 0 ? css.length : end + 2
  }
  const quote = css[i]
  if (quote === '"' || quote === "'") {
    let j = i + 1
    while (j < css.length && css[j] !== quote) j += css[j] === "\\" ? 2 : 1
    return j + 1
  }
  return i
}

/** Index of the "}" that closes the block whose "{" is at open. */
function matchBrace(css: string, open: number): number {
  let depth = 0
  for (let i = open; i < css.length;) {
    const skipped = skipOpaque(css, i)
    if (skipped !== i) {
      i = skipped
      continue
    }
    if (css[i] === "{") depth++
    else if (css[i] === "}" && --depth === 0) return i
    i++
  }
  throw new Error("Unbalanced braces")
}

function stripComments(text: string): string {
  let out = ""
  for (let i = 0; i < text.length;) {
    if (text.startsWith("/*", i)) {
      i = skipOpaque(text, i)
      out += " "
      continue
    }
    const skipped = skipOpaque(text, i)
    if (skipped !== i) {
      out += text.slice(i, skipped)
      i = skipped
      continue
    }
    out += text[i]
    i++
  }
  return out
}

/** Split at a separator that is outside parentheses, brackets and strings. */
export function splitTopLevel(text: string, separator: string): string[] {
  const parts: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < text.length;) {
    const skipped = skipOpaque(text, i)
    if (skipped !== i) {
      i = skipped
      continue
    }
    const ch = text[i]!
    if (ch === "(" || ch === "[") depth++
    else if (ch === ")" || ch === "]") depth--
    else if (depth === 0 && ch === separator) {
      parts.push(text.slice(start, i))
      start = i + 1
    }
    i++
  }
  parts.push(text.slice(start))
  return parts
}

function normalizeSelector(selector: string): string {
  return selector.replace(/\s+/g, " ").replace(/'/g, '"').trim()
}

function parseDeclarations(body: string): Map<string, string> {
  // Drop nested blocks (CSS nesting) so they do not split declarations.
  let flat = ""
  for (let i = 0; i < body.length;) {
    const skipped = skipOpaque(body, i)
    if (skipped !== i) {
      flat += body.slice(i, skipped)
      i = skipped
    } else if (body[i] === "{") {
      i = matchBrace(body, i) + 1
      flat += ";"
    } else {
      flat += body[i]
      i++
    }
  }
  const declarations = new Map<string, string>()
  for (const item of splitTopLevel(stripComments(flat), ";")) {
    const colon = item.indexOf(":")
    if (colon < 0) continue
    const name = item.slice(0, colon).trim()
    // Property names are case-insensitive, custom property names are not.
    const key = name.startsWith("--") ? name : name.toLowerCase()
    declarations.set(key, item.slice(colon + 1).trim())
  }
  return declarations
}

/** Every style rule of a stylesheet, including those inside at-rules. */
export function parseRules(css: string, context: string[] = []): Rule[] {
  const rules: Rule[] = []
  let i = 0
  let preludeStart = 0
  while (i < css.length) {
    const skipped = skipOpaque(css, i)
    if (skipped !== i) {
      i = skipped
      continue
    }
    const ch = css[i]
    if (ch === ";") {
      // A statement at-rule such as @import, or a stray declaration.
      preludeStart = ++i
      continue
    }
    if (ch === "{") {
      const close = matchBrace(css, i)
      const prelude = stripComments(css.slice(preludeStart, i)).trim()
      const body = css.slice(i + 1, close)
      if (prelude.startsWith("@")) {
        rules.push(...parseRules(body, [...context, prelude]))
      } else {
        rules.push({
          selectors: splitTopLevel(prelude, ",").map(normalizeSelector),
          context,
          declarations: parseDeclarations(body),
        })
      }
      i = close + 1
      preludeStart = i
      continue
    }
    i++
  }
  return rules
}

/**
 * Declarations of every rule that lists one of the selectors, merged in source
 * order: the cascade of rules with equal specificity in one layer. Rules inside
 * @media, @supports or @container are left out; for different layers or
 * specificities the call site orders the maps itself (see cascade).
 */
export function declarationsFor(
  rules: Rule[],
  ...selectors: string[]
): Map<string, string> {
  const wanted = selectors.map(normalizeSelector)
  const merged = new Map<string, string>()
  for (const rule of rules) {
    if (rule.context.some((c) => !c.startsWith("@layer"))) continue
    if (!rule.selectors.some((s) => wanted.includes(s))) continue
    for (const [name, value] of rule.declarations) merged.set(name, value)
  }
  return merged
}

/** Later maps win, as later declarations of equal priority do. */
export function cascade(...layers: Map<string, string>[]): Map<string, string> {
  const merged = new Map<string, string>()
  for (const layer of layers) {
    for (const [name, value] of layer) merged.set(name, value)
  }
  return merged
}

/** Index of the ")" that closes the "(" at open. */
function matchParen(text: string, open: number): number {
  let depth = 0
  for (let i = open; i < text.length;) {
    const skipped = skipOpaque(text, i)
    if (skipped !== i) {
      i = skipped
      continue
    }
    if (text[i] === "(") depth++
    else if (text[i] === ")" && --depth === 0) return i
    i++
  }
  throw new Error(`Unbalanced parentheses in ${text}`)
}

/**
 * The custom properties of one element: its own declarations, with var() resolved
 * against its own values first and then against the computed values it inherits
 * from its parent, as CSS does.
 */
export class Scope {
  private readonly computed = new Map<string, string>()

  constructor(
    private readonly declared: Map<string, string>,
    private readonly parent?: Scope
  ) {}

  /** Computed value with every var() substituted, or undefined if unset. */
  get(name: string, resolving: Set<string> = new Set()): string | undefined {
    const cached = this.computed.get(name)
    if (cached !== undefined) return cached
    const raw = this.declared.get(name)
    if (raw === undefined) return this.parent?.get(name)
    if (resolving.has(name)) throw new Error(`Cycle at ${name}`)
    resolving.add(name)
    const value = this.substitute(raw, resolving)
    resolving.delete(name)
    this.computed.set(name, value)
    return value
  }

  /** Value that must exist. */
  require(name: string): string {
    const value = this.get(name)
    if (value === undefined) throw new Error(`${name} is not set`)
    return value
  }

  substitute(text: string, resolving: Set<string> = new Set()): string {
    let out = ""
    let i = 0
    for (;;) {
      const at = text.indexOf("var(", i)
      if (at < 0) return out + text.slice(i)
      out += text.slice(i, at)
      const close = matchParen(text, at + 3)
      const [nameText, ...rest] = splitTopLevel(text.slice(at + 4, close), ",")
      const name = nameText!.trim()
      const value =
        this.get(name, resolving) ??
        (rest.length > 0
          ? this.substitute(rest.join(",").trim(), resolving)
          : undefined)
      if (value === undefined) throw new Error(`var(${name}) has no value`)
      out += value
      i = close + 1
    }
  }
}

/* ------------------------------ Value parsing ----------------------------- */

type Node =
  | { kind: "number"; value: number; unit: string }
  | { kind: "ident"; value: string }
  | { kind: "hash"; value: string }
  | { kind: "op"; value: "+" | "-" | "*" | "/" }
  | { kind: "comma" }
  | { kind: "function"; name: string; args: Node[] }
  | { kind: "block"; args: Node[] }

const NUMBER = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i
const IDENT = /^-?[a-z_][a-z0-9_-]*/i

export function tokenize(text: string): Node[] {
  const nodes: Node[] = []
  let i = 0
  while (i < text.length) {
    const ch = text[i]!
    const next = text[i + 1] ?? ""
    if (/\s/.test(ch)) {
      i++
    } else if (ch === ",") {
      nodes.push({ kind: "comma" })
      i++
    } else if (ch === "(") {
      const close = matchParen(text, i)
      nodes.push({ kind: "block", args: tokenize(text.slice(i + 1, close)) })
      i = close + 1
    } else if (ch === "#") {
      const m = /^#[0-9a-f]+/i.exec(text.slice(i))!
      nodes.push({ kind: "hash", value: m[0] })
      i += m[0].length
    } else if (
      /[0-9.]/.test(ch) ||
      ((ch === "-" || ch === "+") && /[0-9.]/.test(next))
    ) {
      // A sign glued to a digit belongs to the number; a binary + or - in calc()
      // always has white space on both sides.
      const sign = ch === "-" ? -1 : 1
      const start = ch === "-" || ch === "+" ? i + 1 : i
      const m = NUMBER.exec(text.slice(start))
      if (!m) throw new Error(`Bad number in ${text}`)
      let j = start + m[0].length
      let unit = ""
      if (text[j] === "%") {
        unit = "%"
        j++
      } else {
        const u = /^[a-z]+/i.exec(text.slice(j))
        if (u) {
          unit = u[0].toLowerCase()
          j += u[0].length
        }
      }
      nodes.push({ kind: "number", value: sign * Number(m[0]), unit })
      i = j
    } else if ("+-*/".includes(ch)) {
      nodes.push({ kind: "op", value: ch as "+" | "-" | "*" | "/" })
      i++
    } else {
      const m = IDENT.exec(text.slice(i))
      if (!m) throw new Error(`Unexpected "${ch}" in ${text}`)
      i += m[0].length
      if (text[i] === "(") {
        const close = matchParen(text, i)
        nodes.push({
          kind: "function",
          name: m[0].toLowerCase(),
          args: tokenize(text.slice(i + 1, close)),
        })
        i = close + 1
      } else {
        nodes.push({ kind: "ident", value: m[0] })
      }
    }
  }
  return nodes
}

function splitNodes(
  nodes: Node[],
  isSeparator: (n: Node) => boolean
): Node[][] {
  const groups: Node[][] = [[]]
  for (const node of nodes) {
    if (isSeparator(node)) groups.push([])
    else groups[groups.length - 1]!.push(node)
  }
  return groups
}

interface Quantity {
  value: number
  unit: string
}

const MATH_FUNCTIONS = new Set(["calc", "min", "max", "clamp"])

function isMathNode(node: Node): boolean {
  return (
    node.kind === "number" ||
    (node.kind === "function" && MATH_FUNCTIONS.has(node.name))
  )
}

/** Evaluate a math expression: numbers, + - * /, ( ), calc(), min(), max(), clamp(). */
export function evalMath(nodes: Node[]): Quantity {
  let pos = 0
  const peek = () => nodes[pos]
  const term = (): Quantity => {
    const node = nodes[pos++]
    if (!node) throw new Error("Missing operand")
    if (node.kind === "number") return { value: node.value, unit: node.unit }
    if (node.kind === "block") return evalMath(node.args)
    if (node.kind === "function") {
      const args = splitNodes(node.args, (n) => n.kind === "comma").map(
        evalMath
      )
      const unit = args[0]!.unit
      if (args.some((a) => a.unit !== unit)) throw new Error("Mixed units")
      const values = args.map((a) => a.value)
      switch (node.name) {
        case "calc":
          return args[0]!
        case "min":
          return { value: Math.min(...values), unit }
        case "max":
          return { value: Math.max(...values), unit }
        case "clamp":
          return {
            value: Math.max(values[0]!, Math.min(values[1]!, values[2]!)),
            unit,
          }
      }
    }
    throw new Error(`Not a math term: ${JSON.stringify(node)}`)
  }
  const product = (): Quantity => {
    let left = term()
    for (;;) {
      const op = peek()
      if (op?.kind !== "op" || (op.value !== "*" && op.value !== "/")) {
        return left
      }
      pos++
      const right = term()
      if (op.value === "*") {
        if (left.unit && right.unit) throw new Error("Unit times unit")
        left = {
          value: left.value * right.value,
          unit: left.unit || right.unit,
        }
      } else {
        if (right.unit) throw new Error("Division by a unit")
        left = { value: left.value / right.value, unit: left.unit }
      }
    }
  }
  let result = product()
  for (;;) {
    const op = peek()
    if (op?.kind !== "op" || (op.value !== "+" && op.value !== "-")) break
    pos++
    const right = product()
    if (right.unit !== result.unit) throw new Error("Adding mixed units")
    result = {
      value:
        op.value === "+"
          ? result.value + right.value
          : result.value - right.value,
      unit: result.unit,
    }
  }
  if (pos !== nodes.length) throw new Error("Trailing tokens in math")
  return result
}

export interface ColorValue {
  rgba: Rgba
  /** False when an oklch() colour lies outside sRGB and the browser must map it. */
  inGamut: boolean
}

const NAMED: Record<string, Rgba> = {
  transparent: { r: 0, g: 0, b: 0, alpha: 0 },
  white: { r: 1, g: 1, b: 1, alpha: 1 },
  black: { r: 0, g: 0, b: 0, alpha: 1 },
}

/** A colour channel: a number, a math function, or none (a missing channel, 0). */
function channelOf(nodes: Node[]): Quantity {
  const [node] = nodes
  if (
    nodes.length === 1 &&
    node?.kind === "ident" &&
    /^none$/i.test(node.value)
  ) {
    return { value: 0, unit: "" }
  }
  return evalMath(nodes)
}

function alphaOf(nodes: Node[] | undefined): number {
  if (!nodes || nodes.length === 0) return 1
  const q = channelOf(nodes)
  return Math.min(1, Math.max(0, q.unit === "%" ? q.value / 100 : q.value))
}

/** Evaluate a colour value such as "oklch(calc(0.145 * 0.6) 0 0)". */
export function evalColor(text: string, currentColor?: Rgba): ColorValue {
  const nodes = tokenize(text)
  if (nodes.length !== 1) throw new Error(`Not a single colour: ${text}`)
  return colorOf(nodes[0]!, currentColor)
}

function colorOf(node: Node, currentColor?: Rgba): ColorValue {
  if (node.kind === "hash") return { rgba: parseHex(node.value), inGamut: true }
  if (node.kind === "ident") {
    const name = node.value.toLowerCase()
    if (name === "currentcolor") {
      if (!currentColor) throw new Error("currentColor needs a text colour")
      return { rgba: currentColor, inGamut: true }
    }
    const named = NAMED[name]
    if (!named) throw new Error(`Unknown colour ${node.value}`)
    return { rgba: named, inGamut: true }
  }
  if (node.kind !== "function") {
    throw new Error(`Not a colour: ${JSON.stringify(node)}`)
  }
  if (node.name === "oklch") {
    const [channels, alpha] = splitNodes(
      node.args,
      (n) => n.kind === "op" && n.value === "/"
    )
    if (channels!.length !== 3) throw new Error("oklch() needs L C H")
    const [l, c, h] = channels!.map((n) => channelOf([n]))
    // CSS clamps L to 0..1 and C to 0 or more.
    const color = {
      l: Math.min(1, Math.max(0, l!.unit === "%" ? l!.value / 100 : l!.value)),
      c: Math.max(0, c!.unit === "%" ? (c!.value / 100) * 0.4 : c!.value),
      h: h!.value,
    }
    return {
      rgba: oklchToRgba(color, alphaOf(alpha)),
      inGamut: isInGamut(oklchToLinearSrgb(color)),
    }
  }
  if (node.name === "rgb" || node.name === "rgba") {
    const commas = node.args.some((n) => n.kind === "comma")
    let parts: Node[][]
    let alpha: Node[] | undefined
    if (commas) {
      parts = splitNodes(node.args, (n) => n.kind === "comma")
      alpha = parts[3]
      parts = parts.slice(0, 3)
    } else {
      const [channels, a] = splitNodes(
        node.args,
        (n) => n.kind === "op" && n.value === "/"
      )
      parts = channels!.map((n) => [n])
      alpha = a
    }
    const [r, g, b] = parts.map((p) => {
      const q = channelOf(p)
      return q.unit === "%" ? q.value / 100 : q.value / 255
    })
    return {
      rgba: { r: r!, g: g!, b: b!, alpha: alphaOf(alpha) },
      inGamut: true,
    }
  }
  if (node.name === "color-mix") {
    const [space, first, second] = splitNodes(
      node.args,
      (n) => n.kind === "comma"
    )
    const spaceName = space!
      .map((n) => (n.kind === "ident" ? n.value : "?"))
      .join(" ")
    if (spaceName !== "in srgb") {
      throw new Error(`color-mix() ${spaceName} is not supported`)
    }
    // Each argument is a colour and an optional percentage, in either order.
    const part = (nodes: Node[]) => {
      const colorNodes = nodes.filter((n) => !isMathNode(n))
      const pctNodes = nodes.filter(isMathNode)
      if (colorNodes.length !== 1 || pctNodes.length > 1) {
        throw new Error("Bad color-mix() argument")
      }
      return {
        color: colorOf(colorNodes[0]!, currentColor),
        pct: pctNodes.length > 0 ? evalMath(pctNodes).value : undefined,
      }
    }
    const a = part(first!)
    const b = part(second!)
    let p1 = a.pct
    let p2 = b.pct
    if (p1 === undefined && p2 === undefined) p1 = p2 = 50
    else if (p1 === undefined) p1 = 100 - p2!
    else if (p2 === undefined) p2 = 100 - p1
    const sum = p1 + p2!
    const alphaScale = sum < 100 ? sum / 100 : 1
    const w1 = p1 / sum
    // Keep the alpha of two opaque paints exactly 1 at fractional brightness.
    const w2 = 1 - w1
    // Premultiplied interpolation, CSS Color 5.
    const ca = a.color.rgba
    const cb = b.color.rgba
    const alpha = ca.alpha * w1 + cb.alpha * w2
    const channel = (x: number, y: number) =>
      alpha === 0 ? 0 : (x * ca.alpha * w1 + y * cb.alpha * w2) / alpha
    return {
      rgba: {
        r: channel(ca.r, cb.r),
        g: channel(ca.g, cb.g),
        b: channel(ca.b, cb.b),
        alpha: alpha * alphaScale,
      },
      inGamut: a.color.inGamut && b.color.inGamut,
    }
  }
  throw new Error(`Colour function ${node.name}() is not supported`)
}

/** True when the value is a colour this reader understands. */
export function isColorValue(text: string): boolean {
  try {
    evalColor(text, { r: 0, g: 0, b: 0, alpha: 1 })
    return true
  } catch {
    return false
  }
}
