import assert from "node:assert/strict"
import test from "node:test"
import { Linter } from "eslint"
import { config } from "@workspace/eslint-config/drizzle"

function lint(code, filename = "src/db/lessons.ts") {
  return new Linter().verify(code, config, { filename })
}

test("flags unfiltered Drizzle deletes and updates as errors", () => {
  const issues = lint("db.delete(lessons); tx.update(lessons).set(values)")
  assert.deepEqual(
    issues.map(({ ruleId, severity }) => [ruleId, severity]),
    [
      ["drizzle/enforce-delete-with-where", 2],
      ["drizzle/enforce-update-with-where", 2],
    ]
  )
})

test("allows filtered queries and leaves unrelated code alone", () => {
  assert.deepEqual(
    lint(`
      const id: number = 1
      db.delete(lessons).where(eq(lessons.id, id))
      tx.update(lessons).set(values).where(eq(lessons.id, id))
      cache.delete(id)
    `),
    []
  )
  assert.deepEqual(lint("db.delete(key)", "src/cache.js"), [])
})
