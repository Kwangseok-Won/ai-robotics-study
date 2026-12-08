/**
 * The widgets' static HTML must match what the browser renders, or React reports a
 * hydration mismatch. The browser's JavaScript engine may return other last bits
 * than Node's from the Math functions that ECMAScript lets engines approximate, so
 * these tests render every widget as the server does, once with Node's Math and
 * again with those functions a few units in the last place (ULPs) off. The SVG must
 * stay the same, and so must every tag and attribute of the HTML. The text outside
 * the SVG is left out: a widget shows round-off values such as 2.2e-16 at full
 * precision, and those follow the last bits (HANDOFF.md, next step 37).
 *
 * Vite compiles these files without the styled-jsx transform that both apps run.
 * A <style jsx> block therefore renders as a plain <style> element here, and React
 * warns "Received `true` for a non-boolean attribute `jsx`". The SVG numbers do not
 * depend on the transform. A value put into a block can change the class name that
 * styled-jsx adds to the elements, which these renders do not show, so the last
 * test requires that no block in src puts a value in.
 */
import { readdirSync, readFileSync } from "node:fs"
import type { ComponentType, ReactElement } from "react"
import { describe, expect, it, vi } from "vitest"

import { SVG_DECIMALS } from "../src/svg-number"

/** The widgets that draw SVG, by the names the lessons use. */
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

/** The other widgets the lessons use, rendered as a lesson renders them. */
const DRAWS_NO_SVG: Record<string, () => Promise<ReactElement>> = {
  TextbookFigure: async () => {
    const { TextbookFigure } = await import("../src/textbook-figure")
    return <TextbookFigure number="2.13" />
  },
  YoloArmScenes: async () => {
    const { YoloArmScenes } = await import("../src/detect-and-reach")
    return <YoloArmScenes />
  },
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
        // ECMAScript fixes the result of pow(x, 0) and of most calls whose arguments
        // are all zero, infinite or NaN, such as cos(0) and exp(-Infinity). Those
        // calls keep their results; so do the few of them that it lets engines
        // approximate, such as atan(Infinity) and acos(0). Every other call can move,
        // including hypot(x, 0, z), unless its result is zero or infinite (nudge).
        if (
          args.every((a) => a === 0 || !Number.isFinite(a)) ||
          (fn === "pow" && args[1] === 0)
        )
          return result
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

/** Every tag of the HTML with its attributes, without the text between tags. */
const tags = (html: string) => html.match(/<[^>]*>/g) ?? []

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
    expect(values.length).toBeGreaterThan(0)
    const long = values.filter(({ value }) =>
      (value.match(NUMBER) ?? []).some((number) => !plain.test(number))
    )
    expect(long).toEqual([])
  })

  it.each(ENGINES)(
    "writes the same SVG and attributes when the Math results differ ($name)",
    async (engine) => {
      const native = await render(name, null)
      const other = await render(name, engine)
      // The simulation reached the widget's math, and changed nothing in its SVG or
      // in any tag of its HTML.
      expect(other.changed).toBeGreaterThan(0)
      expect(svgParts(other.html)).toEqual(svgParts(native.html))
      expect(tags(other.html)).toEqual(tags(native.html))
    }
  )
})

describe("WIDGETS", () => {
  // Every widget a lesson can use is a global MDX component of both apps. One that
  // draws SVG joins WIDGETS, so that the tests above check it; the others join
  // DRAWS_NO_SVG.
  const REGISTRIES: Record<string, string> = {
    "apps/web": "../../../apps/web/components/mdx-components.tsx",
    "apps/docs": "../../../apps/docs/src/theme/MDXComponents.tsx",
  }
  const registered = (file: string) =>
    [
      ...readFileSync(new URL(file, import.meta.url), "utf8").matchAll(
        /import\s*\{([^}]*)\}\s*from\s*"@workspace\/widgets\/[\w-]+"/g
      ),
    ].flatMap((m) =>
      m[1]!
        .split(",")
        .map((name) => name.trim())
        .filter(Boolean)
    )

  it.each(Object.keys(REGISTRIES))(
    "lists every widget that %s registers",
    (app) => {
      expect(
        [...Object.keys(WIDGETS), ...Object.keys(DRAWS_NO_SVG)].sort()
      ).toEqual(registered(REGISTRIES[app]!).sort())
    }
  )

  it.each(Object.keys(DRAWS_NO_SVG))("%s draws no SVG", async (name) => {
    const { renderToString } = await import("react-dom/server")
    expect(renderToString(await DRAWS_NO_SVG[name]!())).not.toContain("<svg")
  })

  it("finds no value put into a styled-jsx block", () => {
    const src = new URL("../src/", import.meta.url)
    let blocks = 0
    for (const file of readdirSync(src).filter((f) => f.endsWith(".tsx"))) {
      const source = readFileSync(new URL(file, src), "utf8")
      for (const block of source.matchAll(
        /<style jsx[^>]*>\{`([\s\S]*?)`\}/g
      )) {
        blocks++
        expect(block[1], file).not.toContain("${")
      }
    }
    expect(blocks).toBeGreaterThan(0)
  })
})
