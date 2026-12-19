import { createRequire } from "node:module"
import path from "node:path"
import { themes as prismThemes } from "prism-react-renderer"
import type { Config, LoadContext, Plugin } from "@docusaurus/types"
import type * as Preset from "@docusaurus/preset-classic"
import { displayInlineScript } from "@workspace/display"
import remarkMath from "remark-math"
import { buildPreviewIndex } from "@workspace/widgets/preview-index"
import { withLessonMath } from "@workspace/widgets/rehype-lesson-math"
import { remarkLessonCode } from "@workspace/widgets/remark-lesson-code"
import { remarkLessonData } from "@workspace/widgets/remark-lesson-data"
import {
  remarkLessonHeadings,
  rehypeLessonAliases,
} from "@workspace/widgets/remark-lesson-headings"
import { remarkLessonFigures } from "@workspace/widgets/remark-lesson-figures"
import rehypeMathjax from "rehype-mathjax/svg"

// Lessons live in content/lessons at the repository root and are shared with apps/web.
// GitHub Pages (.github/workflows/pages.yml) serves this build under
// /ai-robotics-study/docusaurus/ (DOCS_BASE_URL) next to the Next.js site
// (NEXTJS_URL). Local builds keep "/" and leave the cross link out.
const nextjsUrl = process.env.NEXTJS_URL

// Theme and brightness are shared with the Next.js site (packages/display). The
// script in <head> runs before Docusaurus's own colour-mode script in <body>: it
// applies the stored brightness and copies the shared theme choice into
// Docusaurus's key ("theme" plus the site's storage namespace).
function displaySettings({ siteStorage }: LoadContext): Plugin {
  return {
    name: "display-settings",
    injectHtmlTags() {
      return {
        headTags: [
          {
            tagName: "script",
            innerHTML: displayInlineScript(
              siteStorage.type === "localStorage"
                ? { docusaurusThemeKey: `theme${siteStorage.namespace}` }
                : {}
            ),
          },
        ],
      }
    },
  }
}

// Rebuild the local link summaries on content changes in development too.
function lessonPreviews({ siteDir }: LoadContext): Plugin {
  const directory = path.resolve(siteDir, "../../content/lessons")
  return {
    name: "lesson-previews",
    getPathsToWatch: () => [path.join(directory, "*.{md,mdx}")],
    loadContent: async () => buildPreviewIndex(directory),
    async contentLoaded({ content, actions }) {
      actions.setGlobalData(content)
    },
  }
}

// MathJax CSS. rehype-mathjax ends every document that has math with a <style>
// element holding the CSS of its SVG output. In a lesson that element is part of
// the React tree, and the HTML minifier of the production build (swc, minifyCss)
// rewrites its text in the static HTML only, so the client render no longer
// matches and React reports a hydration mismatch (#418) on every page with math.
// The lessons are therefore compiled without that element, and the same CSS goes
// once into <head> of every page, outside the React tree. The CSS of the SVG output
// covers every MathJax element whatever the formulas, so one rendering serves all
// pages; rehypeMathjaxWithoutStyle checks this on every document it compiles.
type MathjaxTransform = ReturnType<typeof rehypeMathjax>
type HastRoot = Parameters<MathjaxTransform>[0]
type HastFile = Parameters<MathjaxTransform>[1]

function styleText(node: HastRoot["children"][number] | undefined) {
  if (node?.type !== "element" || node.tagName !== "style") return undefined
  return node.children
    .map((child) => (child.type === "text" ? child.value : ""))
    .join("")
}

// Renders one formula with rehype-mathjax and keeps the CSS it appends.
function renderMathjaxCss(): string {
  const tree: HastRoot = {
    type: "root",
    children: [
      {
        type: "element",
        tagName: "code",
        properties: { className: ["language-math", "math-inline"] },
        children: [{ type: "text", value: "x" }],
      },
    ],
  }
  // rehype-mathjax uses the file only to report a formula it cannot render.
  const file = {
    message(reason: string) {
      throw new Error(`MathJax could not render the CSS probe: ${reason}`)
    },
  } as unknown as HastFile
  rehypeMathjax()(tree, file)
  const css = styleText(tree.children[tree.children.length - 1])
  if (css === undefined) {
    throw new Error("rehype-mathjax appended no <style> element to the probe")
  }
  return css
}

const mathjaxCss = renderMathjaxCss()

// rehype-mathjax (SVG output) without the <style> element it appends.
function rehypeMathjaxWithoutStyle() {
  const transform = withLessonMath(rehypeMathjax())
  return function (tree: HastRoot, file: HastFile) {
    const count = tree.children.length
    transform(tree, file)
    // Each formula is replaced by one element, so an extra child is the style sheet.
    if (tree.children.length === count) return
    if (styleText(tree.children[tree.children.length - 1]) !== mathjaxCss) {
      file.fail(
        "rehype-mathjax appended CSS that differs from the MathJax CSS in <head> (apps/docs/docusaurus.config.ts)"
      )
    }
    tree.children.pop()
  }
}

function mathjaxStyleSheet(): Plugin {
  return {
    name: "mathjax-style-sheet",
    injectHtmlTags() {
      return { headTags: [{ tagName: "style", innerHTML: mathjaxCss }] }
    },
  }
}

// styled-jsx (README section 1.4). Babel scopes <style jsx> blocks
// (babel.config.js), src/theme/Root.tsx writes their CSS into the static HTML,
// and src/styled-jsx-client.ts moves it into <head> before hydration. The registry
// of Root.tsx collects only the CSS of components that import the same copy of
// styled-jsx, but pnpm installs one copy per set of resolved peer dependencies
// (apps/docs and packages/widgets get different ones), so every import of
// styled-jsx in the bundle goes to the copy of this app.
const styledJsxDir = path.dirname(
  createRequire(import.meta.url).resolve("styled-jsx/package.json")
)

function styledJsx(): Plugin {
  return {
    name: "styled-jsx",
    configureWebpack() {
      return { resolve: { alias: { "styled-jsx": styledJsxDir } } }
    },
  }
}

const config: Config = {
  title: "AI 로보틱스 학습 노트",
  tagline: "Modern Robotics와 Deep Learning을 따라가는 학습 노트",
  favicon: "img/favicon.ico",

  customFields: {
    lessonOpenSearch: process.env.LESSON_SEARCH_BACKEND === "opensearch",
  },

  future: {
    v4: true,
    // Babel in place of SWC for JavaScript, for styled-jsx (babel.config.js).
    // The other Docusaurus Faster options stay on with v4.
    faster: { swcJsLoader: false },
  },

  url: "https://kwangseok-won.github.io",
  baseUrl: process.env.DOCS_BASE_URL ?? "/",
  // Every page is <path>/index.html; linking to <path>/ avoids a redirect on GitHub Pages.
  trailingSlash: true,
  organizationName: "Kwangseok-Won",
  projectName: "ai-robotics-study",

  onBrokenLinks: "throw",

  i18n: {
    defaultLocale: "ko",
    locales: ["ko"],
  },

  plugins: [displaySettings, mathjaxStyleSheet, styledJsx, lessonPreviews],
  clientModules: [
    "./src/fragment.mjs",
    "./src/display-sync.ts",
    "./src/styled-jsx-client.ts",
  ],

  presets: [
    [
      "classic",
      {
        docs: {
          path: "../../content/lessons",
          routeBasePath: "lessons",
          sidebarPath: "./sidebars.ts",
          beforeDefaultRemarkPlugins: [
            remarkLessonHeadings,
            remarkLessonFigures,
            remarkLessonCode,
            remarkLessonData,
          ],
          remarkPlugins: [remarkMath],
          rehypePlugins: [rehypeLessonAliases, rehypeMathjaxWithoutStyle],
        },
        blog: false,
        // Lesson SVGs need image URLs for both static markup and hover previews.
        svgr: false,
        theme: {
          customCss: "./src/css/custom.css",
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: "AI 로보틱스 학습 노트",
      items: [
        {
          type: "docSidebar",
          sidebarId: "lessons",
          position: "left",
          label: "수업",
        },
        // A plain link: the Next.js site is outside this app's baseUrl.
        ...(nextjsUrl
          ? [
              {
                type: "html" as const,
                position: "right" as const,
                value: `<a class="navbar__item navbar__link" href="${nextjsUrl}">Next.js 판</a>`,
              },
            ]
          : []),
        {
          href: "https://github.com/Kwangseok-Won/ai-robotics-study",
          label: "GitHub",
          position: "right",
        },
        // Brightness of the theme in use, next to the colour-mode button
        // (src/theme/NavbarItem/ComponentTypes.tsx).
        { type: "custom-brightness", position: "right" },
      ],
    },
    footer: {
      style: "light",
      copyright:
        "Docusaurus 비교용 빌드입니다. 수업 원문은 content/lessons에 있습니다.",
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ["matlab"],
    },
  } satisfies Preset.ThemeConfig,
}

export default config
