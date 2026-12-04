import MDXComponents from "@theme-original/MDXComponents"
import { Planar3RArm } from "@workspace/widgets/planar-3r-arm"

// Interactive widgets are global MDX components, so lessons need no import lines
// and the same MDX file also renders in apps/web.
export default {
  ...MDXComponents,
  Planar3RArm,
}
