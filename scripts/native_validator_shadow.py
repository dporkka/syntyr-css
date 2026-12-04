"""Local opt-in differential execution; canonical Python output always wins."""
import json
from pathlib import Path
import subprocess
import sys

MAX_REQUEST = 2 << 20
MAX_RESPONSE = 2 << 20

def _native_diagnostics(source, contract, *, executable, semantic=False, design=False):
    if not executable or not Path(executable).is_absolute() or not Path(executable).is_file():
        return None
    if len(source) > 20000:
        return None
    try:
        request = json.dumps({"html": source, "contract": {**contract, "attribute_order": list(contract["attributes"])},
                              "semantic": semantic, "design": design}, ensure_ascii=False).encode()
        if len(request) > MAX_REQUEST:
            return None
        result = subprocess.run([executable, "--validate-shadow"], input=request,
                                stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                                timeout=3, check=False)
        if result.returncode or len(result.stdout) > MAX_RESPONSE:
            return None
        reply = json.loads(result.stdout)
        if not isinstance(reply, dict) or reply.get("schema_version") != 1 or reply.get("status") != "complete":
            return None
        diagnostics = reply.get("diagnostics")
        return diagnostics if isinstance(diagnostics, list) else None
    except (OSError, ValueError, UnicodeError, subprocess.TimeoutExpired, KeyError):
        return None

def verify_native(source, contract, canonical, *, executable, semantic=False, design=False):
    """Compare only. On mismatch, deferral, failure or success, return Python."""
    if not executable:
        return canonical
    native = _native_diagnostics(source, contract, executable=executable, semantic=semantic, design=design)
    if native is None:
        status = "deferred or unavailable"
    elif native != canonical:
        status = "mismatch; canonical Python retained"
    else:
        status = "exact match"
    print("syntyr native shadow: " + status, file=sys.stderr)
    return canonical
