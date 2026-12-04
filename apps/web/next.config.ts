import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: [
    "@workspace/ui",
    "@workspace/widgets",
    "@workspace/kinematics",
  ],
  // MathJax reads its own package.json at run time, which breaks when it is bundled.
  serverExternalPackages: ["rehype-mathjax", "mathjax-full"],
}

export default nextConfig
