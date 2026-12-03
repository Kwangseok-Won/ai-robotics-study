#!/usr/bin/env bash
# Cloud environment setup for Claude Code cloud sessions and Codex Cloud.
# Runs as root on Ubuntu before the agent starts.
#   Claude Code: paste this file into the environment's Setup script.
#   Codex: run it from the environment's Install script.
# Never fails the session: each step logs a failure and continues.

log() { echo "cloud-setup: $*" >&2; }

# PDF text tools for the lecture-deck workflow (AGENTS.md > Rules).
pkgs=()
command -v pdftotext >/dev/null 2>&1 || pkgs+=(poppler-utils)
command -v gs >/dev/null 2>&1 || pkgs+=(ghostscript)
if [ "${#pkgs[@]}" -gt 0 ]; then
  { apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq "${pkgs[@]}"; } \
    || log "apt-get install ${pkgs[*]} failed"
fi

# uv: some images ship an old uv (Codex universal has 0.7). Keep it current so it
# matches the uv that writes uv.lock on the learner's PC.
uv_version="$(uv --version 2>/dev/null | awk '{print $2}')"
if [ -z "$uv_version" ] || [ "$(printf '%s\n' 0.9.0 "$uv_version" | sort -V | head -n1)" != "0.9.0" ]; then
  if command -v pipx >/dev/null 2>&1 && pipx list --short 2>/dev/null | grep -q '^uv '; then
    pipx upgrade uv || log "pipx upgrade uv failed"
  else
    python3 -m pip install --quiet --upgrade uv || log "pip install uv failed"
  fi
fi

# pnpm ships with both images; install it if an image ever lacks it.
command -v pnpm >/dev/null 2>&1 || npm install -g pnpm || log "npm install -g pnpm failed"

exit 0
