#!/usr/bin/env python3
"""Start the private Hermes gateway, Desktop API and Bot Screen for this Cloud host."""

import fcntl
import http.client
import os
from pathlib import Path
import secrets
import shutil
import subprocess
import sys
import time


ROOT = Path("/workspace/scratch/hermes-gateway")
SCRIPTS = Path(__file__).resolve().parent
HOST = "127.0.0.1"
PORT = 9119


def service_environment(root):
    # Pass the proxy and trust roots without forwarding the Cloud agent's credentials.
    keep = {
        "HOME", "USER", "LOGNAME", "PATH", "TERM", "LANG", "LC_ALL", "LC_CTYPE",
        "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "NO_PROXY", "SSL_CERT_FILE",
        "SSL_CERT_DIR", "CURL_CA_BUNDLE", "REQUESTS_CA_BUNDLE", "NODE_EXTRA_CA_CERTS",
    }
    env = {name: value for name, value in os.environ.items() if name.upper() in keep}
    return {
        **env,
        "PATH": f"{root}/src/.venv/bin:{root}/os-tools/bin:{env.get('PATH', os.defpath)}",
        "HERMES_HOME": str(root / "profile"),
        "HERMES_INSTALL_ROOT": str(root / "src"),
        "VIRTUAL_ENV": str(root / "src/.venv"),
        "UV_PYTHON_INSTALL_DIR": str(root / "python"),
        "UV_CACHE_DIR": str(root / "cache"),
        "XDG_CONFIG_HOME": str(root / "config"),
        "XDG_CACHE_HOME": str(root / "cache"),
        "XDG_STATE_HOME": str(root / "state"),
        "XDG_RUNTIME_DIR": str(root / "runtime"),
    }


def run_desktop_ssh(root, args):
    """Run the Desktop SSH protocol in the same profile as the local gateway."""
    os.umask(0o077)
    cli = root / "src/.venv/bin/hermes"
    if not cli.is_file():
        raise SystemExit("Run scripts/start-cloud-hermes.py once to install Hermes.")
    env = service_environment(root)
    os.chdir(root / "work")
    # Stdout and stdin belong exclusively to the gateway ticket protocol.
    if ("attach" in args and "--start" in args
            and (root / "profile/.cloud-computer-use-ready").is_file()):
        try:
            subprocess.run([cli, "computer-use", "screen", "start"], env=env,
                           stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                           stderr=subprocess.DEVNULL, timeout=8, check=True)
        except (OSError, subprocess.SubprocessError):
            print("Bot Screen unavailable. Continuing SSH attach.", file=sys.stderr)
    os.execve(cli, [str(cli), *args], env)


def desktop_token(profile):
    token_file = profile / "desktop.token"
    # Preserve existing pairings on this host. Give a restored copy its own token.
    host_key = Path("/run/codex-ssh/host_key.pub").read_text().split()[1]
    marker = profile / "desktop-token-host.pub"
    if not token_file.is_file() or not marker.is_file() or marker.read_text() != host_key:
        pending = profile / "desktop.token.new"
        pending.write_text(secrets.token_urlsafe(48) + "\n")
        pending.replace(token_file)
        marker.write_text(host_key)
    token_file.chmod(0o600)
    token = token_file.read_text().strip()
    if not token:
        raise SystemExit(f"Empty Hermes token file at {token_file}")
    return token


def sessions_status(port, headers):
    conn = http.client.HTTPConnection(HOST, port, timeout=4)
    try:
        conn.request("GET", "/api/sessions?limit=1", headers=headers)
        return conn.getresponse().status
    finally:
        conn.close()


def backend_ready(port, token):
    try:
        anonymous = sessions_status(port, {})
        if anonymous != 401:
            raise SystemExit(f"Expected a protected Hermes API at {HOST}:{port}, got HTTP {anonymous}.")
        authenticated = sessions_status(port, {"X-Hermes-Session-Token": token})
    except (ConnectionError, TimeoutError, http.client.HTTPException):
        # Either probe can hit a reset, timeout or incomplete response during startup.
        return False
    if authenticated != 200:
        raise SystemExit(f"Hermes Desktop authentication failed (HTTP {authenticated}).")
    return True


def start(root, port):
    os.umask(0o077)
    root.mkdir(parents=True, exist_ok=True)
    for folder in ("runtime", "work", "logs", "profile"):
        (root / folder).mkdir(exist_ok=True)
    cli = root / "src/.venv/bin/hermes"
    env = service_environment(root)
    process_options = {"env": env, "cwd": root / "work", "stdin": subprocess.DEVNULL}
    with (root / "runtime/start.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        if not (root / "src/.hermes/bin/hermes").is_file() or not cli.is_file():
            subprocess.run(["bash", SCRIPTS / "install-cloud-hermes.sh", root], env=env, check=True)
        subprocess.run([cli, "gateway", "ensure", "--json"], **process_options,
                       stdout=subprocess.DEVNULL, check=True)
        token = desktop_token(root / "profile")
        if not backend_ready(port, token):
            backend_env = {**env, "HERMES_DASHBOARD_SESSION_TOKEN": f"file:{root}/profile/desktop.token"}
            log_path = root / "logs/serve.log"
            with log_path.open("a") as log:
                proc = subprocess.Popen(
                    [cli, "serve", "--host", HOST, "--port", str(port)], env=backend_env,
                    cwd=root / "work", start_new_session=True, stdin=subprocess.DEVNULL,
                    stdout=log, stderr=subprocess.STDOUT,
                )
            deadline = time.monotonic() + 45
            while not backend_ready(port, token):
                if proc.poll() is not None or time.monotonic() >= deadline:
                    raise SystemExit(f"Hermes Desktop did not start. Check {log_path}.")
                time.sleep(0.25)
        print(f"Hermes gateway and Desktop API ready on {HOST}:{port}.", flush=True)
        print("If the SSH host key changed, refresh the saved session token in Hermes Agent "
              "(see CONNECT.md).", flush=True)

        # Keep SSH forwarding usable even when the optional desktop cannot start.
        try:
            if not shutil.which("Xvnc", path=env["PATH"]):
                subprocess.run(["bash", SCRIPTS / "install-hermes-screen.sh", root], env=env, check=True)
            configured = root / "profile/.cloud-computer-use-ready"
            if not configured.is_file():
                subprocess.run([cli, "computer-use", "install"], **process_options, check=True)
                subprocess.run([cli, "tools", "enable", "computer_use"], **process_options, check=True)
                configured.touch()
            subprocess.run([cli, "computer-use", "screen", "start"], **process_options, check=True)
        except subprocess.CalledProcessError:
            print("Bot Screen could not start. See the error above. The SSH tunnel can still be used.",
                  file=sys.stderr)


if __name__ == "__main__":
    if sys.argv[1:2] == ["--desktop-ssh"]:
        run_desktop_ssh(ROOT, sys.argv[2:])
    else:
        start(ROOT, PORT)
