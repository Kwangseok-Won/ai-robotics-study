#!/usr/bin/env bash
# Install workspace dependencies once lockfiles exist.
#   Claude Code cloud sessions: run by the SessionStart hook in .claude/settings.json.
#   Codex Cloud: run it from the environment's Install script.
# Never fails the session: a failed install is logged and skipped.

cd "$(dirname "${BASH_SOURCE[0]}")/.." || exit 0

if [ -f pnpm-lock.yaml ]; then
  pnpm install --frozen-lockfile || echo "install-deps: pnpm install failed" >&2
  # Opt this machine out of Turborepo telemetry (the learner's choice); the variable keeps
  # the command itself from sending anything. Next.js telemetry is turned off by the
  # NEXT_TELEMETRY_DISABLED variable instead: in CI or Docker, `next telemetry disable`
  # writes its setting under the current folder, where `next build` never reads it.
  TURBO_TELEMETRY_DISABLED=1 pnpm exec turbo telemetry disable >/dev/null 2>&1 \
    || echo "install-deps: turbo telemetry disable failed" >&2
fi

for lock in uv.lock apps/*/uv.lock packages/*/uv.lock tools/search/uv.lock; do
  [ -f "$lock" ] || continue
  (cd "$(dirname "$lock")" && uv sync --frozen) || echo "install-deps: uv sync failed in $(dirname "$lock")" >&2
done

exit 0
