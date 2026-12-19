import { build } from "esbuild"
import { cp, mkdir, readFile, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const require = createRequire(import.meta.url)
const out = join(process.argv[2], "twin")
const babylon = dirname(require.resolve("@babylonjs/core/package.json"))
const cesium = dirname(require.resolve("cesium/package.json"))

await mkdir(out, { recursive: true })
const notices = await Promise.all(
  [
    join(babylon, "NOTICE.md"),
    join(babylon, "license.md"),
    join(cesium, "LICENSE.md"),
  ].map((path) => readFile(path, "utf8"))
)
await writeFile(join(out, "notices.txt"), notices.join("\n\n"))

// Preserve Cesium's relative asset and worker URLs. The ESM distribution
// infers its base from import.meta.url and needs no global token or path.
for (const file of ["index.js", "Assets", "Workers", "ThirdParty", "Widgets"]) {
  await cp(join(cesium, "Build", "Cesium", file), join(out, "cesium", file), {
    recursive: true,
  })
}

for (const engine of ["babylon", "cesium"]) {
  const entry = new URL(`../src/twin-${engine}.ts`, import.meta.url)
  await build({
    entryPoints: [fileURLToPath(entry)],
    outfile: join(out, engine + ".js"),
    platform: "browser",
    format: "esm",
    target: "es2022",
    bundle: true,
    minify: true,
    banner: {
      js:
        engine === "cesium"
          ? "import * as Cesium from './cesium/index.js'"
          : "/*! Babylon.js, bundled and minified. See notices.txt. */",
    },
  })
}
