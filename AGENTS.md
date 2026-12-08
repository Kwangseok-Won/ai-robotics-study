# AGENTS.md

Shared instructions for every coding agent in this repository: Claude Code (local and cloud), Codex (CLI, app and cloud) and Hermes. `CLAUDE.md` imports this file, so keep shared rules here and only Claude-specific notes in `CLAUDE.md`.

## Purpose

The learner has just started AI Robotics. This repository holds the study: notes, corrected lecture text, example code and generated learning material. The GitHub copy is `Kwangseok-Won/ai-robotics-study` (public, branch `main`), and cloud agents work on it.

The learner's words: "나는 초보 입문자이기 때문에 최대한 정확한 시각적 인터랙티브 실습자료와 함께 학습자료를 만들어줘야 한다". See [Learning material](#learning-material).

## Course material

- modernrobotics
  - https://modernrobotics.northwestern.edu/
  - https://hades.mech.northwestern.edu/
  - https://youtube.com/playlist?list=PLggLP4f-rq02vX0OQQ5vrCxbJrzamYDfx
- https://www.deeplearningbook.org/
  - https://github.com/janishar/mit-deep-learning-book-pdf, added by the learner on 2026-12-05 as core material next to the web edition: "https://www.deeplearningbook.org/ 과 더불어 https://github.com/janishar/mit-deep-learning-book-pdf 도 핵심 학습 자료로 취급". It holds Chrome prints of the web edition made in April 2017: 800 pages, where a viewer page is the printed page + 15 (the tablet file has no page numbers). Section, figure and equation numbers match the current web edition, but the page numbers differ after page 10 of chapter 1 (chapter 9 starts on page 330 there, 326 on the web), the wording predates later copyedits, and the web edition has since fixed errors that the PDF keeps. Keep citing the web edition and add the PDF page wherever a lesson sends the learner to a page; `content/lessons/sources.md` maps the pages cited so far and lists the errors in both..

### Robotics study sets

kinematics, MuJoCo, ROS 2, URDF, sensors and the Kalman filter, robot vision, human pose and motion estimation, SLAM, PID control, etc.

## Sources

- The course material above is the core. Build each topic on it first.
- Add supplementary material only from:
  - sites under the `.edu`, `.gov`, `.mil` and `.ac.kr` domains
  - arXiv: https://arxiv.org
  - English Wikipedia (https://en.wikipedia.org/), added by the learner on 2026-12-04: "학습자료를 제작할 때 영문 wikipedia.org도 참고한다". Read the article on each lesson's topic to its end, for example https://en.wikipedia.org/wiki/Kinematics for kinematics, and cite the revision you read with its `oldid` permanent link. On 2026-12-05 the learner added four computer vision articles as learning material ("학습 자료 추가"): Outline of computer vision, Pose (computer vision), Fundamental matrix (computer vision) and Feature (computer vision).
  - sites the learner added by name: DigiKey (https://www.digikey.com/, parts, datasheets and technical articles), the DigiKey YouTube channel (https://www.youtube.com/channel/UCclJCqMDAkyVGsm5oFOTXIQ), Jinyong Jeong's blog (https://jinyongjeong.github.io/about/, SLAM and robotics notes, added on 2026-12-04 as supplementary and terminology material) and Ultralytics (https://www.ultralytics.com/ with its docs at https://docs.ultralytics.com/, YOLO object detection models trained on COCO, added on 2026-12-06: "Robot Arm에 YOLO/COCO (https://www.ultralytics.com/)를 적용한 예제 제작"). digikey.com answers plain HTTP clients with a Cloudflare challenge (403), so open it in a browser. Ultralytics code and weights are AGPL-3.0: `apps/yolo-arm` downloads the weights into its gitignored `weights/` folder and checks their SHA-256, so never commit the weights. The example sets `YOLO_OFFLINE=1`, which stops Ultralytics' online checks and usage events; leave the learner's global Ultralytics settings alone.
- Reference only: on 2026-12-05 the learner named five computer vision pages "아래는 Computer Vision 관련 참고만 하는 자료": Stanford HAI (https://hai.stanford.edu/ai-definitions/what-is-computer-vision), IBM Think (https://www.ibm.com/think/topics/computer-vision), Microsoft Azure (https://azure.microsoft.com/en-us/resources/cloud-computing-dictionary/what-is-computer-vision/), AWS (https://aws.amazon.com/what-is/computer-vision/) and Intel (https://www.intel.com/content/www/us/en/learn/what-is-computer-vision.html). Read them only to cross-check definitions and examples against the core material and Wikipedia. Don't build a lesson on them or cite them as the basis of a claim; record their errors in the source list. www.intel.com answers curl with a 403, and a plain headless Chromium opens it.
- `content/lessons/sources.md` (a page on both sites) is the source list. The learner's words: "다른 .edu 자료로도 참고하여 학습 자료에 취합된 도메인은 다음 주제를 제작할 때에도 탐색하는 명단으로 관리한다". Search its domains first when preparing a topic, add every new domain a lesson cites with the course, semester, retrieval method and any errors found, and run `python tools/sources/check_sources.py`, which fails when a lesson cites a host the list lacks.
- When a course was offered in several semesters, use the most recent one whose materials are complete and correct: "모든 진도가 올라와 있으면서 내용이 정확한 것 중에서 가장 최근 학기 자료 위주로". Record a source's errors in the source list and carry only correct content into lessons.
- Papers found through ResearchGate (https://www.researchgate.net/) or ScienceDirect (https://www.sciencedirect.com/) may be used. If such a page can't be retrieved, follow [Retrieval fallback](#retrieval-fallback).
- Record the URL of every source, and the arXiv ID or DOI of every paper.
- If an environment's network policy blocks a source, report the blocked host instead of working around the policy.

### Retrieval fallback

When a page needs JavaScript, answers with a 403, a CAPTCHA, a bot wall or a login wall, first look for the same content on an allowed source: the arXiv version of a paper, or an author or lab page under `.edu` or `.ac.kr`. If there is none, try these in order:

1. A browser on the learner's PC through browser-harness (the default daemon is Edge, `BU_NAME=brave` is Brave). It renders JavaScript and uses the learner's own sessions.
2. OpenCode Browse (https://opencode.ai/product/browse): an MCP server and a Chromium extension that let Claude Code, Codex and other MCP clients use the learner's real browser with its tabs and logins. For a login, 2FA or payment it hands the tab back to the learner, who clicks Continue. The learner installs the extension first; the CLI is `npm install -g @opencode/browse && browse install`.
3. LangChain Deep Agents browser use (https://docs.langchain.com/oss/python/deepagents/browser-use, https://www.langchain.com/blog/browser-use-in-managed-deep-agents): give a deep agent browser tools. Stagehand (`StagehandMiddleware` from `langchain-stagehand`) drives a local Chrome or a Browserbase cloud browser (needs `BROWSERBASE_API_KEY`). Playwright MCP (`npx @playwright/mcp@latest`) can reuse a running Chromium through `PLAYWRIGHT_MCP_CDP_ENDPOINT`, for example `http://localhost:9222`. Managed Deep Agents in LangSmith adds `browser_handoff` for logins. Keep credentials out of prompts and tool inputs.
4. Hermes Bot Screen (https://hermes-agent.nousresearch.com/docs/user-guide/features/bot-screen): the learner takes over the bot's screen for the login, 2FA or CAPTCHA, then hands control back. It needs a Hermes gateway on a Linux host. The learner's Windows PC has no Bot Screen, so ask the learner first.
5. Browser Use Cloud browser with automatic CAPTCHA solving (https://docs.browser-use.com/cloud/browser/captcha-handling.md). It needs a Browser Use API key: `browser-harness auth login` on the PC, or a `BROWSER_USE_API_KEY` secret in a cloud environment. With browser-harness, start a cloud browser with `start_remote_daemon(name)`, open the page, and call `solve_captcha()` while a challenge is on screen.
6. OpenManus browser automation (https://github.com/FoundationAgents/OpenManus#browser-automation): OpenManus drives Browser Use CLI (`uvx browser-use --cli-mcp`) on a local browser or a Browser Use Cloud browser.

In every step, use only access the learner is entitled to: open access or the learner's own account. Never type passwords, 2FA codes or payment details; stop and ask the learner. If every step fails, add the title, DOI and URL to HANDOFF.md under "needs manual retrieval" and continue with other work.

### Terminology-rule sites

The learner chose these sites for Korean terminology (HANDOFF.md request 3) and added the last four on 2026-12-04 (requests 17 and 18):

- WikiDocs books 22010, 6651, 14021 and 9091 (https://wikidocs.net/book/22010 and so on)
- the ttlab robotics tag: https://ttlab.hopto.org/blog/tag/robotics
- Techrraforming: https://www.techrraforming.com/tracks
- WikiDocs book 5942, "인공지능(AI) & 머신러닝(ML) 사전", English AI and machine learning terms with Korean translations: https://wikidocs.net/book/5942. wikidocs.net answers cloud sessions with a Cloudflare challenge, so fetch WikiDocs on the learner's PC. On 2026-12-07 the PC got the challenge as well (curl and Edge) after about 90 page requests in eight minutes.
- the Deep Campus blog post "[Discrete-Time] 최적제어 문제": https://pasus.tistory.com/m/35
- the English tutorial series "Robotics with Python Raspberry Pi and GoPiGo": https://pythonprogramming.net/robotics-raspberry-pi-tutorial-gopigo-introduction/
- Jinyong Jeong's blog, its SLAM, Math and Paper Review tags: https://jinyongjeong.github.io/about/

Besides deciding terms, their content goes into a lesson wherever the core material (Modern Robotics and the Deep Learning book) is wrong, leaves something out, or is hard enough to need prerequisite knowledge. The learner's words: "용어규칙 사이트에 들어있는 내용 또한 학습자료 생성에 결합한다".

- The core material stays the backbone. Say which section, page, equation or video the added content corrects, completes or prepares for.
- Before calling the textbook wrong, compare the passage with the errata for the edition the lesson cites. The lessons cite the May 2017 preprint (https://hades.mech.northwestern.edu/index.php/Modern_Robotics_Errata,_First_Edition_Version_1); the wiki now offers the December 2019 updated first edition (https://hades.mech.northwestern.edu/index.php/Modern_Robotics_Errata).
- Treat the added content like any other source: read the page to its end, check what you take from it, cite the page URL next to it, and list its host in `content/lessons/sources.md` (`tools/sources/check_sources.py` fails on an unlisted host).

## Stack for generated learning material

- pnpm monorepo (pnpm workspaces, Turborepo), created with `pnpm dlx shadcn@latest init --monorepo` and the Next.js template. Commit `pnpm-lock.yaml`. Dependency build scripts are allowed or denied by name under `allowBuilds` in `pnpm-workspace.yaml`; pnpm 12 stops with `ERR_PNPM_IGNORED_BUILDS` until a new one is listed.
  - Turborepo (https://turborepo.dev/): the root scripts `pnpm build`, `pnpm test`, `pnpm lint`, `pnpm typecheck` and `pnpm dev` run `turbo`, and the Pages workflow runs `pnpm test` and `pnpm build`. The learner asked on 2026-12-05 to keep it when nothing breaks: "https://turborepo.dev/ 적용해도 지장 없으면 프로젝트에 설치". Keep `turbo`, `eslint-plugin-turbo` and `@turbo/gen` on one version (`pnpm -r up 'turbo@^X' 'eslint-plugin-turbo@^X' '@turbo/gen@^X'`) and point `$schema` in `turbo.json` at the matching versioned URL, as the `update-versioned-schema-json` codemod of `pnpm dlx @turbo/codemod migrate` writes it (2.11.13: `https://v2-11-13.turborepo.dev/schema.json`). The docs for the installed version ship in `node_modules/turbo/docs` (start with `README.md`), and https://turborepo.dev/llms.txt indexes the Markdown pages of the current docs.
  - Each task in `turbo.json` has a `description`, which changes no cache key. `build` also hashes `content/**` and the five Pages variables, so a lesson edit rebuilds both sites, while an edit to README.md, HANDOFF.md or `tools/` reruns nothing. A variable that a task reads must be listed in that task's `env`: turbo runs tasks in strict mode and hides unlisted variables from them.
  - `agentGuidance` stays off: it would let `turbo` rewrite a block of this file whenever an agent runs it.
  - Telemetry stays off. The learner chose it on 2026-12-05 by naming `pnpm exec turbo telemetry disable` and https://nextjs.org/telemetry#how-do-i-opt-out. The Pages workflow and `.claude/settings.json` set `TURBO_TELEMETRY_DISABLED=1` and `NEXT_TELEMETRY_DISABLED=1`, and `scripts/install-deps.sh` runs `turbo telemetry disable` in cloud containers. Codex Cloud reads neither file, so its environment needs both variables. On a new machine run `pnpm exec turbo telemetry disable` and `pnpm --filter web exec next telemetry disable` once; `telemetry status` shows the state. turbo passes `NEXT_*` and `TURBO_*` variables to every task even in strict mode (its built-in pass-through list), and they change no task hash. In CI or Docker, `next telemetry disable` writes its setting under the folder it runs in, where `next build` never reads it, so containers rely on the variable.
- Lessons live once, in `content/lessons` (MDX), and two front ends render them so the learner can compare:
  - `apps/web`: Next.js with TypeScript and shadcn/ui (https://ui.shadcn.com/). It compiles the MDX with `@mdx-js/mdx`, `remark-math` and `rehype-mathjax`. Add components with `pnpm dlx shadcn@latest add <component>` run inside `apps/web`, and import them from `@workspace/ui`.
  - `apps/docs`: Docusaurus 3 (https://docusaurus.io/). Its docs plugin reads `../../content/lessons` with `remark-math` and `rehype-mathjax`. `docusaurus.config.ts` drops the `<style>` element that rehype-mathjax appends to each lesson and puts the same CSS in `<head>` of every page: the production HTML minifier rewrites CSS inside the React tree, and React then reports hydration error #418. Keep that wrapper when you change the rehype plugins.
  - Interactive widgets live in `packages/widgets` and are global MDX components in both apps (`apps/web/components/mdx-components.tsx`, `apps/docs/src/theme/MDXComponents.tsx`), so lessons need no import lines. Use Docusaurus admonitions (`:::info[Title]`); `apps/web` renders them too.
  - Widget math lives in `packages/kinematics` (TypeScript ports of the Modern Robotics library).
  - styled-jsx, adopted on 2026-12-07 because editors can highlight it: "[styled-jsx](https://nextjs.org/blog/styling-next-with-styled-jsx)가 syntax highlighting을 해 주는 Extension이나 /* css */ 같은 방법을 제공한다면, `ai-robotics-study` 프로젝트에 도입". On 2026-12-07 the learner extended it to the Docusaurus site: "docusaurus 판에도 styled-jsx". Use it in `apps/web` Client Components, in `packages/widgets` and in `apps/docs`. Start every file in `apps/web` and `packages/widgets` that uses it with `"use client"` (the widgets render in `apps/web` as well): in an `apps/web` Server Component `next build` stops with "'styled-jsx' cannot be imported from a Server Component module". `apps/docs` has no Server Components, so the directive changes nothing in its own files. Next.js ships its own copy; `apps/docs` and `packages/widgets` depend on the same version (5.1.6). In `apps/web`, `StyledJsxRegistry` (`apps/web/components/styled-jsx-registry.tsx`, from https://nextjs.org/docs/app/guides/css-in-js#styled-jsx) wraps the body in `apps/web/app/layout.tsx` and writes the collected CSS into the `<head>` of the static export; keep it. In `apps/docs`, keep four pieces together: `babel.config.js` with `styled-jsx/babel` and `future.faster.swcJsLoader: false` in `docusaurus.config.ts` (the SWC loader that `future.v4` turns on has no styled-jsx transform, so the CSS would apply to the whole page); the `styled-jsx` plugin in `docusaurus.config.ts`, a resolve alias to one copy of styled-jsx (pnpm installs separate copies for `apps/docs` and `packages/widgets`, and the registry collects CSS only from components that use its copy); `src/theme/Root.tsx`, which writes the CSS of the server render after the page content; and `src/styled-jsx-client.ts`, a client module that moves that CSS into `<head>` before hydration, where styled-jsx adopts it by id. `packages/widgets/src/styled-jsx.d.ts` adds the `jsx` and `global` attribute types. `TextbookFigure` (`packages/widgets/src/textbook-figure.tsx`) uses it; existing CSS Modules may stay. `.vscode/extensions.json` recommends `Divlo.vscode-styled-jsx-syntax` (highlighting inside `<style jsx>`, `<style jsx global>`, `<style global jsx>` and the `css`, `css.global` and `css.resolve` tags) and `Divlo.vscode-styled-jsx-languageserver` (completion, hovers, color picker); JetBrains IDEs take a `{/*language=CSS*/}` comment above the tag. styled-jsx has no `/* css */` comment form, and Prettier formats the CSS of the tag forms only. README section 1.4 explains this to the learner.
- Publishing: every push to `main` runs `.github/workflows/pages.yml`. It tests, builds both sites as static HTML (`STATIC_EXPORT=1`, base path `/ai-robotics-study`) and deploys them to GitHub Pages, so the learner reads pre-built pages on a phone: "제작된 학습자료를 미리 Transpile 해 놓아, 모바일에서 원격으로 바로 조회할 수 있어야 한다". Next.js: https://kwangseok-won.github.io/ai-robotics-study/lessons/, Docusaurus: https://kwangseok-won.github.io/ai-robotics-study/docusaurus/lessons/. Write lesson links as `/lessons/...`; both apps add the base path, so never hard-code it.
- Formatting: Prettier with `prettier-plugin-tailwindcss` (https://github.com/tailwindlabs/prettier-plugin-tailwindcss#compatibility-with-other-prettier-plugins). That plugin must stay the last entry in `plugins`. `tailwindStylesheet` points to `packages/ui/src/styles/globals.css` (Tailwind CSS v4), and `tailwindFunctions` lists `cn` and `cva`. `.editorconfig` mirrors the Prettier options for editors; Prettier reads it, and `.prettierrc` overrides it (https://prettier.io/docs/configuration.html#editorconfig). Run `pnpm format` before committing; `pnpm format:check` must pass.
- Tildes: GFM (both apps and GitHub) reads two single tildes in one paragraph as strikethrough, so `79~85쪽, 104~108쪽` shows `85쪽, 104` struck out. Write a range tilde as `\~` in lessons, README.md and HANDOFF.md. `python tools/lessons/check_tildes.py` fails on a bare tilde in `content/lessons` (the Pages workflow runs it), and `--fix` escapes them.
- Python: uv (https://docs.astral.sh/uv/) for every Python project: `uv init`, `uv add`, `uv run`, `uv sync`. Commit `uv.lock`. Put each Python service in its own uv project under `apps/`, for example `apps/api`.
- API: FastAPI with the standard extras but without `fastapi-cloud-cli`: `uv add "fastapi[standard-no-fastapi-cloud-cli]"` (https://fastapi.tiangolo.com/#without-standard-dependencies).

## Learning material

- When a lesson relies on a reference, teach the part the learner needs at the point of use. Explain the concept in your own words and include the relevant equation, worked step or diagram. Cite the original section, page or timestamp there so the learner can verify it and continue reading.
- Every lesson ships with at least one visual, interactive exercise. Build it in `packages/widgets`, and give the learner numbered steps that say what to change and what to watch.
- The numbers a widget shows must be tested. Run the Modern Robotics MATLAB library (`third_party/modern-robotics/matlab`, MIT) in GNU Octave to write reference cases under `packages/kinematics/fixtures`, and compare the TypeScript results with them in vitest (`pnpm --filter @workspace/kinematics test`). Also test any value the lesson text quotes.
- GNU Octave and Scilab replace MATLAB. Put an Octave version and, where the syntax allows, a Scilab version of each worked example under `content/lessons/code`, run both, and quote the real output in the lesson.
- Check every page and equation number against the textbook PDF before citing it. Link the matching Modern Robotics video.
- End each lesson with check questions whose answers are hidden in `<details>`, and where possible let the learner confirm an answer in the widget.
- Build both apps and look at the rendered pages (math, widget, tables) in a browser before reporting a lesson as done, also at phone width (390 px) where nothing may scroll the page sideways. After pushing, check that the Pages workflow succeeded and the lesson is online.

## Korean terminology and math

- The learner's rule: "LLM식 어색한 번역 어투를 곧이곧대로 쓰지 말고 업계 관례에 알맞는 용어와 MathJax 표현을 우선시한다".
- Use the learner's exact spellings `Scene` (장면), `joint` (관절) and `End-effector` (말단장치 or 말단 장치) throughout learner-facing prose, headings, figures, exercises and widget controls, including accessible labels. Apply them in compound terms as well, for example `joint 각도` and `End-effector 좌표계`. Explain their meaning in Korean on first use where needed. Keep source titles, verbatim quotations, corpus counts and code identifiers in their original form.
- Use the terms in `content/lessons/glossary.md`. Its counts come from nine of the [terminology-rule sites](#terminology-rule-sites): the four WikiDocs books 22010, 6651, 14021 and 9091, the ttlab robotics tag, Techrraforming, the pasus post, the pythonprogramming.net series and Jinyong Jeong's blog. WikiDocs book 5942 joins at the next recount on the learner's PC.
- For a term that is not in the glossary, count its variants with `tools/terms/count_terms.py` (corpus from `tools/terms/crawl.py`, and `tools/terms/tf_collect.py` run through browser-harness for the Techrraforming single-page app), choose by the rules at the top of the glossary, and add a row with the counts. The corpora are not committed. A cloud session may fetch the sites it reaches with `crawl.py --only <groups>` and keep the saved counts of the others with `count_terms.py --carry-over`, but a new term needs every corpus, so count it on the learner's PC.
- Never invent a Korean rendering for a term that the sources do not use. Keep the textbook's English term next to it instead.
- Write math in LaTeX for MathJax and follow the textbook's symbols ($\{s\}$, $T_{sb}$, $\mathcal{S}$, $[\mathcal{S}]$, $e^{[\mathcal{S}]\theta}$). Number displayed equations with the textbook's numbers through `\tag{}`.

## Workflow scripts and usage limits
- Agents may run in parallel when "정확한 결과를 보장하며 낭비하는 토큰이 없을 조건에서"
- Deliver the user-visible result first, then review and refine. Record the state in HANDOFF.md before long work.
- Automatic restart is enabled: "usage 리셋이 되돌아오는대로 중단된 작업을 이어서 진행하며, 매 번 수동으로 지시하지 않아도 자동으로 시도하도록 Schedule"

## Rules
- Read a source to its end before writing down what it says "글이 길더라도 정확한 내용을 보장하기 위해 노력"
- The lecture decks must not stop at page pictures with raw text. Take the text from the cheapest accurate tool (the kit's rule: PDFium, pdftotext where lines interleave, Ghostscript for blanks inside words), correct it (order, spacing, typos, wrong numbers; a scrambled formula line becomes TeX after one look at the picture), and gather it by topic: each topic links deck pages, manuscript sections, example code and chapter notes, the search finds the corrected text, and pictures stay as links to their page. Read the text first; look at a picture only where the tools disagree or a formula, table or photo carries the meaning.
- Learner-facing Korean (pages, notes, HANDOFF.md) uses the polite 합니다 style and short sentences: no em or en dashes, no emoji, no exclamation marks, no "A가 아니라 B" construction, and the English term in parentheses on first use, for example 자코비안(Jacobian). Source code is always English: identifiers, comments, docstrings and printed strings.

## Environments

### Learner's PC

Windows 11 with Git Bash. Node 26, pnpm 12 (installed globally with npm), uv, pdftotext and Microsoft Edge (used headless) are installed. PDFium (pypdfium2), pdftotext and Ghostscript 10.08.0 are installed since 2026-12-01 at `C:/Program Files/gs/gs10.08.0/bin/gswin64c.exe` (not on PATH). Docker and ROS 2 are not installed on the Windows side; both run inside WSL.

- GNU Octave 11.3.0: `"C:/Users/user/AppData/Local/Programs/GNU Octave/Octave-11.3.0/mingw64/bin/octave-cli.exe" --no-gui --quiet <file.m>` (packages include control 4.2.1).
- Scilab 2026.1.0: `"C:/Program Files/scilab-2026.1.0/bin/WScilex-cli.exe" -nb -quit -f <file.sce>`. The old `-nwni` flag is no longer supported.
- MuJoCo 3.17.0 (C library and tools) at `C:/opt/usr/mujoco`: `bin/simulate.exe <model.xml>` opens the interactive viewer, and sample models are in `model/`. The Windows Python has no `mujoco` module; use the ROS 2 container below for the Python bindings.
- WSL: Docker 29.10.1 with the image `python-book-ros:lyrical-sys` (ROS 2 Lyrical, Python 3.14, `mujoco` 3.17.0). Start it from a project folder with `docker run -it --rm --network none -v "${PWD}:/src" -w /src python-book-ros:lyrical-sys`. The container has no network.
- OpenManus is at `C:/opt/OpenManus` with its own `.venv`. Start Browser Use CLI for it (retrieval fallback step 6) with `cd /c/opt/OpenManus && . .venv/Scripts/activate && uvx browser-use --cli-mcp`.
- Run Python with `PYTHONIOENCODING=utf-8 PYTHONDONTWRITEBYTECODE=1`, and `MPLBACKEND=Agg` when the script plots.
- Some tools read `$TMPDIR=/tmp` as `C:\tmp`. Give native tools a Windows path such as `C:/Users/user/AppData/Local/hermes/cache/scratch/...` instead.

### Cloud (Claude Code cloud sessions, Codex Cloud)

- Cloud tasks run on Ubuntu and clone `Kwangseok-Won/ai-robotics-study` from GitHub, not the local checkout. Commit and push before starting a cloud task.
- Claude Code cloud sessions set `CLAUDE_CODE_REMOTE=true`. Both cloud images include Python with uv, Node.js with pnpm, and git. The Windows paths above don't exist there.
- Octave and Scilab are not installed in the cloud. Tests read the committed fixtures, so they run without Octave; regenerate fixtures on the learner's PC.
- `scripts/cloud-setup.sh` installs pdftotext and Ghostscript for the lecture-deck workflow and keeps uv current. Its contents are the environment's setup script (Claude Code: **Setup script**; Codex: **Install script**).
- `scripts/install-deps.sh` installs workspace dependencies once `pnpm-lock.yaml` or a `uv.lock` exists. Claude Code cloud sessions run it from the SessionStart hook in `.claude/settings.json`; Codex runs it from its install script.
- `scripts/cloud-allowed-domains.txt` lists the hosts research needs: the sources above, the course sites, the stack docs, the shadcn/ui registry and Browser Use. It is the **Allowed domains** list for a Claude Code environment with **Limited** network access and **Allow package managers** checked.
