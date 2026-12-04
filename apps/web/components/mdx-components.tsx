import type { MDXComponents } from "mdx/types"
import Link from "next/link"

import { Planar3RArm } from "@workspace/widgets/planar-3r-arm"

/** Components available to every lesson without import lines (same set as apps/docs). */
export const mdxComponents: MDXComponents = {
  Planar3RArm: (props: React.ComponentProps<typeof Planar3RArm>) => (
    <div className="not-prose">
      <Planar3RArm {...props} />
    </div>
  ),
  a: ({ href = "", children, ...props }) =>
    href.startsWith("/") ? (
      <Link href={href} {...props}>
        {children}
      </Link>
    ) : (
      <a href={href} target="_blank" rel="noreferrer" {...props}>
        {children}
      </a>
    ),
}
