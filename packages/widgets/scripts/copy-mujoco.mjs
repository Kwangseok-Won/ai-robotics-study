// Serve the unmodified single-threaded ESM loader next to the binary it resolves
// via import.meta.url. Do not bundle the Node branch of the loader into either app.
import { copyFile, mkdir } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const destination = join(process.argv[2], "mujoco")
await mkdir(destination, { recursive: true })
const assets = {
  "mujoco.js": import.meta.resolve("@mujoco/mujoco"),
  "mujoco.wasm": import.meta.resolve("@mujoco/mujoco/mujoco.wasm"),
  "mujoco-notices.txt": new URL(
    "../../../third_party/mujoco/mujoco-notices.txt",
    import.meta.url
  ),
}
for (const [name, source] of Object.entries(assets)) {
  await copyFile(fileURLToPath(source), join(destination, name))
}
