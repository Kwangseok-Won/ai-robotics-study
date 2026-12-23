// The physics engine is part of the bundles, which carry no licence texts. Serve them next to
// the site.
import { copyFile, mkdir } from "node:fs/promises"
import { join } from "node:path"

const directory = join(process.argv[2], "rapier")
await mkdir(directory, { recursive: true })
await copyFile(
  new URL("../../../third_party/rapier/rapier-notices.txt", import.meta.url),
  join(directory, "rapier-notices.txt")
)
