import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"

const cli = fileURLToPath(new URL("./preview.mjs", import.meta.url))
const repository = "example/study"
const manifest = '{"name":"fixture","private":true,"version":"0.0.1"}\n'

function preview(t, { tag, message }) {
  const home = mkdtempSync(join(tmpdir(), "release-test-"))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  const cwd = join(home, "source")
  const out = join(home, "preview")
  // Keep Git identity, credentials and runner configuration out of the fixture.
  const env = { PATH: process.env.PATH, HOME: home, GIT_ALLOW_PROTOCOL: "file" }
  const git = (...args) =>
    execFileSync("git", args, { cwd, env, encoding: "utf8" }).trim()
  execFileSync("git", ["init", "-q", "-b", "main", cwd], { env })
  git("config", "user.name", "Test")
  git("config", "user.email", "test@example.org")
  const source = join(cwd, "package.json")
  writeFileSync(source, manifest)
  git("add", "package.json")
  if (tag) {
    git("commit", "-qm", "feat: previous feature")
    git("tag", tag)
    // Simulate a CI checkout where the tested SHA is ahead of local main.
    git("switch", "-q", "--detach")
  }
  if (message) git("commit", "--allow-empty", "-qm", message)
  if (!tag) git("switch", "-q", "--detach")
  const sha = git("rev-parse", "HEAD")
  const refs = git("show-ref")
  execFileSync(process.execPath, [cli, out], {
    cwd,
    stdio: "pipe",
    env: {
      ...env,
      GITHUB_REPOSITORY: repository,
      GITHUB_ACTIONS: "true",
      GITHUB_REF: "refs/pull/123/merge",
    },
  })
  assert.equal(git("rev-parse", "HEAD"), sha)
  assert.equal(git("rev-parse", "--abbrev-ref", "HEAD"), "HEAD")
  assert.equal(git("show-ref"), refs)
  assert.equal(git("status", "--porcelain"), "")
  assert.equal(readFileSync(source, "utf8"), manifest)
  return { out, sha }
}

for (const candidate of [
  { message: "feat: first lesson", version: "1.0.0" },
  { tag: "v1.2.3", message: "fix: repair search", version: "1.2.4" },
]) {
  test(`previews v${candidate.version} from detached HEAD without changing the source`, (t) => {
    const { out, sha } = preview(t, candidate)
    const read = (file) => readFileSync(join(out, file), "utf8")
    const link = `https://github.com/${repository}/commit/${sha}`
    assert.deepEqual(JSON.parse(read("package.json")), {
      name: "ai-robotics-study",
      private: true,
      gitHead: sha,
      version: candidate.version,
    })
    const notes = read("CHANGELOG.md")
    assert.ok(notes.includes(candidate.message.split(": ")[1]))
    assert.ok(notes.includes(link))
    assert.doesNotMatch(notes, /previous feature/)
    assert.ok(read("README.md").includes(`v${candidate.version}`))
    assert.ok(read("README.md").includes(link))
  })
}

test("an already released HEAD produces no preview", (t) => {
  const { out } = preview(t, { tag: "v1.2.3" })
  assert.equal(existsSync(out), false)
})
