// Docusaurus compiles JavaScript and TypeScript with Babel when this file exists
// and future.faster.swcJsLoader is off (docusaurus.config.ts). The SWC loader that
// future.v4 turns on has no styled-jsx transform, so the CSS of <style jsx> blocks
// would apply to the whole page. styled-jsx/babel scopes it to its component, as
// the SWC transform of Next.js does in apps/web (README section 1.4).
// styled-jsx-container-queries.js keeps @container rules, which the stylis 3 inside
// styled-jsx/babel would break; test/styled-jsx-container-queries.test.mjs checks it.
const containerQueries = require.resolve("./styled-jsx-container-queries.js")

module.exports = {
  presets: [require.resolve("@docusaurus/core/lib/babel/preset")],
  plugins: [
    [require.resolve("styled-jsx/babel"), { plugins: [containerQueries] }],
    require(containerQueries).babelPlugin,
  ],
}
