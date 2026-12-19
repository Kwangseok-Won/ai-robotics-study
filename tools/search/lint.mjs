import { readFile } from "node:fs/promises"
import { Spectral } from "@stoplight/spectral-core"
import { oas } from "@stoplight/spectral-rulesets"

// The API export is self-contained. Use the bundled OAS rules directly.
const spectral = new Spectral()
spectral.setRuleset(oas)
const contract = JSON.parse(
  await readFile(new URL("./openapi.json", import.meta.url), "utf8")
)
const results = await spectral.run(contract)
for (const { code, message, path, severity } of results) {
  console.log(`${code} at ${path.join(".")}: ${message}`)
  // Spectral uses 0 for errors and 1 for warnings.
  if (severity <= 1) process.exitCode = 1
}
if (!results.length) console.log("No OpenAPI issues found.")
