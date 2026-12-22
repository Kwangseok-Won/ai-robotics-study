// Keep the ESM runtime out of the app bundles. The worker and all five
// unmodified core assets resolve their imports relative to this directory.
import { copyFile, mkdir, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { readNumpyWheel, wheelDirectory } from "./pyodide-wheel.mjs"

const numpy = await readNumpyWheel()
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
for (const name of ["python-downloads.mjs", "python-packages.mjs"]) {
  await copyFile(
    new URL("../src/" + name, import.meta.url),
    join(directory, name)
  )
}
await writeFile(join(directory, numpy.name), numpy.bytes)
await copyFile(
  join(wheelDirectory, "pyodide-notices.txt"),
  join(directory, "pyodide-notices.txt")
)
