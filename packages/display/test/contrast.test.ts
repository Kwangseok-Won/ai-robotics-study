/**
 * Contrast of both lesson sites over the whole brightness range of each theme.
 *
 * The stylesheets are read as the browser reads them: the token blocks of
 * packages/ui (shadcn/ui), the lesson typography of apps/web, Infima and the
 * Docusaurus overrides of apps/docs, and every widget module. For each whole
 * percent the brightness formulas are evaluated, the colours converted to 8-bit sRGB
 * and compared with the WCAG 2 contrast ratio: 4.5:1 for text, 3:1 for the strokes
 * and fills of the widgets (WCAG 1.4.3 and 1.4.11).
 *
 * CONTRAST_TABLE=1 pnpm --filter @workspace/display test prints the lowest ratios.
 */

import { readFileSync, readdirSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import {
  composite,
  contrastRatio,
  relativeLuminance,
  quantize,
  toHex,
  type Rgba,
} from "../src/color"
import {
  BRIGHTNESS,
  THEME_NAMES,
  brightnessToCss,
  type ThemeName,
} from "../src/index"
import {
  Scope,
  cascade,
  declarationsFor,
  evalColor,
  isColorValue,
  parseRules,
  type Rule,
} from "./css"

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..")
const read = (path: string) => readFileSync(join(ROOT, path), "utf8")

/** Infima, from the Docusaurus packages that apps/docs installs. */
function readInfima(): string {
  const fromDocs = createRequire(join(ROOT, "apps/docs/package.json"))
  const preset = fromDocs.resolve("@docusaurus/preset-classic/package.json")
  const theme = createRequire(preset).resolve(
    "@docusaurus/theme-classic/package.json"
  )
  const css = createRequire(theme).resolve(
    "infima/dist/css/default/default.css"
  )
  return readFileSync(css, "utf8")
}

/** prose-neutral of @tailwindcss/typography, as packages/ui installs it. */
function proseNeutral(): Record<string, string> {
  const fromUi = createRequire(join(ROOT, "packages/ui/package.json"))
  const styles = fromUi("@tailwindcss/typography/src/styles.js") as {
    neutral: { css: Record<string, string> }
  }
  return styles.neutral.css
}

const study = parseRules(read("packages/display/src/study.css"))
function studyTokens(theme: ThemeName, dark: string) {
  return cascade(
    declarationsFor(study, ":root"),
    theme === "light" ? NONE : declarationsFor(study, dark),
    declarationsFor(study, `:root[data-palette="${theme}"]`)
  )
}

const globals = parseRules(read("packages/ui/src/styles/globals.css"))
const lessonCss = parseRules(read("apps/web/app/lessons/lesson.css"))
const infima = parseRules(readInfima())
const custom = parseRules(read("apps/docs/src/css/custom.css"))
const WIDGET_DIR = "packages/widgets/src"
const widgets = readdirSync(join(ROOT, WIDGET_DIR))
  .filter((name) => name.endsWith(".module.css"))
  .sort()
  .map((name) => ({ name, rules: parseRules(read(`${WIDGET_DIR}/${name}`)) }))

const NONE = new Map<string, string>()
const DARK_ROOT = [":global(.dark) .root", ':global([data-theme="dark"]) .root']
const TEXT = 4.5
const GRAPHIC = 3

function percents(theme: ThemeName): number[] {
  const { min, max } = BRIGHTNESS[theme]
  return Array.from({ length: max - min + 1 }, (_, i) => min + i)
}

/**
 * The inline style that the <head> script puts on <html>. The other theme's value
 * is set as well, to show that it changes nothing.
 */
function inlineStyle(
  theme: ThemeName,
  percent: number,
  other: "min" | "max" = "min"
): Map<string, string> {
  const otherTheme: ThemeName = theme === "light" ? "dark" : "light"
  return new Map([
    [BRIGHTNESS[theme].cssVariable, brightnessToCss(percent)],
    [
      BRIGHTNESS[otherTheme].cssVariable,
      brightnessToCss(BRIGHTNESS[otherTheme][other]),
    ],
  ])
}

type Site = "web" | "docs"

interface Page {
  site: Site
  theme: ThemeName
  percent: number
  /** Custom properties of <html>. */
  root: Scope
  /** Custom properties around the lesson text and the widgets. */
  content: Scope
}

function webPage(
  theme: ThemeName,
  percent: number,
  other: "min" | "max" = "min"
): Page {
  const dark = theme !== "light"
  const root = new Scope(
    cascade(
      declarationsFor(globals, ":root"),
      dark ? declarationsFor(globals, ".dark") : NONE,
      declarationsFor(globals, `:root[data-palette="${theme}"]`),
      studyTokens(theme, ":root.dark"),
      inlineStyle(theme, percent, other)
    )
  )
  // .dark .lesson is more specific than .lesson; both beat the typography
  // plugin, whose rules sit in a cascade layer.
  const content = new Scope(
    cascade(
      declarationsFor(lessonCss, ".lesson"),
      dark ? declarationsFor(lessonCss, ".dark .lesson") : NONE,
      declarationsFor(lessonCss, `:root[data-palette="${theme}"] .lesson`)
    ),
    root
  )
  return { site: "web", theme, percent, root, content }
}

function docsPage(
  theme: ThemeName,
  percent: number,
  other: "min" | "max" = "min"
): Page {
  const dark = theme !== "light"
  // Infima sits in a cascade layer; custom.css does not, so it wins.
  const root = new Scope(
    cascade(
      declarationsFor(infima, ":root"),
      dark ? declarationsFor(infima, 'html[data-theme="dark"]') : NONE,
      declarationsFor(custom, ":root"),
      dark ? declarationsFor(custom, '[data-theme="dark"]') : NONE,
      declarationsFor(custom, `:root[data-palette="${theme}"]`),
      studyTokens(theme, ':root[data-theme="dark"]'),
      inlineStyle(theme, percent, other)
    )
  )
  return { site: "docs", theme, percent, root, content: root }
}

const PAGES: Record<Site, typeof webPage> = { web: webPage, docs: docsPage }

/** Problems found while evaluating, reported together at the end of a test. */
type Issues = string[]

function where(page: Page): string {
  return `${page.site} ${page.theme} ${page.percent} %`
}

function colorOf(
  page: Page,
  scope: Scope,
  name: string,
  issues: Issues,
  current?: Rgba
): Rgba {
  const text = scope.require(name)
  const value = evalColor(text, current)
  if (!value.inGamut) {
    issues.push(`${where(page)}: ${name} = ${text} is outside sRGB`)
  }
  return value.rgba
}

/** The page background, and the colour of the lesson text on it. */
function basics(page: Page, issues: Issues): { background: Rgba; text: Rgba } {
  const web = page.site === "web"
  const background = colorOf(
    page,
    page.root,
    web ? "--background" : "--ifm-background-color",
    issues
  )
  if (background.alpha < 1) {
    issues.push(`${where(page)}: the page background is not opaque`)
  }
  const text = colorOf(
    page,
    page.content,
    web ? "--tw-prose-body" : "--ifm-font-color-base",
    issues
  )
  return { background, text }
}

interface Pair {
  name: string
  ratio: number
  min: number
}

/** A colour, or a translucent one composited over the page background. */
type Surface = string | { over: string }

function pairsOf(
  page: Page,
  list: readonly (readonly [string, string, Surface])[],
  issues: Issues
): Pair[] {
  const { background } = basics(page, issues)
  return list.map(([name, fg, bg]) => {
    const fill =
      typeof bg === "string"
        ? colorOf(page, page.content, bg, issues)
        : composite(colorOf(page, page.content, bg.over, issues), background)
    const solid = fill.alpha < 1 ? composite(fill, background) : fill
    return {
      name,
      ratio: contrastRatio(colorOf(page, page.content, fg, issues), solid),
      min: TEXT,
    }
  })
}

/* --------------------------------- Pairs ---------------------------------- */

const WEB_TEXT = [
  ["page text", "--foreground", "--background"],
  ["muted text (header, contents)", "--muted-foreground", "--background"],
  ["active lesson link", "--foreground", "--muted"],
  ["card", "--card-foreground", "--card"],
  ["popover", "--popover-foreground", "--popover"],
  ["popover hint", "--muted-foreground", "--popover"],
  ["pressed toggle", "--popover-foreground", "--muted"],
  ["primary button", "--primary-foreground", "--primary"],
  ["secondary badge", "--secondary-foreground", "--secondary"],
  ["accent", "--accent-foreground", "--accent"],
  ["sidebar", "--sidebar-foreground", "--sidebar"],
  ["sidebar accent", "--sidebar-accent-foreground", "--sidebar-accent"],
  ...[
    "body",
    "headings",
    "lead",
    "links",
    "bold",
    "counters",
    "quotes",
    "captions",
    "kbd",
    "code",
  ].map(
    (name) => [`lesson ${name}`, `--tw-prose-${name}`, "--background"] as const
  ),
] as const satisfies readonly (readonly [string, string, Surface])[]

const ADMONITIONS = [
  "primary",
  "secondary",
  "success",
  "info",
  "warning",
  "danger",
] as const

const DOCS_TEXT = [
  ["page text", "--ifm-font-color-base", "--ifm-background-color"],
  ["links", "--ifm-link-color", "--ifm-background-color"],
  ["secondary text", "--ifm-font-color-secondary", "--ifm-background-color"],
  ["table of contents", "--ifm-toc-link-color", "--ifm-background-color"],
  ["sidebar menu", "--ifm-menu-color", "--ifm-background-color"],
  [
    "active menu item",
    "--ifm-menu-color-active",
    { over: "--ifm-menu-color-background-active" },
  ],
  ["blockquotes", "--ifm-blockquote-color", "--ifm-background-color"],
  ["inline code", "--ifm-font-color-base", { over: "--ifm-code-background" }],
  [
    "table stripes",
    "--ifm-font-color-base",
    { over: "--ifm-table-stripe-background" },
  ],
  [
    "breadcrumbs",
    "--ifm-breadcrumb-color-active",
    { over: "--ifm-breadcrumb-item-background-active" },
  ],
  ["navbar", "--ifm-navbar-link-color", "--ifm-navbar-background-color"],
  ["navbar active link", "--ifm-link-color", "--ifm-navbar-background-color"],
  ["dropdown", "--ifm-dropdown-link-color", "--ifm-dropdown-background-color"],
  [
    "dropdown hint",
    "--ifm-font-color-secondary",
    "--ifm-dropdown-background-color",
  ],
  ["footer", "--ifm-font-color-base", "--ifm-footer-background-color"],
  ["footer links", "--ifm-footer-link-color", "--ifm-footer-background-color"],
  ...ADMONITIONS.map(
    (type) =>
      [
        `admonition ${type}`,
        `--ifm-color-${type}-contrast-foreground`,
        `--ifm-color-${type}-contrast-background`,
      ] as const
  ),
] as const satisfies readonly (readonly [string, string, Surface])[]

/** Lesson callouts of apps/web: 8 % of the callout colour over the page. */
function calloutPairs(page: Page, issues: Issues): Pair[] {
  const { background, text } = basics(page, issues)
  const base = declarationsFor(lessonCss, ".lesson .callout")
  const fill = base.get("background")!
  const kinds = lessonCss.filter((rule) =>
    rule.selectors.some((s) => s.startsWith(".lesson .callout"))
  )
  return kinds
    .filter((rule) => rule.declarations.has("--callout"))
    .map((rule) => {
      const scope = new Scope(rule.declarations, page.content)
      const tint = evalColor(scope.substitute(fill)).rgba
      return {
        name: `callout ${rule.selectors.join(", ")}`,
        ratio: contrastRatio(text, composite(tint, background)),
        min: TEXT,
      }
    })
}

/** Inline code inside Docusaurus admonitions: a translucent highlight. */
function admonitionCodePairs(page: Page, issues: Issues): Pair[] {
  return ADMONITIONS.map((type) => {
    const alert = new Scope(
      declarationsFor(infima, `.alert--${type}`),
      page.content
    )
    const background = colorOf(
      page,
      alert,
      "--ifm-alert-background-color",
      issues
    )
    const highlight = colorOf(
      page,
      alert,
      "--ifm-alert-background-color-highlight",
      issues
    )
    const text = colorOf(page, alert, "--ifm-alert-foreground-color", issues)
    return {
      name: `code in admonition ${type}`,
      ratio: contrastRatio(text, composite(highlight, background)),
      min: TEXT,
    }
  })
}

const BACKGROUND_SUFFIXES = ["-surface", "-border", "-faint", "-bg"]
const TEXT_SUFFIXES = ["-text", "-muted"]

/**
 * A module whose .root sets no background is used on the same element as the .root
 * of this module (the robot vision widgets), so it starts from these declarations.
 */
const SHARED_ROOT = "exp-widgets.module.css"

/**
 * Translucent SVG fills and the colours drawn over them, the fills listed from the
 * bottom up. In the pinhole camera's top view the ray and the axis of camera 1 and
 * the chosen corner cross the floor area in view, and the corner also lies on the
 * cube's footprint, which sits on that floor area.
 */
const DRAWN_OVER: Record<string, { fills: string[]; colors: string[] }[]> = {
  "vision-widgets.module.css": [
    { fills: [".floor"], colors: ["--vis-cam1", "--vis-point"] },
    { fills: [".floor", ".cubeFloor"], colors: ["--vis-cam1", "--vis-point"] },
  ],
  // The YOLO arm's top view: the arm, the estimate and the true points lie on the
  // table, and most of them also on the part of the table the camera sees.
  "detect-and-reach.module.css": [
    { fills: [".table"], colors: ["--ya-arm", "--ya-estimate", "--ya-truth"] },
    {
      fills: [".table", ".seen"],
      colors: ["--ya-arm", "--ya-estimate", "--ya-truth"],
    },
  ],
}

/**
 * Labels drawn on opaque chips over a picture that does not change with the theme
 * (the YOLO boxes over the camera image): the text fill of one rule on the fill of
 * each chip rule, 4.5:1 in both themes.
 */
const CHIPS: Record<string, { text: string; chips: string[] }[]> = {
  "detect-and-reach.module.css": [
    { text: ".chipText", chips: [".chip", ".chipPicked"] },
  ],
}

/** .root declarations of a module in the page's theme. */
function rootDeclarations(
  rules: Rule[],
  theme: ThemeName
): Map<string, string> {
  return cascade(
    declarationsFor(rules, ".root"),
    theme !== "light" ? declarationsFor(rules, ...DARK_ROOT) : NONE
  )
}

/**
 * Every colour of every widget module against the widget's own surface: text
 * colours (-text, -muted) and currentColor text on each tinted background at
 * 4.5:1, the other colours (strokes and fills) at 3:1.
 */
function widgetPairs(page: Page, issues: Issues): Pair[] {
  const { background, text } = basics(page, issues)
  const pairs: Pair[] = []
  const shared = widgets.find((w) => w.name === SHARED_ROOT)
  if (!shared) throw new Error(`${SHARED_ROOT} is missing`)
  for (const { name: file, rules } of widgets) {
    const own = rootDeclarations(rules, page.theme)
    const declared = own.has("background")
      ? own
      : cascade(rootDeclarations(shared.rules, page.theme), own)
    const scope = new Scope(declared, page.content)
    // undefined for anything that is not a colour (sizes, gradients, none).
    const color = (value: string) => {
      try {
        return evalColor(scope.substitute(value), text)
      } catch {
        return undefined
      }
    }
    if (file === "mujoco-experiment.module.css") {
      const field = (end: string) =>
        relativeLuminance(
          colorOf(page, scope, "--mj-field-" + end + "-bg", issues)
        )
      if (field("peak") <= field("floor"))
        issues.push(
          where(page) + ": the Gaussian peak must be brighter than its floor"
        )
    }
    const rootFill = color(declared.get("background") ?? "transparent")
    if (!rootFill) throw new Error(`${file}: .root background is not a colour`)
    const surface = composite(rootFill.rgba, background)
    pairs.push({
      name: `${file} text`,
      ratio: contrastRatio(text, surface),
      min: TEXT,
    })
    for (const [name, value] of declared) {
      if (!name.startsWith("--")) continue
      if (BACKGROUND_SUFFIXES.some((s) => name.endsWith(s))) continue
      const fg = color(value)
      if (!fg) continue
      if (!fg.inGamut) {
        issues.push(`${where(page)}: ${file} ${name} is outside sRGB`)
      }
      pairs.push({
        name: `${file} ${name}`,
        ratio: contrastRatio(fg.rgba, surface),
        min: TEXT_SUFFIXES.some((s) => name.endsWith(s)) ? TEXT : GRAPHIC,
      })
    }
    for (const { fills, colors } of DRAWN_OVER[file] ?? []) {
      let under = surface
      for (const selector of fills) {
        const fill = color(declarationsFor(rules, selector).get("fill") ?? "")
        if (!fill) throw new Error(`${file}: ${selector} has no fill colour`)
        under = composite(fill.rgba, under)
      }
      for (const name of colors) {
        const fg = color(declared.get(name) ?? "")
        if (!fg) throw new Error(`${file}: ${name} is not a colour`)
        pairs.push({
          name: `${file} ${name} over ${fills.join(" and ")}`,
          ratio: contrastRatio(fg.rgba, under),
          min: GRAPHIC,
        })
      }
    }
    for (const { text: textRule, chips } of CHIPS[file] ?? []) {
      const ink = color(declarationsFor(rules, textRule).get("fill") ?? "")
      if (!ink) throw new Error(`${file}: ${textRule} has no fill colour`)
      for (const selector of chips) {
        const fill = color(declarationsFor(rules, selector).get("fill") ?? "")
        if (!fill) throw new Error(`${file}: ${selector} has no fill colour`)
        if (fill.rgba.alpha < 1 || ink.rgba.alpha < 1) {
          issues.push(`${where(page)}: ${file} ${selector} is not opaque`)
        }
        pairs.push({
          name: `${file} ${textRule} on ${selector}`,
          ratio: contrastRatio(ink.rgba, fill.rgba),
          min: TEXT,
        })
      }
    }
    // Tinted backgrounds such as pressed buttons, with currentColor text.
    for (const rule of rules) {
      const fill = rule.declarations.get("background")
      if (!fill || rule.selectors.includes(".root")) continue
      const tint = color(fill)
      if (!tint || tint.rgba.alpha === 0) continue
      pairs.push({
        name: `${file} text on ${rule.selectors.join(", ")}`,
        ratio: contrastRatio(text, composite(tint.rgba, surface)),
        min: TEXT,
      })
    }
  }
  return pairs
}

function allPairs(page: Page, issues: Issues): Pair[] {
  const text =
    page.site === "web"
      ? [...pairsOf(page, WEB_TEXT, issues), ...calloutPairs(page, issues)]
      : [
          ...pairsOf(page, DOCS_TEXT, issues),
          ...admonitionCodePairs(page, issues),
        ]
  const pairs = [...text, ...widgetPairs(page, issues)]
  const paint = (role: string) =>
    colorOf(page, page.root, "--study-" + role, issues)
  const surfaces = ["bg", "panel", "soft"].map(paint)
  const roles = [
    "ink",
    "muted",
    "accent",
    "line",
    "blue",
    "green",
    "cyan",
    "violet",
    "pink",
    "orange",
    "yellow",
    "red",
  ]
  for (const role of roles) {
    const ink = paint(role)
    const fills = [...surfaces]
    if (roles.indexOf(role) >= 4) fills.push(paint(role + "-soft"))
    pairs.push({
      name: "study " + role,
      ratio: Math.min(...fills.map((fill) => contrastRatio(ink, fill))),
      min: role === "line" ? GRAPHIC : TEXT,
    })
  }
  pairs.push({
    name: "study selected control",
    ratio: contrastRatio(paint("on-accent"), paint("accent")),
    min: TEXT,
  })
  return pairs
}

/* --------------------------------- Tests ---------------------------------- */

describe.each(["web", "docs"] as const)("%s", (site) => {
  it.each(THEME_NAMES)(
    "keeps every %s pair readable at every brightness",
    (theme) => {
      const issues: Issues = []
      for (const percent of percents(theme)) {
        const page = PAGES[site](theme, percent)
        for (const pair of allPairs(page, issues)) {
          if (pair.ratio < pair.min) {
            issues.push(
              `${where(page)}: ${pair.name} ${pair.ratio.toFixed(2)} < ${pair.min}`
            )
          }
        }
      }
      expect(issues).toEqual([])
    }
  )

  it.each(THEME_NAMES)(
    "ignores the brightness of the other theme in %s",
    (theme) => {
      for (const percent of [BRIGHTNESS[theme].min, BRIGHTNESS[theme].max]) {
        const a = allPairs(PAGES[site](theme, percent, "min"), [])
        const b = allPairs(PAGES[site](theme, percent, "max"), [])
        expect(a).toEqual(b)
      }
    }
  )
})

/** 8-bit colour as it reaches the screen, composited over an opaque canvas. */
function screenHex(color: Rgba, canvas: Rgba): string {
  return toHex(quantize(color.alpha < 1 ? composite(color, canvas) : color))
}

const WHITE: Rgba = { r: 1, g: 1, b: 1, alpha: 1 }
/** Chrome's canvas under color-scheme: dark. */
const DARK_CANVAS: Rgba = { r: 18 / 255, g: 18 / 255, b: 18 / 255, alpha: 1 }

/** The colour tokens of packages/ui before the brightness setting: shadcn/ui neutral. */
const SHADCN_NEUTRAL = parseRules(`
:root {
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0);
  --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.97 0 0);
  --secondary-foreground: oklch(0.205 0 0);
  --muted: oklch(0.97 0 0);
  --muted-foreground: oklch(0.556 0 0);
  --accent: oklch(0.97 0 0);
  --accent-foreground: oklch(0.205 0 0);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(0.922 0 0);
  --input: oklch(0.922 0 0);
  --ring: oklch(0.708 0 0);
  --chart-1: oklch(0.87 0 0);
  --chart-2: oklch(0.556 0 0);
  --chart-3: oklch(0.439 0 0);
  --chart-4: oklch(0.371 0 0);
  --chart-5: oklch(0.269 0 0);
  --sidebar: oklch(0.985 0 0);
  --sidebar-foreground: oklch(0.145 0 0);
  --sidebar-primary: oklch(0.205 0 0);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.97 0 0);
  --sidebar-accent-foreground: oklch(0.205 0 0);
  --sidebar-border: oklch(0.922 0 0);
  --sidebar-ring: oklch(0.708 0 0);
}
.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --card: oklch(0.205 0 0);
  --card-foreground: oklch(0.985 0 0);
  --popover: oklch(0.205 0 0);
  --popover-foreground: oklch(0.985 0 0);
  --primary: oklch(0.922 0 0);
  --primary-foreground: oklch(0.205 0 0);
  --secondary: oklch(0.269 0 0);
  --secondary-foreground: oklch(0.985 0 0);
  --muted: oklch(0.269 0 0);
  --muted-foreground: oklch(0.708 0 0);
  --accent: oklch(0.269 0 0);
  --accent-foreground: oklch(0.985 0 0);
  --destructive: oklch(0.704 0.191 22.216);
  --border: oklch(1 0 0 / 10%);
  --input: oklch(1 0 0 / 15%);
  --ring: oklch(0.556 0 0);
  --chart-1: oklch(0.87 0 0);
  --chart-2: oklch(0.556 0 0);
  --chart-3: oklch(0.439 0 0);
  --chart-4: oklch(0.371 0 0);
  --chart-5: oklch(0.269 0 0);
  --sidebar: oklch(0.205 0 0);
  --sidebar-foreground: oklch(0.985 0 0);
  --sidebar-primary: oklch(0.488 0.243 264.376);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.269 0 0);
  --sidebar-accent-foreground: oklch(0.985 0 0);
  --sidebar-border: oklch(1 0 0 / 10%);
  --sidebar-ring: oklch(0.556 0 0);
}
`)

/** The colours apps/docs set itself before the brightness setting. */
const ORIGINAL = ["light", "dark"] as const
const DOCS_BEFORE: Record<(typeof ORIGINAL)[number], Map<string, string>> = {
  light: new Map([["--ifm-color-primary", "#2563eb"]]),
  dark: new Map([["--ifm-color-primary", "#60a5fa"]]),
}

/** Colour-valued custom properties among the declarations, as the scope sees them. */
function colorNames(declared: Map<string, string>, scope: Scope): string[] {
  return [...declared.keys()].filter((name) => {
    if (!name.startsWith("--")) return false
    try {
      return isColorValue(scope.require(name))
    } catch {
      return false
    }
  })
}

describe("at 100 % each theme keeps its original colours", () => {
  it.each(ORIGINAL)("web, %s", (theme) => {
    const page = webPage(theme, 100)
    const canvas = theme === "light" ? WHITE : DARK_CANVAS
    const before = new Scope(
      cascade(
        declarationsFor(SHADCN_NEUTRAL, ":root"),
        theme === "dark" ? declarationsFor(SHADCN_NEUTRAL, ".dark") : NONE
      )
    )
    const prose = proseNeutral()
    const mismatches: string[] = []
    const compare = (name: string, now: string, then: string) => {
      const a = screenHex(evalColor(now).rgba, canvas)
      const b = screenHex(evalColor(then).rgba, canvas)
      if (a !== b) mismatches.push(`${name}: ${a} instead of ${b}`)
    }
    const declared = cascade(
      declarationsFor(globals, ":root"),
      theme === "dark" ? declarationsFor(globals, ".dark") : NONE
    )
    for (const name of colorNames(declared, page.root)) {
      compare(name, page.root.require(name), before.require(name))
    }
    for (const name of colorNames(
      declarationsFor(lessonCss, ".lesson"),
      page.content
    )) {
      // prose-neutral, or its prose-invert values in the dark theme.
      const key =
        theme === "dark"
          ? name.replace("--tw-prose-", "--tw-prose-invert-")
          : name
      compare(name, page.content.require(name), prose[key]!)
    }
    expect(mismatches).toEqual([])
  })

  it.each(ORIGINAL)("docs, %s", (theme) => {
    const page = docsPage(theme, 100)
    const canvas = theme === "light" ? WHITE : DARK_CANVAS
    const before = new Scope(
      cascade(
        declarationsFor(infima, ":root"),
        theme === "dark"
          ? declarationsFor(infima, 'html[data-theme="dark"]')
          : NONE,
        DOCS_BEFORE[theme]
      )
    )
    const declared = cascade(
      declarationsFor(custom, ":root"),
      theme === "dark" ? declarationsFor(custom, '[data-theme="dark"]') : NONE
    )
    const mismatches: string[] = []
    for (const name of colorNames(declared, page.root)) {
      if (name.startsWith("--ifm-color-primary-")) continue // fixed shades
      if (name === "--docusaurus-highlighted-code-line-bg") continue
      const a = screenHex(evalColor(page.root.require(name)).rgba, canvas)
      const b = screenHex(evalColor(before.require(name)).rgba, canvas)
      if (a !== b) mismatches.push(`${name}: ${a} instead of ${b}`)
    }
    expect(mismatches).toEqual([])
  })
})

describe("theme blocks", () => {
  // The dark blocks are unlayered like the light ones, so a colour set only in the
  // light block would also win in the dark theme.
  it.each([
    ["globals.css", globals, ":root", ".dark"],
    ["custom.css", custom, ":root", '[data-theme="dark"]'],
  ] as const)(
    "%s sets every light colour again for the dark theme",
    (_, rules, light, dark) => {
      const scope = new Scope(declarationsFor(rules, light))
      const lightNames = colorNames(declarationsFor(rules, light), scope)
      const darkNames = new Set(declarationsFor(rules, dark).keys())
      expect(lightNames.filter((name) => !darkNames.has(name))).toEqual([])
    }
  )
})

if (process.env.CONTRAST_TABLE) {
  describe("table", () => {
    it("prints the lowest ratios", () => {
      const rows: string[] = []
      for (const site of ["web", "docs"] as const) {
        for (const theme of THEME_NAMES) {
          const { min, max, default: fallback } = BRIGHTNESS[theme]
          for (const percent of new Set([min, fallback, max])) {
            const pairs = allPairs(PAGES[site](theme, percent), [])
            const lowest = (limit: number) =>
              pairs
                .filter((p) => p.min === limit)
                .reduce((a, b) => (b.ratio < a.ratio ? b : a))
            const text = lowest(TEXT)
            const graphic = lowest(GRAPHIC)
            rows.push(
              `| ${site} | ${theme} | ${percent} % | ${text.ratio.toFixed(2)} (${text.name}) | ${graphic.ratio.toFixed(2)} (${graphic.name}) |`
            )
          }
        }
      }
      console.log(
        [
          "| site | theme | brightness | lowest text | lowest graphic |",
          "| --- | --- | --- | --- | --- |",
          ...rows,
        ].join("\n")
      )
    })
  })
}
