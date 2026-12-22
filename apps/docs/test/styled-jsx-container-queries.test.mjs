// Compiles components with the Babel configuration of this app and checks that
// styled-jsx keeps container queries (styled-jsx-container-queries.js).
import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

const appDir = join(dirname(fileURLToPath(import.meta.url)), "..")
const widgetsDir = join(appDir, "../../packages/widgets/src")
const require = createRequire(join(appDir, "package.json"))
// The copy of Babel that compiles this site: the one babel-loader loads.
// (@docusaurus/core itself resolves another major version.)
const requireFrom = (resolve, name) =>
  createRequire(resolve(`${name}/package.json`))
const core = requireFrom(require.resolve, "@docusaurus/core")
const bundler = requireFrom(core.resolve, "@docusaurus/bundler")
const babel = requireFrom(bundler.resolve, "babel-loader")("@babel/core")
const { restore } = require("./styled-jsx-container-queries.js")

function compile(source, filename) {
  return babel.transformSync(source, {
    filename,
    configFile: join(appDir, "babel.config.js"),
    babelrc: false,
    caller: {
      name: "styled-jsx-container-queries-test",
      supportsStaticESM: true,
    },
  }).code
}

// Every at-rule of the compiled CSS, with the text between its name and "{".
function atRules(code, name) {
  return [...code.matchAll(new RegExp(`@${name}([^{]*)\\{`, "g"))].map(
    (match) => match[1]
  )
}

test("a container query keeps all of its rules inside its block", () => {
  const code = compile(
    `export function Demo() {
      return (
        <div className="layout">
          <label>x</label>
          <style jsx>{\`
            .layout { container-type: inline-size; display: grid; }
            @container (max-width: 360px) {
              .layout { gap: 0.25rem; }
              label { grid-column: 1 / -1; }
            }
            @container   (min-width: 640px) {
              .layout { grid-template-columns: 1fr 1fr; }
            }
            @media (min-width: 640px) {
              .layout { gap: 1rem; }
            }
          \`}</style>
        </div>
      )
    }`,
    join(appDir, "src/demo.jsx")
  )
  assert.doesNotMatch(code, /styled-jsx-container-/)
  assert.deepEqual(atRules(code, "container"), [
    " (max-width: 360px)",
    " (min-width: 640px)",
  ])
  const narrow = code.match(/@container \(max-width: 360px\)\{(.*?\})\}/)
  assert.ok(narrow, "the narrow block is a valid @container rule")
  assert.match(
    narrow[1],
    /^\.layout\.jsx-\d+\{gap:0\.25rem;\}label\.jsx-\d+\{grid-column:1 \/ -1;\}$/
  )
  assert.match(
    code,
    /@container \(min-width: 640px\)\{\.layout\.jsx-\d+\{grid-template-columns:1fr 1fr;\}\}/
  )
  assert.match(
    code,
    /@media \(min-width:640px\)\{\.layout\.jsx-\d+\{gap:1rem;\}\}/
  )
  // Outside the blocks, label gets no grid-column rule.
  const outside = code.replace(/@container[^{]*\{(?:[^{}]*\{[^{}]*\})*\}/g, "")
  assert.doesNotMatch(outside, /label\.jsx-\d+\{grid-column/)
})

test("a comment that mentions @container stays a comment", () => {
  const code = compile(
    `export function Demo() {
      return (
        <div className="layout">
          <label>x</label>
          <style jsx>{\`
            /* Two columns from 640px, see the @container rule below. */
            .layout { container-type: inline-size; display: grid; }
            @container (min-width: 640px) {
              .layout { grid-template-columns: 1fr 1fr; }
            }
            label { color: red; }
          \`}</style>
        </div>
      )
    }`,
    join(appDir, "src/demo-comment.jsx")
  )
  assert.doesNotMatch(code, /styled-jsx-container-/)
  assert.deepEqual(atRules(code, "container"), [" (min-width: 640px)"])
  assert.match(
    code,
    /\.layout\.jsx-\d+\{container-type:inline-size;display:grid;\}/
  )
  assert.match(
    code,
    /@container \(min-width: 640px\)\{\.layout\.jsx-\d+\{grid-template-columns:1fr 1fr;\}\}/
  )
  assert.match(code, /label\.jsx-\d+\{color:red;\}/)
})

test("a quoted string that mentions @container stays as written", () => {
  const code = compile(
    `export function Demo() {
      return (
        <div className="layout">
          <label>x</label>
          <style jsx>{\`
            .layout { container-type: inline-size; display: grid; }
            .layout::before { content: "@container  wide   (min-width: 1px) {"; }
            .layout::after { content: '@container (x) {'; }
            @container (min-width: 640px) {
              .layout { grid-template-columns: 1fr 1fr; }
            }
          \`}</style>
        </div>
      )
    }`,
    join(appDir, "src/demo-string.jsx")
  )
  assert.doesNotMatch(code, /styled-jsx-container-/)
  // Both strings keep their spaces, and only the real rule is a container query.
  assert.ok(
    code.includes('content:\\"@container  wide   (min-width: 1px) {\\";'),
    "the double-quoted string is unchanged"
  )
  assert.ok(
    code.includes("content:'@container (x) {';"),
    "the single-quoted string is unchanged"
  )
  assert.match(
    code,
    /@container \(min-width: 640px\)\{\.layout\.jsx-\d+\{grid-template-columns:1fr 1fr;\}\}/
  )
  assert.equal(
    code.replace(/content:(\\"|')@container[^;]*;/g, "").match(/@container/g)
      ?.length,
    1
  )
})

test("restore leaves text without a hidden prelude unchanged", () => {
  const css = ".a{b:c}@media (min-width:1px){.a{b:d}}"
  assert.equal(restore(css), css)
})

test("every widget that uses a container query compiles to valid rules", () => {
  const files = readdirSync(widgetsDir).filter(
    (name) =>
      name.endsWith(".tsx") &&
      readFileSync(join(widgetsDir, name), "utf8").includes("@container")
  )
  for (const name of files) {
    const source = readFileSync(join(widgetsDir, name), "utf8")
    // Rules outside <style jsx>, such as comments, are not CSS.
    const blocks = [
      ...source.matchAll(/<style jsx[^>]*>\{`([\s\S]*?)`\}<\/style>/g),
    ]
    const expected = blocks
      .map((block) => block[1].replace(/\/\*[\s\S]*?\*\//g, ""))
      .reduce(
        (count, css) => count + (css.match(/@container\b/g) ?? []).length,
        0
      )
    const code = compile(source, join(widgetsDir, name))
    const preludes = atRules(code, "container")
    assert.equal(
      preludes.length,
      expected,
      `${name}: number of @container rules`
    )
    for (const prelude of preludes) {
      assert.match(
        prelude,
        /^ \((min|max)-width: \d+px\)$/,
        `${name}: ${prelude}`
      )
    }
    assert.doesNotMatch(code, /styled-jsx-container-/, name)
  }
})
