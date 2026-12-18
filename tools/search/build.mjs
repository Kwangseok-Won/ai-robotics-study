// Run before each site's build/dev server. The browser fetches this file only
// when needed, instead of receiving all lesson text inside every HTML page.
import { mkdirSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { join } from "node:path"
import { buildSearchIndex } from "../../packages/widgets/src/search-index.mjs"

const lessons = fileURLToPath(
  new URL("../../content/lessons/", import.meta.url)
)
const output = process.argv[2]
const sections = buildSearchIndex(lessons)
mkdirSync(output, { recursive: true })
writeFileSync(join(output, "lesson-search.json"), JSON.stringify(sections))
console.log(`Indexed ${sections.length} lesson sections in ${output}`)
