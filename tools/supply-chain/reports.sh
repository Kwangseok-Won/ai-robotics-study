#!/usr/bin/env bash
# Keep the three reports separate. A scanner failure must not hide the others.
set -euo pipefail
inventory=${1:?Specify the inventory directory}
reports=${2:?Specify a new reports directory}
mkdir "$reports" "$reports/input"
cp "$inventory/dependencies.cdx.json" "$reports/input/"

failed=0
trivy sbom --disable-telemetry --skip-version-check --format json \
  --output "$reports/trivy.json" "$inventory/dependencies.cdx.json" || failed=1
GRYPE_CHECK_FOR_APP_UPDATE=false grype "sbom:$inventory/dependencies.spdx.json" \
  -o json --file "$reports/grype.json" || failed=1

# Fetch ecosystem databases instead of submitting dependency lists to an API.
# OSV-Scanner exits with 1 when the completed scan has findings.
osv=0
osv-scanner scan source --offline --download-offline-databases --format json \
  --all-packages --output-file "$reports/osv.json" "$reports/input" || osv=$?
if (( osv != 0 )); then
  if (( osv != 1 )) || ! jq -e 'any(.results[].packages[]; .vulnerabilities | length > 0)' \
    "$reports/osv.json" > /dev/null; then
    failed=1
  fi
fi

if (( failed )); then
  echo 'One or more scanners failed. Treat partial reports as incomplete.' >&2
  exit 1
fi
jq -e '(.Results | length) > 0' "$reports/trivy.json" > /dev/null
jq -e '(.matches | type) == "array"' "$reports/grype.json" > /dev/null
jq -e 'any(.results[]; .packages | length > 0)' "$reports/osv.json" > /dev/null
jq -r '"Trivy matches: \([.Results[].Vulnerabilities[]?] | length)"' "$reports/trivy.json"
jq -r '"Grype matches: \(.matches | length)"' "$reports/grype.json"
jq -r '"OSV matches: \([.results[].packages[].vulnerabilities[]?] | length)"' "$reports/osv.json"
