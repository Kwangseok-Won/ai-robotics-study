import type { NextConfig } from "next"

// GitHub Pages build (.github/workflows/pages.yml): STATIC_EXPORT=1 writes plain
// HTML, CSS and JS to apps/web/out, and BASE_PATH is the site's path there
// (/ai-robotics-study). Without them `next dev`, `next build` and `next start`
// work as before.
const staticExport = process.env.STATIC_EXPORT === "1"

const nextConfig: NextConfig = {
  output: staticExport ? "export" : undefined,
  basePath: process.env.BASE_PATH ?? "",
  // Each page becomes <path>/index.html, which GitHub Pages serves at <path>/.
  trailingSlash: staticExport,
  transpilePackages: [
    "@workspace/ui",
    "@workspace/widgets",
    "@workspace/kinematics",
    "@workspace/display",
  ],
  // MathJax reads its own package.json at run time, which breaks when it is bundled.
  serverExternalPackages: ["rehype-mathjax", "mathjax-full"],
  // Agent rules live in the repository's root AGENTS.md only; stop `next dev`
  // from writing apps/web/AGENTS.md.
  agentRules: false,
}

export default nextConfig
