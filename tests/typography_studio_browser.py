"""Run the same typography browser matrix using the pinned Python Playwright driver.

CI already installs Playwright for its existing three-engine suite. Reuse that
installation's bundled Node and playwright-core rather than installing a second
package, downloading browsers, or creating a separate runtime dependency.
"""
import os
from pathlib import Path
import subprocess
import sys
from playwright._impl._driver import compute_driver_executable

def main():
    engine = sys.argv[1] if len(sys.argv) == 2 else 'chromium'
    if engine not in ('chromium','firefox','webkit'):
        raise SystemExit('Expected chromium, firefox or webkit')
    node, cli = compute_driver_executable()
    package = Path(cli).resolve().parent
    env = dict(os.environ, SYNTYR_PLAYWRIGHT_MODULE=str(package))
    script = Path(__file__).resolve().with_suffix('.cjs')
    return subprocess.run([node, str(script), engine], env=env).returncode

if __name__ == '__main__':
    raise SystemExit(main())
