# AGENTS.md

Shared instructions for every coding agent in this repository: Claude Code (local and cloud), Codex (CLI, app and cloud) and Hermes. `CLAUDE.md` imports this file, so keep shared rules here and only Claude-specific notes in `CLAUDE.md`.

## Purpose

The learner has just started AI Robotics. This repository holds the study: notes, corrected lecture text, example code and generated learning material. The GitHub copy is `Kwangseok-Won/study` (private, branch `main`), and cloud agents work on it.

## Course material

- modernrobotics
  - https://modernrobotics.northwestern.edu/
  - https://hades.mech.northwestern.edu/
  - https://youtube.com/playlist?list=PLggLP4f-rq02vX0OQQ5vrCxbJrzamYDfx
- https://www.deeplearningbook.org/

### Robotics study sets

kinematics, MuJoCo, ROS 2, URDF, sensors and the Kalman filter, robot vision, human pose and motion estimation, SLAM, PID control, etc.

## Sources

- The course material above is the core. Build each topic on it first.
- Add supplementary material only from:
  - sites under the `.edu`, `.gov`, `.mil` and `.ac.kr` domains
  - arXiv: https://arxiv.org
- Papers found through ResearchGate (https://www.researchgate.net/) or ScienceDirect (https://www.sciencedirect.com/) may be used. If such a page can't be retrieved, follow [Retrieval fallback](#retrieval-fallback).
- Record the URL of every source, and the arXiv ID or DOI of every paper.
- If an environment's network policy blocks a source, report the blocked host instead of working around the policy.

### Retrieval fallback

When ResearchGate or ScienceDirect answers with a 403, a CAPTCHA, a bot wall or a login wall, first look for the same paper on an allowed source: its arXiv version, or an author or lab page under `.edu` or `.ac.kr`. If there is none, try these in order:

1. Hermes Bot Screen (https://hermes-agent.nousresearch.com/docs/user-guide/features/bot-screen): the learner takes over the bot's screen for the login, 2FA or CAPTCHA, then hands control back. It needs a Hermes gateway on a Linux host. The learner's Windows PC has no Bot Screen, so ask the learner first.
2. Browser Use Cloud browser with automatic CAPTCHA solving (https://docs.browser-use.com/cloud/browser/captcha-handling.md). It needs a Browser Use API key: `browser-harness auth login` on the PC, or a `BROWSER_USE_API_KEY` secret in a cloud environment. With browser-harness, start a cloud browser with `start_remote_daemon(name)`, open the page, and call `solve_captcha()` while a challenge is on screen.
3. OpenManus browser automation (https://github.com/FoundationAgents/OpenManus#browser-automation): OpenManus drives Browser Use CLI (`uvx browser-use --cli-mcp`) on a local browser or a Browser Use Cloud browser.

In every step, use only access the learner is entitled to: open access or the learner's own account. Never type passwords, 2FA codes or payment details; stop and ask the learner. If every step fails, add the title, DOI and URL to HANDOFF.md under "needs manual retrieval" and continue with other work.

## Stack for generated learning material

- pnpm monorepo (pnpm workspaces). Commit `pnpm-lock.yaml`.
- Web: Next.js with TypeScript, UI from shadcn/ui (https://ui.shadcn.com/). Create the monorepo with `pnpm dlx shadcn@latest init --monorepo` and pick the Next.js template (`apps/web`, `packages/ui`, Turborepo). Add components with `pnpm dlx shadcn@latest add <component>` run inside `apps/web`, and import them from `@workspace/ui`.
- Python: uv (https://docs.astral.sh/uv/) for every Python project: `uv init`, `uv add`, `uv run`, `uv sync`. Commit `uv.lock`. Put each Python service in its own uv project under `apps/`, for example `apps/api`.
- API: FastAPI with the standard extras but without `fastapi-cloud-cli`: `uv add "fastapi[standard-no-fastapi-cloud-cli]"` (https://fastapi.tiangolo.com/#without-standard-dependencies).

## Workflow scripts and usage limits
- Agents may run in parallel when "정확한 결과를 보장하며 낭비하는 토큰이 없을 조건에서"
- Deliver the user-visible result first, then review and refine. Record the state in HANDOFF.md before long work.
- Automatic restart is enabled: "usage 리셋이 되돌아오는대로 중단된 작업을 이어서 진행하며, 매 번 수동으로 지시하지 않아도 자동으로 시도하도록 Schedule"

## Rules
- Read a source to its end before writing down what it says "글이 길더라도 정확한 내용을 보장하기 위해 노력"
- The lecture decks must not stop at page pictures with raw text. Take the text from the cheapest accurate tool (the kit's rule: PDFium, pdftotext where lines interleave, Ghostscript for blanks inside words), correct it (order, spacing, typos, wrong numbers; a scrambled formula line becomes TeX after one look at the picture), and gather it by topic: each topic links deck pages, manuscript sections, example code and chapter notes, the search finds the corrected text, and pictures stay as links to their page. Read the text first; look at a picture only where the tools disagree or a formula, table or photo carries the meaning.
- Learner-facing Korean (pages, notes, HANDOFF.md) uses the polite 합니다 style and short sentences: no em or en dashes, no emoji, no exclamation marks, no "A가 아니라 B" construction, and the English term in parentheses on first use, for example 야코비안(Jacobian). Source code is always English: identifiers, comments, docstrings and printed strings.

## Environments

### Learner's PC

Windows 11 with Git Bash. Node 26, uv, pdftotext and Microsoft Edge (used headless) are installed. PDFium (pypdfium2), pdftotext and Ghostscript 10.08.0 are installed since 2026-12-01 at `C:/Program Files/gs/gs10.08.0/bin/gswin64c.exe` (not on PATH). Docker and ROS 2 are not installed on the Windows side; both run inside WSL.

- Run Python with `PYTHONIOENCODING=utf-8 PYTHONDONTWRITEBYTECODE=1`, and `MPLBACKEND=Agg` when the script plots.
- pnpm is not installed globally, and Node 26 ships without corepack. Run `npm install -g pnpm` before the first pnpm command.

### Cloud (Claude Code cloud sessions, Codex Cloud)

- Cloud tasks run on Ubuntu and clone `Kwangseok-Won/study` from GitHub, not the local checkout. Commit and push before starting a cloud task.
- Claude Code cloud sessions set `CLAUDE_CODE_REMOTE=true`. Both cloud images include Python with uv, Node.js with pnpm, and git. The Windows paths above don't exist there.
- `scripts/cloud-setup.sh` installs pdftotext and Ghostscript for the lecture-deck workflow and keeps uv current. Its contents are the environment's setup script (Claude Code: **Setup script**; Codex: **Install script**).
- `scripts/install-deps.sh` installs workspace dependencies once `pnpm-lock.yaml` or a `uv.lock` exists. Claude Code cloud sessions run it from the SessionStart hook in `.claude/settings.json`; Codex runs it from its install script.
- `scripts/cloud-allowed-domains.txt` lists the hosts research needs: the sources above, the course sites, the stack docs, the shadcn/ui registry and Browser Use. It is the **Allowed domains** list for a Claude Code environment with **Limited** network access and **Allow package managers** checked.
