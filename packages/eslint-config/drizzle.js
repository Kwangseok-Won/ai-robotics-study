import { createRequire } from "node:module"
import babelParser from "@babel/eslint-parser"
import drizzle from "eslint-plugin-drizzle"

const require = createRequire(import.meta.url)
const options = { drizzleObjectName: ["db", "tx"] }

// Standalone so the UI preset's only-warn plugin cannot downgrade these errors.
/** @type {import("eslint").Linter.Config[]} */
export const config = [
  {
    files: ["src/db/**/*.{js,ts}"],
    languageOptions: {
      parser: babelParser,
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {
          presets: [require.resolve("@babel/preset-typescript")],
        },
      },
    },
    plugins: { drizzle },
    rules: {
      "drizzle/enforce-delete-with-where": ["error", options],
      "drizzle/enforce-update-with-where": ["error", options],
    },
  },
]
