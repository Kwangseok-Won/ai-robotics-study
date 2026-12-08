/**
 * The widgets' static HTML must match what the browser renders, or React reports a
 * hydration mismatch. The browser's JavaScript engine may return other last bits
 * than Node's from the Math functions that ECMAScript lets engines approximate, so
 * these tests render every widget as the server does, once with Node's Math and
 * again with those functions a few units in the last place (ULPs) off, and require
 * the same SVG.
 */
import { readdirSync, readFileSync } from "node:fs"
import type { ComponentType } from "react"
import { describe, expect, it, vi } from "vitest"

import { SVG_DECIMALS } from "../src/svg-number"

const WIDGETS: Record<string, () => Promise<ComponentType>> = {
  Planar3RArm: async () => (await import("../src/planar-3r-arm")).Planar3RArm,
  RotationExp: async () => (await import("../src/rotation-exp")).RotationExp,
  ScrewMotion: async () => (await import("../src/screw-motion")).ScrewMotion,
  PinholeCamera: async () =>
    (await import("../src/pinhole-camera")).PinholeCamera,
  EpipolarGeometry: async () =>
    (await import("../src/epipolar-geometry")).EpipolarGeometry,
  DetectAndReach: async () =>
    (await import("../src/detect-and-reach")).DetectAndReach,
  CSpaceTorus: async () => (await import("../src/cspace-torus")).CSpaceTorus,
  CSpaceDistanceMaps: async () =>
    (await import("../src/cspace-distance")).CSpaceDistanceMaps,
  CSpaceAStar: async () => (await import("../src/cspace-search")).CSpaceAStar,
}

/** The Math functions whose results ECMAScript lets each engine approximate. */
const APPROXIMATED = [
  "acos",
  "acosh",
  "asin",
  "asinh",
  "atan",
  "atan2",
  "atanh",
  "cbrt",
  "cos",
  "cosh",
  "exp",
  "expm1",
  "hypot",
  "log",
  "log10",
  "log1p",
  "log2",
  "pow",
  "sin",
  "sinh",
  "tan",
  "tanh",
] as const

type MathFunction = (...args: number[]) => number
const mathTable = Math as unknown as Record<string, MathFunction>

const f64 = new Float64Array(1)
const bits = new BigUint64Array(f64.buffer)

/** x with its magnitude moved by `ulps` units in the last place. */
function nudge(x: number, ulps: number): number {
  if (ulps === 0 || x === 0 || !Number.isFinite(x)) return x
  f64[0] = x
  bits[0] = bits[0]! + BigInt(ulps)
  return f64[0]!
}

/** Small deterministic generator (mulberry32), so a failure can be reproduced. */
function generator(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Engine {
  name: string
  /** A fresh source of the ULPs to add to each result. */
  offsets: () => () => number
}

const ENGINES: Engine[] = [
  { name: "every result 1 ULP larger", offsets: () => () => 1 },
  { name: "every result 1 ULP smaller", offsets: () => () => -1 },
  ...[1, 2, 3, 4, 5, 6].map((seed) => ({
    name: `random offsets of -2 to 2 ULPs, seed ${seed}`,
    offsets: () => {
      const random = generator(seed)
      return () => Math.floor(random() * 5) - 2
    },
  })),
]

/**
 * Server-renders one widget from freshly evaluated modules, so that constants the
 * modules compute when they load also see the current Math. Returns the HTML and
 * how many Math results were changed while loading and rendering.
 */
async function render(
  name: string,
  engine: Engine | null
): Promise<{ html: string; changed: number }> {
  vi.resetModules()
  const { renderToString } = await import("react-dom/server")
  const originals = new Map<string, MathFunction>()
  let changed = 0
  if (engine) {
    const ulps = engine.offsets()
    for (const fn of APPROXIMATED) {
      const original = mathTable[fn]!
      originals.set(fn, original)
      mathTable[fn] = (...args: number[]) => {
        const result = original(...args)
        // The special cases with a zero or infinite argument are exact everywhere.
        if (args.some((a) => a === 0 || !Number.isFinite(a))) return result
        const nudged = nudge(result, ulps())
        if (nudged !== result) changed++
        return nudged
      }
    }
  }
  try {
    const Widget = await WIDGETS[name]!()
    return { html: renderToString(<Widget />), changed }
  } finally {
    for (const [fn, original] of originals) mathTable[fn] = original
  }
}

const svgParts = (html: string) => html.match(/<svg[\s\S]*?<\/svg>/g) ?? []

/** A number in an attribute value, with its sign and exponent but without a unit. */
const NUMBER = /[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi

/** Attributes that hold coordinates, lengths or path data. */
const GEOMETRY = new Set([
  "x",
  "y",
  "x1",
  "y1",
  "x2",
  "y2",
  "cx",
  "cy",
  "r",
  "rx",
  "dy",
  "width",
  "height",
  "font-size",
  "stroke-width",
  "textLength",
  "points",
  "d",
  "viewBox",
  "transform",
])

function geometryValues(svg: string): { attribute: string; value: string }[] {
  const found: { attribute: string; value: string }[] = []
  for (const tag of svg.match(/<[a-zA-Z][^>]*>/g) ?? []) {
    for (const [, attribute, value] of tag.matchAll(/([\w:-]+)="([^"]*)"/g)) {
      if (GEOMETRY.has(attribute!))
        found.push({ attribute: attribute!, value: value! })
    }
  }
  return found
}

describe.each(Object.keys(WIDGETS))("%s", (name) => {
  it(`writes numbers with at most ${SVG_DECIMALS} decimals into SVG geometry attributes`, async () => {
    const { html } = await render(name, null)
    const svgs = svgParts(html)
    expect(svgs.length).toBeGreaterThan(0)
    const plain = new RegExp(`^-?\\d+(\\.\\d{1,${SVG_DECIMALS}})?$`)
    const values = svgs.flatMap(geometryValues)
    expect(values.length).toBeGreaterThan(10)
    const long = values.filter(({ value }) =>
      (value.match(NUMBER) ?? []).some((number) => !plain.test(number))
    )
    expect(long).toEqual([])
  })

  it.each(ENGINES)(
    "writes the same SVG when the Math results differ ($name)",
    async (engine) => {
      const native = await render(name, null)
      const other = await render(name, engine)
      // The simulation reached the widget's math, and changed nothing in its SVG.
      expect(other.changed).toBeGreaterThan(0)
      expect(svgParts(other.html)).toEqual(svgParts(native.html))
    }
  )
})

describe("WIDGETS", () => {
  // A new widget that draws SVG joins WIDGETS, so that the tests above check it. A
  // widget may draw through a shared module (cspace-shared.tsx draws the square of
  // the C-space widgets); a module that other modules import is checked through
  // the widgets that import it.
  const src = new URL("../src/", import.meta.url)
  const source = new Map(
    readdirSync(src)
      .filter((file) => file.endsWith(".tsx"))
      .map((file) => [file, readFileSync(new URL(file, src), "utf8")])
  )
  const imports = (file: string) =>
    [...source.get(file)!.matchAll(/from "\.\/([\w-]+)"/g)]
      .map((m) => `${m[1]}.tsx`)
      .filter((name) => source.has(name))
  const draws = (file: string, seen = new Set<string>()): boolean => {
    if (seen.has(file)) return false
    seen.add(file)
    return (
      source.get(file)!.includes("<svg") ||
      imports(file).some((name) => draws(name, seen))
    )
  }
  const shared = new Set([...source.keys()].flatMap(imports))
  const widgets = [...source.keys()].filter(
    (file) => draws(file) && !shared.has(file)
  )

  it("finds the widget modules that draw SVG", () => {
    expect(shared).toContain("cspace-shared.tsx")
    expect(widgets.length).toBeGreaterThanOrEqual(Object.keys(WIDGETS).length)
  })

  it.each(widgets)("names a component of %s", (file) => {
    const exported = [...source.get(file)!.matchAll(/^export function (\w+)/gm)]
    expect(
      exported.map((m) => m[1]).filter((name) => name! in WIDGETS)
    ).not.toEqual([])
  })
})
