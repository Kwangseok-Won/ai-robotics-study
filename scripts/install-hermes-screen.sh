#!/usr/bin/env bash
# Supply Xvnc for Hermes Bot Screen on the Debian Codex Cloud image.
set -euo pipefail
umask 077

root=${1:-/workspace/scratch/hermes-gateway}
bin="$root/os-tools/bin"
export PATH="$bin:$PATH"

# The image provides the rest of the Xfce session and X11 utilities.
for program in xfwm4 xfce4-panel xfdesktop xfsettingsd dbus-run-session xauth xdpyinfo setxkbmap xprop; do
  if ! command -v "$program" >/dev/null; then
    echo "Hermes Bot Screen needs $program in the Cloud image." >&2
    exit 1
  fi
done
if command -v Xvnc >/dev/null && Xvnc -version >/dev/null 2>&1; then
  exit 0
fi

. /etc/os-release
if [[ "$ID" != debian || "$VERSION_CODENAME" != trixie || $(dpkg --print-architecture) != amd64 ]]; then
  echo "Install TigerVNC for this image. The bundled download targets Debian 13 amd64." >&2
  exit 1
fi

mkdir -p -- "$bin"
bin=$(cd -- "$bin" && pwd -P)
staging=$(mktemp -d "$bin/.tigervnc.XXXXXXXX")
trap 'rm -rf -- "$staging"' EXIT
cd -- "$staging"

# Debian Snapshot retains the same file after the live pool drops this version.
url='https://deb.debian.org/debian/pool/main/t/tigervnc/tigervnc-standalone-server_1.15.0+dfsg-2.1~deb13u1_amd64.deb'
snapshot='https://snapshot.debian.org/file/ea5e2e5625963c3c7ebcd87909def99967db394b'
download=(curl --fail --silent --show-error --location --retry 3 --output server.deb)
"${download[@]}" "$url" || "${download[@]}" "$snapshot"
# Verify either source against the Debian archive's signed trixie/main/binary-amd64 Packages index.
echo 'a1e6b0b1294b9aeb7e978cbb2bf34739424a999c39aa95c61e124804c46bcb0c  server.deb' | sha256sum --check --status
dpkg-deb --extract server.deb extracted
extracted/usr/bin/Xtigervnc -version >/dev/null
mv -T -- extracted/usr/bin/Xtigervnc "$bin/Xvnc"
