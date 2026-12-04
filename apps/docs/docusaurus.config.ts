import { themes as prismThemes } from "prism-react-renderer"
import type { Config } from "@docusaurus/types"
import type * as Preset from "@docusaurus/preset-classic"
import remarkMath from "remark-math"
import rehypeMathjax from "rehype-mathjax/svg"

// Lessons live in content/lessons at the repository root and are shared with apps/web.
// GitHub Pages (.github/workflows/pages.yml) serves this build under
// /ai-robotics-study/docusaurus/ (DOCS_BASE_URL) next to the Next.js site
// (NEXTJS_URL). Local builds keep "/" and leave the cross link out.
const nextjsUrl = process.env.NEXTJS_URL

const config: Config = {
  title: "AI 로보틱스 학습 노트",
  tagline: "Modern Robotics와 Deep Learning을 따라가는 학습 노트",
  favicon: "img/favicon.ico",

  future: {
    v4: true,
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
