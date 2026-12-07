import { createRequire } from "node:module"
import path from "node:path"
import { themes as prismThemes } from "prism-react-renderer"
import type { Config, LoadContext, Plugin } from "@docusaurus/types"
import type * as Preset from "@docusaurus/preset-classic"
import { displayInlineScript } from "@workspace/display"
import remarkMath from "remark-math"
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

  plugins: [displaySettings, styledJsx],
  clientModules: ["./src/display-sync.ts", "./src/styled-jsx-client.ts"],

  presets: [
    [
      "classic",
      {
        docs: {
          path: "../../content/lessons",
          routeBasePath: "lessons",
          sidebarPath: "./sidebars.ts",
          remarkPlugins: [remarkMath],
          rehypePlugins: [rehypeMathjax],
        },
        blog: false,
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
