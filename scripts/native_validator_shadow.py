"""Local opt-in differential execution; canonical Python output always wins."""
import json
import os
import selectors
import time
from pathlib import Path
import subprocess
import sys

MAX_REQUEST = 2 << 20
MAX_RESPONSE = 2 << 20

def _bounded_output(executable, request):
    """Read bounded stdout while writing stdin under one deadline."""
    if os.name != "posix":
        return None
    deadline = time.monotonic() + 3
    child = subprocess.Popen([executable, "--validate-shadow"], stdin=subprocess.PIPE,
                             stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, bufsize=0)
    try:
        os.set_blocking(child.stdin.fileno(), False)
        os.set_blocking(child.stdout.fileno(), False)
        pending = memoryview(request)
        output = bytearray()
        with selectors.DefaultSelector() as sel:
            sel.register(child.stdin, selectors.EVENT_WRITE)
            sel.register(child.stdout, selectors.EVENT_READ)
            while sel.get_map():
                remaining = deadline - time.monotonic()
                if remaining <= 0:
                    return None
                for key, _ in sel.select(remaining):
                    if key.fileobj is child.stdin:
                        try:
                            pending = pending[os.write(child.stdin.fileno(), pending):]
                        except BlockingIOError:
                            continue
                        if not pending:
                            sel.unregister(child.stdin)
                            child.stdin.close()
                    else:
                        try:
                            chunk = os.read(child.stdout.fileno(), min(65536, MAX_RESPONSE + 1 - len(output)))
                        except BlockingIOError:
                            continue
                        if not chunk:
                            sel.unregister(child.stdout)
                        else:
                            output.extend(chunk)
                            if len(output) > MAX_RESPONSE:
                                return None
        if child.wait(timeout=max(0, deadline - time.monotonic())):
            return None
        return bytes(output)
    finally:
        if child.poll() is None:
            child.kill()
        child.wait()
        child.stdin.close()
        child.stdout.close()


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
        output = _bounded_output(executable, request)
        if output is None:
            return None
        reply = json.loads(output)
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
