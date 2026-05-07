"""Launch the NLF server and a cloudflared tunnel from Colab.

Run this after installing requirements and starting a GPU runtime:

    python nlf_server/colab_launcher.py

The script prints a public https URL. Put that URL into climingo-ai as
NLF_REMOTE_URL.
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
    tunnel = subprocess.Popen(
        [
            str(cloudflared),
            "tunnel",
            "--url",
            f"http://127.0.0.1:{port}",
            "--no-autoupdate",
        ],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
    )

    print("Waiting for cloudflared public URL...")
    try:
        assert tunnel.stdout is not None
        for line in tunnel.stdout:
            print(line, end="")
            match = re.search(r"https://[-a-zA-Z0-9.]+\.trycloudflare\.com", line)
            if match:
                public_url = match.group(0)
                print("\nUse this in climingo-ai .env:")
                print(f"NLF_BACKEND=remote")
                print(f"NLF_REMOTE_INPUT=bytes")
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
