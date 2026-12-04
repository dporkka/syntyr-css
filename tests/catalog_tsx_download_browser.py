"""Run canonical TSX download acceptance with the pinned Playwright driver."""
import os
from pathlib import Path
import subprocess
from playwright._impl._driver import compute_driver_executable

if __name__ == "__main__":
    node, cli = compute_driver_executable()
    for name in ("chromium", "firefox", "webkit"):
        env = dict(os.environ, SYNTYR_PLAYWRIGHT_MODULE=str(Path(cli).resolve().parent),
                   SYNTYR_BROWSER=name)
        subprocess.run([node, str(Path(__file__).with_suffix(".cjs"))], env=env, check=True)
