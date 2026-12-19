#!/usr/bin/env bash
# Build the inventory from an isolated copy of the locks, never from node_modules.
set -euo pipefail
out=${1:?Specify a new output directory}
mkdir "$out" "$out/locks"
locks=(pnpm-lock.yaml apps/yolo-arm/uv.lock tools/search/uv.lock)
cp --parents "${locks[@]}" "$out/locks"
(
  cd "$out"
  options=(--disable-telemetry --skip-version-check --include-dev-deps)
  trivy fs "${options[@]}" --format cyclonedx --output dependencies.cdx.json locks
  trivy fs "${options[@]}" --format spdx-json --output dependencies.spdx.json locks
  if (( $(wc -c < dependencies.spdx.json) > 16 * 1024 * 1024 )); then
    echo 'SPDX document exceeds the GitHub attestation size limit.' >&2
    exit 1
  fi

  # A parser may silently skip unsupported locks. Validate both formats before signing.
  jq -e --slurpfile spdx dependencies.spdx.json '
    [.components[] | .purl // empty] | unique as $cdx |
    [$spdx[0].packages[].externalRefs[]? | select(.referenceType == "purl").referenceLocator] |
    unique == $cdx and
    any($cdx[]; startswith("pkg:npm/next@")) and
    any($cdx[]; startswith("pkg:pypi/fastapi@")) and
    any($cdx[]; startswith("pkg:pypi/mujoco@"))
  ' dependencies.cdx.json
  for lock in "${locks[@]}"; do
    jq -e --arg lock "$lock" 'any(.components[]; .type == "application" and .name == $lock)' \
      dependencies.cdx.json
  done
  tar -czf dependencies.tar.gz locks dependencies.cdx.json dependencies.spdx.json
)
