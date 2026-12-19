import { globalIgnores } from "eslint/config"
import { nextJsConfig } from "@workspace/eslint-config/next-js"

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...nextJsConfig,
  // Unmodified npm loaders copied into the static assets before dev/build.
  globalIgnores([
    "public/mujoco/mujoco.js",
    "public/pyodide/pyodide.mjs",
    "public/pyodide/pyodide.asm.mjs",
  ]),
]
