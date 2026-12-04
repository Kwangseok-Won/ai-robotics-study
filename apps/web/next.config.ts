import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: [
    "@workspace/ui",
    "@workspace/widgets",
    "@workspace/kinematics",
  ],
  // MathJax reads its own package.json at run time, which breaks when it is bundled.
  serverExternalPackages: ["rehype-mathjax", "mathjax-full"],
  // Agent rules live in the repository's root AGENTS.md only; stop `next dev`
  // from writing apps/web/AGENTS.md.
  agentRules: false,
}

export default nextConfig
