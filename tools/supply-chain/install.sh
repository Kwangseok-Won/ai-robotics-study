#!/usr/bin/env bash
# Install only into a new directory. SHA-256 values are from the upstream releases.
set -euo pipefail
dest=${1:?Specify a new directory for the Linux x86-64 tools}
mkdir "$dest"
cd "$dest"

fetch() {
  local url=$1 file=${1##*/} digest=$2
  curl --fail --silent --show-error --location --retry 3 --proto '=https' -o "$file" "$url"
  echo "$digest  $file" | sha256sum -c -
}

fetch https://github.com/aquasecurity/trivy/releases/download/v0.77.0/trivy_0.77.0_Linux-64bit.tar.gz \
  c9504e6ff8184b91e8e7266c84ad8538f76347f1e5488e07cb083855883cd9a6
tar -xzf trivy_0.77.0_Linux-64bit.tar.gz trivy

fetch https://github.com/anchore/grype/releases/download/v0.124.0/grype_0.124.0_linux_amd64.tar.gz \
  eac3d7bfde660dcf286c32da3e470e1dd957fe5fe31bf4b32967587b35fb28fe
tar -xzf grype_0.124.0_linux_amd64.tar.gz grype

fetch https://github.com/google/osv-scanner/releases/download/v2.8.0/osv-scanner_linux_amd64 \
  8ef2f8645e489d8801cfa658c6e7baca2a51e8972170a09e80bedd4ccb768494
install osv-scanner_linux_amd64 osv-scanner
