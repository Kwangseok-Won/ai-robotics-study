import { ConventionalChangelog } from "conventional-changelog"
import conventionalCommits from "conventional-changelog-conventionalcommits"

// The private workspace version does not identify a published lesson site.
const changes = new ConventionalChangelog()
  .readPackage()
  .config(conventionalCommits())
  .tags({ prefix: "v", skipUnstable: true })
  .context({ version: "Unreleased" })

for await (const section of changes.write()) {
  process.stdout.write(section)
}
