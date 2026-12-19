import assert from "node:assert/strict"
import test from "node:test"
import { Linter } from "eslint"
import { config } from "@workspace/eslint-config/base"

test("accepts named parameters in a TypeScript function type", () => {
  const issues = new Linter().verify(
    "export type Label = (value: string) => string",
    config,
    { filename: "src/label.ts" }
  )
  assert.deepEqual(issues, [])
})

test("checks TSX and reports an unused variable exactly once", () => {
  const issues = new Linter().verify(
    `const unused: number = 1
     export const View = () => <span>Test</span>`,
    config,
    { filename: "src/view.tsx" }
  )
  assert.deepEqual(
    issues.map(({ ruleId }) => ruleId),
    ["@typescript-eslint/no-unused-vars"]
  )
})
