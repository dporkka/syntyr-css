"""Use the existing pinned Python Playwright driver for the optional resizable workspace browser matrix."""
import os
from pathlib import Path
import subprocess
from playwright._impl._driver import compute_driver_executable

if __name__ == "__main__":
    node, cli = compute_driver_executable()
    env = dict(os.environ, SYNTYR_PLAYWRIGHT_MODULE=str(Path(cli).resolve().parent))
    raise SystemExit(subprocess.run([node, str(Path(__file__).with_suffix(".js"))], env=env).returncode)
