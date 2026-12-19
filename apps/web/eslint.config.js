import { globalIgnores } from "eslint/config"
import { nextJsConfig } from "@workspace/eslint-config/next-js"

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...nextJsConfig,
  // Generated worker bundle and unmodified npm loaders in the static assets.
  globalIgnores([
    "public/geolite/worker.js",
    "public/twin/**",
    "public/mujoco/mujoco.js",
    "public/pyodide/pyodide.mjs",
    "public/pyodide/pyodide.asm.mjs",
  ]),
]
