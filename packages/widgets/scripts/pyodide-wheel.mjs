import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"
import { createRequire } from "node:module"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const lock = createRequire(import.meta.url)("pyodide/pyodide-lock.json")
export const wheelDirectory = fileURLToPath(
  new URL("../../../third_party/pyodide/", import.meta.url)
)

// Fail before publishing or executing a wheel from a different Pyodide build.
export async function readNumpyWheel() {
  const { file_name: name, sha256, depends } = lock.packages.numpy
  if (depends.length || !/^numpy-[\w.-]+\.whl$/.test(name))
    throw new Error("Expected a standalone NumPy wheel in pyodide-lock.json")
  const bytes = await readFile(join(wheelDirectory, name))
  if (createHash("sha256").update(bytes).digest("hex") !== sha256)
    throw new Error(`SHA-256 mismatch for ${name} in pyodide-lock.json`)
  return { name, bytes }
}
