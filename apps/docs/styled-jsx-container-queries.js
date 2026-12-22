// Container queries for styled-jsx in the Docusaurus build (README section 1.4).
//
// styled-jsx/babel 5.1.6 scopes CSS with stylis 3, which predates container
// queries. It reads "@container (min-width: 640px) { .a {} .b {} }" as a selector:
// the first rule ends up in an invalid at-rule that browsers drop, and the other
// rules apply at every width. Next.js compiles styled-jsx with SWC, which keeps
// container queries, so apps/web needs none of this.
//
// cssPlugin, a styled-jsx plugin, runs before stylis and hides each @container
// prelude in an @media rule, which stylis scopes correctly. babelPlugin runs after
// styled-jsx/babel and restores the prelude in the compiled CSS strings.
"use strict"

const MARK = "styled-jsx-container-"
const PLACEHOLDER = "%%styled-jsx-placeholder"

function encode(prelude) {
  return Buffer.from(prelude, "utf8").toString("hex")
}

function decode(hex) {
  return Buffer.from(hex, "hex").toString("utf8")
}

// A comment, a quoted string or an @container prelude. Comments and strings are
// matched first and kept, so "@container" inside them is never taken for a rule:
// the prelude pattern would otherwise rewrite the text of a string such as
// content: "@container (x) {", or run on past the end of a comment to the next "{".
// A string match has no capture group, so cssPlugin returns it unchanged.
const COMMENT_OR_PRELUDE =
  /\/\*[\s\S]*?\*\/|"(?:[^"\\\n]|\\[\s\S])*"|'(?:[^'\\\n]|\\[\s\S])*'|@container\b([^{};]*)\{/g

// A prelude with a ${...} placeholder stays as it is: styled-jsx fills the
// placeholders after stylis, and it would not find one inside the hex text.
function cssPlugin(css) {
  return css.replace(COMMENT_OR_PRELUDE, (match, prelude) => {
    if (prelude === undefined) return match
    const text = prelude.trim().replace(/\s+/g, " ")
    if (!text || text.includes(PLACEHOLDER)) return match
    return `@media ${MARK}${encode(text)}{`
  })
}

const HIDDEN = new RegExp(`@media\\s*${MARK}([0-9a-f]+)`, "g")

function restore(text) {
  return text.replace(HIDDEN, (_, hex) => `@container ${decode(hex)}`)
}

function babelPlugin() {
  return {
    name: "styled-jsx-container-queries",
    visitor: {
      Program: {
        // styled-jsx/babel has written every CSS string by the time the
        // traversal leaves the program.
        exit(program) {
          program.traverse({
            StringLiteral(path) {
              if (!path.node.value.includes(MARK)) return
              path.node.value = restore(path.node.value)
              delete path.node.extra
            },
            TemplateElement(path) {
              const { raw, cooked } = path.node.value
              if (!raw.includes(MARK)) return
              path.node.value = {
                raw: restore(raw),
                cooked: cooked == null ? cooked : restore(cooked),
              }
            },
          })
        },
      },
    },
  }
}

module.exports = cssPlugin
module.exports.babelPlugin = babelPlugin
module.exports.restore = restore
