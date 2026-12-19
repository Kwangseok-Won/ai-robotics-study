import { execFileSync } from "node:child_process"
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { Writable } from "node:stream"
import { fileURLToPath, pathToFileURL } from "node:url"
import semanticRelease from "semantic-release"
import config from "../../release.config.mjs"

const repository =
  process.env.GITHUB_REPOSITORY || "Kwangseok-Won/ai-robotics-study"
const repositoryUrl = `https://github.com/${repository}.git`
const bump = fileURLToPath(
  import.meta.resolve("bump-everywhere/scripts/bump-npm-version.sh")
)
// Some semantic-release Git subprocesses inherit the CLI environment directly.
process.env.GIT_ALLOW_PROTOCOL = "file"
const env = {
  PATH: process.env.PATH,
  HOME: process.env.HOME,
  GIT_ALLOW_PROTOCOL: "file",
}

function git(cwd, ...args) {
  return execFileSync("git", args, { cwd, env, encoding: "utf8" }).trim()
}

async function preview(temp) {
  const root = process.cwd()
  const out = process.argv[2]
    ? resolve(process.argv[2])
    : join(root, "release-preview")
  if (existsSync(out)) throw new Error(`Choose a new output directory: ${out}`)
  if (git(root, "rev-parse", "--is-shallow-repository") !== "false") {
    throw new Error("Release previews require full history and tags.")
  }
  const sha = git(root, "rev-parse", "HEAD")
  const mirror = join(temp, "mirror.git")
  const work = join(temp, "work")
  // semantic-release fetches refs and checks push access even in dry-run mode.
  // Keep its Git traffic local while retaining GitHub links in the notes.
  git(root, "clone", "-q", "--bare", "--no-hardlinks", ".", mirror)
  git(mirror, "update-ref", "refs/heads/main", sha)
  git(temp, "clone", "-q", "--no-checkout", "-b", "main", mirror, work)
  git(
    work,
    "config",
    `url.${pathToFileURL(mirror).href}.insteadOf`,
    repositoryUrl
  )
  const result = await semanticRelease(
    { ...config, dryRun: true, ci: false, repositoryUrl },
    {
      cwd: work,
      env,
      // The dry-run CLI prints "Published release" even when it does not publish.
      stdout: new Writable({
        write(_chunk, _encoding, done) {
          done()
        },
      }),
    }
  )
  if (!result) {
    console.log("No new release candidate.")
    return
  }

  const { version, gitTag, gitHead, notes } = result.nextRelease
  if (
    gitHead !== sha ||
    gitTag !== `v${version}` ||
    !/^\d+\.\d+\.\d+$/.test(version)
  ) {
    throw new Error("Expected a stable vX.Y.Z candidate at HEAD.")
  }
  // bump-everywhere expects numeric tags. Only expose the selected version
  // and a private site manifest, never the workspace or a remote token.
  const site = join(temp, "site")
  git(temp, "init", "-q", site)
  git(site, "fetch", "-q", "--no-tags", "--depth=1", mirror, sha)
  git(site, "tag", "--no-sign", version, sha)
  const manifest = join(site, "package.json")
  writeFileSync(
    manifest,
    JSON.stringify({ name: "ai-robotics-study", private: true, gitHead })
  )
  execFileSync("bash", [bump], { cwd: site, env })
  const data = readFileSync(manifest, "utf8")
  if (JSON.parse(data).version !== version) throw new Error("Version mismatch.")

  mkdirSync(out)
  writeFileSync(join(out, "package.json"), data)
  writeFileSync(join(out, "CHANGELOG.md"), notes.trim() + "\n")
  writeFileSync(
    join(out, "README.md"),
    `# AI 로보틱스 학습 자료 ${gitTag}

[소스](https://github.com/${repository}/tree/${gitHead}) · [커밋](https://github.com/${repository}/commit/${gitHead}) · [변경 내역](CHANGELOG.md)

\`ai-robotics-study.tar.gz\`를 빈 \`ai-robotics-study\` 폴더에 풉니다. 상위 폴더에서
\`python -m http.server 8000 --bind 127.0.0.1\`을 실행하고 아래 주소를 엽니다.

- [Next.js](http://127.0.0.1:8000/ai-robotics-study/lessons/)
- [Docusaurus](http://127.0.0.1:8000/ai-robotics-study/docusaurus/lessons/)
`
  )
  console.log(`Prepared ${gitTag} for ${sha} in ${out}`)
}

const temp = mkdtempSync(join(tmpdir(), "site-plan-"))
try {
  await preview(temp)
} finally {
  rmSync(temp, { recursive: true, force: true })
}
