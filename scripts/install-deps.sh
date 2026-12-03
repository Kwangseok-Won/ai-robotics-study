#!/usr/bin/env bash
# Install workspace dependencies once lockfiles exist.
#   Claude Code cloud sessions: run by the SessionStart hook in .claude/settings.json.
#   Codex Cloud: run it from the environment's Install script.
# Never fails the session: a failed install is logged and skipped.

cd "$(dirname "${BASH_SOURCE[0]}")/.." || exit 0

if [ -f pnpm-lock.yaml ]; then
  pnpm install --frozen-lockfile || echo "install-deps: pnpm install failed" >&2
fi

for lock in uv.lock apps/*/uv.lock packages/*/uv.lock; do
  [ -f "$lock" ] || continue
  (cd "$(dirname "$lock")" && uv sync --frozen) || echo "install-deps: uv sync failed in $(dirname "$lock")" >&2
done

exit 0
