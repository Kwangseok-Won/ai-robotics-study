// Keep the ESM runtime out of the app bundles. The worker and all five
// unmodified core assets resolve their imports relative to this directory.
import { copyFile, mkdir } from "node:fs/promises"
import { join } from "node:path"

const directory = join(process.argv[2], "pyodide")
await mkdir(directory, { recursive: true })
for (const name of [
  "pyodide.mjs",
  "pyodide.asm.mjs",
  "pyodide.asm.wasm",
  "python_stdlib.zip",
  "pyodide-lock.json",
]) {
  await copyFile(
    new URL(import.meta.resolve("pyodide/" + name)),
    join(directory, name)
  )
}
await copyFile(
  new URL("../src/python-worker.mjs", import.meta.url),
  join(directory, "worker.mjs")
)
await copyFile(
  new URL("../../../third_party/pyodide/pyodide-notices.txt", import.meta.url),
  join(directory, "pyodide-notices.txt")
)
