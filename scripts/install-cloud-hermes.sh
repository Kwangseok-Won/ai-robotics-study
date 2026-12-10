#!/usr/bin/env bash
# Install the pinned Hermes gateway and its locked web dependencies on Codex Cloud.
set -euo pipefail
umask 077

root=${1:-/workspace/scratch/hermes-gateway}
mkdir -p -- "$root"
root=$(cd -- "$root" && pwd -P)
source_dir="$root/src"
revision=a6d60eda2aa6d0bf59189a79647ca8e35600a141
python_version=3.14.10

exec 9>>"$root/install.lock"
flock 9
if [[ ! -e "$source_dir" && ! -L "$source_dir" ]]; then
  # Keep incomplete clones out of the path used by the running service.
  staging=$(mktemp -d "$root/.clone.XXXXXXXX")
  trap 'rm -rf -- "$staging"' EXIT
  git clone --quiet --depth 1 --branch v0.23.6 \
    https://github.com/NousResearch/hermes-agent.git "$staging/src"
  if [[ $(git -C "$staging/src" rev-parse HEAD) != "$revision" ]]; then
    echo "Hermes v0.23.6 does not match the expected commit." >&2
    exit 1
  fi
  mv -T -- "$staging/src" "$source_dir"
  rmdir -- "$staging"
  trap - EXIT
fi

if [[ $(git -C "$source_dir" rev-parse --show-toplevel) != "$source_dir" ||
      $(git -C "$source_dir" rev-parse HEAD) != "$revision" ||
      -n $(git -C "$source_dir" status --porcelain) ]]; then
  echo "Hermes needs a clean checkout at $revision in $source_dir. Inspect the existing files before retrying." >&2
  exit 1
fi

export UV_CACHE_DIR="$root/cache"
export UV_PYTHON_INSTALL_DIR="$root/python"
export UV_PROJECT_ENVIRONMENT="$source_dir/.venv"
uv_cmd=$(command -v uv || true)
if [[ -z "$uv_cmd" ]]; then
  # A noninteractive SSH session may have only the system PATH.
  uv_cmd=/opt/codex/runtimes/codex-primary-runtime/dependencies/python/bin/uv
fi
"$uv_cmd" python install --no-bin "$python_version"
"$uv_cmd" sync --project "$source_dir" --managed-python --python "$python_version" \
  --frozen --no-dev --inexact --extra web
test -x "$UV_PROJECT_ENVIRONMENT/bin/hermes"

# Bot Screen's idle watcher launches through the stable source-install entry point.
"$UV_PROJECT_ENVIRONMENT/bin/python" -I - "$source_dir" <<'PY'
from pathlib import Path
import sys

import fastapi
from hermes_cli._launchers import ENTRY_POINTS, mint_launcher
import uvicorn

source = Path(sys.argv[1])
bin_dir = source / ".hermes/bin"
bin_dir.mkdir(parents=True, exist_ok=True)
for name in ENTRY_POINTS:
    if mint_launcher(name, source, bin_dir, source / ".venv/bin/python", None) is None:
        sys.exit(f"Could not install the Hermes launcher {name}")
PY
