"""Launch the NLF server and a cloudflared tunnel from Colab.

Run this after installing requirements and starting a GPU runtime:

    python nlf_server/colab_launcher.py

Two tunnel modes are supported, selected by the CLOUDFLARE_TUNNEL_TOKEN
environment variable:

* Named Tunnel (recommended for production-like setups):
  Set CLOUDFLARE_TUNNEL_TOKEN to the token from the Cloudflare Zero Trust
  dashboard. The tunnel attaches to the hostname configured in that dashboard
  (e.g. https://nlf.chaeum.store). Override the displayed URL via
  NLF_PUBLIC_URL if needed.

* Quick Tunnel (default, no token):
  Falls back to a one-off https://*.trycloudflare.com URL parsed from the
  cloudflared output. URL changes every run.

In either mode, copy the printed URL into climingo-ai as NLF_REMOTE_URL.
"""

from __future__ import annotations

import os
import re
import subprocess
import sys
import time
from pathlib import Path


CLOUDFLARED_URL = (
    "https://github.com/cloudflare/cloudflared/releases/latest/download/"
    "cloudflared-linux-amd64"
)


def ensure_cloudflared() -> Path:
    path = Path("cloudflared")
    if path.exists():
        return path.resolve()

    subprocess.check_call(["wget", "-q", "-O", str(path), CLOUDFLARED_URL])
    subprocess.check_call(["chmod", "+x", str(path)])
    return path.resolve()


def main() -> int:
    port = int(os.getenv("NLF_SERVER_PORT", "7860"))
    cloudflared = ensure_cloudflared()
    token = os.getenv("CLOUDFLARE_TUNNEL_TOKEN", "").strip() or None

    server = subprocess.Popen(
        [
            sys.executable,
            "-m",
            "uvicorn",
            "nlf_server.server:app",
            "--host",
            "127.0.0.1",
            "--port",
            str(port),
        ]
    )

    time.sleep(5)

    if token:
        tunnel_cmd = [
            str(cloudflared),
            "tunnel",
            "--no-autoupdate",
            "run",
            "--token",
            token,
        ]
        fixed_url = os.getenv("NLF_PUBLIC_URL", "https://nlf.chaeum.store")
    else:
        tunnel_cmd = [
            str(cloudflared),
            "tunnel",
            "--no-autoupdate",
            "--url",
            f"http://127.0.0.1:{port}",
        ]
        fixed_url = None

    tunnel = subprocess.Popen(
        tunnel_cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
    )

    print("Waiting for cloudflared tunnel...")
    if fixed_url:
        print(f"\nNamed tunnel target: {fixed_url}")
        print("climingo-ai .env:")
        print("NLF_BACKEND=remote")
        print("NLF_REMOTE_INPUT=url")
        print(f"NLF_REMOTE_URL={fixed_url}")
        print("\nKeep this Colab cell running.\n")

    try:
        assert tunnel.stdout is not None
        for line in tunnel.stdout:
            print(line, end="")
            if not fixed_url:
                match = re.search(r"https://[-a-zA-Z0-9.]+\.trycloudflare\.com", line)
                if match:
                    public_url = match.group(0)
                    print("\nUse this in climingo-ai .env:")
                    print("NLF_BACKEND=remote")
                    print("NLF_REMOTE_INPUT=bytes")
                    print(f"NLF_REMOTE_URL={public_url}")
                    print("\nKeep this Colab cell running while testing.")
            if server.poll() is not None:
                return server.returncode or 1
    finally:
        tunnel.terminate()
        server.terminate()

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
