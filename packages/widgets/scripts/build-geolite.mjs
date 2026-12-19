import { build } from "esbuild"
import { readFile } from "node:fs/promises"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const here = (relative) => fileURLToPath(new URL(relative, import.meta.url))
const require = createRequire(import.meta.url)
const buffer = createRequire(require.resolve("buffer/"))
const license = (entry) => readFile(join(dirname(entry), "LICENSE"), "utf8")
const notices = await Promise.all([
  readFile(here("../../../third_party/maxmind-test/LICENSE-MIT"), "utf8"),
  license(require.resolve("mmdb-lib/package.json")),
  license(require.resolve("zod/package.json")),
  license(require.resolve("buffer/")),
  license(buffer.resolve("ieee754")),
  license(buffer.resolve("base64-js")),
])

// A single same-origin worker includes only the three synthetic test databases.
// Selecting a local file never changes the request URL.
await build({
  entryPoints: [here("../src/geolite-worker.mjs")],
  outfile: join(process.argv[2], "geolite", "worker.js"),
  platform: "browser",
  target: "es2022",
  bundle: true,
  minify: true,
  loader: { ".mmdb": "binary" },
  inject: [here("./geolite-buffer.mjs")],
  banner: {
    js:
      "/*! MaxMind-DB test files, Copyright (c) 2013-2026 MaxMind, Inc.\n" +
      notices.join("\n") +
      "*/",
  },
})
